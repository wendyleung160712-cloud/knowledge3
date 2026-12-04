/** 适配 GitHub Pages 子路径（BASE_URL 形如 /knowledge3/） */
export function assetUrl(path: string): string {
  const trimmed = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${trimmed}`;
}

/** 刘晓艳行动网页目录 pathname，须与 iframe 内 learning.js 一致 */
export function liuxiaoyanDirPath(): string {
  return assetUrl('liuxiaoyan-action/');
}
