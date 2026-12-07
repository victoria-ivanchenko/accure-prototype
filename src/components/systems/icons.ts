// Icons of the "Systems" panel shared by the Heat Map and Site Map sections of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/systems/*', { eager: true, import: 'default' }) as Record<string, string>;

export function systemsAsset(name: string): string {
  const url = assets[`../../assets/systems/${name}`];
  if (!url) throw new Error(`Missing systems asset: ${name}`);
  return url;
}
