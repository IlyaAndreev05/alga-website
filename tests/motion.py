"""Check real landing page animation, accessible controls and handoff to calculator."""
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip('/')
shots = Path(sys.argv[2])
shots.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440, 390):
        page = browser.new_page(viewport={'width': width, 'height': 960 if width > 500 else 844}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('response', lambda r: errors.append(str(r.status) + ' ' + r.url[:110]) if r.status >= 400 else None)
        page.set_default_timeout(9000)
        page.goto(base + '/#s09', wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        loc = page.locator
        def focus(element):
            element.evaluate('n => n.scrollIntoView({block:"center",behavior:"instant"})')
            page.wait_for_timeout(160)
        def shot(n):
            loc('#s'+n).screenshot(path=shots / (n+'-'+str(width)+'.jpg'), quality=90)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        def coord(element):
            return element.evaluate('node=>node.style.transform')
        box = loc('#s09 [data-parcel]').first
        focus(loc('#case-route'))
        assert loc('main > section').count() == 32
        assert loc('#s09 [data-parcel]').count() >= 3
        before = coord(box)
        page.wait_for_timeout(280)
        assert before and before != coord(box)
        expect(loc('#s09 [data-parcel]').first).to_be_visible()
        shot('09')
        loc('#s09 button[aria-label="Остановить конвейер"]').click()
        page.wait_for_timeout(150)
        frozen = coord(box)
        page.wait_for_timeout(230)
        assert coord(box) == frozen
        loc('#s09 button[aria-label="Запустить конвейер"]').click()
        focus(loc('#case-route'))
        # Read the position at click time rather than waiting for the moving parcel to settle.
        x,y,label = page.evaluate("""()=>{
          for(const b of document.querySelectorAll('#s09 [data-parcel]')){
            const r=b.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
            if(document.elementFromPoint(x,y)?.closest('[data-parcel]')===b)
              return [x,y,b.getAttribute('aria-label').split(' · ').at(-1)]
          }
        }""")
        (page.touchscreen.tap if width < 500 else page.mouse.click)(x,y)
        expect(loc('#shipment-title')).to_contain_text(label)
        page.wait_for_function('''() => {
            const el = document.querySelector('#shipment-story');
            return el.style.visibility === 'visible' && !el.inert;
        }''', timeout=15000)
        loc("#s09").screenshot(path=shots / ("09-open-"+str(width)+".jpg"), quality=91)
        loc('#shipment-story a').click()
        page.wait_for_url('**/calculator/**')
        expect(loc('#s08-text')).to_contain_text(label)
        assert label in parse_qs(urlparse(page.url).query)['task'][0]
        page.goto(base + '/#s16', wait_until='networkidle')
        tape = loc('#s16 button[data-visible]')
        focus(tape)
        tape.click()
        page.wait_for_timeout(500)
        assert tape.evaluate('e=>e.getAnimations({subtree:true}).length>0')
        shot('16')
        lift = loc('#s17 [data-part=vehicle]')
        focus(lift)
        a = lift.get_attribute('transform')
        page.wait_for_timeout(1250)
        assert a != lift.get_attribute('transform')
        shot('17')
        faq = loc('#s30 button[aria-expanded=false]').first
        name = faq.inner_text()
        faq.click()
        expect(loc('#s30 button[aria-expanded=true]')).to_contain_text(name)
        shot('30')
        assert not errors, errors[:6]
        print(width, label, 'belt, open, quote, tape, lift and FAQ OK', flush=True)
        page.close()
    browser.close()
