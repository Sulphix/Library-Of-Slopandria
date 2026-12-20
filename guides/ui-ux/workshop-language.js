// Locale-sensitive behavior uses the browser's own Intl data. Inputs are ephemeral.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,stop,walks,mdn}=g.workshop;
const intl=(name,title)=>mdn('JavaScript/Reference/Global_Objects/Intl/'+name,title);
const seg=intl('Segmenter','Locale-aware segmentation');
const unicode=['Unicode · Text segmentation','https://www.unicode.org/reports/tr29/'];
const cldr=['Unicode CLDR · Plural rules','https://cldr.unicode.org/index/cldr-spec/plural-rules'];
const tags=values=>values.map(value=>chip(esc(value))).join(' ');
const input=(label,value)=>`<label>${label}<input autocomplete="off" spellcheck="false" value="${esc(value)}"></label>`;
const units=s=>Array.from(s,c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'));
const edit=group('Multilingual input');

edit({
  id:'grapheme-limit',title:'Character limits and grapheme clusters',fields:[
    pick('Sample','Family emoji|Combining accent|Flag',0,'Each sample begins with a multi-code-point cluster.'),
    range('Visible limit',1,7,3,'','Truncate only between complete clusters.')],
  refs:[seg,unicode],related:['character-count','text-zoom'],
  why:'One visible symbol may be several code points long. Counting grapheme clusters lets the displayed limit agree more closely with what people see and keeps joined emoji intact.',
  watch:'Reduce the limit to one. Compare the family emoji with its underlying code points. Type a different name and inspect the preview.',
  limit:'A grapheme budget does not enforce a byte budget. Editing behavior, fonts and segmentation data can also vary across devices.',
  apply:'Count extended grapheme clusters for a visible text limit. Keep the original value intact while editing, indicate the excess and enforce storage capacity separately.',
  check:'Test an accent composed two ways, joined emoji, a flag and a paste above the limit. Verify the preview cuts only at complete boundaries.',
  note:['How many characters did someone enter?','Unicode Annex 29 describes extended grapheme boundaries. Intl.Segmenter exposes them in supported browsers. This preview shows the limited display and leaves the input untouched so editing is recoverable.']
},({v:[i,limit],box,one,show})=>{
  box.innerHTML=input('Trail label',['👨‍👩‍👧‍👦 Family','e\u0301tang','🇯🇵 Japan'][i])+'<div class="wx-note"></div><small></small>';
  const field=one('input');
  function paint(){
    if(!Intl.Segmenter)return show('This browser needs Intl.Segmenter.','Limit · '+limit+' graphemes');
    const text=field.value,parts=Array.from(new Intl.Segmenter('en',{granularity:'grapheme'}).segment(text),p=>p.segment);
    one('.wx-note').textContent=parts.slice(0,limit).join('')||'Empty label';
    one('small').textContent=parts.length+' / '+limit+' grapheme clusters';
    show(parts.length>limit?(parts.length-limit)+' beyond the limit':'Within limit','UTF-16 units '+text.length+'   /   code points '+Array.from(text).length+'   /   clusters '+parts.length+'\nFirst cluster · '+(units(parts[0]||'').join(' ')||'none'));
  }
  field.oninput=paint;paint();
});

edit({
  id:'word-segmentation',title:'Word boundaries without spaces',fields:[
    pick('Notice','Japanese|Thai|English',0,'Keep the same line while changing the counting rule.'),
    pick('Count by','Whitespace|Language-aware words',1,'Punctuation is filtered out of the word-like segment count.')],
  refs:[seg,unicode],related:['search','locale'],
  why:'Spaces can separate phrases or be absent altogether. Language-aware segmentation gives a more useful word budget for many scripts.',
  watch:'Compare a Japanese message with whitespace splitting. Edit the punctuation and inspect each counted piece.',
  limit:'A word boundary is a convention, especially for compound words and proper names. Align editor and server rules before enforcing a hard cap.',
  apply:'Use locale-sensitive word segmentation for the editor count. Preserve the submitted message and define what happens when segmentation support is missing.',
  check:'Compare spaced and unspaced messages, digits and punctuation. Verify a blank input counts zero and no message is silently shortened.',
  note:['What would a space split miss?','The Unicode segmentation specification describes language-specific tailoring. This example counts only segments flagged isWordLike by the browser. Results can differ between dictionary versions.']
},({v:[i,mode],box,one,show})=>{
  const [locale,text]=[['ja','明日は湖まで歩きます。'],['th','เดินไปที่ทะเลสาบ'],['en','Meet me by the lake!']][i];
  box.innerHTML=input('Trail message',text)+'<div class="wx-row" dir="auto"></div>';
  const field=one('input');
  function paint(){
    const msg=field.value,spaces=msg.trim().split(/\s+/).filter(Boolean);
    if(mode&&!Intl.Segmenter)return show('Language-aware counting is unavailable.','No fallback count applied.');
    const words=mode?Array.from(new Intl.Segmenter(locale,{granularity:'word'}).segment(msg)).filter(s=>s.isWordLike).map(s=>s.segment):spaces;
    one('.wx-row').innerHTML=tags(words.slice(0,48))+(words.length>48?' …':'');
    show(words.length+' counted','Locale · '+locale+'   /   '+(mode?'word-like':'whitespace')+'   /   whitespace count '+spaces.length);
  }
  field.oninput=paint;paint();
});

edit({
  id:'unicode-normalization',title:'Matching equivalent spellings',fields:[
    pick('Query','Composed café|Decomposed café|Unaccented cafe',1,'Rendered strings can hide different code point sequences.'),
    pick('Match','Exact units|Normalize both to NFC',1,'Canonical normalization keeps meaningful accents.')],
  refs:[mdn('JavaScript/Reference/Global_Objects/String/normalize','Unicode normalization'),['Unicode · Normalization forms','https://www.unicode.org/reports/tr15/']],
  related:['matching','search'],
  why:'The same accented letter can be stored in different sequences. Normalizing both comparison keys lets equivalent spellings match while preserving the original label.',
  watch:'Compare the saved Café with the decomposed query. Switch to raw matching, then remove the accent entirely.',
  limit:'Canonical normalization does not erase accents, correct typos or establish that two names identify the same person.',
  apply:'Normalize a derived comparison key for display-name lookup. Preserve both the original spelling and stable record IDs.',
  check:'Compare composed and decomposed café and a plain cafe. Confirm equivalent forms match and no record is merged or renamed.',
  note:['Why did an identical-looking name miss?','Unicode NFC maps canonically equivalent strings to a common representation. The demonstration uses case-sensitive equality after optional NFC and displays the input before normalization. Accent-insensitive collation is a separate choice.']
},({v:[i,norm],box,one,show})=>{
  const saved='Café',key=s=>norm?s.normalize('NFC'):s;
  box.innerHTML=`<div class="wx-row">Saved ${chip(saved)}</div>`+ input('Look up a saved place',[saved,'Cafe\u0301','Cafe'][i])+'<div class="wx-note"></div>';
  function paint(){
    const value=one('input').value,match=key(saved)===key(value);
    one('.wx-note').textContent=match?'Found · Café':'No exact match';
    show('','Comparison · '+(norm?'NFC':'raw')+'\nSaved · '+units(saved).join(' ')+'\nTyped · '+units(value).slice(0,20).join(' ')+(Array.from(value).length>20?' …':''));
  }
  one('input').oninput=paint;paint();
});

edit({
  id:'ime-composition',title:'Input method composition',fields:[
    pick('Type-ahead','On each draft|On commit',1,'Watch how many transient queries leave the editor model.'),
    pick('Practice word','Japanese · 山|Chinese · 山|Korean · 산',0,'Step through a fictional composition sequence, or use your own keyboard.')],
  refs:[mdn('API/InputEvent/isComposing','Input during composition'),mdn('API/Element/compositionend_event','Composition end')],
  related:['combobox','search'],
  why:'An input method can build one word through several temporary spellings. Delaying suggestions until composition ends avoids results for unfinished text.',
  watch:'Choose Next input until the word commits. Try it again with suggestions on every draft. You can also use an input method in the field.',
  limit:'Input methods vary in event order, candidate selection and cancellation. The scripted steps demonstrate a policy and cannot replace testing on real devices.',
  apply:'Suppress search requests during active input composition. Preserve draft text and cursor position, then process the committed value once.',
  check:'Compose, select, cancel and paste with supported input methods. Verify Enter used to accept a candidate does not also submit the form.',
  note:['When does the draft become the query?','The platform exposes compositionstart and compositionend. InputEvent.isComposing can identify intervening input events. This local trace ignores duplicate values after commit and sends no network traffic.']
},({v:[guard,i],box,one,action,show})=>{
  const steps=[['y','や','やま','山'],['s','sh','shan','山'],['ㅅ','사','산']][i];
  box.innerHTML=input('Search notes','')+`<div class="wx-row">${button('next','Next input')}${button('start','Clear')}</div>
    <small>Practice sequence · ${steps.join(' → ')}</small><div class="wx-note"></div>`;
  const field=one('input');let busy=false,phase=0,log=[];
  function paint(){
    if((!guard||!busy)&&field.value&&field.value!==log.at(-1))log.push(field.value);
    one('.wx-note').textContent='Queries · '+(log.slice(-6).join(' → ')||'none');
    show(busy?'Draft in progress':'Ready','Send · '+(guard?'on commit':'each change')+'   /   composing '+busy+'   /   requests '+log.length);
  }
  function reset(){field.value='';phase=0;log=[];busy=false;paint()}
  field.addEventListener('compositionstart',()=>{busy=true;paint()});
  field.addEventListener('compositionend',()=>{busy=false;paint()});
  field.oninput=e=>{if(e.isComposing)busy=true;paint()};
  action('next').onclick=()=>{if(phase===steps.length)reset();field.value=steps[phase++];busy=phase<steps.length;paint()};
  action('start').onclick=reset;paint();
});

edit({
  id:'locale-sort',title:'Alphabetical order by locale',fields:[
    pick('Sorting language','Swedish|German|English',0,'Compare the position of Å and Ä relative to Z.'),
    pick('Numbered trails','Text order|Numeric order',1,'Compare Ridge 2 with Ridge 10 at the same language setting.')],
  refs:[intl('Collator','Locale-sensitive sorting'),['Unicode · Collation algorithm','https://www.unicode.org/reports/tr10/']],
  related:['sort','locale'],
  why:'Different alphabets assign different positions to the same letter. A locale-aware comparator can also sort embedded numbers by value.',
  watch:'Find Älv in Swedish, then choose German. Toggle numeric order and reverse the list.',
  limit:'Names, inventory codes and specialist catalogues may have their own ordering rules. A display comparator is a poor choice for assigning record identity.',
  apply:'Sort labels using the chosen locale and an explicit numeric policy. Preserve the original IDs and stable order of ties.',
  check:'Compare Swedish and German handling of Ä, then compare route 2 with 10 in both directions. Check that selecting a row follows its ID after resorting.',
  note:['Where does Ä sit in the alphabet?','Intl.Collator applies language-specific comparison rules. The numeric option is independent. A stable sort preserves equal-key order, and these buttons keep a selection keyed to the route.']
},({v:[i,numeric],box,action,all,one,show})=>{
  const cmp=new Intl.Collator(['sv','de','en'][i],{numeric:!!numeric});
  const data=['Zell','Älv','Ås','Berg','Ridge 2','Ridge 10'].map((name,id)=>({name,id}));
  let picked=1,dir=1;
  box.innerHTML=button('reverse','Reverse order')+'<div class="wx-row"></div>';
  function paint(){
    const ordered=data.slice().sort((a,b)=>dir*cmp.compare(a.name,b.name));
    one('.wx-row').innerHTML=ordered.map(({id,name})=>button(id,name,`aria-pressed="${picked===id}"`)).join('');
    all('.wx-row button').forEach(b=>b.onclick=()=>{picked=+b.dataset.do;paint();action(picked).focus()});
    show('Selected · '+data[picked].name,'Locale · '+cmp.resolvedOptions().locale+'   /   numeric '+!!numeric+'   /   ID '+picked+'   /   row '+(ordered.findIndex(r=>r.id===picked)+1));
  }
  action('reverse').onclick=()=>{dir*=-1;paint()};paint();
});


const local=group('Localizing messages');
const language=pick('Language','English|Polish|Japanese',0,'The same count can select a different form in another language.');
const composite=['W3C · Composite messages','https://www.w3.org/International/articles/composite-messages/'];
local({
  id:'plural-rules',title:'Plural categories',fields:[language,
    range('Trails',0,35,2,'','Check zero, one, two, five, twelve and twenty-two.')],
  refs:[intl('PluralRules','Plural categories'),cldr,composite],related:['locale'],
  why:'A count can require several word forms. Choosing a locale’s grammatical category before inserting the number lets a translator supply the right form.',
  watch:'In Polish compare 2, 5, 12 and 22. Inspect the selected category. In Japanese try the same counts.',
  limit:'A category is not a translated phrase. Fractional numbers, ordinals and surrounding grammar can require different messages.',
  apply:'Select complete localized messages using cardinal plural rules. Keep numeric values independent of translated text and format the count for the locale.',
  check:'Test zero, one, two, five, twelve and twenty-two with a fluent reviewer. Check every possible category and its fallback.',
  note:['Why can twelve differ from twenty-two?','CLDR describes language-specific categories. Intl.PluralRules chooses the category. These short integer labels use authored sample templates and no automatic translation.']
},({v:[i,n],box,action,one,show})=>{
  const locale=['en','pl','ja'][i],rules=new Intl.PluralRules(locale),number=new Intl.NumberFormat(locale);
  const words=[{one:'# trail',other:'# trails'},{one:'# szlak',few:'# szlaki',many:'# szlaków',other:'# szlaku'},{other:'トレイル # 本'}][i];
  box.innerHTML=`<div class="wx-note wx-number" lang="${locale}"></div><div class="wx-row">${[0,1,2,5,12,22].map(k=>button(k,k)).join('')}</div>`;
  function paint(k){
    const category=rules.select(k);
    one('.wx-note').textContent=(words[category]||words.other).replace('#',number.format(k));
    show('','Locale · '+locale+'   /   count '+k+'   /   category '+category);
  }
  for(const k of [0,1,2,5,12,22])action(k).onclick=()=>paint(k);
  paint(n);
});

local({
  id:'list-format',title:'Localized lists and alternatives',fields:[
    pick('Language','English (US)|English (UK)|Spanish|French',0,'Punctuation and conjunctions vary by locale.'),
    pick('Relationship','All required|Choose one',0,'Distinguish a combined set from alternatives.'),
    range('Locations',2,5,3,'','Observe how the last separator changes.')],
  refs:[intl('ListFormat','Localized lists'),composite],related:['plural-rules','locale'],
  why:'Readers need to know whether a list means every place or any one of them. Formatting the relationship as part of the list keeps the final connector consistent with the language.',
  watch:'Compare “and” with “or” in a two-place list. Add a third place and inspect the punctuation before the last item.',
  limit:'List formatting only joins prepared items. It does not choose grammatical case, translate names or replace instructions for a complex choice.',
  apply:'Format a set of items through a locale-aware list formatter. Preserve item text and distinguish conjunctions from alternatives in the surrounding message.',
  check:'Compare one, two and three items in each locale. Verify the final separator, item boundaries and intended meaning with a fluent reader.',
  note:['Are these stops combined or alternatives?','Intl.ListFormat exposes conjunctions and disjunctions. The inspector separates literal punctuation from item names, which remain unchanged. Actual typography depends on browser locale data.']
},({v:[i,either,n],one,box,action,show})=>{
  const locale=['en-US','en-GB','es','fr'][i],f=new Intl.ListFormat(locale,{type:either?'disjunction':'conjunction'});
  let rows=['Oslo','Paris','Lima','Kyoto','Suva'].slice(0,n);
  box.innerHTML=`<p>${either?'Choose one stop':'Visit all stops'}</p><p class="wx-note" lang="${locale}"></p>${button('rev','Reverse stops')}`;
  function paint(){
    one('.wx-note').textContent=f.format(rows);
    show('','Locale · '+locale+'   /   '+f.formatToParts(rows).map(p=>p.type==='literal'?'['+p.value+']':p.value).join(''));
  }
  action('rev').onclick=()=>{rows.reverse();paint()};paint();
});

local({
  id:'pseudo-localization',title:'Pseudolocalization stress test',fields:[
    range('Text expansion',0,120,60,'%','Add marked filler to the trial labels.',10),
    range('Available width',116,260,184,'px','Limit this component independently of the page.',4),
    pick('Overflow','Single line|Allow wrapping',1,'Compare clipped endings with an extra line.')],
  refs:[['Android Developers · Pseudolocales','https://developer.android.com/guide/topics/resources/pseudolocales'],['W3C · Text size in translation','https://www.w3.org/International/articles/article-text-size/']],
  related:['wrapping','text-zoom'],
  why:'Expanding a label before translations arrive exposes fixed widths, clipped verbs and fragments that never entered the localization system.',
  watch:'Switch to a single line. Narrow the component until a closing bracket disappears. Check which label never received brackets.',
  limit:'Artificially longer text cannot reproduce another language’s grammar, script, font or line breaks. Validate with actual translations too.',
  apply:'Add a marked, expanded pseudo-language in development. Preserve the underlying strings and make room for wrapped controls and longer messages.',
  check:'Look for missing end markers, untouched strings, collisions and inaccessible actions at narrow widths. Repeat with translated strings on a real device.',
  note:['Can a layout survive translation?','Android documents accented and expanded pseudolocales. Here brackets and tilde padding mark translated strings. The expansion percentage is an illustrative stress setting. The last label is intentionally left outside the mock translation pipeline.']
},({v:[percent,width,wrap],box,one,all,action,show})=>{
  let fix=false;
  box.innerHTML=`<div class="wx-stack" style="width:min(100%,${width}px)"></div>${button('fix','Include last label','aria-pressed="false"')}`;
  const stack=one('.wx-stack');
  function paint(){
    stack.innerHTML=['Choose walk','Save changes','Cancel'].map((s,i)=>{
      const x=fix||i!==2?'⟦'+s.replaceAll('a','á').replaceAll('e','ë')+'~'.repeat(Math.ceil(s.length*percent/100))+'⟧':s;
      return `<div class="wx-tile" style="font-weight:650;${wrap?'':'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}">${x}</div>`;
    }).join('');
    report();
  }
  function report(){
    const clipped=all('.wx-tile').filter(el=>el.scrollWidth>el.clientWidth).length;
    show(clipped+' clipped · '+(fix?'all labels marked':'one unmarked label'),'Stress +'+percent+'%   /   width cap '+width+'px   /   '+(wrap?'wrap':'single line'));
  }
  action('fix').onclick=()=>{fix=!fix;action('fix').setAttribute('aria-pressed',fix);paint()};
  const observer=new ResizeObserver(report);observer.observe(stack);paint();
  return {dispose:()=>observer.disconnect()};
});

local({
  id:'unit-format',title:'Unit display and conversion',fields:[
    pick('Locale','English (US)|German|French|Arabic',0,'The locale controls digits, spacing and the unit label.'),
    pick('Distance unit','Kilometers|Miles',1,'Conversion uses one fixed distance in meters.'),
    range('Precision',0,3,1,'','Rounding changes the displayed distance only.')],
  refs:[intl('NumberFormat','Number and unit formatting'),['NIST · Length conversion factors','https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors']],
  related:['locale','plural-rules'],
  why:'Unit formatting changes the words and punctuation around a number. The distance has to be converted separately or the same walk can appear much longer in another market.',
  watch:'Switch 5 km to miles. Increase precision, then change the locale. Inspect the stored distance after each change.',
  limit:'Rounding can hide short differences. Give the units explicitly and apply a product-specific rounding policy before comparing thresholds.',
  apply:'Keep a canonical distance, convert once at the display boundary and localize the chosen unit with its value. Preserve full precision in the saved record.',
  check:'Round-trip a known distance, switch units repeatedly and verify the underlying meters never drift. Check accessible speech and right-to-left display.',
  note:['Does the formatter also convert the number?','Intl.NumberFormat formats a supplied unit value. The demonstration uses the international mile of 1,609.344 meters. It retains meters internally and rounds only the displayed label.']
},({v:[i,unit,precision],box,action,one,show})=>{
  const locale=['en-US','de','fr','ar'][i],name=unit?'mile':'kilometer';
  const display=new Intl.NumberFormat(locale,{style:'unit',unit:name,unitDisplay:'long',maximumFractionDigits:precision});
  let meters=5000;
  box.innerHTML=`<div class="wx-number wx-note" dir="auto" lang="${locale}"></div><div class="wx-row">${button('less','− 250 m')}${button('more','+ 250 m')}</div>`;
  function paint(){
    const amount=meters/(unit?1609.344:1000);
    one('.wx-note').textContent=display.format(amount);
    action('less').disabled=meters===0;
    show('Original · '+meters+' m','Locale '+locale+'   /   '+name+'   /   unrounded value ≈ '+amount.toFixed(7)+'   /   up to '+precision+' decimal places');
  }
  action('more').onclick=()=>{meters+=250;paint()};
  action('less').onclick=()=>{meters=Math.max(0,meters-250);paint()};paint();
});

const clock=group('Time across regions');
const dt=intl('DateTimeFormat','Date, time and time zone formatting');
const zones=['W3C · Working with time zones','https://www.w3.org/International/docs/timezones/'];
const zoneNames=['UTC','America/Los_Angeles','Europe/London','Asia/Tokyo','Pacific/Auckland'];
const zone=pick('Viewer zone','UTC|Los Angeles|London|Tokyo|Auckland',1,'Render the same instant in a different location.');
const localDate=(timeZone,options)=>new Intl.DateTimeFormat('en-GB',{timeZone,...options});
clock({
  id:'instant-vs-date',title:'Calendar dates vs instants',fields:[zone,
    range('Departure hour',0,23,1,' UTC','Move the timed event across local midnight.')],
  refs:[dt,zones],related:['calendar-grid','locale'],
  why:'A permit for a calendar day stays on that date. A live briefing happens at a single instant that can fall on another day for someone elsewhere.',
  watch:'At 01 UTC compare the permit day with the briefing in Los Angeles. Change the viewer zone and see which label moves.',
  limit:'Some dates belong to a venue’s local calendar. Label the relevant zone and make the intended meaning explicit before choosing a storage format.',
  apply:'Store calendar-only values independently of time zones. Keep event instants unambiguous and display them in the appropriate labeled zone.',
  check:'Test opposite sides of midnight and a positive and negative UTC offset. The permit must retain its date while both event views represent the same instant.',
  note:['Should a date change when someone travels?','W3C’s time zone guidance distinguishes floating values from values tied to the timeline. This permit stays on 17 May. Only the live briefing uses a UTC timestamp.']
},({v:[i,h],box,one,action,show})=>{
  const date=new Date(Date.UTC(2026,4,17,h)),zone=zoneNames[i];
  let utc=false;
  box.innerHTML=`<div class="wx-columns"><div class="wx-tile">Permit day<strong class="wx-number">17 May</strong>2026 · date only</div><div class="wx-tile">Briefing<strong class="wx-number"></strong><small></small></div></div>
    ${button('utc','Also show UTC','aria-pressed="false"')}<p hidden></p>`;
  one('.wx-tile:last-child strong').textContent=localDate(zone,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(date);
  one('small').textContent=zone;one('p').textContent=date.toISOString();
  action('utc').onclick=()=>{utc=!utc;one('p').hidden=!utc;action('utc').setAttribute('aria-pressed',utc)};
  show('','Date key · 2026-05-17\nInstant · '+date.toISOString()+'   /   '+zone);
});

clock({
  id:'daylight-transition',title:'Repeated and skipped local times',fields:[
    pick('Clock change','Spring forward|Fall back',1,'Two historical transitions in New York.'),
    range('Minutes from change',-90,90,-30,' min','Move relative to the instant the offset changed.',15),
    range('Elapsed time',15,120,60,' min','Add elapsed minutes on the UTC timeline.',15)],
  refs:[zones,dt,mdn('JavaScript/Reference/Global_Objects/Date','Date and offset transitions')],
  related:['instant-vs-date','time-segments'],
  why:'When an offset changes, a local clock can skip a whole hour or show it twice. Showing the offset distinguishes two different instants with the same clock reading.',
  watch:'With Fall back, start 30 minutes early and add 60 minutes. Reveal UTC. Change only the season.',
  limit:'Time-zone rules change and differ between places. A recurring local appointment needs a separate policy for nonexistent or repeated times.',
  apply:'Use a named zone for local scheduling and an explicit offset or instant to disambiguate occurrences. Preserve elapsed time separately from wall-clock labels.',
  check:'Test a spring gap and an autumn overlap. Confirm both endpoints round-trip to distinct instants with the intended elapsed duration.',
  note:['Can the same local time happen twice?','The example uses America/New_York on 9 March and 2 November 2025. It adds elapsed minutes to a real instant and asks Intl for both local readings. These historical boundaries are examples for one region.']
},({v:[fall,start,span],box,one,action,show})=>{
  const base=fall?Date.UTC(2025,10,2,6):Date.UTC(2025,2,9,7);
  const f=localDate('America/New_York',{hour:'2-digit',minute:'2-digit',timeZoneName:'shortOffset'});
  const dates=[start,start+span].map(n=>new Date(base+n*60000));
  box.innerHTML=`<strong>New York · ${fall?'2 November':'9 March'} 2025</strong><div class="wx-row">${dates.map(d=>chip(f.format(d))).join(' → ')}</div>
    ${button('utc','Reveal UTC','aria-expanded="false"')}<p hidden>${dates.map(d=>d.toISOString().slice(11,16)).join(' → ')} UTC</p>`;
  action('utc').onclick=()=>{one('p').hidden=!one('p').hidden;action('utc').setAttribute('aria-expanded',!one('p').hidden)};
  show(span+' minutes elapsed','Start '+start+' min from '+new Date(base).toISOString().slice(11,16)+' UTC   /   '+(fall?'fall':'spring'));
});

clock({
  id:'relative-time',title:'Relative labels that age',fields:[
    pick('Language','English|Spanish|Japanese',0,'Formatting selects localized words and direction.'),
    range('Days from today',-5,5,1,' days','Choose the event relative to the sample calendar.'),
    pick('Style','Always numeric|Natural terms',1,'Some locales have special terms near today.')],
  refs:[intl('RelativeTimeFormat','Relative expressions'),dt],related:['locale','instant-vs-date'],
  why:'Relative time gives a quick sense of distance. Recomputing it when the day changes keeps yesterday’s “tomorrow” from lingering on screen.',
  watch:'Start one day ahead, then advance today twice. Check that the calendar date stays fixed while the label ages.',
  limit:'Relative terms depend on a reference date and zone. Pair them with an exact time for appointments or other time-sensitive details.',
  apply:'Recompute relative day labels against the chosen local calendar on resume and at a day boundary. Preserve the absolute date as a visible fallback.',
  check:'Advance through yesterday, today and tomorrow, then resume after several days. Verify the same stored event date and correct relative direction.',
  note:['What makes a relative label stale?','Intl.RelativeTimeFormat formats a supplied difference. The application still decides when to update it. This synthetic calendar counts UTC date steps, avoiding local offset transitions.']
},({v:[i,days,natural],box,one,show,action})=>{
  let tick=0;
  const locale=['en','es','ja'][i],f=new Intl.RelativeTimeFormat(locale,{numeric:natural?'auto':'always'});
  const date=n=>new Intl.DateTimeFormat(locale,{timeZone:'UTC',dateStyle:'long'}).format(new Date(Date.UTC(2026,4,17+n)));
  box.innerHTML=`<div class="wx-note" lang="${locale}"><b class="wx-number"></b>${date(days)}</div><div class="wx-row">${button('next','Next day')}${button('reset','Restore today')}</div>`;
  function paint(){
    one('b').textContent=f.format(days-tick,'day');
    show('Today · '+date(tick),'Locale · '+locale+'   /   '+(natural?'auto':'numeric')+'   /   '+days+' − '+tick+' = '+(days-tick)+' days');
  }
  action('next').onclick=()=>{tick++;paint()};
  action('reset').onclick=()=>{tick=0;paint()};paint();
});

clock({
  id:'week-start',title:'First day of the week',fields:[
    pick('Calendar region','United States|United Kingdom|Egypt',0,'Week starts and weekend days can differ independently.'),
    range('Selected date',1,31,17,' May','Move the selected day while retaining its ISO date.')],
  refs:[intl('Locale/getWeekInfo','First day and weekend'),dt],
  related:['calendar-grid','locale'],
  why:'A labeled weekday and a stable date key keep a selection attached to the same day when a region changes the calendar’s column order.',
  watch:'Compare the US, UK and Egypt. Track the selected date and the weekend markers. Choose a day in the row.',
  limit:'Regional defaults may differ from a person’s schedule. Offer an explicit preference for calendars built around an individual work week.',
  apply:'Use the locale’s first-day and weekend data for display. Keep the date independent of the displayed weekday column.',
  check:'Compare Saturday, Sunday and Monday starts. Select the same date after each reorder and test a week spanning two months.',
  note:['Does Sunday always occupy the first column?','Intl.Locale.getWeekInfo reports a first day and weekend numbers with Monday as 1. This one-week view uses English weekday names to isolate regional ordering. When the method is unavailable it labels the illustrative fallback.']
},({v:[i,date],box,all,one,show})=>{
  const locale=new Intl.Locale(['en-US','en-GB','en-EG'][i]);
  const info=locale.getWeekInfo?.(),{firstDay,weekend}=info||{firstDay:[7,1,6][i],weekend:i===2?[5,6]:[6,7]};
  const val=d=>new Date(Date.UTC(2026,4,d));
  const start=date-((val(date).getUTCDay()+7-firstDay)%7);
  const f=localDate('UTC',{weekday:'short',day:'numeric',month:'short'});
  box.innerHTML='<small>● Regional weekend</small><div class="wx-row">'+Array.from({length:7},(_,j)=>{
    const day=val(start+j),rest=weekend.includes(day.getUTCDay()||7);
    return button(j,f.format(day)+(rest?' ●':''),'aria-pressed="false"');
  }).join('')+'</div>';
  function paint(d){
    all('button').forEach((b,j)=>b.setAttribute('aria-pressed',start+j===d));
    show('Selected · '+val(d).toISOString().slice(0,10),locale.toString()+'   /   first '+firstDay+'   /   weekend '+weekend.join(', ')+'   /   '+(info?'browser data':'sample fallback'));
  }
  all('button').forEach((b,j)=>b.onclick=()=>paint(start+j));paint(date);
});
g.pairs.push(
  ['grapheme-limit','word-segmentation','Characters or words?','Inspect where the browser places each kind of boundary.'],
  ['unicode-normalization','locale-sort','Equal or earlier?','Keep the spelling, then compare the equality test with the sort order.'],
  ['instant-vs-date','daylight-transition','Date or elapsed time?','Follow the stable date in one example and the UTC instants in the other.']
);
})();
