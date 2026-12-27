"""Run against a local dev server with NEXT_PUBLIC_LEADS_ENABLED=1 and a consent version.

Example: python3 tests/hero_mobile_validation.py http://127.0.0.1:3100/
"""
import shutil
import sys

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip('/') + '/'
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))


def assert_unclipped(locator):
    result = locator.evaluate('''element => {
      const rect = element.getBoundingClientRect();
      const issues = [];
      if (!rect.width || !rect.height) issues.push('empty bounds');
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        const bounds = parent.getBoundingClientRect();
        if (/(hidden|clip|auto|scroll)/.test(style.overflowX) &&
            (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)) issues.push('horizontal clipping');
        if (/(hidden|clip|auto|scroll)/.test(style.overflowY) &&
            (rect.top < bounds.top - 1 || rect.bottom > bounds.bottom + 1)) issues.push('vertical clipping');
      }
      if (rect.left < -1 || rect.right > innerWidth + 1) issues.push('outside viewport horizontally');
      return {text: element.textContent, rect: rect.toJSON(), issues};
    }''')
    assert not result['issues'], result
    locator.scroll_into_view_if_needed()
    assert locator.is_visible(), result
    # Verify an overlapping element does not cover the middle of the control/message.
    assert locator.evaluate('''element => {
      const r = element.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return top && (top === element || element.contains(top));
    }'''), result


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    for width in (320, 390):
        page = browser.new_page(viewport={'width': width, 'height': 800})
        page.goto(base, wait_until='networkidle')
        form = page.locator('#s01 form')
        button = form.locator('button[type=submit]')
        expect(button, 'Start the server with leads enabled and a valid consent version').to_be_enabled(timeout=60000)
        assert_unclipped(form.locator('input[name=contact]'))
        assert_unclipped(form.locator('input[name=consent]'))
        assert_unclipped(button)
        button.click()
        errors = page.locator('#hero-contact .form-field-error')
        expect(errors).to_have_count(2)
        assert form.locator('.form-field-error').count() == 0
        for field in ('contact', 'consent'):
            control = form.locator(f'input[name={field}]')
            error_id = control.get_attribute('aria-describedby')
            assert error_id
            assert_unclipped(errors.and_(page.locator(f'[id="{error_id}"]')))
        assert_unclipped(button)
        caption = page.locator('#s01 [data-intro] p').bounding_box()
        assert caption['y'] + caption['height'] <= form.bounding_box()['y']
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.close()
    browser.close()
print('Мобильная форма: 320/390 px, пустая форма и ошибки видимы')
