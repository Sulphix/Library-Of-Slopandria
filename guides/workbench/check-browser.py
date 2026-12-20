"""Optional browser regression checks for the interactive studios.

From the workspace root with Python Playwright and a Chromium browser available,
run python guides/workbench/check-browser.py --channel msedge. Without --channel
the test uses Playwright Chromium. No web server or persistent profile is needed.
"""

import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


GUIDES = Path(__file__).resolve().parents[1]
STUDIOS = tuple(sorted(index.parent.name for index in GUIDES.glob('*/index.html')
                       if '../workbench/atlas.js' in index.read_text(encoding='utf-8')))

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


def check_game_testing(page):
    page.goto(guide_url('game-testing', '#reproduce'))
    page.locator('#extra button').first.press('Enter')
    for _ in range(4):
        page.locator('#extra button').last.press('Space')
    expect(page.locator('#extra output')).to_contain_text('expected 1, got 0')
    page.locator('#slider1').press('ArrowDown')
    page.locator('#slider2').press('End')
    expect(page.locator('#extra output')).to_contain_text('Route checks passed')
    page.goto(guide_url('game-testing', '#reachability'))
    page.goto(guide_url('game-testing', '#reproduce'))
    expect(page.locator('#slider1')).to_have_value('1')
    expect(page.locator('#slider2')).to_have_value('6')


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


def check_keyboard(page):
    """Exercise focus and committed state, including replay at phone width."""
    page.set_default_timeout(5000)
    root = page.locator('#after .wk')
    output = root.locator('.wk-echo')
    press = page.keyboard.press

    def open_lab(topic):
        page.goto(guide_url('ui-ux', '#' + topic))
        expect(root).to_be_visible()
        expect(root.locator('.wk-debug')).to_be_visible()
        assert root.evaluate('el => el.scrollWidth <= el.clientWidth + 1'), topic

    for width in (320, 1440):
        page.set_viewport_size(dict(width=width, height=920))
        open_lab('tree-view')
        root.locator('[data-node="0"]').focus()
        press('ArrowRight')
        expect(root.locator('[data-node="1"]')).to_be_focused()
        press('ArrowDown')
        expect(output).to_contain_text('Coast')
        press('Enter')
        expect(output).to_contain_text('Cedar valley')
        press('ArrowLeft')
        press('ArrowLeft')
        expect(root.locator('[data-node="0"]')).to_have_attribute('aria-expanded', 'false')

        open_lab('reorder-listbox')
        root.locator('[role="option"]').nth(1).focus()
        press('Alt+ArrowUp')
        expect(root.locator('[role="option"]').first).to_be_focused()
        expect(root.locator('[role="option"]').first).to_contain_text('Beacon ridge')

        open_lab('actions-menu')
        trigger = root.locator('[aria-haspopup]')
        trigger.focus()
        press('ArrowUp')
        expect(root.locator('[role="menuitem"]').last).to_be_focused()
        press('ArrowDown')
        expect(root.locator('[role="menuitem"]').first).to_be_focused()
        press('Escape')
        expect(trigger).to_be_focused()
        expect(output).to_have_text('No command chosen')

        open_lab('edit-grid')
        cells = root.locator('[role="gridcell"]')
        cells.first.focus()
        press('ArrowRight')
        press('Enter')
        root.locator('input').fill('24')
        press('Escape')
        expect(cells.nth(1)).to_have_text('11')
        expect(cells.nth(1)).to_be_focused()
        press('Enter')
        root.locator('input').fill('24')
        press('Enter')
        expect(cells.nth(1)).to_have_text('24')

        # A tab in either direction leaves the entire grid from the editor.
        for key in ('Tab', 'Shift+Tab'):
            cells.nth(1).focus()
            press('Enter')
            root.locator('input').fill('55')
            press(key)
            expect(cells.nth(1)).to_have_text('24')
            assert root.evaluate('el => !el.contains(document.activeElement) && document.activeElement!==document.body')
        cells.nth(1).focus()
        press('F2')
        root.locator('input').fill('100')
        press('Enter')
        expect(root.locator('input')).to_be_focused()
        press('Escape')
        expect(cells.nth(1)).to_have_text('24')

        open_lab('calendar-grid')
        assert root.locator('.wk-days th').evaluate_all(
            "nodes=>nodes.length===7 && nodes.every(n=>n.scrollWidth<=n.clientWidth+1)")
        active = root.locator('button[data-day][tabindex="0"]')
        active.focus()
        press('PageDown')
        expect(active).to_have_accessible_name('February 29, 2028')
        expect(output).to_contain_text('January 31, 2028')
        press('Home')
        press('Enter')
        expect(output).to_contain_text('February 28, 2028')

        open_lab('mixed-checkbox')
        group = root.locator('input').first
        assert group.evaluate('el => el.indeterminate')
        group.focus()
        for value in (5, 0, 2):
            press('Space')
            expect(output).to_contain_text(str(value) + ' / 5')

        open_lab('dual-slider')
        thumbs = root.locator('[role="slider"]')
        thumbs.first.focus()
        press('End')
        expect(thumbs.first).to_have_attribute('aria-valuenow', '16')
        press('Tab')
        expect(thumbs.last).to_be_focused()
        expect(thumbs.last).to_have_attribute('aria-valuemin', '18')
        press('Home')
        expect(output).to_contain_text('16 – 18')

        open_lab('splitter')
        pane = root.locator('[role="separator"]')
        pane.focus()
        press('ArrowLeft')
        press('Enter')
        expect(pane).to_have_attribute('aria-valuenow', '0')
        press('Enter')
        expect(pane).to_have_attribute('aria-valuenow', '35')

        open_lab('time-segments')
        root.locator('input').last.focus()
        press('End')
        press('ArrowUp')
        expect(output).to_contain_text('18:00')
        press('ArrowDown')
        expect(output).to_contain_text('17:55')
    page.set_default_timeout(30000)


