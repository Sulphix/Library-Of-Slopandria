"""Offline search checks with Playwright. Run python guides/check-search.py --channel msedge."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('--channel')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
home = (root / 'index.html').as_uri()
history_key = 'visual-references.missed.v1'


def verify(page):
    page.set_default_timeout(7000)
    page.goto(home)
    guides = page.evaluate('referenceGuides.filter(g=>!g.files).map(g=>g.id)')
    dialog = page.locator('.vr-dialog:not(.vr-skill)')
    query = dialog.locator('input')
    links = dialog.locator('.vr-results a')
    review = dialog.locator('.vr-review')
    local = page.locator('#query')
    related = page.locator('.vr-local-suggestions a')
    page.locator('#vr-find').click()
    query.fill('network switching')
    expect(links.first).to_have_attribute('data-key', 'networking/make-before-break')
    expect(links).to_have_count(9)
    assert not page.evaluate('!!window.referenceRank'), 'Cold direct searches must avoid loading vectors'
    query.fill('network switch')
    expect(links.first).to_have_attribute('data-key', 'networking/mac-learning')
    query.fill('kerinng')
    query.fill('network switching')
    page.wait_for_timeout(200)
    expect(links.first).to_have_attribute('data-key', 'networking/make-before-break')
    assert not page.evaluate('!!window.referenceRank')
    for phrase, target in [
        ('automobile', 'vehicles/stance'),
        ('network switches', 'networking/mac-learning'),
        ('changing wifi to 4g', 'networking/break-before-make'),
        ('the car keeps bouncing', 'vehicles/underdamped'),
        ('kerinng', 'typography/kerning')
    ]:
        query.fill(phrase)
        expect(links.first).to_have_attribute('data-key', target)
        expect(dialog.locator('.vr-related strong')).to_have_text('Related topics')
    assert not page.evaluate('key=>localStorage.getItem(key)', history_key)
    query.fill('zzz-nonexistent-xyz')
    expect(dialog.locator('.vr-results')).to_contain_text('No close match')
    query.press('Enter')
    review.click()
    expect(dialog.locator('.vr-retry')).to_have_count(1)
    expect(dialog.locator('.vr-retry')).to_contain_text('1×')
    dialog.locator('.vr-retry').click()
    expect(dialog.locator('.vr-results')).to_contain_text('No close match')
    query.press('Escape')
    page.reload()
    page.locator('#vr-find').click()
    review.click()
    expect(dialog.locator('.vr-retry')).to_contain_text('2×')
    with page.expect_download() as downloaded:
        dialog.get_by_text('Export JSON', exact=True).click()
    records = json.loads(downloaded.value.path().read_text(encoding='utf-8'))
    assert len(records)==1 and records[0]['count']==2 and records[0]['suggestions']==[]
    dialog.get_by_text('Clear history', exact=True).click()
    dialog.get_by_text('Pause logging', exact=True).click()
    review.click()
    query.fill('zzzz-unrelated-zzzz')
    query.press('Escape')
    assert not page.evaluate('key=>localStorage.getItem(key)', history_key)
    page.locator('#vr-find').click()
    review.click()
    dialog.get_by_text('Resume logging', exact=True).click()
    review.click()
    query.fill('sample@example.com')
    query.press('Escape')
    assert not page.evaluate('key=>localStorage.getItem(key)', history_key)
    print('Direct, related, typo, stale results, local history, export and privacy passed.', flush=True)

    for guide in guides:
        page.goto((root/'guides'/guide/'index.html').as_uri())
        if not local.is_visible():
            page.locator('#browse').click()
        local.fill('kerinng')
        expect(related.first).to_have_attribute('data-key','typography/kerning')
        expect(page.locator('#count')).to_contain_text('related' if guide=='typography' else 'elsewhere')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), guide
        local.fill('')
        expect(related).to_have_count(0)
        page.locator('.vr-search').click()
        query.fill('network switching')
        expect(links.first).to_have_attribute('data-key','networking/make-before-break')
        page.keyboard.press('Escape')
        print(guide, flush=True)

    page.goto((root/'guides/networking/index.html').as_uri())
    page.locator('#browse').click()
    local.fill('network switching')
    expect(page.locator('#families .style').first).to_have_attribute('data-id','make-before-break')
    page.locator('#saved').click()
    local.fill('changing wifi to 4g')
    expect(page.locator('.vr-local-suggestions')).to_contain_text('No matches in this filter')
    expect(related).to_have_count(0)
    page.locator('#all').click()
    local.fill('changing wifi to 4g')
    expect(related.first).to_have_attribute('data-key','networking/break-before-make')
    n=page.evaluate('history.length')
    local.press('Enter')
    expect(page.locator('#title')).to_have_text('Break-before-make handover')
    assert page.evaluate('history.length')==n
    expect(local).to_have_value('')
    page.locator('.vr-search').click()
    review.click()
    expect(dialog.locator('.vr-retry')).to_contain_text('Networking')
    assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth+1')
    page.keyboard.press('Escape')
    print(len(guides),'guides, narrow layout, filters, keyboard and navigation passed.', flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel, headless=True)
    page = browser.new_page(offline=True, viewport=dict(width=360,height=800), reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
    verify(page)
    browser.close()
    assert not errors, errors[:4]
