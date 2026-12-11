/** A field's rule: what to fix, or null when the value is fine. */
export type Check<T = string> = (value: T) => string | null;

// Loose on purpose: the backend has the final say, this only catches typos like a missing @ or domain.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD = 8;

export function checkEmail(value: string): string | null {
  if (!value.trim()) return "Enter your email address";
  if (!EMAIL.test(value.trim())) return "Enter an email address like name@kuleuven.be";
  return null;
}

export function checkNewPassword(value: string): string | null {
  if (!value) return "Choose a password";
  if (value.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters`;
  return null;
}

export function required(message: string): Check {
  return (value) => (value ? null : message);
}