def check_lesson_notes(page):
    """Read each note, change a real control with the keyboard and check the skill snapshot."""
    def skill_settings(topic):
        page.locator('#copy').evaluate('button => button.click()')
        dialog = page.locator('dialog.vr-skill[open]')
        dialog.locator('select').select_option('full')
        text = dialog.locator('textarea').input_value()
        expected = page.evaluate('id => window.lessonNotes[id].verify', topic)
        assert expected and expected in text and '## Further reading' in text, topic
        assert '## Reference settings' in text and 'undefined' not in text, topic
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
        return text.split('## Reference settings')[1].split('## Verify the result')[0]

    page.set_viewport_size(dict(width=320, height=800))
    for guide, field in [('terrain-and-maps', '#sliders input[type=range]'),
                         ('game-development', '#sliders input[type=range]'),
                         ('art-direction', '#fields input[type=range]')]:
        page.goto(guide_url(guide))
        ids = page.evaluate('Object.keys(window.lessonNotes)')
        assert ids
        for topic in ids:
            page.goto(guide_url(guide, '#' + topic))
            note = page.locator('#lesson-note')
            expect(note).to_have_attribute('data-topic', topic)
            expect(note).to_be_visible()
            # Exercise the native summary with a keyboard even inside the narrow layout.
            note.locator('summary').press('Enter')
            expect(note.locator('[data-evidence]')).to_be_visible()
            expect(note.locator('[data-experiment]')).to_be_visible()
            assert page.evaluate("""() => {
                const panel=document.querySelector('#lesson-note'), entry=window.lessonNotes[panel.dataset.topic];
                return panel.querySelector('[data-evidence]').textContent===entry.note &&
                    panel.querySelector('[data-experiment]').textContent===entry.experiment &&
                    document.documentElement.scrollWidth <= innerWidth+1;
            }"""), (guide, topic)
            baseline = skill_settings(topic)
            input_box = page.locator(field).first
            value = input_box.input_value()
            if guide == 'terrain-and-maps':
                expect(page.locator('#scene')).to_have_attribute('aria-busy', 'false')
                expect(page.locator('#busy')).to_be_hidden()
                old = page.locator('#b').evaluate("e => e.toDataURL()")
            input_box.press('Home' if input_box.get_attribute('max') == value else 'End')
            assert input_box.input_value() != value, (topic, value)
            if guide == 'terrain-and-maps':
                expect(page.locator('#scene')).to_have_attribute('aria-busy', 'false')
                expect(page.locator('#busy')).to_be_hidden()
                assert page.locator('#b').evaluate("e => e.toDataURL()") != old, topic
            assert baseline != skill_settings(topic), (guide, topic, 'stale skill settings')
        page.goto(guide_url(guide, '#' + {'art-direction':'cel', 'game-development':'jump',
                                       'terrain-and-maps':'island-falloff'}[guide]))
        expect(page.locator('#lesson-note')).to_be_hidden()
        print('  ', guide, len(ids), 'research notes, keyboard adjustments and skill snapshots passed.', flush=True)
    page.set_viewport_size(dict(width=1440, height=940))


