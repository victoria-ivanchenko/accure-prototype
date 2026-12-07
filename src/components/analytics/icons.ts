// Icons exported from the Inverter Analytics and Battery sections of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/analytics/*', { eager: true, import: 'default' }) as Record<string, string>;

export function analyticsAsset(name: string): string {
  const url = assets[`../../assets/analytics/${name}`];
  if (!url) throw new Error(`Missing analytics asset: ${name}`);
  return url;
}
