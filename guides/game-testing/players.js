// Accessibility contracts and localization fixtures for the fictional game.
(() => {
  'use strict';
  const {lab,range,fmt,ratio,note,check,report,strips,graph}=window.qaSuite;
  const inputs=['Xbox Accessibility Guideline 107 · Input','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107'];
  const navigation=['Xbox Accessibility Guideline 112 · UI navigation','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112'];
  const glyphs=['Valve · Input origins and glyphs','https://partner.steamgames.com/doc/api/isteaminput'];
  const tokens=(caption,...lines)=>({panel:{type:'tokens',caption,lines}});
  lab({
    id:'bindings',group:'Rebinding controls',question:'After swapping buttons, do the prompts still teach the original buttons?',
    links:[inputs,glyphs],
    heading:'The binding, its prompt and its saved version are three contracts',
    evidence:'In one action set, Jump, Dash and Map use A, B and Y. The requested operation swaps two buttons. This fixture requires one distinct binding per action because the actions are available together. A prompt should show the current input and a returning player should keep the selected layout. Context-dependent games may reuse the same binding safely.',
    experiment:'Swap Jump and Dash on Stale prompt. The mapping works, yet the on-screen hint is wrong. Switch to Lost on restart and check the same mappings after loading the profile.',
    controls:['Build/Working,Duplicate,Stale prompt,Lost on restart','Swap/Jump and Dash,Dash and Map,Jump and Map'],defaults:[2,0],
    rows:[
      ['remap-conflict','Binding conflict test','Replaying every action after a remap reveals a button that now triggers two simultaneous actions or leaves one unreachable.','A blanket uniqueness rule can reject intentional reuse between mutually exclusive game modes.','Choose Duplicate. Check which two actions use the same letter.','Remap two controls in an isolated profile. Keep context-specific reuse allowed and replay each action in its active context.','Verify the intended actions remain independently reachable and unintended simultaneous actions are reported.'],
      ['prompt-parity','Prompt parity','Comparing displayed prompts to the active bindings reveals a HUD cached before the player changed controls.','A correct label alone does not prove that the input was accepted or the right device icon was used.','Compare the Current and Prompt tracks after each swap.','Rebind actions and compare tutorial, interaction and menu prompts with the resolved action mapping. Preserve the active input scheme.','Verify the old icon disappears wherever the binding changes. Test reconnect and a device swap as separate cases.'],
      ['remap-persistence','Binding persistence','Saving the selected layout and reloading the same profile reveals defaults that silently replace the player’s choices.','Persisting a broken mapping exactly can still produce a passing round trip. Test validity separately.','Choose Lost on restart and inspect which original letters returned.','Save a custom control layout, restart and restore the same profile. Keep another profile as a clean control.','Compare restored action bindings with the accepted pre-exit mapping and verify no choices leak across profiles.']
    ],
    model(m,mode,pair){
      const base=['A','B','Y'],labels=['Jump','Dash','Map'],next=base.slice();
      const [x,y]=[[0,1],[1,2],[0,2]][pair];
      next[x]=base[y];if(mode!==1)next[y]=base[x];
      const shown=mode===2?base:next,restored=mode===3?base:next;
      const dup=next.filter((v,i)=>next.indexOf(v)!==i);
      const issues=[dup.length,shown.filter((v,i)=>v!==next[i]).length,restored.filter((v,i)=>v!==next[i]).length];
      return report(issues[m]?'Binding mismatch':'Selected check passed',labels[x]+' ↔ '+labels[y],
        [note('Actions','Column order',labels.join(' · ')),note('Current','Buttons',next.join(' · ')),
          check(['Shared buttons','Stale prompts','Lost bindings'][m],0,issues[m])],
        strips('Columns are Jump, Dash and Map. Warm colors mark mismatches.',
          ['Current',next.map(v=>[v,dup.includes(v)?'fail':'pick'])],
          ['Prompt',shown.map((v,i)=>[v,v===next[i]?'ok':'fail'])],
          ['Reloaded',restored.map((v,i)=>[v,v===next[i]?'ok':'fail'])]));
    }
  });

  lab({
    id:'accessactions',group:'Alternative inputs',question:'Can the same mandatory action be finished without mashing or holding?',
    links:[inputs,navigation],
    heading:'Check that the alternative reaches the same result',
    evidence:'The sample quest asks you to pull a lever, charge a lantern and open a lock. Its default controls require a sustained press, rapid tapping and a two-button chord. The profile settings describe specific input constraints in this fixture. They do not model disability. A working alternative must complete the original action, preserve the reward and remain available after settings change.',
    experiment:'Use Single taps with no alternatives and inspect the three blocked actions. Try toggles only, then all alternatives. Change the input profile to see which defaults still work.',
    controls:['Profile/Single taps,No holds,No chords,No rapid taps,Unrestricted','Options/Defaults,Toggle only,All alternatives'],defaults:[0,1],
    rows:[
      ['hold-alternative','Hold alternative test','Switching a continuous hold to a start and stop action lets the same interaction finish without sustained pressure.','A toggle can leave an action running if the player loses focus or cannot see its current state.','Check whether Lever becomes available with Toggle only.','Test the required lever action with a hold and its toggle alternative. Keep the completion time and quest result comparable.','Verify the same unlock, visible active status and correct release on cancel, pause and device loss.'],
      ['mash-alternative','Rapid press alternative test','An alternative to repeated presses removes a rate requirement that can otherwise block the quest.','Replacing tapping with a long hold can still fail for someone using brief single presses.','Use No rapid taps. A lever toggle alone cannot charge the lantern.','Exercise the charge action through a rapid-tap path and a supported lower-demand path. Preserve the original gameplay consequence.','Verify a player using only the allowed inputs can complete and cancel the sequence without losing the reward.'],
      ['chord-alternative','Simultaneous input test','An ordered sequence can replace a required two-button chord, allowing one control at a time.','A very short sequence window can recreate the original barrier.','Compare Lock under No chords with and without all alternatives.','Test every mandatory chord and its sequential alternative with only one input active at a time. Preserve action context.','Verify the result, tolerance for pauses, cancellation and absence of accidental intermediate actions.']
    ],
    model(m,profile,option){
      const original=['Hold','Rapid taps','Chord'],alternate=['Toggle','Single press','Sequence'];
      const use=range(3).map(i=>option===2||option===1&&i===0);
      const blocked=[[0,1,2],[0],[2],[1],[]][profile];
      const works=use.map((alt,i)=>alt||!blocked.includes(i));
      const names=['Lever','Lantern','Lock'];
      return report(works[m]?'Selected action possible':'Selected action blocked',ratio(works.filter(Boolean).length,3)+' possible',
        [note('Path','Selected input',use[m]?alternate[m]:original[m]),note('Blocked','Actions',names.filter((_,i)=>!works[i]).join(', ')||'None'),
          check(names[m]+' possible',true,works[m])],
        strips('Each column is a mandatory action. All three are needed to finish.',
          ['Action',names],['Input',original.map((v,i)=>use[i]?alternate[i]:v)],['Outcome',works.map(ok=>ok?['Available','ok']:['Blocked','fail'])]));
    }
  });

  lab({
    id:'digital',group:'Gamepad menu audit',question:'Can I enter the captions menu with a gamepad and get back out?',
    links:[navigation,inputs],
    heading:'Test focus as a directed graph',
    evidence:'The menu has Home H, Options O, Captions C, Audio A and Reset R. Dark arrows are available digital focus moves. A controller needs a route from Home to each setting, and each accessible setting needs a way back. The third check actually enters the selected setting and compares the focus after Back with its parent. A real screen also needs visible, announced and logically ordered focus.',
    experiment:'Choose No entry to captions and target Captions. Then choose Trapped in captions. Compare access with the reverse path. On Wrong return, Home is still reachable even though Back skips Options.',
    controls:['Build/Working,No entry to captions,Trapped in captions,Wrong return','Target/Captions,Audio,Reset'],defaults:[2,0],
    rows:[
      ['digital-reach','Digital reachability','Starting with Home and following available direction and confirm actions exposes a control that can be clicked but never focused with a pad.','The shortest digital route may still be confusing, or the focus highlight may be invisible.','Find the arrow from Options to the selected setting.','Traverse essential menus with digital controls only. Keep the same enabled settings and record each reachable focus target.','Verify every supported setting can be reached from Home without a pointer. Report the first absent action.'],
      ['focus-escape','Focus escape test','A route into a screen does not imply a way back. Searching outward from the focused control catches one-way traps.','An arbitrary route home may require a destructive action. Restrict the search to allowed navigation moves.','Check the arrows leaving C. Try the No entry case, where exit behavior is untested.','From each reachable settings control, find a nondestructive controller-only route back to the main menu. Preserve unsaved edits.','Replay the escape route. Mark unreachable starts untested and verify Back cannot strand focus.'],
      ['back-target','Back target test','Checking the exact parent after a single Back action catches a jump to Home that a general escape test accepts.','Some platforms intentionally use a different back stack. Document the expected parent for each entry point.','On Wrong return the arrow goes from C directly to H.','Record the expected focus parent before entering a settings panel. Keep the same navigation stack and invoke Back once.','Assert both the destination screen and the active control. Repeat from each supported entry path.']
    ],
    model(m,bug,index){
      const node='HOACR',target='CAR'[index],edges=['HO','OH','OA','AO','OR','RO'];
      if(bug!==1)edges.push('OC');
      if(bug!==2)edges.push(bug===3?'CH':'CO');
      const path=(a,b)=>{
        const routes={[a]:a},q=[a];
        for(const v of q)for(const e of edges)if(e[0]===v&&!(e[1] in routes)){
          routes[e[1]]=routes[v]+e[1];q.push(e[1]);
        }
        return routes[b];
      };
      const entry=path('H',target),escape=entry?path(target,'H'):null;
      const back=edges.find(s=>s[0]===target)?.[1];
      const issue=m>0&&!entry?note('Verdict','No way in','Untested'):
        [check('Reachable',true,!!entry),check('Can return',true,!!escape),check('Back target','O',back||'None')][m];
      return report(issue[3]===null?'Prerequisite failed':issue[3]?'Selected check passed':'Navigation failed','Target '+target,
        [note('Entry','Route',entry||'Missing'),note('Exit','Route',entry?escape||'Missing':'Untested'),issue],
        graph('H home    O options    C captions    A audio    R reset',
          [[75,225],[285,188],[617,147],[240,147],[613,230]].map(([x,y],i)=>
            [x,y,node[i],node[i]===target?(issue[3]==null?'warn':issue[3]?'ok':'fail'):'off']),
          edges.map(e=>[node.indexOf(e[0]),node.indexOf(e[1]),'pick'])));
    }
  });

  const cue=['Xbox Accessibility Guideline 103 · Multiple sensory channels','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103'];
  const captions=['Xbox Accessibility Guideline 104 · Subtitles and captions','https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104'];
  lab({
    id:'captioncontent',group:'Caption content',question:'What is missing when the dialogue is correct but the warning is not?',
    links:[captions,cue],
    heading:'Identify who spoke, what happened and where',
    evidence:'This scene has two short lines and an off-screen gate. The fixture checks speaker labels each time the speaker changes, a caption for the gate and a direction for the unseen hazard. Text alone cannot establish readability, synchronization or whether the direction is clear in motion. Recheck all three in the actual game with audio muted.',
    experiment:'Enable Speaker labels and compare the speaker test with the sound effect test. Choose Captions only and reverse the hazard. Then enable Full cues.',
    controls:['Build/Dialogue only,Speaker labels,Captions only,Full cues','Scene/Switch left,Switch right,Same speaker'],defaults:[2,1],
    rows:[
      ['speaker-change','Speaker identification','Recording the active speaker at each dialogue change reveals subtitles that leave two unseen voices indistinguishable.','Consistent naming cannot substitute for clear line timing or translation.','The second line needs a fresh label only when the speaker changes in this scene.','Compare the transcript and captions at every speaker change. Preserve translated dialogue and verify off-screen conversations.','Mute the game. Confirm each new speaker is identifiable and the displayed name matches the voice event.'],
      ['nonspeech-caption','Non-speech caption check','A spoken transcript omits alarms, footsteps and other sounds that may carry the only warning of an event.','Listing every ambient sound can hide an urgent cue. Prioritize gameplay-critical events.','Look at the Gate track with Speaker labels and Captions only.','List essential non-speech cues and their intended meanings. Keep the sound mix unchanged while testing with audio muted.','For each cue, verify a corresponding readable caption or agreed equivalent appears in time for the decision.'],
      ['direction-caption','Directional cue check','A warning may name a threat but omit which side it comes from. Comparing the caption direction with the event source tests that missing information.','A fixed left or right label may become stale as the listener turns.','Switch the gate from left to right with Full cues.','Test a moving off-screen hazard with sound disabled. Keep its world position and derive the expected direction from the current viewpoint.','Check both sides, a camera turn and the instant the hazard becomes visible. Verify any direction indicator remains accurate.']
    ],
    model(m,build,scene){
      const other=scene!==2,side=scene===1?'right':'left',lines=[['Mira','Wait.'],[other?'Teo':'Mira','Now!']];
      const subtitles=lines.map(([name,line],i)=>build>0&&(i===0||other)?name+' — '+line:line);
      const required=1+Number(other);
      const marked=lines.filter(([name],i)=>subtitles[i].startsWith(name)).length;
      const effect=build<2?'—':build===2?'[Gate slams]':'[Gate slams '+side+']';
      const checks=[check('Speaker labels',required,marked),check('Gate caption',true,effect.includes('Gate')),check('Direction',side,effect.includes(side)?side:'None')];
      return report(checks[m][3]?'Cue content present':'Cue content missing','Gate on the '+side,
        [note('Speakers','In order',lines.map(l=>l[0]).join(' → ')),note('Gate sound','Caption',effect),checks[m]],
        tokens('Shown with audio muted. The two lines precede a loud off-screen gate.',
          ['Line 1',subtitles[0],build?'ok':'fail'],['Line 2',subtitles[1],build||!other?'ok':'fail'],['Gate',effect,build===3?'ok':build===2?'warn':'fail']));
    }
  });

  lab({
    id:'name',group:'Player names',question:'Why does shortening a player name break a flag or an accented letter?',
    links:[['Unicode · Text segmentation','https://www.unicode.org/reports/tr29/'],
      ['MDN · String length','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length'],
      ['MDN · Intl.Segmenter','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter']],
    heading:'Three ways to count the same name',
    evidence:'The sample name starts with A, one complex character and more letters. A JavaScript string length counts UTF-16 code units. A code point can take two units. An extended grapheme cluster can contain multiple code points. The examples mark an isolated surrogate with the replacement character. The approved boundaries are explicit, with Intl.Segmenter used for comparison when available. Glyph appearance also depends on installed fonts.',
    experiment:'Set the length to two. First try the moon, then the accent and flag. Check the code-unit count against code points and clusters. A clean string can still end halfway through a grapheme.',
    controls:['Sample/Moon,Accent,Flag,Astronaut','Length/1 6'],defaults:[3,2],
    rows:[
      ['utf16-limit','UTF-16 boundary test','An index in UTF-16 units can land inside one code point. A name can then end in a lone surrogate.','A well-formed string can still contain only half a flag or an accentless letter.','With Moon and length two the visible replacement mark indicates a split pair.','Exercise player-name limits with surrogate pairs, combining marks and joined emoji. Keep storage and display limits separate.','Check that every persisted and rendered string contains valid Unicode and that rejecting an over-limit name leaves the prior name intact.'],
      ['codepoint-limit','Code-point boundary test','Counting Unicode code points protects a surrogate pair but still treats a combining accent and its base as separate elements.','A valid code-point boundary can split a user-perceived character.','Compare Accent at length two with the approved cut.','Compare code-point truncation against a fixture of expected name boundaries. Preserve the original characters and script.','Verify the moon survives intact. Report breaks in decomposed accents, flag pairs and joined emoji separately.'],
      ['grapheme-limit','Grapheme cluster test','Cutting at a grapheme boundary keeps the components of a flag, accent or joined emoji together.','Different fonts can draw the same clusters at very different widths. Check the rendered label too.','Choose Astronaut. Inspect the complete glyph and the number of code units retained.','Test name truncation using extended grapheme clusters. Preserve the full stored name when shortening a display label.','Check against explicit expected clusters in multiple scripts. Verify the resulting label also fits on target devices.']
    ],
    model(m,sample,n){
      const clusters=['A',['🌙','e\u0301','🇯🇵','👩🏽‍🚀'][sample],'n','a','r','i','s','a'];
      const src=clusters.join(''),expected=clusters.slice(0,n).join('');
      const segments=typeof Intl!=='undefined'&&Intl.Segmenter?
        Array.from(new Intl.Segmenter('en',{granularity:'grapheme'}).segment(src),s=>s.segment):clusters;
      const raw=[src.slice(0,n),Array.from(src).slice(0,n).join(''),segments.slice(0,n).join('')][m];
      const broken=/[\uD800-\uDBFF]$/.test(raw);
      const text=broken?raw.slice(0,-1)+'�':raw,ok=text===expected;
      return report(ok?'Matches the approved cut':broken?'Split surrogate pair':'Different visible cut',raw.length+' retained units',
        [note('Full string','Units / points',src.length+' / '+Array.from(src).length),note('Full clusters','Expected',clusters.length),
          check('Display label',expected,text)],
        tokens('The sample has eight clusters. The length setting counts a different unit in each test.',
          ['Full name',src,'pick'],['Approved',expected,'ok'],['Displayed',text,ok?'ok':'fail']));
    }
  });

  lab({
    id:'messages',group:'Translated rewards',question:'Why does the item count read correctly in English but break in another language?',
    links:[['Unicode CLDR · Language plural rules','https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html'],
      ['Unicode ICU · Messages and arguments','https://unicode-org.github.io/icu/userguide/format_parse/messages/'],
      ['MDN · Intl.PluralRules','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules'],
      ['Android · Testing translated resources','https://developer.android.com/guide/topics/resources/pseudolocales']],
    heading:'One item, a few items and many items',
    evidence:'For Polish integers, one is 1, few includes numbers ending in 2–4 except those ending in 12–14, and the remaining nonnegative counts here use many. The local sample inflects key as klucz, klucze or kluczy. English is the fallback language. The harness independently compares the selected form, required argument names and resource availability. The regular expression reads only this tiny simple placeholder syntax.',
    experiment:'Choose 2, 12 and 22 keys with English rule. Try Dropped player, then Missing translation. Compare a fallback that still displays text with a correctly localized message.',
    controls:['Build/Working,English rule,Dropped player,Missing translation','Keys/0 25'],defaults:[1,2],
    rows:[
      ['translation-keys','Missing translation test','Resolving a reward label through fallback can hide a missing localized resource behind correct-looking default text.','A string can exist and still be mistranslated or placed in the wrong context.','Select Missing translation. The message survives but its resource locale changes.','Audit required messages in each supported locale before fallback. Keep a working fallback for players and log the key and requested locale.','Remove a test translation. Verify the game remains usable and the missing localized resource is still reported.'],
      ['placeholder-parity','Placeholder contract','Comparing named arguments catches a translation that drops the recipient or asks for data the game never provides.','Matching names does not guarantee correct word order, grammar or meaning.','Try Dropped player. The item count is intact but the player disappears.','Compare the required parameters of each localized message with the source contract. Permit grammatical reordering.','Render real values and test missing, extra and renamed placeholders. Verify valid reordered arguments still resolve.'],
      ['plural-cases','Plural category coverage','Testing representative counts for each language branch catches rules that English singular and plural examples never exercise.','Whole-number samples cannot validate fractions or every grammatical case. Native review still matters.','At 22 the approved category returns to few. At 12 it is many.','Build quantity fixtures from each target locale’s plural rules. Keep numeric formatting separate from message choice.','Verify representative integers and category transitions against approved translations. Include fractional samples where the game displays them.']
    ],
    model(m,mode,n){
      const target=n===1?'one':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'few':'many';
      const pl={one:'klucz',few:'klucze',many:'kluczy'};
      const actual=mode===1?(n===1?'one':'many'):mode===3?(n===1?'one':'other'):
        typeof Intl!=='undefined'&&Intl.PluralRules?.supportedLocalesOf(['pl']).length?new Intl.PluralRules('pl').select(n):target;
      const template=(mode===2?'':'{player} · ')+'{count} '+(mode===3?(n===1?'key':'keys'):pl[actual]);
      const fields=Array.from(template.matchAll(/\{(\w+)\}/g),x=>x[1]).sort();
      const resolved=template.replace('{count}',String(n)).replace('{player}','Mira');
      const correct='Mira · '+n+' '+pl[target];
      const checks=[check('Resource locale','pl',mode===3?'en':'pl'),check('Arguments','count player',fields.join(' ')),
        check('Plural branch',target,actual,mode!==3&&actual===target)];
      if(mode===3)checks[2]=note('Plural branch','No local string','Untested');
      return report(checks[m][3]===null?'Prerequisite missing':checks[m][3]?'Selected check passed':'Localization mismatch',n+' keys in this grant',
        [note('Target locale','Polish branch',target),note('Resolved text','Reward',resolved),checks[m]],
        tokens('A single key is klucz. Compare the argument names and the final word.',
          ['Template',template,'pick'],['Expected',correct,'ok'],['Rendered',resolved,resolved===correct?'ok':'fail']));
    }
  });

  lab({
    id:'viewport',group:'HUD framing',question:'Why is the quest prompt cut off only on a narrow phone?',
    links:[['Godot · Stretch and aspect ratio','https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html'],
      ['Unity · Screen safe area','https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Screen-safeArea.html'],
      ['Android · Scalable content','https://developer.android.com/develop/ui/compose/accessibility/scalable-content']],
    heading:'Compare the screen edge with the usable rectangle',
    evidence:'A fixed 640 by 360 reference HUD is centered in a viewport of constant height and variable width. A small badge belongs to the right edge. Amber bands represent a horizontal safe inset. The first test checks the viewport only. The second checks the same badge against the safe rectangle. The third anchors it inside that rectangle and tests whether it collides with the centered status bar. This illustrative geometry uses no device-specific guarantee.',
    experiment:'Start at width 640 and inset 36. The original prompt fits the screen but extends into the reserved band. Try the anchored HUD and increase the prompt scale on a narrow viewport.',
    controls:['Width/440 880 20/ px','Safe inset/0 64 4/ px','Prompt scale/80 160 10/%'],defaults:[640,36,100],
    rows:[
      ['viewport-clip','Viewport clipping test','A fixed reference layout can place controls beyond a narrower display. Comparing all four edges catches prompts the player cannot see.','Fitting the viewport does not protect against a cutout or system overlay.','Reduce Width. The right edge of the badge crosses the viewport before its anchor disappears.','Exercise the HUD at every supported aspect ratio. Keep the same prompt and measure its complete rendered rectangle.','Fail any partially clipped control, then repeat at the largest text scale and inspect the captured frames.'],
      ['safe-inset','Safe rectangle test','Testing against the unobstructed area catches a control still inside the screen but hidden under a reserved edge.','A rectangular safe area is a conservative approximation and can change with device orientation or overlays.','The amber bands are reserved. Increase Safe inset with Width at 640.','Check required HUD controls against the platform’s current safe rectangle after resizing and rotating. Keep the selected scale.','Verify each control stays wholly inside the usable area. Test asymmetric cutouts and orientation changes on the actual device.'],
      ['hud-overlap','HUD collision test','Reanchoring a prompt inside the safe area can move it on top of a central status bar. Rectangle intersection reveals the tradeoff.','Overlapping bounds can include transparent padding. Confirm a meaningful obstruction before declaring a defect.','Use width 440 and increase Prompt scale. Check the overlap after anchoring.','After safe-area placement, test simultaneous visibility of the status bar and quest prompt. Keep their hit areas and largest localized label.','Measure overlap, inspect the most crowded case and verify both targets still work without clipping or collision.']
    ],
    model(m,width,inset,scale){
      const badge=112*scale/100;
      const right=m===2?width-inset-12:width/2+308,left=right-badge;
      const clipped=Math.max(0,right-width)+Math.max(0,-left);
      const unsafe=Math.max(0,right-width+inset)+Math.max(0,inset-left);
      const collision=Math.max(0,Math.min(right,width/2+90)-Math.max(left,width/2-90));
      const vals=[clipped,unsafe,collision].map(v=>fmt(v));
      const name=['Clipped width','Outside safe','Overlap'];
      return report(vals[m]?'Geometry violation':'Selected bounds clear',width+' × 360 px',
        vals.map((v,i)=>i===m?check(name[i],'0 px',v+' px'):note(name[i],'Observed',v+' px')),
        {panel:{type:'viewport',caption:'The dark bar is status. The badge must stay visible and clear of it.',
          width,inset,left,right,bad:vals[m]>0}});
    }
  });
})();
