// Icons exported from the "Documents" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/documents/*', { eager: true, import: 'default' }) as Record<string, string>;

export function documentsAsset(name: string): string {
  const url = assets[`../../assets/documents/${name}`];
  if (!url) throw new Error(`Missing documents asset: ${name}`);
  return url;
}
