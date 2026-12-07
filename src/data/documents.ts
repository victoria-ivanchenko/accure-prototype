// Documents screen (Figma section "Documents", node 14051:14477). Sample data from the design.

export type DocumentType = 'Reports' | 'Specifications' | 'Contracts' | 'Certificates';

export type DocumentFile = {
  id: string;
  name: string;
  updated: string;
  uploadedBy: string;
  type: DocumentType;
  /** Sites the document applies to; empty means all sites. */
  sites: string[];
  tags: string[];
  plants: string[];
  pages: number;
};

export type MissingDocument = { id: string; name: string; tag: string; type: DocumentType };

export const documentTypes: DocumentType[] = ['Reports', 'Specifications', 'Contracts', 'Certificates'];
export const plants = ['Sunset_Plaza', 'Helios_Prime', 'Aurora_Field'];

type Seed = [name: string, type: DocumentType, sites: string[], tags: string[]];

// The design's first page, then more of the same kind for pages 2 and 3.
const seeds: Seed[] = [
  ['Warranty Conditions - Sunset_Plaza', 'Reports', ['Site A', 'Site B'], ['FAT']],
  ['Insurance Report - Sunset_Plaza', 'Specifications', ['Site A'], ['Warranty']],
  ['Operational Report - Sunset_Plaza', 'Specifications', ['Site A'], ['LTSA']],
  ['Battery_Cell_OCV_SOC.pdf', 'Specifications', [], ['Report and Insurance']],
  ['Operational Report - Helios_Prime', 'Specifications', ['Site A'], ['LTSA']],
  ['Battery_Module_Datasheet.pdf', 'Specifications', [], ['Report and Insurance']],
  ['Operational Report - Aurora_Field', 'Specifications', ['Site A'], ['LTSA']],
  ['Battery_Rack_Layout.pdf', 'Specifications', [], ['Report and Insurance']],
  ['Commissioning Report - Sunset_Plaza', 'Reports', ['Site B'], ['FAT']],
  ['Service Agreement - Helios_Prime', 'Contracts', ['Site A', 'Site B'], ['LTSA']],
  ['Grid Code Certificate - Aurora_Field', 'Certificates', ['Site C'], ['Grid']],
  ['Inverter_Firmware_Notes.pdf', 'Specifications', [], ['Firmware']],
  ['Monthly Performance - November', 'Reports', [], ['Performance']],
  ['Fire Safety Inspection - Sunset_Plaza', 'Certificates', ['Site A'], ['Safety']],
  ['Insurance Policy - Helios_Prime', 'Contracts', ['Site A'], ['Warranty']],
  ['Battery_Cell_Datasheet_v2.pdf', 'Specifications', [], ['Report and Insurance']],
  ['Site Acceptance Test - Aurora_Field', 'Reports', ['Site C'], ['FAT']],
  ['Maintenance Plan 2026', 'Contracts', [], ['LTSA']],
  ['Transformer Test Report', 'Reports', ['Site B'], ['FAT']],
  ['EMS Interface Specification', 'Specifications', [], ['Integration']],
  ['Annual Performance - 2025', 'Reports', [], ['Performance']],
  ['HVAC Datasheet', 'Specifications', ['Site A'], ['Battery']],
];

export const initialDocuments: DocumentFile[] = seeds.map(([name, type, sites, tags], i) => ({
  id: `doc-${i + 1}`,
  name,
  updated: i < 8 ? '2025-12-16' : `2025-${String(11 - (i % 3)).padStart(2, '0')}-${String(28 - i).padStart(2, '0')}`,
  uploadedBy: 'SMA',
  type,
  sites,
  tags,
  plants: [name.includes('Helios') ? 'Helios_Prime' : name.includes('Aurora') ? 'Aurora_Field' : 'Sunset_Plaza'],
  pages: 1 + (i % 3),
}));

export const initialMissing: MissingDocument[] = [
  { id: 'missing-1', name: 'Battery Module Data Sheet', tag: 'Battery', type: 'Specifications' },
  { id: 'missing-2', name: 'General Battery Data Sheet', tag: 'Battery', type: 'Specifications' },
  { id: 'missing-3', name: 'Inverter Data Sheet', tag: 'Battery', type: 'Specifications' },
  { id: 'missing-4', name: 'OCV Data', tag: 'Battery', type: 'Specifications' },
  { id: 'missing-5', name: 'Grid Connection Agreement', tag: 'Grid', type: 'Contracts' },
  { id: 'missing-6', name: 'Fire Safety Certificate', tag: 'Safety', type: 'Certificates' },
];

export function siteLabel(doc: DocumentFile) {
  return doc.sites.length ? doc.sites.join(', ') : 'All';
}

export type DocumentColumnKey = 'name' | 'updated' | 'uploadedBy' | 'type' | 'site' | 'tags';

export const documentColumns: { key: DocumentColumnKey; label: string; width: number }[] = [
  { key: 'name', label: 'File Name', width: 399 },
  { key: 'updated', label: 'Last Updated', width: 192 },
  { key: 'uploadedBy', label: 'Uploaded by', width: 170 },
  { key: 'type', label: 'Type', width: 170 },
  { key: 'site', label: 'Site', width: 170 },
  { key: 'tags', label: 'Tags', width: 210 },
];

export const ACTIONS_COLUMN_WIDTH = 128;

export function columnValue(doc: DocumentFile, key: DocumentColumnKey) {
  if (key === 'site') return siteLabel(doc);
  if (key === 'tags') return doc.tags.join(', ');
  return doc[key];
}

/** Values the upload and edit forms work with. */
export type DocumentDraft = { name: string; plant: string; type: DocumentType; tags: string };

export function draftFrom(doc: DocumentFile): DocumentDraft {
  return { name: doc.name, plant: doc.plants[0] ?? '', type: doc.type, tags: doc.tags.join(', ') };
}

export function parseTags(tags: string) {
  return tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}
