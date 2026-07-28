const SECTION_HREF = /^#[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PHONE_HREF = /^tel:\+?[0-9(). -]{7,}$/i;
const SMS_HREF = /^sms:\+?[0-9(). -]{7,}(?:\?[^#\s]*)?$/i;
const MAILTO_HREF =
  /^mailto:[^?@\s]+@[^?@\s]+\.[^?@\s]+(?:\?[^#\s]*)?$/i;

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      ["http:", "https:"].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function isSafeLocalPath(value: string): boolean {
  if (
    !value.startsWith("/") ||
    value.includes("\\") ||
    value.includes("?") ||
    value.includes("#")
  ) {
    return false;
  }
  const segments = value.slice(1).split("/");
  return (
    segments.length > 1 &&
    segments.every(
      (segment) =>
        Boolean(segment) &&
        segment !== "." &&
        segment !== ".." &&
        /^[a-zA-Z0-9_.-]+$/.test(segment),
    )
  );
}

export function isSafeActionHref(value: string): boolean {
  return (
    SECTION_HREF.test(value) ||
    PHONE_HREF.test(value) ||
    SMS_HREF.test(value) ||
    MAILTO_HREF.test(value) ||
    isSafeLocalPath(value) ||
    isSafeHttpUrl(value)
  );
}

export function isExternalHref(value: string): boolean {
  return isSafeHttpUrl(value);
}

export function buildMailtoHref(
  recipient: string,
  subject: string,
  fields: Readonly<Record<string, string>>,
): string {
  const body = Object.entries(fields)
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join("\n");
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
