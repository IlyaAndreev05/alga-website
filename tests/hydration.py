"""Run against a Next.js development server: python3 tests/hydration.py http://localhost:3000."""
import shutil
import sys

from playwright.sync_api import sync_playwright


INIT = """({selector, attribute}) => {
  window.__hydrationErrors = [];
  const original = console.error;
  console.error = (...args) => {
    window.__hydrationErrors.push(args.map(String).join(' '));
    original.apply(console, args);
  };
  if (selector) {
    const observer = new MutationObserver(() => {
      const node = document.querySelector(selector);
      if (node) {
        node.setAttribute(attribute, 'true');
        observer.disconnect();
      }
    });
    observer.observe(document, {childList: true, subtree: true});
  }
}"""


def run_case(browser, base, selector, attribute):
    context = browser.new_context()
    page = context.new_page()
    # Install before navigation so the mutation precedes React hydration.
    import json
    page.add_init_script(f"({INIT})({json.dumps({'selector': selector, 'attribute': attribute})})")
    page.goto(base, wait_until='networkidle')
    errors = page.evaluate('window.__hydrationErrors')
    value = page.locator(selector).get_attribute(attribute) if selector else None
    context.close()
    return errors, value


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    base = sys.argv[1].rstrip('/') + '/'
    errors, _ = run_case(browser, base, None, None)
    assert not any('hydrated' in error for error in errors), errors
    errors, value = run_case(browser, base, 'body', 'cz-shortcut-listen')
    assert value == 'true', 'External body attribute must be preserved'
    assert not any('hydrated' in error for error in errors), errors
    errors, value = run_case(browser, base, 'main', 'data-hydration-probe')
    assert value == 'true'
    assert any('hydrated' in error and 'data-hydration-probe' in error for error in errors), errors
    browser.close()
