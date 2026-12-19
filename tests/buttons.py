import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in [390, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 850})
        page.goto(sys.argv[1])
        panel = page.locator('dialog[open]')
        panel.wait_for()
        for link in panel.locator('a').all():
            link.hover()
            assert link.evaluate('a=>getComputedStyle(a).color') == 'rgb(41, 41, 41)'
        for button in panel.locator('.btn').all():
            button.hover()
            page.wait_for_timeout(230)
            assert button.evaluate('b=>getComputedStyle(b).backgroundColor !== getComputedStyle(b).color')
        panel.get_by_text('Отказаться').click()
        def scroll(y):
            page.evaluate("y=>window.scrollTo({top:y,behavior:'instant'})", y)
            page.wait_for_timeout(450)
            return page.locator('.shell').bounding_box()['y']
        assert scroll(800) < -70
        assert scroll(640) == 0
        if width == 390:
            page.locator('.menu').click()
            assert scroll(960) == 0
            page.locator('.menu').click()
        assert scroll(0) == 0
        print(width,'OK')
        page.close()
