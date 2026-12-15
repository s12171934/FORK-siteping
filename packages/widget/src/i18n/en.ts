import type { Translations } from "./types.js";

export const en: Translations = {
  // Status labels
  "panel.statusOpen": "Open",
  "panel.statusResolved": "Resolved",
  "panel.statusInProgress": "In progress",
  "panel.statusWontFix": "Won't fix",

  // Feedback type labels
  "type.question": "Question",
  "type.change": "Change",
  "type.bug": "Bug",
  "type.other": "Other",

  // Annotate action
  "fab.annotate": "Create new annotation",

  // Annotator
  "annotator.instruction":
    "Draw a rectangle on the area to comment — or press Enter to comment on the last focused element",
  "annotator.instantInstruction": "Comment on the clicked spot",
  "annotator.touchInstruction": "Tap an element or drag to select an area",
  "annotator.cancel": "Cancel",

  // Popup
  "popup.ariaLabel": "Feedback form",
  "popup.placeholder": "Describe your feedback...",
  "popup.textareaAria": "Feedback message",
  "popup.submitHintMac": "\u2318+Enter to send",
  "popup.submitHintOther": "Ctrl+Enter to send",
  "popup.cancel": "Cancel",
  "popup.submit": "Send",

  // Identity modal
  "identity.title": "Identify yourself",
  "identity.nameLabel": "Name",
  "identity.namePlaceholder": "Your name",
  "identity.emailLabel": "Email",
  "identity.emailPlaceholder": "your@email.com",
  "identity.cancel": "Cancel",
  "identity.submit": "Continue",

  // Markers
  "marker.approximate": "Approximate position (confidence: {confidence}%)",
  "marker.aria": "Feedback #{number}: {type}, {status} — {message}",
  "marker.count": "Feedback markers shown: {count}",

  // Accessibility — screen reader announcements
  "feedback.sent.confirmation": "Feedback sent successfully",
  "feedback.error.message": "Failed to send feedback",
};
