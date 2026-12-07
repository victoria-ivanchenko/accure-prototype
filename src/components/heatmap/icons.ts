// Icons exported from the "Heat Map" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/heatmap/*', { eager: true, import: 'default' }) as Record<string, string>;

export function heatmapAsset(name: string): string {
  const url = assets[`../../assets/heatmap/${name}`];
  if (!url) throw new Error(`Missing heat map asset: ${name}`);
  return url;
}
