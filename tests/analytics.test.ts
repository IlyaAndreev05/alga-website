import { expect, it } from 'vitest';
import { analytics } from '@/config/analytics';
import { clearPastChoice, saveChoice } from '@/lib/metrics';

it('clears a past decision without enabling analytics or resetting unrelated preferences', () => {
  localStorage.setItem(analytics.storageKey, 'past');
  localStorage.setItem('_ym_uid', 'old');
  sessionStorage.setItem('alga:garland', '1');
  document.cookie = '_ym_uid=old; Path=/';
  try {
    expect(saveChoice(true)).toBe('disabled');
    expect(localStorage.getItem(analytics.storageKey)).toBe('past');
    expect(clearPastChoice()).toBe(true);
    expect(localStorage.getItem(analytics.storageKey)).toBeNull();
    expect(localStorage.getItem('_ym_uid')).toBeNull();
    expect(document.cookie).not.toContain('_ym_uid=');
    expect(sessionStorage.getItem('alga:garland')).toBe('1');
  } finally {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie = '_ym_uid=; Max-Age=0; Path=/';
  }
});
