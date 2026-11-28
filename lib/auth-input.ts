export function authEmail(value: FormDataEntryValue | null) {
  const email = String(value ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  return email;
}
export function authPassword(value: FormDataEntryValue | null, registration = false) {
  if (typeof value !== "string" || value.length > 128 || value.length < (registration ? 12 : 1)) throw new Error(registration ? "Choose a password of 12–128 characters." : "Enter your password.");
  return value;
}
export function authOrigin(env: Record<string, string | undefined> = process.env) {
  if (env.VERCEL === "1" && !env.HUDDLE_SITE_URL) throw new Error("Set Huddle’s canonical application URL before enabling sign-in.");
  const site = new URL(env.HUDDLE_SITE_URL ?? "http://localhost:3000");
  if ((env.VERCEL === "1" && site.protocol !== "https:") || !["https:", "http:"].includes(site.protocol) || (site.protocol !== "https:" && !["localhost","127.0.0.1"].includes(site.hostname)) || site.username || site.password) throw new Error("Sign-in is not configured yet.");
  return site.origin;
}
