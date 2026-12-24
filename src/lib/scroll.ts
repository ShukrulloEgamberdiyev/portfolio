/** Native scrolling: nothing takes over the wheel or the finger. `headerOffset` keeps a section clear of a fixed header. */
export function scrollToId(id: string, headerOffset = 64) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - headerOffset, behavior: reduce ? 'auto' : 'smooth' });
}

export function onAnchorClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  e.preventDefault();
  scrollToId(id);
  history.replaceState(null, '', `#${id}`);
}
