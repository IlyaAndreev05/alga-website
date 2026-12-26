from playwright.sync_api import expect


def warehouse(page, base):
    for embedded in (True, False):
        page.goto(base if embedded else base + 'warehouse-costs/', wait_until='networkidle')
        panel = page.locator('section[data-calculator="warehouse"]')
        expect(panel).to_have_count(1)
        expect(panel.locator('h2' if embedded else 'h1')).to_have_count(1)
        assert page.evaluate('''() => {
            const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
            return ids.length === new Set(ids).size;
        }''')
        fields = panel.locator('input')
        expect(fields).to_have_count(7)
        fields.first.fill('50000')
        fields.nth(5).fill('42000')
        summary = panel.locator('aside')
        assert '8000' in ''.join(summary.inner_text().split())
        if embedded:
            panel.locator('a[href="#s08"]').click()
            expect(page.locator('#s08')).to_have_count(1)
            page.locator('#s08 a[href="#s07"]').click()
            expect(fields.first).to_have_value('50000')
            expect(panel.locator('a[href$="/warehouse-costs/"]')).to_have_count(1)
        else:
            expect(page.locator('#s08')).to_have_count(0)
            expect(panel.locator('a[href$="/calculator/"]')).to_have_count(1)
        fields.nth(6).fill('8000')
        assert 'одинаковы' in summary.inner_text()
        fields.nth(6).fill('-100')
        expect(panel.locator('[aria-invalid=true]')).to_have_count(1)
        assert 'одинаковы' not in summary.inner_text()
