from pathlib import Path

def calculator(page,base):
    page.goto(base+'calculator/?task=FBS',wait_until='networkidle')
    assert page.locator('#s08 input[value=FBO]').is_checked()
    assert not page.locator('#s08 textarea').count()
    assert page.locator('#s08 input[type=checkbox]').count()==75
    page.locator('#s08 details summary').first.click()
    page.locator('#s08 input[type=checkbox]').first.check()
    assert 'По запросу' in page.locator('#s08 aside').inner_text()
    page.goto(base+'calculator/?scheme=FBS',wait_until='networkidle')
    assert page.locator('#s08 input[value=FBS]').is_checked()
    def field(key): return page.locator(f'#s08 input[id$="-{key}"]')
    for key,value in dict(length=20,width=10,height=5,quantity=100,weekly=1000,stock=100,days=2).items():
        field(key).fill(str(value))
    assert '200' in page.locator('#s08 aside').inner_text()
    assert field('length').evaluate('e=>[e.offsetHeight,getComputedStyle(e).borderWidth,getComputedStyle(e).boxShadow]')==[56,'2px','none']
    with page.expect_download() as ev:page.locator('[data-goal=estimate_download]').click()
    text=Path(ev.value.path()).read_text(encoding='utf-8-sig')
    assert 'FBS' in text and '200' in text and 'Индивидуальный расчёт' in text
    field('width').fill('');field('height').fill('-1')
    errors=page.locator('#s08 [role=alert] a')
    assert errors.count()==2 and not page.locator('[data-goal=estimate_download]').count()
    errors.first.click();assert field('width').evaluate('e=>e===document.activeElement')
    field('width').fill('10');assert errors.count()==1
    field('height').fill('501');assert errors.count()==0
    assert 'индивидуально' in page.locator('#s08 aside').inner_text()
