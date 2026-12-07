// Icons exported from the "Tickets" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/tickets/*', { eager: true, import: 'default' }) as Record<string, string>;

export function ticketsAsset(name: string): string {
  const url = assets[`../../assets/tickets/${name}`];
  if (!url) throw new Error(`Missing tickets asset: ${name}`);
  return url;
}
