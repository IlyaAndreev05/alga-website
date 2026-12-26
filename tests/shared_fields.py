"""Проверка полей без отправки заявок: python3 tests/shared_fields.py http://127.0.0.1:3100/"""
import shutil
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/')
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'))
    page = browser.new_page(viewport={'width': 390, 'height': 850})
    page.route('**/api/leads/**', lambda route: route.abort())

    def associations():
        issues = page.evaluate('''() => {
          const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
          const duplicate = ids.filter((id, i) => ids.indexOf(id) !== i);
          const broken = [...document.querySelectorAll('[aria-describedby]')].flatMap(e =>
            e.getAttribute('aria-describedby').split(/\\s+/).filter(id => !document.getElementById(id)));
          return {duplicate, broken};
        }''')
        assert not issues['duplicate'] and not issues['broken'], issues

    page.goto(base + '/calculator/', wait_until='networkidle')
    quantity = page.locator('[data-calculator] .form-field input').first
    quantity.fill('0')
    assert quantity.get_attribute('aria-invalid') == 'true'
    error_id = quantity.get_attribute('aria-describedby')
    assert page.locator('[id="' + error_id + '"]').is_visible()
    associations()
    page.locator('[role=alert] a').first.click()
    assert quantity.evaluate('e => e === document.activeElement')
    quantity.fill('2')
    assert quantity.get_attribute('aria-describedby') is None
    page.get_by_role('radio', name='FBS').check()
    assert page.locator('[data-calculator] .form-field input').count() >= 6
    group = page.locator('#s08 details').first
    group.locator('summary').click()
    group.locator('input[type=checkbox]').first.check()
    operation = group.locator('.form-field input').first
    operation.fill('0')
    assert operation.get_attribute('aria-invalid') == 'true'
    group.locator('summary').click()
    page.locator('[role=alert] a').last.click()
    assert group.get_attribute('open') is not None
    assert operation.evaluate('e => e === document.activeElement')
    associations()

    page.goto(base + '/warehouse-costs/', wait_until='networkidle')
    warehouse = page.locator('[data-calculator] .form-field input').first
    warehouse.fill('-1')
    assert warehouse.get_attribute('aria-invalid') == 'true'
    associations()

    page.goto(base + '/packing/', wait_until='networkidle')
    form = page.locator('#s16 form')
    link = form.locator('[name=link]')
    form.evaluate('e => e.checkValidity()')
    assert link.get_attribute('aria-invalid') == 'true'
    assert page.locator('[id="' + link.get_attribute('aria-describedby') + '"]').is_visible()
    link.fill('https://example.com/product')
    assert link.get_attribute('aria-invalid') is None
    associations()
    assert form.locator('[type=submit]').is_disabled()

    page.goto(base + '/', wait_until='networkidle')
    capacity = page.locator('#s19 .form-field input')
    capacity.fill('0')
    assert capacity.get_attribute('aria-invalid') == 'true'
    associations()
    select = page.locator('#s06 select')
    select.select_option(index=1)
    assert select.input_value() == '1'
    page.goto(base + '/fbo/', wait_until='networkidle')
    page.locator('#s17 button[aria-controls=s17-controls]').click()
    counter = page.locator('#s17-controls input').first
    counter.fill('25')
    assert counter.input_value() == '25'
    associations()
    browser.close()
print('Общие поля и доступные ошибки: OK')
