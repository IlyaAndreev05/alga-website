"""Run against the production app or static export: python tests/review.py http://127.0.0.1:8765/alga-website/"""
import re
import shutil
import sys
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from calculator import calculator
from warehouse import warehouse
from buttons import buttons


base = sys.argv[1].rstrip('/') + '/'
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))
routes = [
    '', 'contacts/', 'prices/', 'warehouse-costs/', 'calculator/', 'calculator/?scheme=FBS',
    'fbo/', 'fbs/', 'packing/', 'storage/', 'documents/', 'privacy/', 'consent/', 'cookies/',
    'partners/', 'blog/', 'blog/sklad-kazan/', 'blog/wb/', 'blog/alga/', 'blog/packing/', 'blog/ozon/',
    'blog/kak-vybrat-fulfilment/', 'blog/sravnenie-fulfilmentov/',
]
sections = [f's{i:02}' for i in [1, 11, 8, 9, 10, 17, 21, 23, 25, 4, 2, 6, 12, 3, 5, 7, 19, 20, 13, 14, 15, 16, 18, 26, 27, 22, 30, 31, 32]]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    page = browser.new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)

    def guard(route):
        req = route.request
        if req.url.startswith(base) and req.method in ('GET', 'HEAD'):
            route.continue_()
        else:
            errors.append((req.method, req.url.split('?')[0]))
            route.abort()

    page.route('**/*', guard)
    for path in routes:
        assert page.goto(base + path, wait_until='networkidle').status == 200
        assert page.locator('h1').count() == 1, path
        assert page.locator('[name=task], .ym-record-keys').count() == 0, path
        expect(page.locator('body')).to_have_class(re.compile(r'\bym-disable-keys\b'))
        assert page.locator('footer a[href="tel:+79053725465"]').count() == 1
        assert page.locator('footer a[href="mailto:afc-kzn@yandex.ru"]').count() == 1
        text = page.locator('body').inner_text().lower()
        for word in ('описать словами', 'чат с менеджером', 'ильнур', 'скопир', '8 800 555', 'рога и копыта'):
            assert word not in text, (path, word)
        for width in (320, 390, 1366):
            page.set_viewport_size(dict(width=width, height=890))
            page.evaluate('document.fonts.ready')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (path, width)
        if not path:
            expect(page.locator('#s04 h2')).to_contain_text('Первая поставка по себестоимости')
            assert page.locator('main > section').evaluate_all('xs => xs.map(e => e.id)') == sections
            assert page.locator('#s01 h1 span').all_text_contents() == [
                'Примем и отгрузим ', 'ваш товар ', 'на маркетплейс ', 'за 24 часа ',
            ]
            form = page.locator('#s01 form')
            expect(form.locator('[name=contact]')).to_be_visible()
            expect(form.locator('[name=consent]')).to_be_visible()
            if form.locator('[type=submit]').is_disabled():
                expect(page.locator('#s01 a[href^="tel:"]')).to_be_visible()
                expect(page.locator('#s01 a[href^="mailto:"]')).to_be_visible()
            assert not page.locator('#s15 button').count() and page.locator('#s15 dt').count() == 3
            assert page.locator('#s02 a h3').all_text_contents() == ['FBO', 'FBS', 'Хранение', 'Упаковка']
            assert page.locator('#s03 s').count() == page.locator('#s03 li svg').count() == 6
            expect(page.locator('#s17 svg animateMotion')).to_have_count(5)
            expect(page.locator('#s17 svg[role=img]')).to_be_visible()
            ids = {urlsplit(href).fragment for href in page.locator('a[href*="/prices"]').evaluate_all(
                'links => links.map(link => link.href).filter(href => href.includes("#"))'
            )}
        if path == 'fbo/':
            assert page.locator('#s17-controls').count() == 1
            assert page.locator('#s17-instructions').count() == 0
        if path == 'contacts/':
            assert page.locator('main a[href="tel:+79053725465"]:not([aria-haspopup])').inner_text().strip() == '+7 905 372-54-65'
            assert page.locator('main a[href="mailto:afc-kzn@yandex.ru"]').inner_text().strip() == 'afc-kzn@yandex.ru'
            assert page.get_by_text('420004, Казань, Горьковское шоссе, 28', exact=True).count() == 1
            expect(page.locator('main')).to_contain_text('09:00–20:00 по Москве')
        if path == 'prices/':
            anchors = page.locator('main [id]').evaluate_all('nodes => nodes.map(n => n.id)')
            assert len(ids) >= 75, ids
            for anchor in ids:
                assert anchors.count(anchor) == 1, anchor
            assert page.locator('article[id^=pr9]').count() == 75
    for width in (320, 1440):
        page.set_viewport_size(dict(width=width, height=900))
        warehouse(page, base)
    # The account hover check in calculator() targets the desktop header.
    calculator(page, base)
    page.set_viewport_size(dict(width=320, height=810))
    buttons(page, base)
    assert not errors, errors[:5]
    print(f'{len(routes)} visits × 3 widths, {len(sections)} sections, links, contacts, no POST or outside requests, FBO/FBS, file, errors, comparison and header OK')
    browser.close()
