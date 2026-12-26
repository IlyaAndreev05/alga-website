from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import shutil
import sys

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
base = sys.argv[1].rstrip('/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    page = browser.new_page()
    page.goto(base + '/', wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    tree = page.locator('body > header button[aria-pressed]')
    bulbs = page.locator('header [data-lit=true] i')
    expect(tree).to_have_attribute('aria-pressed', 'false')
    expect(bulbs).to_have_count(0)
    for w in [320, 350, 375, 390, 401, 768, 1001, 1151, 1440]:
        page.set_viewport_size(dict(width=w, height=960))
        print(w, page.locator('body > header > .wrap').evaluate("""m => [m.scrollWidth-m.clientWidth,
              m.getBoundingClientRect().right-m.lastElementChild.getBoundingClientRect().right]"""))
        background = page.locator('body > header > .wrap').evaluate("e => getComputedStyle(e).backgroundColor")
        tree.click()
        expect(bulbs).to_have_count(24)
        assert page.locator('body > header > .wrap').evaluate("e => getComputedStyle(e).backgroundColor") == background
        if w == 1440:
            colors = bulbs.evaluate_all("els => els.map(e=>getComputedStyle(e).color)")
            assert len(set(colors)) > 3
            page.wait_for_timeout(450)
            assert colors != bulbs.evaluate_all("els => els.map(e=>getComputedStyle(e).color)")
        if w in [1440,390]:
            page.mouse.move(1,1)
            page.wait_for_timeout(1820)
            page.screenshot(path=out / f'lights-{w}.png')
        tree.press('Space')
        expect(bulbs).to_have_count(0)
    tree.click()
    page.goto(base + '/blog/')
    expect(bulbs).to_have_count(24)
    tree.click()
    page.reload()
    expect(tree).to_have_attribute('aria-pressed', 'false')
    expect(bulbs).to_have_count(0)
    browser.close()
