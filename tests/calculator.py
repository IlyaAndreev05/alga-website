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
 for query in ['?scheme=FBS','?task=FBS']:
  p.goto(base+'/calculator/'+query)
  assert l('#s08-volume').is_visible()
  assert not l('#s08-text').count()
  l('#s08-qty').fill('500')
  l('#s08-volume').fill('0,7')
  l('#s08-days').fill('10')
  check('15210')
 assert not errors,errors
 print('Browser quote verified')
