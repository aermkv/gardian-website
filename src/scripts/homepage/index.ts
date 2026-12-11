import { initAccordions } from './accordion';
import { initAssistant } from './assistant';
import { initCategories } from './categories';
import { initChat } from './chat';
import { initInputGlow } from './input-glow';
import { initMenu } from './menu';
import { initPinnedNav } from './pinned-nav';
import { initPreviewLinks } from './preview-links';
import { initProducts3d } from './products-3d';
import { initScrollFx } from './scroll-fx';
import { initScrollSteps } from './scroll-steps';

export function initHomepage(): void {
  const root = document.querySelector<HTMLElement>('[data-homepage]');
  if (!root) return;
  initMenu(root);
  initAccordions(root);
  initProducts3d(root);
  initCategories(root);
  initAssistant(root);
  initInputGlow(root);
  initChat();
  initPreviewLinks(root, root.dataset.previewNotice ?? '');
  initScrollFx(root);
  initPinnedNav(root);
  initScrollSteps(root);
}

initHomepage();
