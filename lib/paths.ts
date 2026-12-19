/** Next Link adds basePath automatically. Native links and public media need it explicitly. */
export function publicPath(path: string) {
  return (process.env.NEXT_PUBLIC_BASE_PATH || '') + path;
}
