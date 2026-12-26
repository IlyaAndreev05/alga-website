"""python tests/review.py http://127.0.0.1:8765/alga-website/"""
import sys, shutil
from playwright.sync_api import sync_playwright
from calculator import calculator
from warehouse import warehouse
from buttons import buttons

base=sys.argv[1].rstrip('/')+'/'
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'))
    page=browser.new_page()
    page.set_default_timeout(7000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    def guard(route):
        req=route.request
        if req.url.startswith(base) and req.method in ('GET','HEAD'):route.continue_()
        else:errors.append((req.method,req.url.split('?')[0]));route.abort()
    page.route('**/*',guard)
    for path in ('','contacts/','prices/','warehouse-costs/','calculator/','calculator/?scheme=FBS','fbo/','fbs/','packing/','storage/','documents/','privacy/','consent/','cookies/','blog/','blog/wb/','blog/alga/','blog/packing/','blog/ozon/','blog/kak-vybrat-fulfilment/','blog/sravnenie-fulfilmentov/'):
        assert page.goto(base+path,wait_until='networkidle').status==200
        assert page.locator('h1').count()==1,path
        assert page.locator('form,textarea,[name=task],input:not(.ym-disable-keys),.ym-record-keys').count()==0,path
        assert page.locator('footer a[href="tel:+79053725465"]').count()==1
        assert page.locator('footer a[href="mailto:afc-kzn@yandex.ru"]').count()==1
        text=page.locator('body').inner_text().lower()
        for word in ('скопир','описать словами','чат с менеджером','ильнур','айсылу','по себестоимости','8 800 555','рога и копыта'):
            assert word not in text,(path,word)
        for width in (320,390,1366):
            page.set_viewport_size(dict(width=width,height=890));page.evaluate('document.fonts.ready')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width)
        if not path:
            assert page.locator('main>section').evaluate_all('xs=>xs.map(e=>e.id)')==['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's18', 's19', 's22', 's23', 's25', 's30', 's31', 's32']
            assert page.locator('#s01 h1 span').all_text_contents()==['Примем и отгрузим ', 'ваш товар ', 'на маркетплейс ', 'за 24 часа ']
            assert not page.locator('#s15 button').count() and page.locator('#s15 dt').count()==3
            assert page.locator('#s02 a h3').all_text_contents()==['FBO','FBS','Хранение','Упаковка']
            assert page.locator('#s03 s').count()==page.locator('#s03 li svg').count()==6
            assert page.locator('#s17, #s20, #s21, #s24, [data-s17-graph]').count()==0
            ids=page.locator('a[href*="/prices/#"]').evaluate_all('xs=>xs.map(a=>a.hash)')
        if path in ('', 'storage/'):
            assert page.locator('#s24, a[href*="wms" i]').count()==0
        if path=='fbo/':
            assert page.locator('#s17-controls').count()==1
            assert page.locator('[data-s17-graph]').count()==0
        if path=='contacts/':
            assert page.locator('main a[href="tel:+79053725465"]').inner_text().strip()=='+7 905 372-54-65'
            assert page.locator('main a[href="mailto:afc-kzn@yandex.ru"]').inner_text().strip()=='afc-kzn@yandex.ru'
            assert page.get_by_text('Казань, Горьковское шоссе, 28', exact=True).count()==1
            assert page.locator('main').get_by_text('09:00–20:00, без выходных', exact=False).count()==1
        if path=='prices/':
            assert len(ids)>=75
            for anchor in ids:assert page.locator(anchor).count()==1,anchor
            assert page.locator('article[id^=pr9]').count()==75
    for width in (320,1440):
        page.set_viewport_size(dict(width=width,height=900));calculator(page,base);warehouse(page,base)
    page.set_viewport_size(dict(width=320,height=810));buttons(page,base)
    assert not errors,errors[:5]
    print('21 routes × 3 widths, 24 sections, anchors, offline contacts, no POST or outside requests, FBO/FBS, file, errors, comparison and header OK')
    browser.close()
