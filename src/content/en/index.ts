import type { Dictionary } from "../types";

/**
 * Stage 1 Coming Soon copy (English), written natively. Headline, support,
 * category, field and CTA are approved. The consent notice and the
 * success/error messages are DRAFT microcopy, not yet approved: replace them
 * when the final wording is provided (and add a new consent version; see
 * src/lib/lead-capture/consent.ts).
 *
 * Functional messaging says "electrolytes", never "minerals".
 */
export const en: Dictionary = {
  meta: {
    title: "GlowJ — Natural electrolyte hydration for active women",
    description: "Natural electrolyte hydration for active women. Hydrate your glow. Coming soon.",
  },
  header: { languageSwitchLabel: "Tiếng Việt" },
  home: {
    eyebrow: "COMING SOON",
    headline: "Hydrate Your Glow.",
    headlineAccent: "Glow.",
    headlineLines: { wide: ["Hydrate", "Your Glow."], narrow: ["Hydrate", "Your", "Glow."] },
    support: {
      moments: ["A busy day.", "A pickleball match.", "A workout.", "An afternoon in the heat."],
      body: "Your body loses more water and electrolytes than you notice. GlowJ helps you replenish in a more natural way — so you can stay fresh and radiant.",
    },
    category: "Natural electrolyte hydration for active women.",
    // Optional Zalo step after a successful signup (structure from the working IronJ flow). English is a working equivalent of the Vietnamese brief.
    zalo: {
      title: "Connect Zalo",
      optional: "Optional",
      open: "Open Zalo",
      scanHint: "Follow GlowJ on Zalo for launch news and first offers.",
      qrAlt: "QR code to open GlowJ on Zalo",
    },
  },
  signup: {
    label: "Your Zalo number",
    submitLabel: "Tell me when GlowJ launches",
    // DRAFT, not approved.
    consentNotice: "By submitting your Zalo number, you agree to be contacted by GlowJ about the launch.",
    // Confirmation from the approved after-submit flow (shown in capitals).
    successMessage: "You’re on the list.",
    // DRAFT, not approved (option A of three offered to the founder). Must match the consent notice above.
    successNote: "We’ll message you when GlowJ launches.",
    // DRAFT, not approved.
    share: { label: "Share GlowJ", copied: "Link copied", title: "GlowJ", text: "Hydrate Your Glow. GlowJ is coming soon." },
    errorMessages: {
      // DRAFT, not approved.
      invalid: "That Zalo number doesn't look right. Please check it and try again.",
      // DRAFT, not approved.
      unavailable: "We couldn't send that just now. Please try again in a few minutes.",
    },
  },
};
