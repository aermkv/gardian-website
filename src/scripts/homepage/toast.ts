/** Small shared status toast for preview-only interactions (no network, no storage). */
let toast: HTMLElement | null = null;
let hideTimer: number | undefined;

function ensureToast(): HTMLElement {
  if (toast) return toast;
  toast = document.createElement('div');
  toast.className = 'preview-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.append(toast);
  return toast;
}

export function showToast(message: string, durationMs = 3200): void {
  const element = ensureToast();
  element.textContent = message;
  element.dataset.visible = 'true';
  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    element.dataset.visible = 'false';
  }, durationMs);
}
