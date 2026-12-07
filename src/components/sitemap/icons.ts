// Icons exported from the "Site Map" section of the ACCURE x SMA Figma file.
const assets = import.meta.glob('../../assets/sitemap/*', { eager: true, import: 'default' }) as Record<string, string>;

export function sitemapAsset(name: string): string {
  const url = assets[`../../assets/sitemap/${name}`];
  if (!url) throw new Error(`Missing site map asset: ${name}`);
  return url;
}
