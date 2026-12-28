/**
 * Videos page (Anton 2026-12-23): the product filter, the muted preview while the pointer rests on a film, and the
 * theater. Without JavaScript every film is a link to Vimeo.
 */
import { setText } from '../lib/product-names';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function player(id: string, params: string, title: string): HTMLIFrameElement {
  const frame = document.createElement('iframe');
  frame.src = `https://player.vimeo.com/video/${id}?dnt=1&${params}`;
  frame.title = title;
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
  return frame;
}

export function initVideos(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-video-grid] > li'));
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-video-filters] [data-filter]'));
  const status = document.querySelector<HTMLElement>('[data-video-status]');
  const theater = document.querySelector<HTMLDialogElement>('[data-video-theater]');
  if (!theater || !buttons.length) return;
  let filter = 'all';

  const setHash = (hash: string) => history.replaceState(history.state, '', hash ? `#${hash}` : location.pathname + location.search);

  // ---- filter: the cards that stay glide to their new places, the ones that join fade in
  const show = (id: string, animate = true) => {
    filter = id;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    const before = new Map(items.filter((li) => !li.hidden).map((li) => [li, li.getBoundingClientRect()]));
    items.forEach((li) => (li.hidden = id !== 'all' && !li.dataset.products?.split(' ').includes(id)));
    const visible = items.filter((li) => !li.hidden);
    if (status) status.textContent = (status.dataset.videoStatus ?? '').replace('{n}', String(visible.length));
    if (!animate || reduced()) return;
    visible.forEach((li, i) => {
      const from = before.get(li);
      const to = li.getBoundingClientRect();
      const timing = { duration: 550, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' as const };
      if (from) {
        const [dx, dy] = [from.left - to.left, from.top - to.top];
        if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], timing);
      } else {
        li.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { ...timing, delay: Math.min(i, 8) * 40 });
      }
    });
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.filter ?? 'all';
      show(id);
      setHash(id === 'all' ? '' : id);
      // far down the list, a shorter list would end above the screen: back to its first row
      const library = document.getElementById('library');
      if (library && library.getBoundingClientRect().top < -200) library.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    }),
  );

  // ---- theater
  const films = JSON.parse(theater.querySelector('[data-theater-films]')?.textContent ?? '{}') as Record<string, { title: string; text: string; product: string }>;
  const q = <T extends HTMLElement>(name: string) => theater.querySelector<T>(`[data-theater-${name}]`)!;
  let current = '';
  const open = (id: string) => {
    const film = films[id];
    if (!film) return;
    current = id;
    setText(q('product'), film.product);
    setText(q('title'), film.title);
    setText(q('text'), film.text);
    q<HTMLAnchorElement>('link').href = `https://vimeo.com/${id}`;
    q('screen').replaceChildren(player(id, 'autoplay=1&title=0&byline=0&portrait=0', film.title));
    if (!theater.open) {
      theater.showModal();
      document.documentElement.style.overflow = 'hidden';
    }
    setHash(`video-${id}`);
  };
  theater.addEventListener('close', () => {
    q('screen').replaceChildren(); // stops the film
    document.documentElement.style.overflow = '';
    setHash(filter === 'all' ? '' : filter);
  });
  q('close').addEventListener('click', () => theater.close());
  theater.addEventListener('click', (e) => {
    if (e.target === theater) theater.close();
  });
  const step = (by: number) => {
    const list = items.filter((li) => !li.hidden).map((li) => li.querySelector<HTMLElement>('[data-video]')?.dataset.video ?? '');
    open(list[(list.indexOf(current) + by + list.length) % list.length] ?? '');
  };
  theater.querySelectorAll<HTMLElement>('[data-theater-step]').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.theaterStep))));
  theater.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  document.querySelectorAll<HTMLAnchorElement>('a[data-video]').forEach((card) => {
    const id = card.dataset.video ?? '';
    card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      stop();
      open(id);
    });

    // ---- preview: muted, one at a time, once the pointer has rested on the film for a moment
    const media = card.querySelector<HTMLElement>('[data-preview]');
    let wait = 0;
    let frame: HTMLIFrameElement | undefined;
    const stop = () => {
      clearTimeout(wait);
      frame?.remove();
      frame = undefined;
    };
    if (!media || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    card.addEventListener('pointerenter', () => {
      if (reduced()) return;
      wait = window.setTimeout(() => {
        const f = player(id, 'background=1&muted=1', '');
        f.tabIndex = -1;
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = 'opacity:0;pointer-events:none;transition:opacity .5s ease';
        // shown only once the film really plays, so a slow or refused player never covers the still
        const playing = (e: MessageEvent) => {
          if (e.source !== f.contentWindow || e.origin !== 'https://player.vimeo.com') return;
          const data = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
          if (data.includes('"ready"')) f.contentWindow?.postMessage(JSON.stringify({ method: 'addEventListener', value: 'timeupdate' }), 'https://player.vimeo.com');
          if (data.includes('"timeupdate"')) {
            f.style.opacity = '1';
            window.removeEventListener('message', playing);
          }
        };
        window.addEventListener('message', playing);
        frame = f;
        media.append(f);
      }, 450);
    });
    card.addEventListener('pointerleave', stop);
  });

  // ---- the address: a filter or a film
  const fromHash = () => {
    const hash = location.hash.slice(1);
    if (buttons.some((b) => b.dataset.filter === hash)) {
      show(hash, false);
      document.getElementById('library')?.scrollIntoView();
    } else if (hash.startsWith('video-')) open(hash.slice(6));
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
}
