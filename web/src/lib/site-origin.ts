type Environment = Record<string, string | undefined>;

function normalizeOrigin(value: string): string {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const parsed = new URL(withScheme);
  if (
    parsed.protocol !== "https:" &&
    parsed.hostname !== "localhost" &&
    parsed.hostname !== "127.0.0.1"
  ) {
    throw new Error("The auth redirect origin must use HTTPS.");
  }
  return parsed.origin;
}

export function resolveSiteOrigin(env: Environment = process.env): string {
  if (env.VERCEL_ENV === "preview") {
    if (!env.VERCEL_URL) {
      throw new Error("VERCEL_URL is missing for this Vercel preview.");
    }
    return normalizeOrigin(env.VERCEL_URL);
  }

  if (env.VERCEL_ENV === "production") {
    const productionDomain =
      env.NEXT_PUBLIC_SITE_URL ?? env.VERCEL_PROJECT_PRODUCTION_URL;
    if (!productionDomain) {
      throw new Error("Set NEXT_PUBLIC_SITE_URL for production auth redirects.");
    }
    return normalizeOrigin(productionDomain);
  }

  if (env.NEXT_PUBLIC_SITE_URL) {
    return normalizeOrigin(env.NEXT_PUBLIC_SITE_URL);
  }

  if (env.VERCEL === "1") {
    if (!env.VERCEL_URL) {
      throw new Error("VERCEL_URL is missing from the Vercel environment.");
    }
    return normalizeOrigin(env.VERCEL_URL);
  }

  return "http://localhost:3000";
}

export function authConfirmationUrl(env: Environment = process.env): string {
  return new URL("/auth/confirm", resolveSiteOrigin(env)).toString();
}