def check_guide_history(page):
    """One visit per guide, even after changing topics via several controls."""
    home = (GUIDES.parent / 'index.html').as_uri()
    for guide, subject, width in [('color', 'arts', 390), ('art-direction', 'arts', 1440),
                                  ('game-development', 'code', 1440), ('terrain-and-maps', 'worlds', 390)]:
        page.set_viewport_size(dict(width=width, height=920))
        start = home + '#guides/' + subject
        page.goto(start)
        entry = page.locator(f'.vr-grid h2 a[href="guides/{guide}/index.html"]')
        entry.click()
        page.wait_for_url(guide_url(guide) + '*')
        before = page.evaluate('history.length')
        if width < 500:
            page.locator('#browse').click()
        selector = ('#topics details[open] a' if guide in ('game-development', 'terrain-and-maps')
                    else '#families details[open] .style')
        item = page.locator(selector + ':not([aria-current]):visible').first
        key = item.evaluate("a=>a.dataset.id||a.hash.slice(1)")
        item.click()
        expect(page).to_have_url(guide_url(guide, '#' + key))
        page.locator('#next').press('Enter')
        page.wait_for_function('key=>location.hash!=="#"+key', arg=key)
        page.locator('#prev').click()
        expect(page).to_have_url(guide_url(guide, '#' + key))
        # The global search dialog also contains local anchors to topics.
        last, label = page.evaluate("""id=>referenceGuides.find(g=>g.id===id).items.at(-1).slice(0,2)""", guide)
        page.locator('.vr-search').click()
        page.locator('.vr-dialog input').fill(label)
        page.locator(f'.vr-results a[href="#{last}"]').first.click()
        target = guide_url(guide, '#' + last)
        expect(page).to_have_url(target)
        expect(page.locator(f'#topics a[aria-current][href="#{last}"], #families .style[aria-current][data-id="{last}"]')).to_have_count(1)
        assert page.evaluate('history.length') == before, guide
        page.go_back()
        expect(page).to_have_url(start)
        expect(entry).to_be_visible()
        page.go_forward()
        expect(page).to_have_url(target)
        print('  ', guide, 'topic navigation, Back and Forward passed.', flush=True)

    # Following a link to a different guide must still create an entry.
    page.locator('#others a[href="../music/index.html"]').click()
    page.wait_for_url(guide_url('music') + '*')
    page.locator('#next').click()
    page.go_back()
    expect(page).to_have_url(target)


def check_new_topics(page):
    page.set_viewport_size(dict(width=320, height=800))
    home = guide_url('cinematography').replace('guides/cinematography/index.html', 'index.html')
    page.goto(home + '#whats-new')
    toggle=page.locator('#whats-new button')
    picker=page.locator('#vr-new-guide')
    expect(toggle).to_have_attribute('aria-expanded', 'true')
    toggle.press('Tab')
    expect(picker).to_be_focused()
    result=page.evaluate("""() => {
        const picker=document.getElementById('vr-new-guide'), pending=[], listed=new Set();
        const release=JSON.parse(document.getElementById('vr-release').textContent);
        const links=document.getElementById('vr-new-list');
        for(const option of picker.options){
            const guide=window.referenceGuides.find(g=>g.id===option.value);
            picker.value=option.value;picker.dispatchEvent(new Event('change'));
            const selected=new Set(release[guide.id].split(' '));
            for(const a of links.querySelectorAll('a')){
                const id=a.hash.slice(1);
                if (!a.href.includes('/'+guide.id+'/')||!selected.delete(id)||listed.has(a.href)||
                   !guide.items.some(i=>i[0]===id&&i[1]===a.textContent)||
                   a.getBoundingClientRect().right>innerWidth+1)pending.push(a.href);
                listed.add(a.href);
            }
            if (document.documentElement.scrollWidth>innerWidth+1)pending.push(guide.id);
            pending.push(...selected);
        }
        return [listed.size,pending];
    }""")
    assert result[0]==page.evaluate("""Object.values(JSON.parse(document.getElementById('vr-release').textContent))
        .reduce((n,ids)=>n+ids.split(' ').length,0)""") and not result[1], result
    picker.select_option('cinematography')
    page.reload()
    expect(picker).to_have_value('cinematography')
    expect(page.locator('#vr-new-list a[href$="#parallel-stereo"]')).to_have_count(1)
    page.locator('#vr-other-release').click()
    expect(picker).to_have_value('cinematography')
    page.locator('#vr-new-list a[href$="#j-cut"]').click()
    expect(page.locator('#title')).to_have_text('J-cut')
    page.go_back()
    expect(picker).to_have_value('cinematography')
    toggle.press('Enter')
    expect(toggle).to_have_text('Browse '+str(result[0])+' new topics')
    page.locator('a[href="#guides/new"]').first.click()
    expect(page.locator('.vr-grid article:visible')).to_have_count(page.locator('.vr-grid article[data-new]').count())
    page.locator('#guides a[href="#guides/all"]').click()
    expect(page.locator('.vr-grid article:visible')).to_have_count(page.evaluate('referenceGuides.length'))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    page.keyboard.press('/')
    query=page.locator('.vr-dialog input')
    query.fill('a')
    more=page.locator('.vr-results .vr-more')
    count=page.locator('.vr-results a').count()
    more.press('Enter')
    assert page.locator('.vr-results a').count()>count
    expect(page.locator('.vr-results a:focus')).to_have_count(1)
    page.keyboard.press('Escape')
    print('  ', result[0], 'new topic links, Back navigation, subject filters and paged search passed.',flush=True)


