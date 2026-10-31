import { CHAT_OPEN_EVENT, type ChatOpenDetail } from './chat';

/**
 * Site mega menu (Figma Desktop - 15). Opened by the header nav buttons on desktop and by the
 * hamburger on mobile ([data-menu-trigger], aria-controls="site-menu"). Non-modal disclosure:
 * closes on Escape, on the close button, on a click outside, when focus leaves it, and when a
 * control inside opens the assistant chat. The "Tell us what you ship" field sends its text into the
 * chat (like the field on the page) and closes the menu; an empty submit just keeps focus in the field.
 */
export function initMenu(root: ParentNode): void {
  const menu = root.querySelector<HTMLElement>('[data-mega-menu]');
  const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-menu-trigger]'));
  if (!menu || triggers.length === 0) return;
  const closeButton = menu.querySelector<HTMLButtonElement>('[data-mega-close]');
  let activeTrigger: HTMLButtonElement | null = null;

  const isOpen = () => menu.dataset.open === 'true';

  const syncTriggers = (open: boolean) => {
    triggers.forEach((trigger) => {
      trigger.setAttribute('aria-expanded', String(open));
      const label = open ? trigger.dataset.labelClose : trigger.dataset.labelOpen;
      if (label) trigger.setAttribute('aria-label', label);
    });
  };

  const firstFocusable = () =>
    menu.querySelector<HTMLElement>('.mega__columns a, .mega__columns button') ?? closeButton;

  const open = (trigger: HTMLButtonElement) => {
    activeTrigger = trigger;
    menu.hidden = false;
    void menu.offsetHeight;
    menu.dataset.open = 'true';
    syncTriggers(true);
    firstFocusable()?.focus({ preventScroll: true });
  };

  const close = (restoreFocus: boolean) => {
    if (!isOpen()) return;
    menu.dataset.open = 'false';
    syncTriggers(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      if (menu.dataset.open !== 'true') menu.hidden = true;
    };
    if (reduced) finish();
    else window.setTimeout(finish, 220);
    if (restoreFocus && activeTrigger && activeTrigger.getClientRects().length > 0) {
      activeTrigger.focus({ preventScroll: true });
    }
    activeTrigger = null;
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      if (isOpen()) close(true);
      else open(trigger);
    });
  });

  closeButton?.addEventListener('click', () => close(true));

  menu.addEventListener('click', (event) => {
    const target = event.target as Element;
    // The chat takes focus itself; the home link just scrolls to the top.
    if (target.closest('[data-chat-open], [data-mega-home]')) close(false);
  });

  const ask = menu.querySelector<HTMLFormElement>('[data-mega-ask]');
  const askInput = ask?.querySelector<HTMLTextAreaElement>('[data-mega-ask-input]');
  ask?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!askInput) return;
    const message = askInput.value.trim();
    if (message === '') {
      askInput.focus();
      return;
    }
    askInput.value = '';
    close(false);
    document.dispatchEvent(new CustomEvent<ChatOpenDetail>(CHAT_OPEN_EVENT, { detail: { message, opener: null } }));
  });
  // Two-row field for the wrapped placeholder, but a one-line message: Enter sends instead of a new line.
  askInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      ask?.requestSubmit();
    }
  });

  menu.addEventListener('focusout', (event) => {
    const next = event.relatedTarget as Node | null;
    if (next && !menu.contains(next) && !triggers.some((trigger) => trigger.contains(next))) close(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) close(true);
  });

  document.addEventListener('click', (event) => {
    if (isOpen() && !menu.contains(event.target as Node)) close(false);
  });

  window.matchMedia('(min-width: 1024px)').addEventListener('change', () => close(false));
}
