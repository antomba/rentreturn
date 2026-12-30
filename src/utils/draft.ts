import { NUMERIC_FIELDS, SCENARIO_IDS, emptyScenarios, emptyValues } from '../calculations/defaults';
import type { AssumptionField, Language, NumericField, Property, PropertyValues, ScenarioId, ScenarioOverrides } from '../types';
import { formatInput } from './format';
import { ASSUMPTION_SPECS, FIELD_SPECS, validateField, type FieldError } from './validation';

export const ASSUMPTION_FIELDS = Object.keys(ASSUMPTION_SPECS) as AssumptionField[];

/** What is in the calculator, as typed. */
export interface Draft {
  editingId: string | null;
  name: string;
  location: string;
  fields: Record<NumericField, string>;
  scenarios: Record<ScenarioId, Record<AssumptionField, string>>;
}

export interface EvaluatedDraft {
  values: PropertyValues;
  scenarios: ScenarioOverrides;
  errors: Partial<Record<NumericField, FieldError>>;
  scenarioErrors: Partial<Record<`${ScenarioId}.${AssumptionField}`, FieldError>>;
  valid: boolean;
}

type Source = Pick<Property, 'name' | 'location' | 'values' | 'scenarios'>;

function toDraft(source: Source, editingId: string | null, language: Language): Draft {
  return {
    editingId,
    name: source.name,
    location: source.location,
    fields: Object.fromEntries(NUMERIC_FIELDS.map(field => [field, formatInput(source.values[field], language, FIELD_SPECS[field].decimals)])) as Draft['fields'],
    scenarios: Object.fromEntries(SCENARIO_IDS.map(id => [id, Object.fromEntries(
      ASSUMPTION_FIELDS.map(field => [field, formatInput(source.scenarios[id][field], language, ASSUMPTION_SPECS[field].decimals)])
    )])) as Draft['scenarios']
  };
}

export const emptyDraft = (): Draft => toDraft({ name: '', location: '', values: emptyValues(), scenarios: emptyScenarios() }, null, 'EN');
export const draftFromProperty = (property: Property, language: Language): Draft => toDraft(property, property.id, language);

export function evaluateDraft(draft: Draft): EvaluatedDraft {
  const values = emptyValues();
  const scenarios = emptyScenarios();
  const errors: EvaluatedDraft['errors'] = {};
  const scenarioErrors: EvaluatedDraft['scenarioErrors'] = {};
  for (const field of NUMERIC_FIELDS) {
    const { value, error } = validateField(FIELD_SPECS[field], draft.fields[field]);
    values[field] = value;
    if (error) errors[field] = error;
  }
  for (const id of SCENARIO_IDS) {
    for (const field of ASSUMPTION_FIELDS) {
      const { value, error } = validateField(ASSUMPTION_SPECS[field], draft.scenarios[id][field]);
      scenarios[id][field] = value;
      if (error) scenarioErrors[`${id}.${field}`] = error;
    }
  }
  return { values, scenarios, errors, scenarioErrors, valid: !Object.keys(errors).length && !Object.keys(scenarioErrors).length };
}

/** Rewrites valid numbers with the decimal separator of a language. Invalid text stays as typed. */
export function reformatDraft(draft: Draft, language: Language): Draft {
  const { values, scenarios } = evaluateDraft(draft);
  const formatted = toDraft({ name: draft.name, location: draft.location, values, scenarios }, draft.editingId, language);
  for (const field of NUMERIC_FIELDS) if (values[field] === null) formatted.fields[field] = draft.fields[field];
  for (const id of SCENARIO_IDS) {
    for (const field of ASSUMPTION_FIELDS) if (scenarios[id][field] === null) formatted.scenarios[id][field] = draft.scenarios[id][field];
  }
  return formatted;
}

/** True when the calculator holds something that saving would change. */
export function isDirty(draft: Draft, properties: Property[]): boolean {
  const saved = properties.find(property => property.id === draft.editingId);
  const { values, scenarios, valid } = evaluateDraft(draft);
  if (!valid) return true;
  const reference: Source = saved ?? { name: '', location: '', values: emptyValues(), scenarios: emptyScenarios() };
  return draft.name.trim() !== reference.name || draft.location.trim() !== reference.location
    || NUMERIC_FIELDS.some(field => values[field] !== reference.values[field])
    || SCENARIO_IDS.some(id => ASSUMPTION_FIELDS.some(field => scenarios[id][field] !== reference.scenarios[id][field]));
}