def check_film(page, software=False):
    """Check actual audio commands and rendered pictures as the two tracks diverge."""
    page.set_viewport_size(dict(width=390, height=870))
    page.add_init_script("""(() => {
        window.tones=[];
        const ramp=AudioParam.prototype.setTargetAtTime;
        AudioParam.prototype.setTargetAtTime=function(value,...args){
            if (value>100) window.tones.push(value);
            return ramp.call(this,value,...args);
        };
        window.illustrated=false;
        const label=CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText=function(text,...args){
            if(text==='Illustrated view')window.illustrated=true;
            return label.call(this,text,...args);
        };
    })()""")
    page.goto(guide_url('cinematography', '#j-cut'))
    head=page.locator('#scrub')
    expect(head).to_have_value('63')
    assert page.evaluate('window.illustrated') == software
    assert page.evaluate('window.tones') == []
    button=page.locator('#extra button[aria-pressed]')
    expect(button).to_have_text('Enable chimes')
    button.press('Enter')
    expect(button).to_have_text('Mute chimes')
    page.wait_for_function('window.tones.at(-1)===587')
    canvas=page.locator('#after canvas')
    head.press('Home')
    page.wait_for_function('window.tones.at(-1)===294')
    head.evaluate("e=>{ e.value=53; e.dispatchEvent(new Event('input')) }")
    expect(head).to_have_attribute('aria-valuetext', 'Frame 53 · 2.21 s')
    head.press('ArrowRight')
    page.wait_for_function('window.tones.join() === "587,294,587"')
    expect(head).to_have_value('54')
    head.evaluate("e=>{ e.value=71; e.dispatchEvent(new Event('input')) }")
    expect(head).to_have_attribute('aria-valuetext', 'Frame 71 · 2.96 s')
    crop="""c=>Array.from(c.getContext('2d').getImageData(620,300,30,30).data)"""
    mira=canvas.evaluate(crop)
    page.locator('#advance').click()
    expect(head).to_have_attribute('aria-valuetext', 'Frame 72 · 3.00 s')
    assert canvas.evaluate(crop) != mira
    assert page.evaluate('window.tones') == [587,294,587]
    page.goto(guide_url('cinematography','#l-cut'))
    expect(head).to_have_value('81')
    page.wait_for_function('window.tones.at(-1)===294')
    page.locator('#pin').click()
    head.evaluate("e=>{e.value=90; e.dispatchEvent(new Event('input'))}")
    page.wait_for_function('window.tones.at(-1)===587')
    button.press('Enter')
    expect(button).to_have_attribute('aria-pressed','false')
    jump=page.locator('.film-targets button')
    expect(jump.first).to_have_text('Picture · 72')
    jump.first.press('Enter')
    expect(head).to_have_value('72')
    expect(page.locator('.film-readback')).to_contain_text('Teo on screen · Mira’s low chime')
    jump.last.press('Space')
    expect(head).to_have_value('90')
    expect(page.locator('.film-readback')).to_contain_text('Teo’s high chime')
    page.locator('#slider2').press('ArrowRight')
    expect(jump.last).to_have_text('Sound · 92')
    jump.last.click()
    expect(head).to_have_value('92')
    page.goto(guide_url('cinematography','#dolly-zoom'))
    expect(button).to_be_hidden()
    expect(page.locator('#error')).to_be_hidden()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    print('  Film, keyboard, picture, audio and mute passed.' if not software else '  Illustrated fallback and audio passed.',flush=True)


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
                check_game_testing(page)
                check_keyboard(page)
                check_lesson_notes(page)
                check_new_topics(page)
                check_guide_history(page)
                check_film(page)
            else:
                page.add_init_script("""(() => {
                    const get=HTMLCanvasElement.prototype.getContext;
                    HTMLCanvasElement.prototype.getContext=function(t,o){
                        return t.includes('webgl') ? null : get.call(this,t,o);
                    };
                })()""")
                check_vehicle(page)
                check_film(page, software=True)
            page.close()
            assert not errors, errors[:5]
            print(group, 'passed.', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
