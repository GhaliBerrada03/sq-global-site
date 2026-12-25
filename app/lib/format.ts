export function internationalPhone(phone) {
  return `212${phone.replace(/\s/g, "").slice(1)}`;
}

export function padNumber(value) {
  return String(value).padStart(2, "0");
}
