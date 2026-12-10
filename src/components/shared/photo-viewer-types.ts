export type ViewerPhoto = {
  src: string;
  alt: string;
  /** Optional label shown as the caption title (e.g. "Decks"). */
  category?: string;
  /** Real pixel size. When omitted, looked up in IMAGE_DIMENSIONS by src; if unknown, left off the slide. */
  width?: number;
  height?: number;
};

/** True only for an unmodified primary-button click; Cmd/Ctrl/Shift/Alt and middle-click keep the browser's default (new tab/window). */
export function isPlainPrimaryClick(e: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
