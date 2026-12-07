// Icon and image assets exported from the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/dashboard/*', { eager: true, import: 'default' }) as Record<string, string>;

export function asset(name: string): string {
  const url = assets[`../../assets/dashboard/${name}`];
  if (!url) throw new Error(`Missing dashboard asset: ${name}`);
  return url;
}
