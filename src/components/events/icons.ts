// Icons exported from the "Event Logs" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/events/*', { eager: true, import: 'default' }) as Record<string, string>;

export function eventsAsset(name: string): string {
  const url = assets[`../../assets/events/${name}`];
  if (!url) throw new Error(`Missing event logs asset: ${name}`);
  return url;
}
