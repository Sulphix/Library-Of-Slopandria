"""Optional browser regression checks for the seven interactive studios.

From the workspace root with Python Playwright and a Chromium browser available,
run python guides/workbench/check-browser.py --channel msedge. Without --channel
the test uses Playwright Chromium. No web server or persistent profile is needed.
"""

import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


GUIDES = Path(__file__).resolve().parents[1]
STUDIOS = ('fashion', 'vehicles', 'networking', 'music',
           'mechanics', 'frontend', 'illustration')

# Exercise the real menus, headers, exported Markdown and displayed comparisons.
# Exclude the title and caption strips when checking for a different drawing.
CHECK_PAGE = r"""async w=>{
   const g=guide,el=id=>document.getElementById(id);
   const failures=[],issue=(id,reason)=>failures.push([id,reason]);
   let exported=0,compared=0;
   const tick=()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)));
   for(const s of g.items){
     document.querySelector('.style[data-id="'+s.id+'"]').click();await tick();
     if(!el('error').hidden)issue(s.id,'error '+el('error').innerText);
     if(!el('after').offsetHeight)issue(s.id,'blank');
     if(document.documentElement.scrollWidth>innerWidth+1)issue(s.id,'body over '+document.documentElement.scrollWidth);
     for(const id of ['title','why','limit','watch','bar','fields','copy']){
       const e=el(id),b=e.getBoundingClientRect();
       if(b.right>innerWidth+2||b.left<-1||!b.width||b.height<1)issue(s.id,'geometry '+id+' '+b.left.toFixed()+' + '+b.width.toFixed());
       if(e.scrollWidth>e.clientWidth+3)issue(s.id,'over '+id+' '+(e.scrollWidth-e.clientWidth));
       if(['title','why','limit'].includes(id)&&e.textContent!==s[id])issue(s.id,'text '+id);
     }
     if(el('limit').getBoundingClientRect().bottom>innerHeight+1)issue(s.id,'limit below fold');
     if(w===1440){
       el('copy').click();
       const dialog=document.querySelector('dialog.vr-skill');
       const text=dialog.querySelector('textarea').value;
       if(!text.includes(s.why)||!text.includes(s.limit)||!text.includes(s.prompt)||!text.includes('name: '+el('vr-bar').dataset.guide+'-'+s.id)||text.includes('undefined'))issue(s.id,'skill text');
       const blocked=g.inactive?.(s,s.values)||{};
       s.fields.forEach((f,i)=>{
          const line='- **'+f[0]+'** ';
          if(text.includes(line)===!!blocked[i])issue(s.id,'field '+f[0]);
       });
       dialog.close();exported++;
     }
   }
   if(w===1440){
     for (const [i,{item,question}] of g.problems.entries()){
       const group=document.querySelector('.questions');
       group.open=true;
       group.querySelectorAll('button')[i].click();
       await tick();
       if(group.open||location.hash!=='#'+item.id||el('why').innerText!==item.why)issue(item.id,'question link');
     }
     for(const s of g.items){
       for(const phrase of [s.entry,g.problems.find(p=>p.item===s)?.question].filter(Boolean)){
         document.querySelector('.vr-search').click();
         const input=document.querySelector('.vr-dialog input');
         input.value=phrase;
         input.dispatchEvent(new Event('input'));
         if(document.querySelector('.vr-results a')?.getAttribute('href')!=='#'+s.id)issue(s.id,'search '+phrase);
         document.querySelector('.vr-dialog').close();
       }
     }
     for(const [i,[a,b]] of g.pairs.entries()){
       el('pairs').value=i;el('pairs').dispatchEvent(new Event('change'));
       await tick();
       if(document.querySelector('.study-delta').hidden||!document.querySelector('.study-delta').textContent.includes('→'))issue(b,'settings comparison missing');
       if(el('before').hidden||!el('error').hidden||el('title').textContent!==g.items.find(r=>r.id===b).title||el('left').textContent!=='Before · '+g.items.find(r=>r.id===a).title)issue(b,'comparison');
       if(document.querySelector('#after canvas')){
         const c=document.createElement('canvas');c.width=192;c.height=100;
         const ctx=c.getContext('2d',{willReadFrequently:true});
         const snap=id=>{ctx.drawImage(el(id).querySelector('canvas'),0,100,1440,702,0,0,192,100);return c.toDataURL()};
         if(snap('before')===snap('after'))issue(b,'initial drawing identical');
       }
       el('compare').click();compared++;
     }
   }
   return {n:g.items.length,exported,compared,bad:failures.length,issues:failures.slice(0,6)};
  }"""

