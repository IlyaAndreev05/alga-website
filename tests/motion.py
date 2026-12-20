"""Run python tests/motion.py http://localhost:3000 artifacts against a built site."""
from pathlib import Path
import shutil
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip('/')
shots = Path(sys.argv[2])
shots.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width in (320, 390, 768, 1440):
        page = browser.new_page(viewport={'width': width, 'height': 920}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.set_default_timeout(12000)
        page.goto(base + '/', wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        page.add_style_tag(content='html{scroll-behavior:auto!important}')
        loc = page.locator
        banner = loc('aside[aria-labelledby="analytics-title"] button[aria-label]')
        if banner.is_visible():
            banner.click()
        page.wait_for_function("document.querySelector('#s01 img')?.naturalWidth > 0")
        expect(loc('#s01 h1')).to_have_count(1)
        expect(loc('#s01 a[data-cta="calculate"]')).to_have_attribute('href', urlsplit(base).path + '/calculator/')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if width in (390,1440):
            page.screenshot(path=shots / f'hero-{width}.png')
        expect(loc('#game,#benefits')).to_have_count(0)
        expect(loc('#s02 [data-service]')).to_have_count(4)
        loc('#s01 a[href="#s22"]').click()
        video = loc('#s22 video[data-warehouse]')
        expect(video).to_be_in_viewport()
        video.evaluate('(el) => { el.muted=true; return el.play() }')
        page.wait_for_function('document.querySelector("#s22 video").currentTime > .1')
        video.evaluate('(el) => el.pause()')
        button = loc('#wms button')
        button.click()
        expect(loc('#wms [data-paused=true]')).to_have_count(1)
        assert loc('#wms svg[role=img]').evaluate('s => s.getAnimations({subtree:true}).every(a => a.playState === "paused")')
        button.click()
        expect(loc('#wms [data-paused=false]')).to_have_count(1)
        page.emulate_media(reduced_motion='reduce')
        expect(button).to_be_hidden()
        page.wait_for_function('document.querySelector("#wms svg").getAnimations({subtree:true}).length === 0')
        for area in ('#faq','#s09'):
            row = loc(area + ' details').first
            row.locator('summary').focus()
            page.keyboard.press('Enter')
            expect(row.locator('p')).to_be_visible()
            page.keyboard.press('Enter')
            expect(row.locator('p')).to_be_hidden()
        assert not errors, errors
        print('OK',width)
        page.close()
    browser.close()
