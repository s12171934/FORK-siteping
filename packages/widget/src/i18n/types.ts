/** All translatable string keys used by the widget. */
export interface Translations {
  // Status labels
  "panel.statusOpen": string;
  "panel.statusResolved": string;
  "panel.statusInProgress": string;
  "panel.statusWontFix": string;

  // Feedback type labels (UI display only)
  "type.question": string;
  "type.change": string;
  "type.bug": string;
  "type.other": string;

  // Annotate action
  "fab.annotate": string;

  // Annotator
  "annotator.instruction": string;
  "annotator.instantInstruction": string;
  "annotator.touchInstruction": string;
  "annotator.cancel": string;

  // Popup (annotation form)
  "popup.placeholder": string;
  "popup.textareaAria": string;
  "popup.submitHintMac": string;
  "popup.submitHintOther": string;
  "popup.ariaLabel": string;
  "popup.cancel": string;
  "popup.submit": string;

  // Identity modal
  "identity.title": string;
  "identity.nameLabel": string;
  "identity.namePlaceholder": string;
  "identity.emailLabel": string;
  "identity.emailPlaceholder": string;
  "identity.cancel": string;
  "identity.submit": string;

  // Markers
  "marker.approximate": string;
  "marker.aria": string;
  "marker.count": string;

  // Accessibility — screen reader announcements
  "feedback.sent.confirmation": string;
  "feedback.error.message": string;
}

/** Every valid key of `Translations` as a string-literal union. */
export type TranslationKey = keyof Translations;

/** A translate function that returns the string for a given key. */
export type TFunction = (key: TranslationKey) => string;
