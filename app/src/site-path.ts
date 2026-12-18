export const isPages = import.meta.env.VITE_GITHUB_PAGES === "1";

export function publicAsset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, "");
}
