"""Проверка форм на запущенном сайте: python3 tests/form_styles.py http://127.0.0.1:3100/"""
import shutil
import sys
from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip('/') + '/'
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    page = browser.new_page(reduced_motion='reduce')
    page.route('**/api/leads/**', lambda route: route.abort())

    def checkbox_states(checkbox):
        # Resolve rem tokens in the same context as the control.
        dimensions = checkbox.evaluate("""e => {
            const rect = e.getBoundingClientRect();
            const style = getComputedStyle(e);
            const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
            return [rect.width, rect.height, root * parseFloat(style.getPropertyValue('--field-choice-size'))];
        }""")
        assert all(abs(side - dimensions[2]) < 0.1 for side in dimensions[:2]), dimensions
        checkbox.uncheck()
        checkbox.check()
        expect(checkbox).to_be_checked()
        checkbox.focus()
        page.keyboard.press('Tab')
        page.keyboard.press('Shift+Tab')
        expect(checkbox).to_be_focused()
        expect(checkbox).to_have_css('outline-style', 'none')
        expect(checkbox).to_have_css('border-color', color(checkbox, '--field-focus'))
        page.keyboard.press('Space')
        expect(checkbox).not_to_be_checked()
        checkbox.evaluate("e => e.disabled = true")
        try:
            expect(checkbox).to_be_disabled()
            expect(checkbox).to_have_css('cursor', 'not-allowed')
        finally:
            checkbox.evaluate("e => e.disabled = false")

    def color(field, token):
        return field.evaluate("""(element, name) => {
            const sample = document.createElement('span');
            sample.style.color = 'var(' + name + ')';
            element.parentElement.append(sample);
            const color = getComputedStyle(sample).color;
            sample.remove();
            return color;
        }""", token)

    def hover_field(field):
        field.scroll_into_view_if_needed()
        field.evaluate("e => e.blur()")
        page.mouse.move(0, 0)
        expect(field).to_have_css('border-color', color(field, '--field-edge'))
        label = page.locator(f'label[for="{field.get_attribute("id")}"]')
        expect(label).to_be_visible()
        assert field.evaluate('e => e.labels.length === 1')
        field.hover()
        expect(field).to_have_css('border-color', color(field, '--ink'))

    for width in (320, 390, 1440):
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(base, wait_until='networkidle')
        form = page.locator('#s01 form')
        checkbox = form.locator('input[name=consent]')
        text = checkbox.locator('..').locator('span').first
        box, text_box, card = checkbox.bounding_box(), text.bounding_box(), form.bounding_box()
        assert box and text_box and card
        assert box['x'] + box['width'] <= text_box['x'] and text_box['x'] + text_box['width'] <= card['x'] + card['width'] + 1, width
        checkbox_states(checkbox)
        hover_field(form.locator('input[name=contact]'))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        page.goto(base + 'calculator/?scheme=FBS', wait_until='networkidle')
        field = page.locator('#s08 input[id$="-length"]')
        radio = page.get_by_role('radio', name='FBS', exact=True)
        expect(radio).to_be_checked()
        assert radio.evaluate("""e => {
            const target = e.parentElement.getBoundingClientRect();
            return target.width >= 44 && target.height >= 44;
        }""")
        page.locator('#s08 details').first.locator('summary').click()
        operation = page.locator('#s08 details[open] input[type=checkbox]').first
        checkbox_states(operation)
        operation_box = operation.bounding_box()
        operation_text = operation.locator('..').locator('span').first.bounding_box()
        assert operation_box and operation_text and operation_box['x'] + operation_box['width'] <= operation_text['x']
        hover_field(field)
        normal_width = field.evaluate("e => getComputedStyle(e).borderTopWidth")
        field.click()
        expect(field).to_have_css('border-color', color(field, '--field-focus'))
        field.press('Tab')
        page.keyboard.press('Shift+Tab')
        expect(field).to_be_focused()
        expect(field).to_have_css('outline-style', 'none')
        expect(field).to_have_css('border-color', color(field, '--field-focus'))
        field.fill('20')
        field.fill('')
        expect(field).to_have_attribute('aria-invalid', 'true')
        expect(field).to_have_css('border-color', color(field, '--field-focus'))
        field.press('Tab')
        expect(field).to_have_css('border-color', color(field, '--field-error'))
        page.keyboard.press('Shift+Tab')
        expect(field).to_be_focused()
        expect(field).to_have_css('border-top-width', normal_width)
        field.fill('20')
        expect(field).not_to_have_attribute('aria-invalid', 'true')
        page.goto(base + 'partners/', wait_until='networkidle')
        checkbox_states(page.locator('main form input[type=checkbox]').first)
        page.goto(base + 'blog/packing/', wait_until='networkidle')
        checkbox_states(page.locator('#checklist input[type=checkbox]').first)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    browser.close()
print('Форма главной и фокус калькулятора: OK')
