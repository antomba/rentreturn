import type { Property } from '../types';
import { readProperty } from './schema';

const FORMAT = 'rentreturn';
const VERSION = 1;

export type ParsedBackup =
  | { ok: true; properties: Property[] }
  | { ok: false; reason: 'format' | 'version' | 'property'; position?: number };

export function serialiseBackup(properties: Property[]): string {
  return JSON.stringify({ format: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), properties }, null, 2);
}

/** Validates a whole file. One bad property rejects it, so an import is never partial. */
export function parseBackup(text: string): ParsedBackup {
  let data: { format?: unknown; version?: unknown; properties?: unknown } | null;
  try {
    data = JSON.parse(text.replace(/^\ufeff/, ''));
  } catch {
    return { ok: false, reason: 'format' };
  }
  if (!data || data.format !== FORMAT || !Array.isArray(data.properties)) return { ok: false, reason: 'format' };
  if (data.version !== VERSION) return { ok: false, reason: 'version' };
  const properties: Property[] = [];
  const ids = new Set<string>();
  for (const [index, item] of data.properties.entries()) {
    const property = readProperty(item);
    if (!property || ids.has(property.id)) return { ok: false, reason: 'property', position: index + 1 };
    ids.add(property.id);
    properties.push(property);
  }
  return { ok: true, properties };
}

/** Imported versions win; everything else stays. */
export function mergeProperties(current: Property[], imported: Property[]): Property[] {
  const incoming = new Map(imported.map(property => [property.id, property]));
  const known = new Set(current.map(property => property.id));
  return [...current.map(property => incoming.get(property.id) ?? property), ...imported.filter(property => !known.has(property.id))];
}

export function downloadBackup(properties: Property[]): void {
  const url = URL.createObjectURL(new Blob([serialiseBackup(properties)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `rentreturn-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
