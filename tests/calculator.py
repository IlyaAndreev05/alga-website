"""python tests/calculator.py 4181 ../screenshots /alga-website"""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
target = Path(sys.argv[2])
target.mkdir(exist_ok=True, parents=True)
base = 'http://127.0.0.1:' + sys.argv[1] + (sys.argv[3].rstrip('/') if len(sys.argv)>3 else '')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(5000)
    l = p.locator
    def open_calc(query=''):
        p.goto(base+'/calculator/'+query,wait_until='networkidle')
        p.evaluate('document.fonts.ready')
    def check(total):
        p.wait_for_timeout(120)
        actual = l('#s08 aside').inner_text()
        assert total in ''.join(actual.split()), actual
    open_calc('?task=UNUSED')
    assert not l('#s08 textarea').count()
    assert 'UNUSED' not in l('#s08').inner_text()
    l('#s08-qty').fill('300')
    check('5100')
    p.screenshot(path=target/'fbo.png',full_page=True)
    l('#s08 button').filter(has_text='FBS').click()
    l('#s08-side0').fill('10')
    l('#s08-days').fill('10')
    l('#s08-stock').fill('300')
    check('6090')
    assert l('#s08 select').count()==0
    p.screenshot(path=target/'fbs.png',full_page=True)
    with p.expect_download() as dl:
        p.get_by_text('Скачать смету').click()
    assert '6090' in ''.join(dl.value.path().read_text().split())
    l('#s08-side0').fill('0')
    l('#s08-side1').fill('')
    l('#s08-side2').fill('-1')
    l('#s08-qty').fill('')
    summary = l('#s08 [role="alert"]')
    for count,field in [(4,'qty'),(3,'side0'),(2,'side1'),(1,'side2')]:
        assert f'({count})' in summary.inner_text()
        summary.locator('button').first.click()
        p.wait_for_function('id => document.activeElement.id === id', arg='s08-'+field)
        l('#s08-'+field).fill('300' if field=='qty' else '10')
    assert not summary.count()
    p.get_by_text('В литрах', exact=True).click()
    l('#s08-volume').fill('101')
    assert 'свыше 100' in summary.inner_text()
    l('#s08-volume').fill('1')
    check('9180')
    l('#s08 button').filter(has_text='FBO').click()
    check('5100')
    for width in [320,390,768,1024,1440]:
        p.set_viewport_size(dict(width=width,height=864))
        for mode in ['FBS','FBO']:
            l('#s08 button').filter(has_text=mode).first.click()
            p.wait_for_timeout(80)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            if width==390:p.screenshot(path=target/(mode+'-390.png'),full_page=True)
    with p.expect_download() as dl:
        l('#s08 a[download]').click()
    data=dl.value.path().read_text(encoding="utf-8-sig")
    assert len(data.splitlines())==80 and 'Хранение' in data and 'XXL' in data
    open_calc('?scheme=FBS')
    l('#s08-side0').wait_for()
    check('3000')
    open_calc('?service=storage')
    check('60')
    l('#s08-incoming').fill('2,5')
    check('150')
    l('#s07-field-0').fill('400')
    l('#s07-field-1').fill('3500')
    l('#s07-field-2').fill('4500')
    assert '1200' in ''.join(l('#s07').inner_text().split())
    l('#s07 a').click()
    check('6800')
    assert not errors,errors
    print('Проверены FBO, FBS, CSV, смета, сравнение со складом и четыре ошибки.')
