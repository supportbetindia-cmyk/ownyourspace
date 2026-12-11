
export function isTruecallerEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === "https:" &&
      (url.hostname === "truecaller.com" || url.hostname.endsWith(".truecaller.com"))
    );
  } catch {
    return false;
  }
}

/** Keep only a 10-digit Indian mobile, dropping +91 / 91 / spaces / dashes. */
export function normalisePhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const digits = raw.replace(/\D/g, "");
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
}
