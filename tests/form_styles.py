"""Проверка форм на запущенном сайте: python3 tests/form_styles.py http://127.0.0.1:3100/"""
import shutil
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/') + '/'
assert base.startswith(('http://127.0.0.1:', 'http://localhost:'))

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome'))
    page = browser.new_page()
    def border(control):
        return control.evaluate("e => getComputedStyle(e).borderColor")

    def checkbox_size(checkbox):
        size = checkbox.evaluate("""e => {
            const rect = e.getBoundingClientRect();
            const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
            return [rect.width, rect.height, root];
        }""")
        assert all(abs(side - 1.6875 * size[2]) < 0.1 for side in size[:2]), size

    def checkbox_states(checkbox):
        checkbox_size(checkbox)
        checkbox.scroll_into_view_if_needed()
        checkbox.evaluate("e => e.blur()")
        page.mouse.move(0, 0)
        width = checkbox.evaluate("e => parseFloat(getComputedStyle(e).borderTopWidth)")
        assert abs(width - 3) < 0.3, width  # Device-pixel rounding at non-integer DPR.
        checkbox.uncheck()
        unchecked = checkbox.evaluate("e => getComputedStyle(e).backgroundImage")
        checkbox.check()
        assert checkbox.is_checked()
        assert checkbox.evaluate("e => getComputedStyle(e).backgroundImage") != unchecked
        checkbox.focus()
        page.keyboard.press('Tab')
        page.keyboard.press('Shift+Tab')
        assert checkbox.evaluate('e => e === document.activeElement && e.matches(":focus-visible") && getComputedStyle(e).outlineStyle !== "none"')
        page.keyboard.press('Space')
        assert not checkbox.is_checked()
        checkbox.evaluate("e => e.disabled = true")
        checkbox.hover(force=True)
        assert checkbox.is_disabled()
        assert checkbox.evaluate("e => getComputedStyle(e).cursor") == 'not-allowed'
        checkbox.evaluate("e => e.disabled = false")

    def hover_field(field, label):
        field.scroll_into_view_if_needed()
        field.evaluate("e => e.blur()")
        page.mouse.move(0, 0)
        page.wait_for_timeout(200)
        normal = border(field)
        label.hover()
        page.wait_for_timeout(200)
        assert border(field) == normal, ('label changed field', normal, border(field))
        field.hover()
        page.wait_for_timeout(200)
        assert border(field) != normal, ('input hover unchanged', normal)

    for width in (320, 390, 1440):
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(base, wait_until='networkidle')
        form = page.locator('#s01 form').first
        checkbox = form.locator('input[type=checkbox]')
        label = checkbox.locator('..')
        text = label.locator('span').first
        box, text_box, card = checkbox.bounding_box(), text.bounding_box(), form.bounding_box()
        assert box and text_box and card
        checkbox_size(checkbox)
        assert box['x'] + box['width'] <= text_box['x'] and text_box['x'] + text_box['width'] <= card['x'] + card['width'] + 1, width
        checkbox_states(checkbox)
        contact = form.locator('input:not([type=checkbox])').first
        hover_field(contact, form.locator(f'label[for="{contact.get_attribute("id")}"]'))
        checkbox.check()
        assert checkbox.is_checked()
        checkbox.focus()
        page.keyboard.press('Space')
        assert not checkbox.is_checked()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

        page.goto(base + 'calculator/?scheme=FBS', wait_until='networkidle')
        field = page.locator('#s08 input[id$="-length"]')
        radio = page.locator('#s08 input[type=radio]').first
        radio_size = radio.evaluate("e => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]")
        assert radio_size == [1, 1], radio_size
        page.locator('#s08 details').first.locator('summary').click()
        operation = page.locator('#s08 details[open] input[type=checkbox]').first
        checkbox_states(operation)
        operation_box = operation.bounding_box()
        operation_text = operation.locator('..').locator('span').bounding_box()
        assert operation_box and operation_text and operation_box['x'] + operation_box['width'] <= operation_text['x']
        hover_field(field, page.locator(f'label[for="{field.get_attribute("id")}"]'))
        def style():
            return field.evaluate("e => { const s = getComputedStyle(e); return [s.borderColor, s.outlineStyle, s.boxShadow] }")
        def wait_color(color):
            page.wait_for_function("(args) => getComputedStyle(args[0]).borderColor === args[1]", arg=[field.element_handle(), color])
        field.click()
        wait_color('rgb(185, 71, 0)')
        assert style() == ['rgb(185, 71, 0)', 'none', 'none'], (width, style())
        field.press('Tab')
        page.keyboard.press('Shift+Tab')
        assert field.evaluate('e => e === document.activeElement && e.matches(":focus-visible")')
        assert style() == ['rgb(185, 71, 0)', 'none', 'none'], (width, style())
        field.fill('20')
        field.fill('')
        assert field.get_attribute('aria-invalid') == 'true'
        wait_color('rgb(181, 47, 32)')
        field.press('Tab')
        assert style() == ['rgb(181, 47, 32)', 'none', 'none'], (width, style())
        page.keyboard.press('Shift+Tab')
        assert field.evaluate('e => e === document.activeElement && e.matches(":focus-visible")')
        focused_error = style()
        assert focused_error[0:2] == ['rgb(181, 47, 32)', 'none'], (width, focused_error)
        assert 'inset' in focused_error[2], (width, focused_error)
        assert field.evaluate('e => getComputedStyle(e).borderTopWidth') == '3px'
        field.fill('20')
        assert field.get_attribute('aria-invalid') == 'false'
        page.goto(base + 'partners/', wait_until='networkidle')
        partner = page.locator('form input[type=checkbox]:visible').first
        checkbox_states(partner)
        partner.check()
        assert partner.is_checked()
        partner.focus()
        page.keyboard.press('Space')
        assert not partner.is_checked()
        page.goto(base + 'blog/packing/', wait_until='networkidle')
        blog_checkbox = page.locator('#checklist input[type=checkbox]').first
        checkbox_states(blog_checkbox)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    browser.close()
print('Форма главной и фокус калькулятора: OK')
