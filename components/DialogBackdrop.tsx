'use client';

import { useEffect } from 'react';

export default function DialogBackdrop() {
  useEffect(() => {
    let pressed: HTMLDialogElement | null = null;
    function outside(event: MouseEvent) {
      const dialog = event.target;
      if (!(dialog instanceof HTMLDialogElement) || !dialog.open) return null;
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
        ? dialog
        : null;
    }
    function start(event: PointerEvent) {
      pressed = outside(event);
    }
    function close(event: MouseEvent) {
      if (pressed && pressed === outside(event)) pressed.close();
      pressed = null;
    }
    document.addEventListener('pointerdown', start, true);
    document.addEventListener('click', close, true);
    return () => {
      document.removeEventListener('pointerdown', start, true);
      document.removeEventListener('click', close, true);
    };
  }, []);
  return null;
}
