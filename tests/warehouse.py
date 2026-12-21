def warehouse(page, base):
    page.goto(base + 'warehouse-costs/', wait_until='networkidle')
    assert not page.locator('#s08').count()
    fields = page.locator('main input')
    assert fields.count() == 7
    fields.first.fill('50000')
    fields.nth(5).fill('42000')
    summary = page.locator('main aside')
    assert '8000' in ''.join(summary.inner_text().split())
    fields.nth(6).fill('8000')
    assert 'одинаковы' in summary.inner_text()
    fields.nth(6).fill('-100')
    assert page.locator('[aria-invalid=true]').count() == 1
    assert 'одинаковы' not in summary.inner_text()
