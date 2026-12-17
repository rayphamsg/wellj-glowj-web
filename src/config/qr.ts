/**
 * Bottle-label QR redirect.
 *
 * The label QR always contains the fixed address https://drinkglowj.com/qr.
 * To send scans somewhere else, change ONLY the addresses below: no reprint is needed.
 * The redirect is a temporary one (302) on purpose, so phones and browsers never
 * remember an old destination.
 *
 * Optional per-lot labels can print https://drinkglowj.com/qr/<lot> (e.g. "lot-202701").
 * A lot without its own entry below uses `default`, so a printed code never leads to a 404.
 */
export const qrRedirects: {
  default: string;
  lots: Readonly<Record<string, string>>;
} = {
  default: "https://drinkglowj.com/?utm_source=qr_label&utm_medium=qr&utm_campaign=glowj_bottle",
  lots: {
    // "lot-202701": "https://drinkglowj.com/?utm_source=qr_label&utm_medium=qr&utm_campaign=glowj_bottle&utm_content=lot-202701",
  },
};

/** Only these hosts may be a QR destination (checked by tests). */
export const QR_ALLOWED_HOSTS = ["drinkglowj.com"] as const;
