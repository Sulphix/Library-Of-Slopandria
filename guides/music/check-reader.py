"""Additional offline browser coverage for the score reader in Music.

Run python guides/music/check-reader.py --channel msedge, or omit --channel
to use Playwright Chromium. The shared workbench check renders the audio graph.
"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


READ_EVERY_PART = r"""async()=>{
  const el=id=>document.getElementById('score-'+id),tick=()=>new Promise(res=>requestAnimationFrame(res));
  let errors=[],checks=0;
  for(const s of guide.items){
    document.querySelector('.style[data-id="'+s.id+'"]').click();await tick();
    const p=el('part'),r=el('readout'),pos=el('position'),q=guide.score(s,s.values);
    for(const choice of [...p.options]){
      p.value=choice.value;
      p.dispatchEvent(new Event('change'));
      const attacks=guide.audio.attacks(q,+choice.value);
      if(+pos.max!==attacks.length-1||el('solo').hidden!==(choice.value==='-1'))errors.push([s.id,'selection']);
      for(const value of [0,+pos.max]){
        pos.value=value;
        pos.dispatchEvent(new Event('input'));
        if(!r.textContent.includes(' ms')||/undefined|NaN/.test(r.textContent))errors.push([s.id,'text']);
        if(r.scrollWidth>r.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)errors.push([s.id,'geometry']);
        if(!r.textContent.includes((attacks[value].x*q.step).toFixed(3)+' s'))errors.push([s.id,'elapsed']);
        checks++;
      }
    }
  }
  return {checks,errors:errors.length,sample:errors.slice(0,5)};
}"""


def check_reader(page):
    url = Path(__file__).with_name('index.html').resolve().as_uri()
    page.goto(url + '#vertical-layering')
    reader = page.locator('#score-reader summary')
    slider = page.locator('#score-position')
    part = page.locator('#score-part')
    attack = page.locator('#score-hear')
    solo = page.locator('#score-solo')
    details = page.locator('#score-readout')
    reader.press('Enter')
    part.select_option('1')
    slider.press('ArrowRight')
    prior = details.inner_text()
    attack.press('Enter')
    expect(attack).to_have_attribute('aria-pressed', 'true')
    expect(attack).to_have_attribute('aria-pressed', 'false')
    solo.press('Enter')
    expect(solo).to_have_attribute('aria-pressed', 'true')
    page.reload()
    expect(part).to_have_value('1')
    expect(slider).to_have_value('1')
    expect(solo).to_have_attribute('aria-pressed', 'false')
    assert details.inner_text() == prior
    page.goto(url + '#rondo')
    expect(page.locator('#title')).to_contain_text('Rondo')
    page.goto(url + '#vertical-layering')
    expect(part).to_have_value('1')
    expect(slider).to_have_value('1')
    page.locator('#score-prev').press('Enter')
    expect(slider).to_have_value('0')
    page.locator('#score-next').press('Enter')
    expect(slider).to_have_value('1')
    result = page.evaluate(READ_EVERY_PART)
    assert not result['errors'], result
    print('Score reader passed.', result['checks'], 'part and attack checks.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page(offline=True, reduced_motion='reduce',
                                viewport=dict(width=320, height=810))
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        check_reader(page)
        assert not errors, errors[:5]
        browser.close()
