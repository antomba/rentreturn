import { NUMERIC_FIELDS, SCENARIO_IDS, emptyScenarios, emptyValues } from '../calculations/defaults';
import type { Property } from '../types';
import { ASSUMPTION_FIELDS } from '../utils/draft';
import { ASSUMPTION_SPECS, FIELD_SPECS, isStoredValue } from '../utils/validation';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value));

/** Copies known fields from untrusted data. Absent fields become null; a wrong value rejects the property. */
export function readProperty(input: unknown): Property | null {
  if (!isRecord(input) || typeof input.id !== 'string' || !input.id || typeof input.name !== 'string' || !input.name.trim() || !isRecord(input.values)) return null;
  const values = emptyValues();
  for (const field of NUMERIC_FIELDS) {
    const value = input.values[field] ?? null;
    if (!isStoredValue(FIELD_SPECS[field], value)) return null;
    values[field] = value;
  }
  const scenarios = emptyScenarios();
  if (input.scenarios !== undefined) {
    if (!isRecord(input.scenarios)) return null;
    for (const id of SCENARIO_IDS) {
      const source = input.scenarios[id] ?? {};
      if (!isRecord(source)) return null;
      for (const field of ASSUMPTION_FIELDS) {
        const value = source[field] ?? null;
        if (!isStoredValue(ASSUMPTION_SPECS[field], value)) return null;
        scenarios[id][field] = value;
      }
    }
  }
  const now = new Date().toISOString();
  return {
    id: input.id,
    name: input.name.trim(),
    location: typeof input.location === 'string' ? input.location : '',
    values,
    scenarios,
    createdAt: isDate(input.createdAt) ? input.createdAt : now,
    updatedAt: isDate(input.updatedAt) ? input.updatedAt : now
  };
}
