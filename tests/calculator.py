from playwright.sync_api import expect
from pathlib import Path

def calculator(page,base):
    page.goto(base+'calculator/?task=FBS',wait_until='networkidle')
    account = page.locator('header a[aria-label="Личный кабинет"]:visible')
    accounts = page.locator('header a[href="https://app.mpfit.ru/"], footer a[href="https://app.mpfit.ru/"]')
    assert accounts.count() == 3
    for link in accounts.all():
        assert link.get_attribute('target') == '_blank'
        assert set(link.get_attribute('rel').split()) >= {'noopener', 'noreferrer'}
    normal = account.evaluate("e => [getComputedStyle(e).boxShadow, e.offsetWidth, e.offsetHeight]")
    assert 'inset' in normal[0] and '2px' in normal[0]
    account.hover()
    page.wait_for_timeout(200)
    hovered = account.evaluate("e => [getComputedStyle(e).boxShadow, e.offsetWidth, e.offsetHeight]")
    assert 'inset' in hovered[0] and hovered[0] != normal[0] and hovered[1:] == normal[1:]
    page.keyboard.press('Tab')
    account.focus()
    assert account.evaluate("e => getComputedStyle(e).outlineStyle") != 'none'
    assert page.locator('#s08 input[value=FBO]').is_checked()
    fbo = page.get_by_role('radio', name='FBO', exact=True)
    fbs = page.get_by_role('radio', name='FBS', exact=True)
    assert fbo.count() == fbs.count() == 1
    group = fbo.locator('xpath=ancestor::fieldset')
    assert group.locator('legend').inner_text().strip()
    assert group.locator('label').count() == 2
    assert group.locator('label').all_inner_texts() == ['FBO', 'FBS']
    fbo.focus()
    assert fbo.evaluate("e => getComputedStyle(e.nextElementSibling).outlineStyle") != 'none'
    page.keyboard.press('ArrowRight')
    assert fbs.is_checked() and page.locator('#s08 input[id$="-weekly"]').count() == 1
    page.keyboard.press('ArrowLeft')
    assert fbo.is_checked() and page.locator('#s08 input[id$="-incoming"]').count() == 1
    group.locator('label').nth(1).click()
    assert fbs.is_checked()
    group.locator('label').nth(0).click()
    assert fbo.is_checked()
    assert not page.locator('#s08 textarea').count()
    assert page.locator('#s08 details input[type=checkbox]').count()==75
    page.locator('#s08 details summary').first.click()
    page.locator('#s08 details input[type=checkbox]').first.check()
    assert 'По запросу' in page.locator('#s08 aside').inner_text()
    page.goto(base+'calculator/?scheme=FBS',wait_until='networkidle')
    expect(page.locator('#s08 input[value=FBS]')).to_be_checked(timeout=30000)
    def field(key): return page.locator(f'#s08 input[id$="-{key}"]')
    for key,value in dict(length=20,width=10,height=5,quantity=100,weekly=1000,stock=100,days=2).items():
        field(key).fill(str(value))
    assert '200' in page.locator('#s08 aside').inner_text()
    assert field('length').evaluate('e=>[e.offsetHeight,getComputedStyle(e).borderWidth,getComputedStyle(e).boxShadow]')==[56,'3px','none']
    field('length').focus()
    assert field('length').evaluate("e => getComputedStyle(e).borderWidth") == '3px'
    field('length').evaluate("e => e.setAttribute('aria-invalid', 'true')")
    assert field('length').evaluate("e => getComputedStyle(e).borderWidth") == '3px'
    field('length').evaluate("e => e.removeAttribute('aria-invalid')")
    with page.expect_download() as ev:page.locator('[data-goal=estimate_download]').click()
    text=Path(ev.value.path()).read_text(encoding='utf-8-sig')
    assert 'FBS' in text and '200' in text and '3012' in ''.join(text.split())
    field('width').fill('');field('height').fill('-1')
    errors=page.locator('#s08 [role=alert] a')
    assert errors.count()==2 and not page.locator('[data-goal=estimate_download]').count()
    errors.first.click();assert field('width').evaluate('e=>e===document.activeElement')
    field('width').fill('10');assert errors.count()==1
    field('height').fill('501');assert errors.count()==0
    assert 'индивидуально' in page.locator('#s08 aside').inner_text()
