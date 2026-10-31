import { CATEGORY_EVENT, type CategorySelection } from './categories';
import { CHAT_OPEN_EVENT, type ChatOpenDetail } from './chat';

/**
 * "Tell us what you ship" field. Submitting never leaves the page: the text moves into the assistant
 * chat window (chat.ts), which answers with an honest "not connected" notice. An empty submit only
 * asks for text; the selected category tiles are echoed as a local status line.
 */
export function initAssistant(root: ParentNode): void {
  const form = root.querySelector<HTMLFormElement>('[data-assistant]');
  if (!form) return;
  const input = form.querySelector<HTMLInputElement>('[data-assistant-input]');
  const status = form.querySelector<HTMLElement>('[data-assistant-status]');
  if (!input || !status) return;

  const { emptyNotice = '', selectedLabel = '' } = form.dataset;
  let selected: string[] = [];

  const renderSelection = () => {
    status.textContent = selected.length > 0 ? `${selectedLabel} ${selected.join(' · ')}` : '';
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (message === '') {
      status.textContent = emptyNotice;
      input.focus();
      return;
    }
    input.value = '';
    renderSelection();
    document.dispatchEvent(
      new CustomEvent<ChatOpenDetail>(CHAT_OPEN_EVENT, { detail: { message, opener: input } }),
    );
  });

  document.addEventListener(CATEGORY_EVENT, (event) => {
    selected = (event as CustomEvent<CategorySelection>).detail.titles;
    renderSelection();
  });
}
