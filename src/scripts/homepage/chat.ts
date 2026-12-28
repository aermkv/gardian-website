import { CATEGORY_EVENT, type CategorySelection } from './categories';
import { setText } from '../../lib/product-names';
import { showToast } from './toast';

/**
 * Gardian AI Assistant chat window (interface prototype, AssistantChat.astro). Nothing leaves the page:
 * a message is shown as the visitor's bubble and, after a short "typing" pause, answered locally —
 * no request, no storage, no generated answer. Demo script (agreed with the project owner, 2026-10-28):
 * the first message of a conversation gets the scripted answer drawn in Figma (Shock-Gard text +
 * resource cards), without any "demo" mark (owner's decision); every later message gets the honest
 * "not connected" notice. "New conversation" starts the script again.
 *
 * States (Figma component "Gardian Assistant / Chat", Anton 30.10): minimized (the bar docked
 * bottom-right from page load; it grows on hover — CSS) ⇄ open; a reply that arrives while minimized
 * tints the bar violet (data-unread). The bar's "+" / a click on it opens the window (greeting on an
 * empty conversation); so does any [data-chat-open] control or by the CHAT_OPEN_EVENT that the "Tell us what you ship"
 * fields dispatch with the visitor's text. `?chat=sample` (linked from the demo page) opens it with the
 * conversation drawn in Figma (then the demo answer counts as already shown).
 */
export const CHAT_OPEN_EVENT = 'gardian:chat-open';

export interface ChatOpenDetail {
  message?: string;
  opener?: HTMLElement | null;
  /** Show the Figma sample conversation if the log is still empty. */
  sample?: boolean;
  /** Move focus into the chat input (default true). */
  focus?: boolean;
}

type State = 'open' | 'minimized';

/** Pause before the assistant's notice, so the reply can arrive while the window is minimized. */
const REPLY_DELAY_MS = 900;
const REPLY_DELAY_REDUCED_MS = 300;
/** Minimize: the conversation stays visible while the window shrinks (CSS height transition 0.3s). */
const COLLAPSE_MS = 300;
const SAMPLE_PARAM = 'chat';
const SAMPLE_VALUE = 'sample';

