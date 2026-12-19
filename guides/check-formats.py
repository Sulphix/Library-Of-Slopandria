"""Run with Python Playwright, optionally passing --channel msedge."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--channel')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel, headless=True)
    page = browser.new_page(offline=True, viewport=dict(width=320, height=845),
                            reduced_motion='reduce')
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((root/'index.html').as_uri())
    guides = page.evaluate('referenceGuides.filter(g=>!g.files).map(g=>g.id)')
    assert page.locator('.vr-count').count() == page.evaluate('referenceGuides.length')
    for guide in guides:
        print(guide, flush=True)
        page.goto((root/'guides'/guide/'index.html').as_uri())
        page.locator('#request').evaluate("""el=>{
          el.value='Keep this edited instruction.';
          el.dispatchEvent(new Event('input',{bubbles:true}));
        }""")
        if guide == 'character-design':
            label = page.evaluate("""()=>{
              const el=[...document.querySelectorAll('#fields input[type=range]')].at(-1);
              el.value=el.value===el.max?el.min:el.max;
              el.dispatchEvent(new Event('input',{bubbles:true}));
              const item=window.guide.items[0];
              const i=item.fields.findIndex((f,i)=>item.values[i]!==f[3]);
              if(i<5)throw Error('Expected to change a later control');
              return item.fields[i][0]+' '+item.values[i];
            }""")
        page.locator('#copy').evaluate('el=>el.click()')
        dialog = page.locator('dialog.vr-skill[open]')
        preview = dialog.locator('textarea')
        full = preview.input_value()
        assert 'Keep this edited instruction.' in full and '## Further reading' in full
        for mode in ['compact', 'quick', 'full']:
            dialog.locator('select').select_option(mode)
            text = preview.input_value()
            assert 'Keep this edited instruction.' in text and 'undefined' not in text
            assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth+1')
            assert dialog.locator('#skill-install').is_visible() == (mode!='quick')
            if mode=='compact':
                assert text.startswith('---\nname: ') and '## Limit' in text
                assert len(text)<len(full)
                if guide=='character-design':
                    assert label in text, (label, text)
            elif mode=='quick':
                assert text.startswith('# ') and '## Check' in text and '## Reference settings' not in text
                assert 'guides/'+guide+'/index.html#' in text
                if guide=='frontend':
                    with page.expect_download() as save:
                        dialog.locator('#skill-save').click()
                    assert save.value.suggested_filename.startswith('frontend-')
                    assert save.value.path().read_text(encoding='utf-8') == text
            else:
                assert full == text
        page.keyboard.press('Escape')
        assert dialog.count()==0
        if guide=='character-design':
            page.evaluate("""()=>{
              document.getElementById('pin').click();
              const el=[...document.querySelectorAll('#fields input[type=range]')].at(-1);
              el.value=el.value===el.max?el.min:el.max;
              el.dispatchEvent(new Event('input',{bubbles:true}));
              document.getElementById('copy').click();
            }""")
            dialog.locator('select').select_option('compact')
            assert any(line.startswith('- '+label) and ' → ' in line for line in preview.input_value().splitlines())
            page.keyboard.press('Escape')
            page.evaluate("""()=>{
              document.getElementById('include').checked=false;
              document.getElementById('copy').click();
            }""")
            dialog.locator('select').select_option('compact')
            assert '## Reference settings' not in preview.input_value()
            page.keyboard.press('Escape')
        assert not errors, errors[:2]
    print('All formats passed',len(guides),'guides offline')
    browser.close()
