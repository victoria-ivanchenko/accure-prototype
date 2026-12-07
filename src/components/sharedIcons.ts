// Icons used by more than one screen.
const assets = import.meta.glob('../assets/shared/*', { eager: true, import: 'default' }) as Record<string, string>;

export function sharedAsset(name: string): string {
  const url = assets[`../assets/shared/${name}`];
  if (!url) throw new Error(`Missing shared asset: ${name}`);
  return url;
}
