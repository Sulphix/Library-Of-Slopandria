"""Exercise the local narrative UI in a fresh offline browser context."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright


def exercise(page, width):
    url = Path(__file__).with_name('index.html').resolve().as_uri()
    page.set_viewport_size(dict(width=width, height=920))
    page.set_default_timeout(5000)

    def visit(topic):
        page.goto(url + '#' + topic)
        page.wait_for_function("id => document.querySelector('#title')?.textContent === guide.items.find(t => t.id === id)?.title", arg=topic)

    def activate(key):
        button = page.locator('#after button[data-key="' + key + '"]')
        button.press('Enter')

    def type_command(text):
        field = page.locator('#after .f-command input')
        field.fill(text)
        field.press('Enter')

    def visible(query):
        return page.locator('#after ' + query).text_content()

    def fits():
        failures = page.evaluate("""() => [...document.querySelectorAll('#after .ferry, #after .ferry *')]
          .filter(e=>e.clientWidth > 0 && e.scrollWidth > e.clientWidth+3 && !e.matches('input'))
          .map(e=>[e.localName,e.className,e.scrollWidth,e.clientWidth]).slice(0,5)""")
        assert not failures, failures
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')

    visit('parser-feedback')
    type_command('shout')
    assert 'RING TELEPHONE' in visible('.f-command small')
    assert page.locator('#after [data-key=undo]').is_disabled()
    fits()
    visit('disambiguation')
    type_command('<img src=x>')
    assert 'No matching command' in visible('.f-command small')
    assert not page.locator('#after img').count()
    type_command('TAKE   KEY')
    assert 'Which key' in visible('.f-content p')
    assert page.locator('#after .f-command input').evaluate('e=>e===document.activeElement')
    type_command('iron')
    assert 'Goal met' in visible('.f-place') and 'iron key' in visible('.f-content p')
    page.reload()
    assert 'Goal met' in visible('.f-place')
    activate('undo')
    assert 'Which key' in visible('.f-content p')
    activate('undo')
    page.locator('#slider1').select_option('1')
    type_command('take key')
    assert 'Goal missed' in visible('.f-place')
    page.locator('#copy').click()
    exported = page.locator('dialog.vr-skill[open] textarea').input_value()
    for phrase in ['Object disambiguation', 'Play these choices in order.', 'TAKE BRASS KEY', 'Prefer brass']:
        assert phrase in exported, phrase
    assert '<img src=x>' not in exported
    page.keyboard.press('Escape')

    visit('time-cave')
    activate('quay')
    activate('routes')
    assert '8 of 8' in visible('.f-content b')
    activate('scope')
    assert '4 of 4' in visible('.f-content b')
    assert page.locator('#after [data-key^="route-"]:enabled').count() == 4
    fits()
    page.reload()
    assert '4 of 4' in visible('.f-content b')
    activate('route-leaf0')
    assert 'Stay on the quay' in visible('.f-log')
    assert 'Goal met' in visible('.f-place')
    activate('again')
    assert page.locator('#after [data-key=undo]').is_disabled()

    visit('cardinal-plurals')
    assert visible('.f-content p') == '2 bilety'
    page.locator('#pin').click()
    page.locator('#slider0').press('Home')
    assert visible('.f-content p') == '0 biletów'
    assert page.locator('#before .f-content p').inner_text() == '2 bilety'
    page.locator('#slider2').select_option('1')
    assert visible('.f-content p') == 'Brak biletów'
    activate('add')
    assert visible('.f-content p') == '1 bilet'
    assert page.locator('#before .f-content p').inner_text() == '3 bilety'
    page.locator('#compare').click()
    page.reload()
    assert visible('.f-content p') == '1 bilet'
    assert page.locator('#slider2').input_value() == '1'
    fits()
    visit('nested-tunnels')
    for key in ['order-0', 'check-1', 'check-2', 'return', 'return', 'return', 'do-0']:
        activate(key)
    assert 'Goal met' in visible('.f-place')
    page.reload()
    assert 'Goal met' in visible('.f-place')
    fits()
    failures = page.evaluate("""() => {
        const failed = [];
        for (const [id] of guide.model.plays) {
            document.querySelector('.style[data-id="'+id+'"]').click();
            const check = () => {
                for (const e of document.querySelectorAll('#after .ferry, #after .ferry *')) {
                    if (e.clientWidth > 0 && e.scrollWidth>e.clientWidth+3 && !e.matches('input')) {
                        failed.push([id,e.localName,e.className,e.scrollWidth,e.clientWidth]);
                        break;
                    }
                }
            };
            check();
            const routes=document.querySelector('#after [data-key=routes]');
            routes.click();
            check();
            routes.click();
        }
        return failed;
    }""")
    assert not failures, (len(failures), failures[:8])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel', help='For example msedge or chrome')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=parser.parse_args().channel, headless=True)
        for width in [320, 1440]:
            errors = []
            page = browser.new_page(offline=True, reduced_motion='reduce')
            page.on('pageerror', lambda e: errors.append(str(e)))
            exercise(page, width)
            assert not errors, errors[:8]
            page.close()
            print(width, 'px · parser, keyboard, replay, routes, comparison, skill preview and story layouts passed.')
        browser.close()
