"""Run from the web root with Chromium, Python playwright and esbuild installed.
The entire browser context uses synthetic routes. No counter receives data.
"""
import json
import subprocess
from playwright.sync_api import sync_playwright

bundle = json.loads(subprocess.check_output(['node', '-e', """
require('esbuild').build({
  stdin:{contents:`
    import {createRoot} from 'react-dom/client';
    import AnalyticsChoice from './components/AnalyticsChoice';
    import {track} from './config/analytics';
    import {operator} from './config/site';
    import {visit} from './components/AnalyticsSession';
    operator.confirmed = true;
    Object.assign(window,{track,visit});
    createRoot(document.querySelector('footer')).render(<AnalyticsChoice/>);
  `,loader:'tsx',resolveDir:process.cwd()},
  plugins:[{name:'router',setup(b){
    b.onResolve({filter:/^next\\/navigation$/},()=>({namespace:'mock',path:'mock'}));
    b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export function usePathname(){return location.pathname}'}))
  }}],
  define:{'process.env.NEXT_PUBLIC_ANALYTICS_HOST':'"local.test"', 'process.env.NEXT_PUBLIC_BASE_PATH':'""',
    'process.env.NEXT_PUBLIC_WEBVISOR_VERIFIED':'"0"', 'process.env':'{}'},
  bundle:true,write:false,outdir:'out',jsx:'automatic'
}).then(r=>console.log(JSON.stringify(r.outputFiles.map(f=>f.text))))
"""]))
js, css = bundle
html = f"""<meta charset=utf-8><style>*{{box-sizing:border-box}}{css}</style>
<section id="s01"><button data-cta="contact">CTA</button><form data-form="fbo">
<input class="ym-disable-keys"></form></section><footer></footer>
<script>window.events=[];{js}</script>"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for scenario in ['normal','race','storage','blocker']:
        ctx = browser.new_context(viewport={'width':320,'height':660})
        calls, pending = [], []
        def route(r):
            if r.request.url.startswith('https://local.test/'):
                return r.fulfill(body=html,content_type='text/html')
            if r.request.url.startswith('https://mc.yandex.ru/'):
                calls.append(r.request.url)
                if scenario == 'race':
                    pending.append(r)
                    return
                if scenario == 'blocker':
                    return r.abort()
                return r.fulfill(content_type='application/javascript',body='window.ym=(...args)=>events.push(args)')
            r.abort()
        ctx.route('**/*',route)
        page = ctx.new_page()
        page.set_default_timeout(3000)
        if scenario == 'storage':
            page.add_init_script('Object.defineProperty(window,"localStorage",{get(){throw Error("disabled")}})')
        page.goto('https://local.test/?task=CONTROL&utm_source=vk&utm_content=CONTROL#CONTROL')
        def choose(text):
            page.get_by_role('button',name=text,exact=True).click()
        def settings():
            choose('Настройки аналитики')
        page.locator('aside').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if scenario=='normal':
            page.set_viewport_size({'width':660,'height':320})
            page.evaluate("document.documentElement.style.fontSize='24px'")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.evaluate('document.querySelector("aside").getBoundingClientRect().bottom<=innerHeight')
            page.evaluate("document.documentElement.style.fontSize=''")
            page.set_viewport_size({'width':320,'height':660})
        choose('CTA')
        assert not calls
        choose('Закрыть')
        assert not calls
        settings()
        choose('Отказаться')
        page.reload()
        page.locator('footer button').wait_for()
        assert not calls
        if scenario == 'storage':
            choose('Принять')
            page.get_by_text('Не удалось сохранить выбор',exact=False).wait_for()
            assert not calls
            ctx.close()
            continue
        settings()
        choose('Принять')
        page.wait_for_timeout(170)
        assert len(calls)==1, calls
        if scenario == 'race':
            settings()
            choose('Отозвать согласие')
            pending[0].fulfill(content_type='application/javascript',body='window.ym=(...args)=>events.push(args)')
            page.wait_for_timeout(140)
            assert not page.evaluate('events')
        if scenario == 'blocker':
            choose('CTA')
            assert not page.evaluate('events')
        if scenario == 'normal':
            choose('CTA')
            page.locator('input').fill('CONTROL')
            page.evaluate("track('cta_click',{cta_id:'CONTROL',email:'CONTROL',service:'fbo'})")
            page.wait_for_timeout(1100)
            events = page.evaluate('events')
            assert 'CONTROL' not in str(events) and 'CONTROL' not in page.url
            assert page.url.endswith('/?utm_source=vk')
            assert sum(e[1]=='init' for e in events)==1
            assert sum(e[1]=='hit' for e in events)==1
            assert sum(e[2]=='cta_click' for e in events)==2
            assert sum(e[2]=='section_view' for e in events)==1
            assert sum(e[2]=='form_start' for e in events)==1
            page.evaluate('visit("/fbo/"); visit("/fbo/"); visit("/")')
            assert page.evaluate('events.filter(e=>e[1]=="hit").length')==3
            peer=ctx.new_page()
            peer.goto('https://local.test/')
            peer.wait_for_function('events.some(e=>e[1]=="init")')
            page.evaluate('localStorage._ym_uid="sample";document.cookie="_ym_uid=sample; path=/"')
            settings()
            choose('Отозвать согласие')
            page.wait_for_timeout(400)
            assert not page.evaluate('localStorage._ym_uid || document.cookie.includes("_ym_uid")')
            assert not peer.evaluate('events.length')
            page.reload()
            page.wait_for_timeout(170)
            assert len(calls)==2
        ctx.close()
    browser.close()
    print('Analytics tests passed')
