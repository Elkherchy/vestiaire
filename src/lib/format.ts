export const euros = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export const nombreFr = (n: number, decimales = 1) =>
  n.toLocaleString("fr-FR", { maximumFractionDigits: decimales });

export const dateFr = (iso: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(iso).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", ...options });

/** « 2026-12-05T23:00:00.000Z » → « 6 décembre » (fin de la promotion à minuit, heure de Paris). */
export const finPromoFr = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
};

export const capitaliser = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
