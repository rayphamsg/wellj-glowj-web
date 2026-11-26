/** Shape of the signup form copy. Both languages must provide every key. */
export type SignupCopy = {
  /** Visible field label. There is deliberately no placeholder. */
  label: string;
  submitLabel: string;
  /** Short consent/privacy notice next to the button. Its version lives in src/lib/lead-capture/consent.ts. */
  consentNotice: string;
  successMessage: string;
  /** One line under the confirmation: what happens next. Must match the consent notice (founder and legal review before live). */
  successNote: string;
  /** The share-the-page button. It only shares the page's own link. */
  share: {
    /** Button text. */
    label: string;
    /** Shown after the link was copied (desktop). */
    copied: string;
    /** Title passed to the phone's share sheet. */
    title: string;
    /** Message passed to the phone's share sheet, next to the link. */
    text: string;
  };
  errorMessages: {
    invalid: string;
    unavailable: string;
  };
};
