import type { Translations } from "./types.js";

export const ko: Translations = {
  // Status labels
  "panel.statusOpen": "열림",
  "panel.statusResolved": "해결됨",
  "panel.statusInProgress": "진행 중",
  "panel.statusWontFix": "처리 안 함",

  // Feedback type labels
  "type.question": "질문",
  "type.change": "수정 요청",
  "type.bug": "버그",
  "type.other": "기타",

  // Annotate action
  "fab.annotate": "새 주석 만들기",

  // Annotator
  "annotator.instruction":
    "댓글을 남길 영역에 사각형을 그리세요. Enter 키를 누르면 마지막으로 포커스한 요소에 댓글을 남깁니다",
  "annotator.instantInstruction": "클릭한 위치에 댓글을 남깁니다",
  "annotator.touchInstruction": "요소를 탭하거나 드래그해서 영역을 선택하세요",
  "annotator.cancel": "취소",

  // Popup
  "popup.ariaLabel": "피드백 작성",
  "popup.placeholder": "피드백 내용을 입력하세요...",
  "popup.textareaAria": "피드백 내용",
  "popup.submitHintMac": "⌘+Enter로 보내기",
  "popup.submitHintOther": "Ctrl+Enter로 보내기",
  "popup.cancel": "취소",
  "popup.submit": "보내기",

  // Identity modal
  "identity.title": "작성자 정보",
  "identity.nameLabel": "이름",
  "identity.namePlaceholder": "이름",
  "identity.emailLabel": "이메일",
  "identity.emailPlaceholder": "you@example.com",
  "identity.cancel": "취소",
  "identity.submit": "계속",

  // Markers
  "marker.approximate": "대략적인 위치 (신뢰도: {confidence}%)",
  "marker.aria": "피드백 #{number}: {type}, {status} — {message}",
  "marker.count": "피드백 마커 {count}개 표시 중",

  // Accessibility — screen reader announcements
  "feedback.sent.confirmation": "피드백을 보냈습니다",
  "feedback.error.message": "피드백을 보내지 못했습니다",
};
