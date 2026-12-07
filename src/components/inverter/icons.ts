// Icons exported from the "Inventer" (Inverter Analytics) section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/inverter/*', { eager: true, import: 'default' }) as Record<string, string>;

export function inverterAsset(name: string): string {
  const url = assets[`../../assets/inverter/${name}`];
  if (!url) throw new Error(`Missing inverter asset: ${name}`);
  return url;
}
