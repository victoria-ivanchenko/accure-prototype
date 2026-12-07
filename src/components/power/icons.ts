// Icons exported from the "Navigation Config" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/power/*.svg', { eager: true, import: 'default' }) as Record<string, string>;

export function powerIcon(name: string): string {
  const url = assets[`../../assets/power/${name}.svg`];
  if (!url) throw new Error(`Missing power asset: ${name}`);
  return url;
}
