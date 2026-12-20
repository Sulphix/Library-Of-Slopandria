"""Additional keyboard, persistence and export tests for this studio.
Run python guides/game-architecture/check-browser.py --channel msedge.
Use guides/workbench/check-browser.py for the shared controls and comparisons.
"""
from pathlib import Path
import argparse

from playwright.sync_api import expect, sync_playwright


def exercise(page, width):
    key = page.locator
    page.goto(Path(__file__).with_name('index.html').resolve().as_uri() + '#double-buffer')
    expect(key('#title')).to_have_text('Double-buffered state')
    scrub = key('#scrub')
    trace = key('#trace-list')
    code = key('#trace-code')
    skill = key('dialog.vr-skill textarea')
    scrub.press('Home')
    expect(trace.locator('[aria-current=step] strong')).to_contain_text('1 · Tick 1')
    key('#advance').press('Enter')
    expect(scrub).to_have_value('1')
    key('#extra button').nth(0).press('Space')
    expect(scrub).to_have_value('0')
    key('#extra button').nth(1).press('Enter')
    expect(scrub).to_have_value('5')
    key('#play').press('Enter')
    key('#extra button').nth(2).press('Enter')
    expect(key('#play')).to_contain_text('Play')
    expect(key('#trace-inspector summary')).to_be_focused()
    trace.locator('button').nth(2).press('Space')
    expect(scrub).to_have_value('2')
    expect(trace.locator('button').nth(2)).to_have_attribute('aria-current', 'step')
    assert 'Step 3' in key('#after canvas').get_attribute('aria-label')
    key('#return-trace').press('Enter')
    expect(scrub).to_be_focused()
    key('#slider1').press('ArrowRight')
    key('#slider2').press('ArrowLeft')
    expect(code).to_contain_text('relay(2, 11, 3)')
    key('#slider0').select_option('1')
    expect(code).to_contain_text('relay(1, 11, 3)')
    expect(key('#title')).to_have_text('Reverse in-place update')
    key('#with-code').press('Space')
    key('#copy').press('Enter')
    for kind in ['full', 'compact', 'quick']:
        key('#skill-format').select_option(kind)
        body = skill.input_value()
        assert (code.text_content() in body) == (kind != 'quick'), kind
    page.keyboard.press('Escape')
    key('#include').press('Space')
    expect(key('#with-code')).to_be_disabled()
    key('#copy').press('Enter')
    key('#skill-format').select_option('full')
    assert 'console.table(' not in skill.input_value()
    page.keyboard.press('Escape')
    key('#include').press('Space')
    page.reload()
    expect(key('#with-code')).to_be_checked()
    expect(key('#with-code')).to_be_enabled()
    expect(code).to_contain_text('relay(1, 11, 3)')
    key('#reset').press('Space')
    key('#pairs').select_option('0')
    key('#grip').press('End')
    expect(key('#grip')).to_have_attribute('aria-valuenow', '100')
    page.get_by_role('button', name='Show both views').press('Space')
    expect(key('#grip')).to_be_hidden()
    page.get_by_role('button', name='Use divider').press('Enter')
    key('#compare').press('Enter')
    before = key('#title').inner_text()
    key('#next').press('Enter')
    expect(key('#title')).not_to_have_text(before)
    key('#prev').press('Enter')
    expect(key('#title')).to_have_text(before)
    issues = page.evaluate("""async () => {
        const get = id => document.getElementById(id);
        const errors = [];
        get('trace-inspector').open = true;
        for (const item of guide.items) {
            document.querySelector('.style[data-id="' + item.id + '"]').click();
            await new Promise(resolve => requestAnimationFrame(resolve));
            if (document.documentElement.scrollWidth > innerWidth + 1) errors.push([item.id, 'body']);
            for (const id of ['extra', 'trace-list', 'trace-inspector']) {
                const el = get(id);
                if (el.scrollWidth > el.clientWidth + 2) errors.push([item.id, id]);
            }
            if (get('trace-list').children.length !== guide.trace(item, item.values).length)
                errors.push([item.id, 'trace']);
            if (get('trace-code').textContent !== guide.source(item, item.values))
                errors.push([item.id, 'code']);
            if (!get('after').querySelector('canvas').getAttribute('aria-label').includes(item.title))
                errors.push([item.id, 'description']);
            if (!get('error').hidden) errors.push([item.id, 'error']);
        }
        return errors;
    }""")
    assert not issues, issues[:8]
    print(f'{width}px keyboard, trace, skill preview and reload passed.', flush=True)


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--channel')
    failures = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.parse_args().channel, headless=True)
        for width in [320, 1440]:
            page = browser.new_page(offline=True, reduced_motion='reduce',
                                    viewport=dict(width=width, height=920))
            page.on('pageerror', lambda e: failures.append(str(e)))
            exercise(page, width)
            page.close()
        browser.close()
    assert not failures, failures
