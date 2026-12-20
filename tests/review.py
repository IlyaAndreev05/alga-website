"""python tests/review.py http://localhost:4181/alga-website/ [screenshot-dir]"""
import sys
import shutil
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1]
if base.isdigit():
    base = 'http://127.0.0.1:' + base
base = base.rstrip('/') + '/'
images = Path(sys.argv[2]) if len(sys.argv)>2 else None
if images:
    images.mkdir(exist_ok=True,parents=True)
routes = ['', 'blog', 'fbo', 'fbs', 'storage', 'packing', 'contacts', 'calculator',
          'prices', 'documents', 'cookies', 'privacy', 'consent']
errors, external, posts, overflow = [], [], [], []
weights = set()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport=dict(width=1440,height=920))
    page.set_default_timeout(5000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    def request(r):
        if r.method == 'POST':
            posts.append(r.url)
        if r.url.startswith('http') and urlsplit(r.url).netloc!=urlsplit(base).netloc:
            external.append(r.url)
    page.on('request', request)
    page.goto(base)
    page.get_by_role('button',name='Отказаться',exact=True).click()
    def scroll(y):
        page.evaluate("y=>window.scrollTo({top:y,behavior:'instant'})", y)
        page.wait_for_timeout(520)
        return page.locator('.shell').bounding_box()['y']

    for width in [320,375,390,768,1001,1151,1440]:
        page.set_viewport_size(dict(width=width,height=920))
        assert page.locator('.mast').evaluate("e=>e.scrollWidth<=e.clientWidth"),width
        if width in [390,1440]:
            assert scroll(800)<-70
            assert scroll(791)<-70
            assert scroll(680)==0
            if width==390:
                page.locator('.menu').click()
                expect(page.locator('#site-menu')).to_be_visible()
                assert scroll(960)==0
                page.keyboard.press('Escape')
                expect(page.locator('#site-menu')).to_be_hidden()
            page.get_by_role('button',name='Наверх').click()
            page.wait_for_function('window.scrollY===0')
            page.locator('.mast button[aria-pressed]').click()
            expect(page.locator('.festoon[data-lit=true] i')).to_have_count(24)
            page.locator('.mast button[aria-pressed]').click()
    for route in routes:
        res=page.goto(urljoin(base,route+'/' if route else ''))
        assert res.status==200,route
        page.evaluate('document.fonts.ready')
        expect(page.locator('h1')).to_have_count(1)
        body=page.locator('body').inner_text().lower()
        assert not any(term in body for term in [
            'описать словами','чат с менеджером','скопировать запрос',
            'скопируйте запрос','в разработке','8 800 555','ильнур']),route
        assert page.locator('a[href*="task="]').count()==0
        assert page.locator('footer').get_by_text('algaful.ru',exact=True).count()==1
        assert page.locator('footer').get_by_text('alga-fulfillment.ru',exact=True).count()==1
        if route=='blog':
            for href in page.locator('main a[href*="/blog/"]').evaluate_all('els=>els.map(el=>el.href)'):
                slug=href.removeprefix(base).strip('/')
                assert slug.startswith('blog/'),slug
                if slug not in routes:
                    routes.append(slug)
            page.get_by_role('button',name='На разгрузке').click()
            expect(page.locator('dialog[open] h3')).to_have_text('До приезда фуры')
            page.keyboard.press('ArrowRight')
            expect(page.locator('dialog[open] h3')).to_have_text('Сверка мест')
            page.keyboard.press('Escape')
        for w,h in [(1440,920),(1024,770),(768,1024),(320,725),(390,844)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(35)
            extra=page.evaluate("document.documentElement.scrollWidth-innerWidth")
            if extra>0: overflow.append((route,w,extra))
            if w in [390,1440]:
                weights.update(page.evaluate("""[...new Set([...document.querySelectorAll('body *')].filter(
                  e=>e.checkVisibility() && ([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||e.matches('input,textarea,select'))
                  ).map(e=>getComputedStyle(e).fontWeight))]"""))
                if images:page.screenshot(path=images/f"{route.replace('/','-') or 'home'}-{w}.png")
        print(route or '/',flush=True)
    browser.close()
    print('Weights',sorted(weights),'Overflow',overflow,'Errors',errors,'External',external,'POST',posts)
    assert 'blog/wms' in routes
    assert weights=={'400','500','600','700'}
    assert not errors and not posts and not external and not overflow
