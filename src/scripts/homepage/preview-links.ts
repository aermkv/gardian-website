import { showToast } from './toast';

/**
 * Links that point to pages which do not exist yet carry data-preview-link.
 * They stay real anchors (keyboard focusable, visible in the tab order) but never navigate:
 * instead a status message explains that the target is not connected in this prototype.
 */
export function initPreviewLinks(root: ParentNode, notice: string): void {
  root.querySelectorAll<HTMLAnchorElement>('[data-preview-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showToast(notice);
    });
  });
}
