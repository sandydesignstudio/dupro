const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prepends NEXT_PUBLIC_BASE_PATH for static exports hosted under a subpath (e.g. GitHub Pages). */
export default function imageLoader({ src }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  return `${basePath}${src.startsWith("/") ? src : `/${src}`}`;
}
