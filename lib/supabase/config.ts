// A malformed URL would make the Supabase client throw on every request, so treat it as not configured.
const validUrl = (value: string | undefined) => {
  try {
    // Tolerate stray whitespace or quotes copied into the hosting panel's value.
    const url = new URL((value ?? "").trim().replace(/^["']|["']$/g, ""));
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
};

export function config() {
  const url = validUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim().replace(/^["']|["']$/g, "");
  return url && key ? { url, key } : null;
}