export function initChat(): void {
  const chat = document.querySelector<HTMLElement>('[data-chat]');
  if (!chat) return;
  const q = <T extends Element>(selector: string) => chat.querySelector<T>(selector);
  const log = q<HTMLElement>('[data-chat-log]');
  const body = q<HTMLElement>('[data-chat-body]');
  const header = q<HTMLElement>('[data-chat-header]');
  const form = q<HTMLFormElement>('[data-chat-form]');
  const input = q<HTMLInputElement>('[data-chat-input]');
  const minimizeButton = q<HTMLButtonElement>('[data-chat-minimize]');
  const expandButton = q<HTMLButtonElement>('[data-chat-expand]');
  const menuToggle = q<HTMLButtonElement>('[data-chat-menu-toggle]');
  const menu = q<HTMLElement>('[data-chat-menu]');
  const template = (name: string) => q<HTMLTemplateElement>(`template[data-chat-template="${name}"]`);
  const assistantTemplate = template('assistant');
  const typingTemplate = template('typing');
  if (
    !log || !body || !header || !form || !input || !minimizeButton || !expandButton || !menuToggle ||
    !menu || !assistantTemplate || !typingTemplate
  ) {
    return;
  }

  const data = chat.dataset;
  const notice = data.notice ?? '';
  const previewNotice = data.previewNotice ?? '';
  const suggestions = JSON.parse(data.suggestions ?? '[]') as string[];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let state: State = 'minimized';
  let selected: string[] = [];
  let opener: HTMLElement | null = null;
  let pendingReply: number | undefined;
  let typingGroup: HTMLElement | null = null;
  let collapseTimer: number | undefined;
  /** The scripted Figma answer has been shown in this conversation (first message only). */
  let demoShown = false;

  /* ---------- Messages ---------- */

  const scrollToEnd = () => {
    log.scrollTop = log.scrollHeight;
  };

  const bubble = (author: 'user' | 'assistant', text: string) => {
    const element = document.createElement('p');
    element.className = `chat__bubble chat__bubble--${author}`;
    setText(element, text);
    return element;
  };

  const removeChips = () => log.querySelectorAll('.chat__chips').forEach((chips) => chips.remove());

  const chipsElement = () => {
    const list = document.createElement('div');
    list.className = 'chat__chips';
    suggestions.forEach((text) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chat__chip hover-weight';
      chip.dataset.text = text;
      chip.dataset.chatSuggestion = text;
      setText(chip, text);
      list.append(chip);
    });
    return list;
  };

  /** Assistant turn: author line, bubbles, optional resource cards and the chips. */
  const addAssistant = (texts: string[], extra?: Node) => {
    removeChips();
    const group = (assistantTemplate.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    texts.forEach((text) => group.append(bubble('assistant', text)));
    if (extra) group.append(extra);
    if (suggestions.length > 0) group.append(chipsElement());
    log.append(group);
    scrollToEnd();
  };

  const addUser = (text: string) => {
    log.append(bubble('user', text));
    scrollToEnd();
  };

  const showGreeting = () => addAssistant([data.greeting ?? '']);

  const sampleAnswer = () => template('sample-answer')?.content.textContent ?? '';
  const sampleResources = () => template('sample-resources')?.content.cloneNode(true);

  const showSample = () => {
    addUser(data.sampleUser ?? '');
    addAssistant([sampleAnswer()], sampleResources());
    demoShown = true;
  };

  const cancelReply = () => {
    window.clearTimeout(pendingReply);
    pendingReply = undefined;
    typingGroup?.remove();
    typingGroup = null;
  };

  const deliverReply = () => {
    typingGroup?.remove();
    typingGroup = null;
    pendingReply = undefined;
    if (!demoShown) {
      demoShown = true;
      addAssistant([sampleAnswer()], sampleResources());
    } else {
      const texts = [notice];
      if (selected.length > 0) texts.push(`${data.selectedLabel ?? ''} ${selected.join(' · ')}`);
      addAssistant(texts);
    }
    if (state === 'minimized') {
      chat.dataset.unread = 'true';
      syncState();
    }
  };

  const sendMessage = (text: string) => {
    cancelReply();
    removeChips();
    addUser(text);
    typingGroup = (typingTemplate.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    log.append(typingGroup);
    scrollToEnd();
    pendingReply = window.setTimeout(deliverReply, reducedMotion.matches ? REPLY_DELAY_REDUCED_MS : REPLY_DELAY_MS);
  };

  const newConversation = () => {
    cancelReply();
    log.replaceChildren();
    demoShown = false;
    showGreeting();
    input.value = '';
    input.focus({ preventScroll: true });
  };

  /* ---------- Window state ---------- */

  const closeMenu = (returnFocus = false) => {
    if (menu.hidden) return;
    menu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuToggle.focus();
  };

  const syncState = (): void => {
    chat.dataset.state = state;
    const isOpen = state === 'open';
    const unread = !isOpen && chat.dataset.unread === 'true';
    window.clearTimeout(collapseTimer);
    if (isOpen) body.hidden = false;
    else if (body.hidden === false) {
      collapseTimer = window.setTimeout(() => {
        body.hidden = true;
      }, reducedMotion.matches ? 0 : COLLAPSE_MS);
    }
    // The violet tint is the only "new reply" cue in Figma; screen readers get it in the "+" label.
    const label = expandButton.dataset.label ?? '';
    expandButton.setAttribute('aria-label', unread ? `${label} (${data.newReplyLabel ?? ''})` : label);
    if (!isOpen) closeMenu();
  };

  const open = (detail: ChatOpenDetail = {}) => {
    if (state !== 'open') {
      opener = detail.opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      // Opened from its own bar: Escape / "–" return focus to the "+" button.
      if (opener && (opener === document.body || chat.contains(opener))) opener = null;
      state = 'open';
      chat.dataset.unread = 'false';
      syncState();
      scrollToEnd();
    }
    if (detail.sample && log.childElementCount === 0) showSample();
    if (detail.message) sendMessage(detail.message);
    else if (log.childElementCount === 0) showGreeting();
    if (detail.focus !== false) input.focus({ preventScroll: true });
    else scrollToEnd();
  };

  const expand = () => {
    if (state !== 'minimized') return;
    open();
  };

  const minimize = () => {
    if (state !== 'open') return;
    state = 'minimized';
    syncState();
    // Return focus to whatever opened the chat if it is still on screen, else to the "+" button.
    if (opener && opener.isConnected && opener.getClientRects().length > 0) opener.focus({ preventScroll: true });
    else expandButton.focus({ preventScroll: true });
  };

  /* ---------- Events ---------- */

  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>('[data-chat-open]');
    if (trigger) {
      event.preventDefault();
      open({ opener: trigger.closest('[data-mega-menu]') ? null : trigger });
      return;
    }
    if (!menu.hidden && !target?.closest('[data-chat-menu], [data-chat-menu-toggle]')) closeMenu();
  });

  document.addEventListener(CHAT_OPEN_EVENT, (event) => {
    open((event as CustomEvent<ChatOpenDetail>).detail ?? {});
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === '') {
      input.focus();
      return;
    }
    sendMessage(text);
    input.value = '';
  });

  minimizeButton.addEventListener('click', minimize);
  expandButton.addEventListener('click', (event) => {
    event.stopPropagation();
    expand();
  });
  // The whole minimized bar expands on click (the "+" button is the keyboard control).
  header.addEventListener('click', (event) => {
    if (state === 'minimized' && !(event.target as Element).closest('button')) expand();
  });

  menuToggle.addEventListener('click', () => {
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    menuToggle.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) menu.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  });
  menu.addEventListener('keydown', (event) => {
    const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      items[(index + step + items.length) % items.length]?.focus();
    } else if (event.key === 'Tab') {
      closeMenu();
    }
  });
  chat.querySelector('[data-chat-new]')?.addEventListener('click', () => {
    closeMenu();
    newConversation();
  });

  // Hand-off to a specialist, resource cards: not connected in the prototype (same as preview links).
  chat.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    if (target?.closest('[data-chat-handoff]')) {
      closeMenu();
      showToast(previewNotice);
      return;
    }
    if (target?.closest('[data-chat-preview]')) {
      event.preventDefault();
      showToast(previewNotice);
      return;
    }
    const chip = target?.closest<HTMLElement>('[data-chat-suggestion]');
    if (chip) {
      sendMessage(chip.dataset.chatSuggestion ?? '');
      input.focus({ preventScroll: true });
    }
  });

  chat.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (!menu.hidden) closeMenu(true);
    else minimize();
  });

  document.addEventListener(CATEGORY_EVENT, (event) => {
    selected = (event as CustomEvent<CategorySelection>).detail.titles;
  });

  syncState();
  void chat.offsetHeight;
  chat.dataset.visible = 'true';
  if (new URLSearchParams(window.location.search).get(SAMPLE_PARAM) === SAMPLE_VALUE) {
    open({ sample: true, focus: false });
  }
}
