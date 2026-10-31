/**
 * "Tell us what you ship" field states (InputGlow.astro): marks each .ig-host with data-filled while its
 * input / textarea holds text, which switches the glow to the Figma "typing" variant. Submit handlers
 * clear the value without an input event, so the state is re-read after every submit as well.
 */
export function initInputGlow(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('.ig-host').forEach((host) => {
    const field = host.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    if (!field) return;
    const sync = () => {
      host.dataset.filled = String(field.value.trim() !== '');
    };
    field.addEventListener('input', sync);
    field.form?.addEventListener('submit', () => window.setTimeout(sync, 0));
    sync();
  });
}
