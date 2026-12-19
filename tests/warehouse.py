from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

out = Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.set_default_timeout(5000)
    for scene in sys.argv[3:] or ['day','night','brand']:
        page.mouse.move(0,0)
        page.goto(f'http://127.0.0.1:{sys.argv[1]}/preview/{scene}/')
        page.evaluate('document.fonts.ready')
        page.wait_for_function("document.querySelector('#s01 img')?.naturalWidth > 0")
        for w,h in [(320,730),(390,844),(768,1024),(1440,960)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(350)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if w in (390,1440):
                page.screenshot(path=out/f'{scene}-{w}.png')
        page.locator('#s01 form').hover()
        page.wait_for_timeout(320)
        page.screenshot(path=out/f'{scene}-smile.png')
        page.fill('#hero-product','Футболки')
        page.fill('#hero-amount','100')
        page.wait_for_timeout(330)
        assert page.locator('[data-ready=true]').count() == 1
        page.screenshot(path=out/f'{scene}-up.png')
        print(scene,flush=True)
    browser.close()
