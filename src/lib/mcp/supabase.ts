type RuntimeGlobals = typeof globalThis & {
  Deno?: { env?: { get?: (name: string) => string | undefined } };
  process?: { env?: Record<string, string | undefined> };
};

function runtimeEnv() {
  const runtime = globalThis as RuntimeGlobals;
  return {
    SUPABASE_URL:
      runtime.Deno?.env?.get?.("SUPABASE_URL") ?? runtime.process?.env?.SUPABASE_URL,
    VITE_SUPABASE_URL:
      runtime.Deno?.env?.get?.("VITE_SUPABASE_URL") ?? runtime.process?.env?.VITE_SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY:
      runtime.Deno?.env?.get?.("SUPABASE_PUBLISHABLE_KEY") ?? runtime.process?.env?.SUPABASE_PUBLISHABLE_KEY,
    VITE_SUPABASE_PUBLISHABLE_KEY:
      runtime.Deno?.env?.get?.("VITE_SUPABASE_PUBLISHABLE_KEY") ?? runtime.process?.env?.VITE_SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_PUBLISHABLE_KEYS:
      runtime.Deno?.env?.get?.("SUPABASE_PUBLISHABLE_KEYS") ?? runtime.process?.env?.SUPABASE_PUBLISHABLE_KEYS,
    SUPABASE_ANON_KEY:
      runtime.Deno?.env?.get?.("SUPABASE_ANON_KEY") ?? runtime.process?.env?.SUPABASE_ANON_KEY,
    VITE_SUPABASE_ANON_KEY:
      runtime.Deno?.env?.get?.("VITE_SUPABASE_ANON_KEY") ?? runtime.process?.env?.VITE_SUPABASE_ANON_KEY,
  };
}

export function supabaseProjectUrl(): string {
  const env = runtimeEnv();
  const url = env.SUPABASE_URL?.trim() || env.VITE_SUPABASE_URL?.trim();
  if (!url) throw new Error("SUPABASE_URL (or VITE_SUPABASE_URL) is required");
  return url;
}

export function supabasePublishableKey(): string {
  const env = runtimeEnv();
  const direct =
    env.SUPABASE_PUBLISHABLE_KEY?.trim() || env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (direct) return direct;
  const keyset = env.SUPABASE_PUBLISHABLE_KEYS;
  if (keyset) {
    try {
      const parsed: unknown = JSON.parse(keyset);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const keys = parsed as Record<string, unknown>;
        const key = [keys.default, ...Object.values(keys)]
          .find((v): v is string => typeof v === "string" && v.trim().startsWith("sb_publishable_"))
          ?.trim();
        if (key) return key;
      }
    } catch {
      // fall through to legacy names
    }
  }
  const legacy = env.SUPABASE_ANON_KEY?.trim() || env.VITE_SUPABASE_ANON_KEY?.trim();
  if (legacy) return legacy;
  throw new Error("SUPABASE_PUBLISHABLE_KEY, SUPABASE_PUBLISHABLE_KEYS, or SUPABASE_ANON_KEY is required");
}
