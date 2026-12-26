"""Check landing animation, accessible controls and links to calculator and contacts."""
import shutil
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip('/')
shots = Path(sys.argv[2])
shots.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    for width in (1440, 390):
        page = browser.new_page(viewport={'width': width, 'height': 960 if width > 500 else 844}, has_touch=width < 500)
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('response', lambda r: errors.append(str(r.status) + ' ' + r.url[:110]) if r.status >= 400 else None)
        page.set_default_timeout(9000)
        page.goto(base + '/#s09', wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        page.add_style_tag(content='html{scroll-behavior:auto!important}')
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
        focus(box.locator('..'))
        assert loc('main > section').count() == 28
        assert loc('#s09 [data-parcel]').count() == 7
        assert loc('#s09 [data-arrows]').count() == 0
        expect(loc('#s09')).not_to_contain_text('WMS по API')
        expect(loc('#s09')).not_to_contain_text('Сценарий')
        expect(loc('#s09 [data-rolling]')).to_have_count(1)
        assert loc('#case-route').evaluate("""path => {
            const svg = path.ownerSVGElement;
            return path.getAttribute('d').includes('a') &&
              path.getPointAtLength(path.getTotalLength() * .4).x < svg.viewBox.baseVal.width * .32;
        }""")
        before = coord(box)
        page.wait_for_function("""prev => {
            const x = document.querySelector('#s09 [data-parcel]').style.transform;
            return !!x && prev !== x;
        }""", arg=before)
        expect(loc('#s09 [data-parcel]').first).to_be_visible()
        shot('09')
        loc('#s09 button[aria-label="Остановить конвейер"]').click()
        page.wait_for_timeout(150)
        expect(loc('#s09 [data-rolling]')).to_have_count(0)
        frozen = coord(box)
        page.wait_for_timeout(230)
        assert coord(box) == frozen
        loc('#s09 button[aria-label="Запустить конвейер"]').click()
        focus(box.locator('..'))
        # Read the position at click time rather than waiting for the moving parcel to settle.
        x,y,label = page.evaluate("""()=>{
          for(const b of document.querySelectorAll('#s09 [data-parcel]')){
            const r=b.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
            if(document.elementFromPoint(x,y)?.closest('[data-parcel]')===b)
              return [x,y,b.getAttribute('aria-label').split(' · ').at(-1)]
          }
        }""")
        (page.touchscreen.tap if width < 500 else page.mouse.click)(x,y)
        expect(loc('#s09 [data-parcel][aria-expanded=true]')).to_have_count(1)
        expect(loc('#shipment-title')).to_contain_text(label)
        page.wait_for_function('''() => {
            const el = document.querySelector('#shipment-story');
            return el.style.visibility === 'visible' && !el.inert;
        }''', timeout=15000)
        story = loc('#shipment-story')
        assert story.evaluate("""e => {
            const outer = e.parentElement.getBoundingClientRect(), inner = e.getBoundingClientRect();
            return Math.abs((outer.left + outer.right - inner.left - inner.right) / 2) < 3;
        }""")
        loc("#s09").screenshot(path=shots / ("09-open-"+str(width)+".jpg"), quality=91)
        loc('#shipment-story a').click()
        page.wait_for_url('**/calculator/**')
        assert 'task' not in parse_qs(urlparse(page.url).query)
        assert loc('#s08 textarea, #s08-text').count() == 0
        expect(loc('#s08 input[value=FBO]')).to_be_checked()
        page.goto(base + '/#s16', wait_until='networkidle')
        tape = loc('#s16 button[data-visible]')
        focus(tape)
        tape.click()
        page.wait_for_timeout(500)
        assert tape.evaluate('e=>e.getAnimations({subtree:true}).length>0')
        shot('16')
        expect(loc('#s17 [data-s17-graph]')).to_have_count(1)
        expect(loc('#s17 [data-play]')).to_have_attribute('aria-controls', 's17-route-graph')
        graph = loc('#s17 [data-s17-graph]')
        focus(graph)
        truck = graph.locator('[data-truck]')
        expect(truck).to_have_count(1)
        expect(graph.locator('[data-parcel]')).to_have_count(0)
        expect(graph.locator('[data-route]')).to_have_count(4)
        expect(graph.locator('[data-market]')).to_have_count(4)
        def position():
            return truck.get_attribute('transform')
        pause = graph.locator('[data-play]')
        pause.click()
        expect(pause).to_have_accessible_name('Продолжить движение')
        still = position()
        page.wait_for_timeout(240)
        assert position() == still
        pause.press("Enter")
        expect(pause).to_have_accessible_name('Приостановить движение')
        expect(truck).not_to_have_attribute('transform', still)
        shot('17')
        page.emulate_media(reduced_motion='reduce')
        expect(pause).to_be_hidden()
        still = position()
        page.wait_for_timeout(240)
        assert position() == still
        page.emulate_media(reduced_motion='no-preference')
        expect(pause).to_be_visible()
        scene = loc('#s22 [data-moving]')
        focus(scene)
        expect(scene).to_have_attribute('data-moving', 'true')
        rows = scene.locator('div[aria-hidden=true] > div')
        expect(rows).to_have_count(5)
        assert rows.evaluate_all('els=>els.map(e=>getComputedStyle(e).animationDirection)') == [
            'normal', 'reverse', 'normal', 'reverse', 'normal'
        ]
        assert all('АлмазИльнар' in text for text in rows.all_text_contents())
        shot('22')
        loc('#s22 button[aria-label="Остановить движение имён"]').click()
        expect(scene).to_have_attribute('data-moving', 'false')
        loc('#s22 button[aria-haspopup=dialog]').click()
        expect(loc('#s22 dialog')).to_be_visible()
        page.keyboard.press('Escape')
        expect(loc('#s22 dialog')).not_to_be_visible()
        laptop = loc('#s23 a[target="_blank"]')
        focus(laptop)
        expect(loc('#s23')).not_to_contain_text('Excel')
        if width > 500:
            surface = laptop.locator('..')
            surface.hover(position={'x': 100, 'y': 120})
            yaw = surface.evaluate("node => node.style.getPropertyValue('--yaw')")
            assert yaw and float(yaw[:-3]) < 0
            surface.hover(position={'x': 800, 'y': 120})
            assert float(surface.evaluate("node => node.style.getPropertyValue('--yaw')")[:-3]) > 0
        shot('23')
        faq = loc('#s30 button[aria-expanded=false]').first
        name = faq.inner_text()
        faq.click()
        expect(loc('#s30 button[aria-expanded=true]')).to_contain_text(name)
        shot('30')
        loc('#s31').get_by_role('link', name='Контакты склада').click()
        page.wait_for_url(base + '/contacts/')
        expect(loc('main a[href^="tel:"]').first).to_be_visible()
        assert not errors, errors[:6]
        print(width, label, 'belt, open, quote, tape, contacts and FAQ OK; route graph present', flush=True)
        page.close()
    browser.close()
