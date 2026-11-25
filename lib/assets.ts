/** True for a usable remote asset URL. Empty strings and seeded example.com stubs are not. */
export function isRealAssetUrl(url: string | null | undefined): url is string {
  return Boolean(url) && !url!.includes("example.com");
}
