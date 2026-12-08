// Icons exported from the "Data Explorer" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/explorer/*.svg', { eager: true, import: 'default' }) as Record<string, string>;

export function explorerAsset(name: string): string {
  const url = assets[`../../assets/explorer/${name}`];
  if (!url) throw new Error(`Missing explorer asset: ${name}`);
  return url;
}
