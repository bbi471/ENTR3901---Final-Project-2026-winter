export function getSafeRedirectPath(value: string | null, fallback = "/recommendations") {
  if (!value?.startsWith("/")) return fallback;

  try {
    const destination = new URL(value, "https://bookmatch.invalid");
    if (destination.origin !== "https://bookmatch.invalid") return fallback;
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}