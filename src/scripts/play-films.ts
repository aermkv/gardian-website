/** Muted hero films ([data-film]) play while they are on screen; with reduced motion they stay on their first frame. */
export function playFilms(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLVideoElement>('video[data-film]').forEach((film) => {
    film.muted = true;
    new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting) film.play().catch(() => {});
      else film.pause();
    }).observe(film);
  });
}
