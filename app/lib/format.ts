/** "06 61 42 69 10" → "212661426910" (Moroccan number in international form). */
export function internationalPhone(phone: string): string {
  return `212${phone.replace(/\s/g, "").slice(1)}`;
}

export function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}
