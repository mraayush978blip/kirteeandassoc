import { useEffect } from 'react';

let locks = 0;
let restore: (() => void) | null = null;

function lock() {
  if (locks++ > 0) return;
  const root = document.documentElement;
  const body = document.body;
  const previous = { root: root.style.overflow, body: body.style.overflow, pad: body.style.paddingRight };
  // Keep the page from shifting sideways when the scrollbar disappears
  const scrollbar = window.innerWidth - root.clientWidth;
  // The page scrolls on <html> (it has its own overflow rule), so both must be locked
  root.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  restore = () => {
    root.style.overflow = previous.root;
    body.style.overflow = previous.body;
    body.style.paddingRight = previous.pad;
  };
}

function unlock() {
  if (--locks > 0) return;
  restore?.();
  restore = null;
}

/** Stops the page behind a popup or menu from scrolling while `active` is true. */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    lock();
    return unlock;
  }, [active]);
}