# Render the actual Web Audio graph without needing speakers or audio capture.
CHECK_AUDIO = r"""async()=>{
 const issues=[],g=guide;let renders=0,peak=0,small=1,events=0,pairs=0;
 const sing=async(s,v)=>{
   const q=g.score(s,v),sr=16000;
   const ctx=new OfflineAudioContext(1,Math.ceil(q.length*q.step*sr)+50,sr);
   for(const e of q.notes){
     if(![e.n,e.w,e.x,e.v,e.attack].every(Number.isFinite)||e.x+e.w>q.length+.0001||e.w<=0||e.v<=0||e.x<0||e.attack>e.w||e.n>127||e.n<0)issues.push([s.id,e]);
     events++;g.audio.note(ctx,ctx.destination,e,q.step,e.x*q.step,q.type);
   }
   const audio=await ctx.startRendering(),data=audio.getChannelData(0);
   let hash=0,loud=0;
   for(let i=0;i<data.length;i++){
     if(!isFinite(data[i]))throw Error('Nonfinite '+s.id);
     loud=Math.max(loud,Math.abs(data[i]));
     hash=Math.imul(hash^Math.trunc(data[i]*32767),16777619);
   }
   if(loud<.001||loud>=1)issues.push([s.id,'silent or clipped',loud]);
   peak=Math.max(peak,loud);small=Math.min(small,loud);renders++;
   return hash;
 };
 for(const s of g.items){
   const v=s.fields.map(f=>f[3]);
   await sing(s,v);
   for(const [i,[name,min,max]] of s.fields.entries()){
     if(g.inactive?.(s,v)?.[i])continue;
     pairs++;
     const change=x=>{const w=[...v];w[i]=x;return Object.assign(w,g.adjust?.(s,i,w))};
     if(await sing(s,change(min))===await sing(s,change(max)))issues.push([s.id,name,'identical samples']);
   }
 }
 return {topics:g.items.length,pairs,renders,events,peak,small,issues:issues.slice(0,12)};
}"""


def guide_url(studio, suffix=''):
    return (GUIDES / studio / 'index.html').as_uri() + suffix


def check_studio(page, studio):
    page.goto(guide_url(studio, '?check'))
    page.wait_for_function(
        "document.getElementById('check')?.textContent.startsWith('Finished')",
        timeout=180000)
    summary = page.locator('#check').inner_text().strip()
    print(studio, summary, flush=True)
    assert summary.endswith(' 0 flags'), summary

    page.goto(guide_url(studio))
    assert page.title().endswith(' · Library Of Slopandria')
    expect(page.locator('.vr-brand')).to_have_accessible_name('Library Of Slopandria home')
    for width in (320, 390, 1440):
        page.set_viewport_size(dict(width=width, height=845 if width <= 800 else 975))
        result = page.evaluate(CHECK_PAGE, width)
        assert not result['bad'], (studio, width, result)
    print(f"  {result['exported']} skill previews and {result['compared']} pairs passed.", flush=True)
    if studio == 'music':
        result = page.evaluate(CHECK_AUDIO)
        assert not result['issues'], result
        print(f"  {result['renders']} audio renders, {result['events']} notes.", flush=True)


def check_session(page):
    # A preview can change the lesson without changing its parent URL.
    page.goto(guide_url('fashion', '#mail'))
    draft = page.locator('#request')
    draft.fill('Draft for mail')
    technique = page.locator('#slider0')
    technique.select_option('3')
    expect(page.locator('#title')).to_have_text('Scale armor')
    draft.fill('Draft for scales')
    page.locator('#copy').click()
    skill = page.locator('dialog[open] textarea').input_value()
    assert 'name: fashion-scale' in skill and 'Draft for scales' in skill
    assert 'Draft for mail' not in skill
    page.keyboard.press('Escape')
    page.locator('#pin').click()
    grip = page.locator('#grip')
    for key, amount in [('End', 100), ('Home', 0), ('ArrowRight', 3)]:
        grip.press(key)
        expect(grip).to_have_attribute('aria-valuenow', str(amount))
    page.get_by_role('button', name='Show both views').click()
    page.reload()
    expect(draft).to_have_value('Draft for scales')
    expect(page.locator('#frame.stacked')).to_be_visible()
    technique.select_option('0')
    expect(draft).to_have_value('Draft for mail')
    page.goto(guide_url('networking', '#rollback'))
    scrub = page.locator('#scrub')
    scrub.fill('12')
    page.locator('#pin').click()
    expect(scrub).to_have_attribute('aria-valuetext', 'Frame 12')
    page.reload()
    expect(scrub).to_have_value('12')
    page.locator('#advance').click()
    expect(scrub).to_have_value('13')

    # A shorter trip holds its last frame while a longer route completes.
    page.goto(guide_url('networking', '#listen-server'))
    direct = page.locator('#slider1')
    direct.press('Home')
    page.locator('#pin').click()
    direct.press('End')
    page.wait_for_function("document.getElementById('scrub').max==='115'")
    scrub.press('End')
    expect(scrub).to_have_attribute('aria-valuetext', '575 ms · Before held')


