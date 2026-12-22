from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

D = Path(sys.argv[2])
D.mkdir(parents=True, exist_ok=True)
base = "http://127.0.0.1:" + sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1440, "height": 960})
    page.set_default_timeout(3700)
    page.set_default_navigation_timeout(15000)
    errors = []
    external = []
    posts = []
    page.on("pageerror", lambda e: errors.append(str(e)[:160]))
    page.on(
        "request",
        lambda r: (
            external.append(r.url[:100])
            if not r.url.startswith((base, "data:", "blob:"))
            else posts.append(r.url)
            if r.method == "POST"
            else None
        ),
    )
    for route in [
        "",
        "fbo",
        "fbs",
        "storage",
        "packing",
        "prices",
        "documents",
        "contacts",
        "calculator",
        "blog",
        "blog/ozon",
        "blog/wb",
        "blog/alga",
        "blog/packing",
        "privacy",
    ]:
        res = page.goto(base + "/" + (route + "/" if route else ""))
        assert res.status == 200
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(170)
        assert page.locator("h1").count() == 1
        copy = (page.locator('main').inner_text() + page.locator('footer').inner_text()).lower()
        assert not any(word in copy for word in ('демо', 'пример', 'тестов', 'учебн')), route
        print(route or "main", page.locator("h1").count(), flush=True)
        for w, h in [(1440, 960), (1024, 770), (768, 1024), (320, 725), (390, 844)]:
            page.set_viewport_size(dict(width=w, height=h))
            page.wait_for_timeout(55)
            extra = page.evaluate("document.body.scrollWidth-innerWidth")
            if extra > 0:
                print(
                    "OVER",
                    route,
                    w,
                    extra,
                    page.evaluate(
                        'Array.from(document.querySelectorAll("main>*,.mast,.foot")).filter(e=>e.scrollWidth>innerWidth).map(e=>[e.id,e.className,e.scrollWidth])'
                    ),
                )
            assert extra == 0
            if w in [390, 1440]:
                page.screenshot(
                    path=str(
                        D
                        / ((route.replace("/", "-") or "cover") + "-" + str(w) + ".png")
                    )
                )
    page.set_viewport_size(dict(width=1440, height=960))
    page.goto(base)
    page.wait_for_timeout(410)
    l = page.locator
    assert l("main>section").count() == 28
    assert l("#s02 a h3").all_text_contents() == ["FBO", "FBS", "Хранение", "Упаковка"]
    assert l("#s03 s").count() == l("#s03 li svg").count() == 6
    assert l("#s04 details, #s24 input, #s24 button[aria-pressed]").count() == 0
    assert l("#s24 ol li").count() == 4
    assert l(".mast .tools .light").get_attribute("href") == "https://app.mpfit.ru/"
    assert l(".mast .tools .hot").get_attribute("href") == "/calculator"
    l("#s01 form").hover()
    page.wait_for_timeout(350)
    page.screenshot(path=str(D / "smile.png"))
    submit = l("#s01 form button[type=submit]")
    submit.click()
    assert not l("dialog[open]").count()
    for field, value in [("#hero-phone", "+79991234567"), ("#hero-email", "seller@example.org")]:
        l(field).fill(value)
        l("#s01 [data-ready=true]").first.wait_for()
        page.wait_for_timeout(320)
        page.screenshot(path=str(D / ("thumb-" + field[6:] + ".png")))
        submit.click()
        message = l("dialog[open]").inner_text()
        assert (value in message if "@" in value else "9991234567" in "".join(c for c in message if c.isdigit()))
        assert value not in page.url
        page.keyboard.press("Escape")
        l(field).fill("")
    for n in ("04", "11", "12", "20", "25", "32"):
        l("#s" + n + " button.btn").first.click()
        print(n, l("dialog[open]").inner_text()[:70])
        page.keyboard.press("Escape")
    l("#s09 button").first.click()
    assert "task=" in l("#s09 a.btn").first.get_attribute("href")
    l("#s22 button[aria-haspopup=dialog]").click()
    assert l("#s22 dialog[open]").count()
    page.keyboard.press("Escape")
    page.locator("#s08").get_by_text("Описать словами").click()
    l("#s08 textarea").fill("Упаковать 300 футболок для Ozon и наклеить этикетки")
    page.get_by_text("Рассчитать по описанию", exact=True).click()
    page.wait_for_timeout(360)
    assert "5100" in "".join(l("#s08").inner_text().split())
    print("calc", l("#s08").inner_text()[-250:])
    print("final", l("#s32").inner_text()[:350])
    assert "300" in l("#s32").inner_text()
    assert "Пакет с клапаном · M" in l("#s32").inner_text()
    l("#s32 button.btn").first.click()
    assert "5100" in "".join(l("dialog[open]").inner_text().split())
    page.keyboard.press("Escape")
    page.locator("#s08").get_by_text("По параметрам", exact=True).click()
    assert l("#s08-qty").input_value() == "300"
    print("errors", errors, "external", external, "POST", posts)
    assert not errors and not posts and not external
    b.close()
