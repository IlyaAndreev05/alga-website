import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
target=Path(sys.argv[2])
target.mkdir(exist_ok=True,parents=True)
base='http://127.0.0.1:'+sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(5000)
 p.goto(base+'/calculator/')
 p.evaluate('document.fonts.ready')
 def check(total):
  p.wait_for_timeout(150)
  assert total in ''.join(p.locator('#s08 aside').inner_text().split()),p.locator('#s08 aside').inner_text()
 l=p.locator
 l('#s08-qty').fill('300')
 check('5100')
 p.screenshot(path=target/'fbo.png',full_page=True)
 l('#s08 button').filter(has_text='FBS').click()
 l('#s08-volume').fill('0,5')
 l('#s08-days').fill('10')
 check('6090')
 l('#s08 select').first.select_option('5')
 check('5790')
 p.screenshot(path=target/'fbs.png',full_page=True)
 with p.expect_download() as dl:
  p.get_by_text('Скачать смету').click()
 assert '5790' in ''.join(dl.value.path().read_text().split())
 l('#s08-volume').fill('101')
 assert 'свыше 100' in l('#s08 aside').inner_text()
 l('#s08-volume').fill('1')
 p.get_by_text('По габаритам').click()
 check('10500')
 l('#s08 button').filter(has_text='FBO').click()
 check('5100')
 for width in [320,390,768,1024,1440]:
  p.set_viewport_size(dict(width=width,height=864))
  for mode in ['FBS','FBO']:
   l('#s08 button').filter(has_text=mode).first.click()
   p.wait_for_timeout(100)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
   if width==390:p.screenshot(path=target/(mode+'-390.png'),full_page=True)
 p.goto(base+'/calculator/')
 assert l('#s08 a[href="/prices/"]').count()==1
 with p.expect_download() as dl:
  l('#s08 a[download]').click()
 data=dl.value.path().read_text(encoding="utf-8-sig")
 assert len(data.splitlines())==83 and 'Хранение' in data and 'XXL' in data
 assert not l('#s08').get_by_text('Согласована скидка 5% на складские работы').count()
 p.get_by_role('button',name='Описать словами').click()
 assert not l('#s08 input,#s08 select').count()
 assert not l('#s08 button').filter(has_text='FBS').count()
 for description,total in [('Упаковать 300 футболок и наклеить этикетки','5100'),('FBS 500 шт 700 мл 10 суток','15210')]:
  l('#s08-text').fill(description)
  l('#s08').get_by_text('Рассчитать по описанию',exact=True).click()
  check(total)
  assert not l('#s08 input,#s08 select').count()
 l('#s08-text').fill('Нужна маркировка')
 p.get_by_role('button',name='Рассчитать по описанию').click()
 assert 'сколько штук' in l('#s08 aside').inner_text()
 for query in ['?scheme=FBS','?task=FBS']:
  p.goto(base+'/calculator/'+query)
  l('#s08-volume').wait_for(state='visible')
  assert not l('#s08-text').count()
  l('#s08-qty').fill('500')
  l('#s08-volume').fill('0,7')
  l('#s08-days').fill('10')
  check('15210')
 assert not errors,errors
 print('Browser quote verified')