def check_practice(page):
    page.goto(guide_url('illustration', '#pressure'))
    paper = page.locator('#after canvas')
    for key in ['Space', 'ArrowRight', 'Shift+ArrowUp', 'Space', 'Escape']:
        paper.press(key)
    page.locator('#pin').click()
    page.wait_for_function("""() => {
        const [a,b]=document.querySelectorAll('#frame canvas');
        return a.toDataURL()===b.toDataURL();
    }""")
    page.locator('#slider1').fill('40')
    page.wait_for_function("""() => {
        const [a,b]=document.querySelectorAll('#frame canvas');
        return a.toDataURL()!==b.toDataURL();
    }""")
    original = paper.evaluate('c => c.toDataURL()')
    page.evaluate("location.hash='woodcut'")
    expect(page.locator('#title')).to_have_text('Relief woodcut')
    page.reload()
    page.evaluate("location.hash='pressure'")
    expect(page.locator('#title')).to_have_text('Pressure and taper')
    expect(page.locator('#slider1')).to_have_value('40')
    page.wait_for_function("s=>document.querySelector('#after canvas').toDataURL()===s", arg=original)
    page.goto(guide_url('mechanics', '#risk'))
    game = page.locator('#extra')
    for _ in range(5):
        game.get_by_role('button', name='Try again').click()
    game.get_by_role('button', name='Undo').click()
    page.reload()
    expect(game).to_contain_text('4 choices')
    page.goto(guide_url('frontend', '#manual-tabs'))
    tabs = page.locator('#after').get_by_role('tab')
    tabs.first.press('ArrowRight')
    expect(tabs.nth(1)).to_be_focused()
    expect(tabs.first).to_have_attribute('aria-selected', 'true')
    page.keyboard.press('Space')
    expect(tabs.nth(1)).to_have_attribute('aria-selected', 'true')
    page.goto(guide_url('frontend', '#submit-errors'))
    field = page.locator('#after').get_by_role('textbox')
    field.press('Enter')
    expect(field).to_have_attribute('aria-invalid', 'true')
    field.fill('Stone')
    field.press('Enter')
    expect(page.locator('#after .err')).to_contain_text('Ready to print')


def check_vehicle(page):
    page.goto(guide_url('vehicles', '#tumblehome'))
    expect(page.locator('#play')).to_be_hidden()
    angle = page.locator('#slider0')
    angle.fill('0')
    surface = page.locator('#after canvas')
    rect = surface.bounding_box()
    x, y = rect['x'] + rect['width']/2, rect['y'] + rect['height']/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + rect['width']/4, y, steps=4)
    page.mouse.up()
    expect(angle).to_have_value('55')
    expect(page.locator('#error')).to_be_hidden()
    with page.expect_download() as save:
        page.locator('#download').click()
    assert save.value.suggested_filename == 'tumblehome.png'
    assert save.value.path().stat().st_size > 10000


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel', help='Installed browser channel, for example msedge.')
    channel = parser.parse_args().channel
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=channel, headless=True)
        for group in ('catalog', 'motion', 'interactions', 'software'):
            page = browser.new_page(viewport=dict(width=1440, height=940),
                                    reduced_motion='no-preference' if group == 'motion' else 'reduce',
                                    offline=True)
            page.on('pageerror', lambda error: errors.append(str(error)))
            if group == 'catalog':
                for studio in STUDIOS:
                    check_studio(page, studio)
            elif group == 'motion':
                check_studio(page, 'frontend')
                page.goto(guide_url('frontend', '#active-state'))
                expect(page.locator('#slider2')).to_be_enabled()
                page.emulate_media(reduced_motion='reduce')
                expect(page.locator('#slider2')).to_be_disabled()
                expect(page.locator('#slider3')).to_be_disabled()
                page.emulate_media(reduced_motion='no-preference')
                expect(page.locator('#slider2')).to_be_enabled()
            elif group == 'interactions':
                check_session(page)
                check_practice(page)
                check_vehicle(page)
            else:
                page.add_init_script("""(() => {
                    const get=HTMLCanvasElement.prototype.getContext;
                    HTMLCanvasElement.prototype.getContext=function(t,o){
                        return t.includes('webgl') ? null : get.call(this,t,o);
                    };
                })()""")
                check_vehicle(page)
            page.close()
            assert not errors, errors[:5]
            print(group, 'passed.', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
