// Icons and images exported from the "Alerts" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/alerts/*', { eager: true, import: 'default' }) as Record<string, string>;

export function alertsAsset(name: string): string {
  const url = assets[`../../assets/alerts/${name}`];
  if (!url) throw new Error(`Missing alerts asset: ${name}`);
  return url;
}
