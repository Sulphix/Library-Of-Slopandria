// Small English route index. All queries run locally on fixed practice records.
(() => {
'use strict';
const g=window.guide;
const {group,pick,range,button,chip,esc,mdn}=g.workshop;
const alg=(path,title)=>['Algolia · '+title,'https://www.algolia.com/doc/'+path];
const api=(key,title)=>alg('api-reference/api-parameters/'+key,title);
const rest=(page,title)=>['Elastic · '+title,'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/'+page];
const syntax=api('advancedSyntaxFeatures','Phrase search and exclusions');
const facets=api('facetFilters','Combining facets');
const facetGuide=alg('guides/managing-results/refine-results/faceting','Contextual counts');
const carbon=['Carbon · Filtering','https://carbondesignsystem.com/patterns/filtering/'];
const applied=['Baymard · Applied filters','https://baymard.com/research-articles/how-to-design-applied-filters'];
const pagination=rest('paginate-search-results','Paging and snapshots');
const walks=[
  ['Pine bridge','Forest','Easy',3,46,'Lake','Shade','A quiet track beside the river with shade at the old bridge.'],
  ['River bridge','Forest','Easy',3,22,'River','Shade','A level path from the picnic meadow to the shaded river bridge.'],
  ['Bridge by the river','Coast','Hard',5,33,'River','Sea','Start at the steps above town and follow the river below the bridge.'],
  ['River stone bridge','Forest','Hard',5,12,'River','Shade','Leave the station and follow the river to a stone bridge in shade.'],
  ['Cedar lake','Forest','Easy',5,75,'Lake','Shade','The path follows the river bridge then enters a cedar grove by the lake.'],
  ['Dune path','Coast','Easy',3,52,'Sea','River','Pass the river on a level path and turn toward the sea at the dunes.'],
  ['Lake pier','Coast','Easy',5,82,'Lake','Sea','Follow the sea wall to the lake pier for a view of the salt flats.'],
  ['Pine ridge','Hills','Hard',8,23,'Lake','Shade','Take a shaded track uphill and follow the ridge above the lake.'],
  ['Stone ridge','Hills','Easy',3,63,'River','Shade','A short climb from the river bridge to a shady lookout above the falls.'],
  ['Cloud falls','Hills','Hard',8,31,'River','Lake','Climb to the falls between the river and a small mountain lake.'],
  ['Pine point','Coast','Hard',8,91,'Sea','Shade','Climb the ridge above the sea for shade beside a solitary pine.'],
  ['Pine wood','Forest','Easy',3,40,'Shade','River','Leave the bridge by the river and cross the clearing under the pines.']
].map(([title,area,level,km,saved,x,y,body],id)=>({title,area,level,km,saved,tags:[x,y],body,id}));
const tokens=t=>t.toLowerCase().match(/[\p{Letter}\p{Number}]+/gu)||[];
const mark=(s,terms)=>s.split(/([a-z]+)/i).map(t=>terms.includes(t.toLowerCase())?'<mark>'+esc(t)+'</mark>':esc(t)).join('');
const tile=(w,extra='',terms=[])=>`<div class="wx-tile"><b>${mark(w.title,terms)}</b> ${extra}</div>`;
const list=(a,fn,n=a.length)=>a.length?a.slice(0,n).map(fn).join('')+(a.length>n?`<small>Showing ${n} of ${a.length}</small>`:''):'<p class="wx-note">No matching walks. Change one condition.</p>';
const brief=w=>tile(w,`<small>${w.area} · ${w.level} · ${w.km} km</small>`);
const size=a=>a.length+(a.length===1?' walk':' walks');
function query({box,one,all,show},samples,initial,compute,label='Search walk names'){
  box.innerHTML=`<label>${label}<input type="search" autocomplete="off" maxlength="60" value="${esc(samples[initial])}"></label>
    <div class="wx-row">${samples.map((s,i)=>button(i,esc(s))).join('')}</div><div class="wx-stack"></div>`;
  const input=one('input');
  function paint(){
    const [html,msg,info]=compute(input.value.trim().slice(0,60));
    one('.wx-stack').innerHTML=html;
    show(msg,info);
  }
  input.oninput=e=>{if(!e.isComposing)paint()};
  input.oncompositionend=paint;
  all('button').forEach((el,i)=>el.onclick=()=>{input.value=samples[i];paint()});
  paint();
}
// Unit edit costs with optional adjacent swaps (optimal string alignment).
function distance(a,b,swap){
  a=Array.from(a);
  b=Array.from(b);
  const m=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i?i:j));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+Number(a[i-1]!==b[j-1]));
    if(swap&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])m[i][j]=Math.min(m[i][j],m[i-2][j-2]+1);
  }
  return m[a.length][b.length];
}
const add=group('Search & relevance');
add({
  id:'typo-tolerance',title:'Typo tolerance',keywords:'fuzzy search Levenshtein adjacent transposition spelling mistakes',
  fields:[range('Allowed edits',0,2,1,'','Compare strict spelling with one or two character edits.'),range('Minimum length',2,7,4,' letters','Short queries stay exact below this limit.'),pick('Adjacent swap','Two edits|One edit',1,'Compare swapping neighboring letters with two replacements.')],
  refs:[['Elastic · Fuzzy queries','https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-fuzzy-query'],api('minWordSizefor1Typo','Minimum length for typo tolerance')],
  related:['matching','query-expansion'],
  why:'A small spelling slip can hide a useful route. Edit distance counts changes between a typed word and a stored word. A short-word threshold keeps tiny differences from matching too much.',
  watch:'Compare “brigde” with swaps at one and two edits. Try “pin” and lower the minimum length to three. Check the nearest word first.',
  limit:'This English example compares code points with unit costs. Names, product codes, other scripts and repeated edits can need different rules. A close spelling alone cannot establish intent.',
  apply:'Allow limited typo recovery on natural-language route names. Keep exact matches first and preserve typed text. Keep identifiers on their own exact lookup path.',
  check:'Test an omitted letter, one adjacent swap, a two-letter word and an exact name. Inspect false positives and verify changing the threshold never rewrites the input.',
  note:['Should one accidental swap hide a route?','Elastic documents optional adjacent transpositions. Algolia also permits a word-length threshold. The exercise applies a small edit table to each name token and shows the nearest candidate before the cutoff. Its costs and thresholds are examples.']
},ctx=>{
  const [cap,min,swap]=ctx.v;
  query(ctx,['brigde','pin','rige','lake'],0,s=>{
    const term=tokens(s)[0]||'';
    const budget=Array.from(term).length>=min?cap:0;
    const scored=walks.map(w=>{
      const [word,d]=tokens(w.title).map(x=>[x,distance(term,x,swap)]).sort((a,b)=>a[1]-b[1])[0];
      return {w,word,d};
    }).sort((a,b)=>a.d-b.d);
    const found=scored.filter(a=>term&&a.d<=budget);
    const first=scored[0];
    return [term?list(found,({w,word,d})=>tile(w,chip(d?d+' edit'+(d===1?'':'s'):'Exact'),[word]),4):'Enter a word.',size(found),
      (term?`First word · ${term} → nearest ${first.word} · ${first.d} edit${first.d===1?'':'s'}`:'Empty query')+
      `\nBudget ${budget} / max ${cap} · minimum ${min} · swap costs ${swap?1:2}`];
  },'Try one word');
});

function gap(words,terms){
  if(!terms.length)return Infinity;
  let best=Infinity;
  for(let i=0;i<words.length;i++){
    if(words[i]!==terms[0])continue;
    let j=i;
    for(const word of terms.slice(1)){
      j=words.indexOf(word,j+1);
      if(j<0)break;
    }
    if(j>=0)best=Math.min(best,j-i+1-terms.length);
  }
  return best;
}
add({
  id:'phrase-match',title:'Phrase & proximity',keywords:'ordered phrase search query proximity ranking',
  fields:[range('Extra words',0,4,0,'','Allow extra words inside the ordered phrase.'),pick('Search in','Name|Name and notes',0,'Check each field separately, including the longer route notes.')],
  refs:[syntax,api('minProximity','Proximity ranking'),['Elastic · Match phrase','https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query-phrase']],
  related:['matching','query-exclusion'],
  why:'Words together in the same order are stronger evidence for a remembered phrase. A small allowance for intervening words recovers longer names while preserving order.',
  watch:'Increase the allowance from zero to one for “river bridge”. Reverse the words, then include the notes. Inspect which field matched.',
  limit:'The exercise counts intervening words in order. Actual phrase analyzers can change positions, strip words or admit transpositions. A ranking boost alone leaves more matches available.',
  apply:'Provide explicit phrase search within individual fields. Preserve order and expose any relaxed alternative separately. Keep the original text editable.',
  check:'Use an exact phrase, one inserted word and a reversed pair. Confirm the smallest qualifying gap is identified, with no phrase spanning two fields.',
  note:['Why does “river stone bridge” disappear?','Algolia distinguishes quoted phrases from proximity ranking. Elastic documents positional slop including transpositions. This smaller exercise has its own strict order rule and shows the fewest skipped words in one field.']
},ctx=>{
  const [extra,notes]=ctx.v;
  query(ctx,['river bridge','bridge river','stone bridge'],0,s=>{
    const terms=tokens(s);
    const scores=walks.map(w=>{
      const a=gap(tokens(w.title),terms),b=notes?gap(tokens(w.body),terms):Infinity;
      return {w,d:Math.min(a,b),body:b<a};
    }).sort((a,b)=>a.d-b.d);
    const found=scores.filter(a=>a.d<=extra);
    return [list(found,({w,d,body})=>tile(w,chip((body?'Notes':'Name')+' · '+d+' skipped')+(body?'<p>'+mark(w.body,terms)+'</p>':''),terms),4),size(found),
      `In order · ${terms.join(' → ')||'—'}\nGap ≤ ${extra} · ${notes?'name or notes':'name'} · ${scores.filter(a=>a.d>extra&&Number.isFinite(a.d)).length} outside limit`];
  });
});
add({
  id:'query-exclusion',title:'Exclude a word',keywords:'minus negative terms query syntax search operator filter out',
  fields:[pick('Leading minus','Ignore sign|Exclude word',1,'Interpret a minus at the start of a word as an exclusion.'),pick('Exclusion scope','Name|Name and notes',0,'Check whether a note can remove an otherwise relevant name.')],
  refs:[syntax],
  related:['phrase-match','query-relaxation'],
  why:'A minus sign can remove a known distraction. Showing each interpreted condition reveals why adding a word sometimes leaves fewer results or removes an unexpected route.',
  watch:'Search for “pine -ridge”. Expand the exclusion to notes and inspect Pine point. Try just “-ridge” before keeping a positive word.',
  limit:'Only space-separated words are recognized here. A hyphen inside a name, negative number or quoted phrase needs a deliberate parsing rule. Excluding a mention can hide relevant entries.',
  apply:'Support leading-minus exclusions and show how each term was interpreted. Preserve internal punctuation in the input and state which fields can rule out a result.',
  check:'Compare a positive term, a leading minus, an internal hyphen and an exclusion-only query. Check the visible reason for each dropped match.',
  note:['How can someone remove a confusing match?','Algolia documents the leading minus operator. This exercise splits names into words, requires at least one positive term and makes the scope of negatives visible. The exclusion-only prompt is a local design choice.']
},ctx=>{
  const [sign,body]=ctx.v;
  query(ctx,['pine -ridge','bridge -stone','-ridge'],0,s=>{
    const yes=[],no=[];
    for(const part of s.split(/\s+/))(sign&&part.startsWith('-')?no:yes).push(...tokens(part));
    const pool=walks.filter(w=>yes.length&&yes.every(x=>tokens(w.title).includes(x)));
    const dropped=pool.filter(w=>no.some(x=>tokens(w.title+(body?' '+w.body:'')).includes(x)));
    const found=pool.filter(w=>!dropped.includes(w));
    return [yes.length?list(found,w=>tile(w,'',yes),4):'<p>Include a word to search for.</p>',size(found),
      `Include in name · ${yes.join(' + ')||'—'}\nExclude in ${body?'name or notes':'name'} · ${no.join(' / ')||'—'}\nRemoved · ${dropped.map(w=>w.title).join(', ')||'none'}`];
  });
});
add({
  id:'query-expansion',title:'One-way synonyms',keywords:'query expansion two way synonyms hypernym vocabulary intent',
  fields:[pick('Expansion','Literal|Broad to specific|Both ways',1,'Let a broad search find narrower names. Inspect the cost of reversing that rule.'),pick('Dictionary','Trees|Trees and water',0,'Choose the small vocabulary available to this example.')],
  refs:[alg('guides/managing-results/optimize-search-results/adding-synonyms','Synonym direction')],
  related:['typo-tolerance','search'],
  why:'A visitor who types “tree” may want Pine wood or Cedar lake. Someone who types “pine” can reasonably expect to keep that distinction. One-way expansion preserves it.',
  watch:'Try “tree” followed by “pine”. Turn on Both ways and look for Cedar lake. Add the water vocabulary and repeat with “lake”.',
  limit:'The broad words here describe a category. Siblings are not necessarily interchangeable. Local wording, names and multiple meanings need a reviewed vocabulary and real search examples.',
  apply:'Route broad everyday terms to appropriate specific words. Preserve narrow intent, rank literal hits first and make expanded matches identifiable.',
  check:'Run broad, specific, unknown and ambiguous queries in both directions. Inspect newly included and missing results with people who know the domain.',
  note:['When should the reverse search stay narrow?','Algolia separates regular synonym sets from directional mappings. Tree species and water features are invented lexical groups here. A two-way group deliberately treats all members alike so you can inspect overreach.']
},ctx=>{
  const [direction,water]=ctx.v;
  const vocab=[['tree','pine','cedar'],['water','lake','river','falls']].slice(0,water+1);
  query(ctx,['tree','pine','water','lake'],0,s=>{
    const term=tokens(s)[0]||'';
    const row=vocab.find(a=>a.includes(term));
    const terms=row&&direction&&(direction===2||row[0]===term)?row:[term];
    const found=walks.map(w=>({w,word:tokens(w.title).find(x=>x===term)||tokens(w.title).find(x=>terms.includes(x))}))
      .filter(x=>x.word).sort((a,b)=>Number(b.word===term)-Number(a.word===term));
    return [list(found,({w,word})=>tile(w,chip(word===term?'Literal':'Via '+word),terms),5),size(found),
      `First word · ${term||'—'} → ${terms.join(' OR ')||'—'}\n${vocab.map(row=>row[0]+' → '+row.slice(1).join(', ')).join('\n')}`];
  },'Try one word');
});

add({
  id:'ranking-priority',title:'Relevance before popularity',keywords:'ranking attribute order lexical matches popularity tie breaker',
  fields:[pick('First criterion','Name match|Most saved',0,'Use the other criterion only when the first is tied.'),range('Show first',1,5,3,' walks','Vary how far someone can see into the ranked list.')],
  refs:[api('ranking','Ranking criteria'),alg('guides/managing-results/must-do/searchable-attributes','Searchable attributes')],
  related:['sort','stable-order','snippet-context'],
  why:'A popular walk can mention the lake only in passing. Sorting by where a word matched before breaking ties by saves gives an explicit name match priority.',
  watch:'Compare “bridge” and “lake”. Change the first criterion, inspect the top result and see which exact name falls below the cutoff.',
  limit:'A name match can still mislead. Save totals favor older records and reflect exposure. The exercise uses synthetic counts and a fixed tie rule. Validate success on real tasks.',
  apply:'Declare the priority of textual relevance and popularity. Keep the candidate set fixed when comparing rankers and show the matched field alongside each result.',
  check:'Use a popular incidental mention and a less popular name match. Compare their order and the number of name matches visible before scrolling.',
  note:['Why does a popular but weak match win?','Algolia documents sequential tie-breaking and attribute priority. The exercise sorts exact single words using only two criteria plus a stable ID. It illustrates the order effect, without reproducing a production ranking system.']
},ctx=>{
  const [popular,top]=ctx.v;
  query(ctx,['bridge','lake','ridge'],0,s=>{
    const term=tokens(s)[0]||'';
    const found=walks.map(w=>({w,name:Number(tokens(w.title).includes(term))})).filter(a=>a.name||tokens(a.w.body).includes(term))
      .sort((a,b)=>{const n=b.name-a.name,k=b.w.saved-a.w.saved;return (popular?k||n:n||k)||a.w.id-b.w.id});
    const seen=found.slice(0,top).filter(x=>x.name).length;
    return [list(found,({w,name})=>tile(w,chip(name?'Name':'Notes',name?'':'wx-warn')+`<br><small>${w.saved} saves</small>`,[term]),top),
      seen+(seen===1?' name match':' name matches')+' visible out of '+found.filter(x=>x.name).length,
      `First word · ${term||'—'} / ${popular?'saves → name':'name → saves'} → ID\nRanked · ${found.map(a=>a.w.title).join(' → ')||'none'}`];
  },'Search one word in names and notes');
});
add({
  id:'snippet-context',title:'Matched snippets',keywords:'highlight query result snippet excerpt truncation',
  fields:[range('Words each side',0,6,2,'','Include neighboring words so readers can interpret the match.'),pick('Excerpt position','Start of note|Around match',1,'Compare a fixed preview with one that moves to show the matching word.'),pick('Highlight','Plain|Mark term',1,'Compare the same excerpt with and without visual emphasis.')],
  refs:[api('attributesToSnippet','Snippets'),api('attributesToHighlight','Highlighting'),mdn('HTML/Reference/Elements/mark','Marking relevant text')],
  related:['ranking-priority','measure'],
  why:'An excerpt can show why a result appeared. Centering it around a matched word makes the surrounding meaning visible, especially when that word occurs near the end.',
  watch:'Search for “shade”. Compare the first words with the words around the match. Reduce context to zero and ask what the route actually promises.',
  limit:'A short excerpt can omit a negation or condition. A visual highlight may go unannounced by assistive software. Keep the full note available and avoid relying on color.',
  apply:'Show a readable excerpt around the strongest evidence. Preserve the full text and query, indicate cuts and present clear context without depending on visual highlights.',
  check:'Test early and late matches, a missing word and a sentence with a negation. Read the unhighlighted text and expand the original note by keyboard.',
  note:['How much of a result explains the match?','Algolia describes snippets around search terms and optional highlighting. MDN describes mark as relevance within a context. The example uses a fixed window around the first matching English word and separate full text.']
},ctx=>{
  const [radius,middle,highlight]=ctx.v;
  query(ctx,['shade','bridge','lake'],0,s=>{
    const term=tokens(s)[0]||'';
    const found=walks.filter(w=>tokens(w.body).includes(term));
    let visible=0;
    const html=list(found,w=>{
      const a=w.body.split(' '),i=a.findIndex(x=>tokens(x)[0]===term);
      const start=middle?Math.max(0,i-radius):0,end=middle?i+radius+1:2*radius+1;
      const sample=a.slice(start,end).join(' ');
      if(tokens(sample).includes(term))visible++;
      return tile(w,`<p>${start?'… ':''}${mark(sample,highlight?[term]:[])}${end<a.length?' …':''}</p>
        <details><summary>Full note</summary><p>${esc(w.body)}</p></details>`);
    },3);
    return [html,size(found)+' with the word in their notes',
      `First word · ${term||'—'} / ${middle?'match':'start'} / up to ${2*radius+1} words / ${highlight?'marked':'plain'}\nMatch visible in ${visible} of ${Math.min(3,found.length)} excerpts`];
  },'Find one word in the notes');
});
function relax(terms,area,fromStart,max){
  const pool=walks.filter(w=>!area||w.area===area);
  const found=a=>pool.filter(w=>a.every(x=>tokens(w.title).includes(x)));
  const steps=[];
  let current=terms.slice();
  while(current.length&&steps.length<=max){
    const hits=found(current);
    steps.push({terms:current,hits});
    if(hits.length)break;
    current=fromStart?current.slice(1):current.slice(0,-1);
  }
  return steps;
}
add({
  id:'query-relaxation',title:'Keep filters on fallback',keywords:'no results reformulate query relaxation omit word fallback constraint',
  fields:[pick('Remove words from','End|Start',0,'Inspect how word order changes the fallback.'),range('Maximum omissions',0,2,1,'','Stop before all words are lost.'),pick('Required area','Any|Forest|Coast',1,'This explicit constraint survives every attempt.')],
  refs:[api('removeWordsIfNoResults','Removing query words'),['Algolia · Handling no results','https://support.algolia.com/hc/en-us/articles/11167764886161-How-do-I-handle-no-results-pages']],
  related:['no-results','query-exclusion','applied-chips'],
  why:'When a strict search fails, one less-specific alternative can help. Keeping a stated constraint fixed stops the fallback from quietly ignoring where someone can travel.',
  watch:'Compare “pine bridge loop” from both ends. Change the required area to Coast. Look at which terms survive before accepting an alternative.',
  limit:'The last word can be essential. Removing words from safety requirements, identifiers or quoted phrases can give a misleading answer. Offer a choice and retain the original.',
  apply:'Offer a clearly labeled broader query only after zero results. Keep explicit filters fixed and let the reader accept the alternative or edit the original query.',
  check:'Use exact, empty, single-word and impossible queries. Verify no alternative removes a required filter and the user can return to the original terms.',
  note:['Which condition disappeared to find these results?','Algolia documents query relaxation from either end. The preview here runs a bounded sequence of local lookups, offers a separate confirmation and keeps the selected area in every lookup.']
},ctx=>{
  const [start,max,areaIndex]=ctx.v,area=['','Forest','Coast'][areaIndex];
  query(ctx,['pine bridge loop','old pine ridge','lake pier'],0,s=>{
    const steps=relax(tokens(s),area,start,max),result=steps.at(-1),hits=result?.hits||[];
    const alt=steps.length>1&&hits.length;
    return [(alt?`<div class="wx-note">No exact matches. Alternative · <b>${esc(result.terms.join(' '))}</b>
      ${button('accept','Use alternative')}</div>`:'')+list(hits,brief,4),
      (alt?'Alternative · ':'')+size(hits)+' · '+(area||'Any area'),
      `${start?'Drop first':'Drop last'} / at most ${max} / always ${area||'any area'}\n${steps.map(r=>r.terms.join(' ')+' → '+r.hits.length).join('\n')||'No terms'}`];
  });
  const input=ctx.one('input');
  let original;
  const restore=document.createElement('button');
  restore.type='button';restore.textContent='Restore original';restore.hidden=true;
  input.parentElement.after(restore);
  input.addEventListener('input',()=>{restore.hidden=true});
  restore.onclick=()=>{input.value=original;restore.hidden=true;input.dispatchEvent(new Event('input'));input.focus()};
  ctx.box.addEventListener('click',e=>{
    if(!e.target.closest('[data-do="accept"]')){if(e.target.closest('[data-do]'))restore.hidden=true;return}
    original=input.value;
    input.value=ctx.one('.wx-note b').textContent;
    input.dispatchEvent(new Event('input'));input.focus();restore.hidden=false;
  });
});

const refine=group('Filters & result lists');
const allTags=['Lake','River','Shade','Sea'];
const areas=['Forest','Coast','Hills'];
function subset(tags,area,must,rows=walks){
  return rows.filter(w=>(!area||w.area===area)&&(!tags.length||(
    must?tags.every(t=>w.tags.includes(t)):tags.some(t=>w.tags.includes(t)))));
}
const checks=(values,initial,label)=>`<fieldset><legend>${label}</legend>
  <div class="wx-row">${values.map(s=>`<label><input type="checkbox" value="${s}" ${initial.includes(s)?'checked':''}>${s}</label>`).join('')}</div>
  </fieldset>`;
const checked=all=>all('input:checked').map(el=>el.value);
const withTags=w=>tile(w,'<br><small>'+w.area+' · '+w.level+' · '+w.tags.join(' + ')+'</small>');
const areaField=pick('Area','Any|Forest|Coast|Hills',1,'Keep area as a separate condition while changing features.');
refine({
  id:'facet-logic',title:'Match any or match all',keywords:'OR AND multi select faceted search filters conjunctive disjunctive',
  fields:[pick('Within features','Any selected|All selected',0,'Combine features as alternatives or require every one.'),areaField],
  refs:[facets,facetGuide],
  related:['filter','filter-counts','facet-impact'],
  why:'Selecting a second feature can widen or narrow the list. “Any” treats features as alternatives. “All” requires the same walk to have each feature. Area stays a separate requirement.',
  watch:'Compare Lake and Shade using both rules. Add Sea, then remove the area constraint. Verify each visible walk against the labels.',
  limit:'Some attributes are exclusive. Requiring two different single-valued regions on one record would always fail. Use wording that matches what a record can actually contain.',
  apply:'Make the rule inside each group explicit and combine independent required groups consistently. Keep active choices and show the membership evidence on each result.',
  check:'Use one, two, no and incompatible selections. Confirm adding an alternative can only expand or preserve the set and adding a requirement can only shrink or preserve it.',
  note:['Why did selecting another filter add results?','Algolia documents AND and OR conditions across facet values. This fixture gives each walk two features and a single area. Clearing the feature group removes that condition.']
},({v:[must,index],box,all,one,show})=>{
  const area=areas[index-1],join=must?' AND ':' OR ';
  box.innerHTML=checks(allTags,['Lake','Shade'],must?'Require all selected features':'Allow any selected feature')+'<div class="wx-stack"></div>';
  function paint(){
    const a=checked(all),rows=subset(a,area,must);
    one('.wx-stack').innerHTML=list(rows,withTags,4);
    show(size(rows)+' · '+(area||'Any area'),`${area||'Any area'} AND (${a.join(join)||'all features allowed'})\nRule · ${must?'all':'any'}`);
  }
  box.onchange=paint;paint();
});
refine({
  id:'facet-impact',title:'Count after each change',keywords:'facet counts prospective projected what if totals toggle disjunctive',
  fields:[pick('Count means','Has feature|Total after toggle',1,'Distinguish matching records from the size of the new set.'),areaField,pick('Feature rule','Any|All',0,'Evaluate adding and removing under both rules.')],
  refs:[facetGuide,facets],
  related:['filter-counts','facet-logic'],
  why:'Some walks have both features. Adding a count for Lake to a count for Shade double-counts the overlap. Previewing a toggle can show the actual new total, even for removing a choice.',
  watch:'Lake starts selected. Read the preview for Shade, activate it, then check the new preview for removing Lake. Switch between the two meanings of count.',
  limit:'Predictions need current data. Expensive queries, approximate counts or changing inventory can make exact labels misleading. State what a count represents.',
  apply:'Define whether counts describe an option or the list after toggling it. Compute projections on distinct records and preserve other constraints.',
  check:'Use overlapping sets and an empty final selection. Toggle each option in turn and verify every projected total agrees with the resulting list.',
  note:['Does this count predict the next list?','Algolia describes contextual facet counts and combination rules. Predicting a toggle is a separate calculation proposed here. It re-evaluates the complete local selection once for each option.']
},({v:[project,index,must],box,all,one,show})=>{
  const area=areas[index-1];
  box.innerHTML=`<b>${area||'All areas'} · ${must?'All selected':'Any selected'}</b>
    <div class="wx-stack">${allTags.map((t,i)=>button(i,t,`aria-pressed="${!i}"`)).join('')}</div><div class="wx-note"></div>`;
  const selected=new Set(['Lake']);
  function paint(){
    const rows=subset([...selected],area,must);
    const counts=[];
    all('button').forEach((el,i)=>{
      const tag=allTags[i],has=selected.has(tag),next=new Set(selected);
      if(has)next.delete(tag);else next.add(tag);
      const n=subset([...next],area,must).length,k=subset([tag],area,must).length;
      el.setAttribute('aria-pressed',has);
      el.textContent=(has?'Remove ':'Add ')+tag+(project?' · then '+n:' · '+k+' have it');
      counts.push(tag+' · '+k+' have it / '+n+' after');
    });
    one('.wx-note').textContent=rows.map(w=>w.title).join(' · ')||'No matching walks.';
    show(size(rows)+' now',(project?'Projected list':'Feature population')+' / '+(must?'all':'any')+'\n'+counts.join('\n'));
  }
  all('button').forEach((el,i)=>el.onclick=()=>{
    if(selected.has(allTags[i]))selected.delete(allTags[i]);else selected.add(allTags[i]);
    paint();
  });
  paint();
});

refine({
  id:'batch-filter',title:'Pending and applied filters',keywords:'apply filters cancel batch changes staged draft',
  fields:[pick('Commit changes','Immediately|Apply button',1,'Choose when to refresh the results.'),range('Request time',50,950,350,' ms','Compare a serial wait estimate using the same fixed request cost.',50),areaField],
  refs:[carbon],
  related:['switch','clear-filters','stale-response'],
  why:'A separate draft lets someone choose several features before paying for a refresh. Explicit pending labels distinguish changes still in the controls from conditions already on the list.',
  watch:'Add Lake and Shade. Inspect the result labels before and after Apply. Add Sea and discard the draft. Repeat with immediate updates.',
  limit:'The wait estimate assumes one fixed cost per serial refresh. Caching, overlap and cancellation change real timings. An extra Apply step can slow simple, local searches.',
  apply:'Use staged filters when updates are expensive. Keep the current list visible with applied labels, identify pending choices and offer explicit Apply and Discard actions.',
  check:'Make several edits and discard them. Confirm zero refreshes. Repeat and apply once. Verify the list, count and labels agree and repeat Apply does no work.',
  note:['When should the list actually refresh?','Carbon distinguishes live and batch filtering. Here the local results update synchronously and a counter estimates serial request time. No network request or waiting period is imposed.']
},({v:[stage,delay,index],box,action,all,one,show})=>{
  const area=areas[index-1];
  let committed=[],refreshes=0;
  box.innerHTML=checks(allTags,[],stage?'Draft · require all selected':'Require all selected')+
    (stage?`<div class="wx-row">${button('apply','Apply filters')}${button('discard','Discard draft')}</div>`:'')+
    '<p class="wx-note"></p><div class="wx-stack"></div>';
  function paint(apply=false){
    const choices=checked(all);
    let dirty=choices.join()!==committed.join();
    if(dirty&&(!stage||apply)){committed=choices;refreshes++;dirty=false}
    const rows=subset(committed,area,true);
    if(stage)for(const id of ['apply','discard'])action(id).setAttribute('aria-disabled',!dirty);
    one('.wx-note').textContent='Applied · '+(area||'Any area')+' · '+(committed.join(' + ')||'Any features');
    one('.wx-stack').innerHTML=list(rows,withTags,3);
    show((dirty?'Changes pending · ':'Up to date · ')+size(rows),
      `${stage?'Batch':'Immediate'} / chosen · ${choices.join(' + ')||'none'}\n${refreshes} refresh${refreshes===1?'':'es'} × ${delay} ms → ${delay*refreshes} ms serial estimate`);
  }
  if(stage){
    action('apply').onclick=()=>paint(true);
    action('discard').onclick=()=>{all('input').forEach(el=>el.checked=committed.includes(el.value));paint()};
  }
  box.onchange=()=>paint();paint();
});
refine({
  id:'applied-chips',title:'Remove one filter',keywords:'chips active filter summary undo restore keyboard focus',
  fields:[pick('Summary','Value only|Category and value',1,'Check whether a value still makes sense away from its control.'),pick('Selected area','Forest|Coast|Hills',0,'Keep one area while removing another condition.'),pick('Starting level','Easy|Hard',0,'Set a second independent constraint.')],
  refs:[applied,carbon],
  related:['clear-filters','undo','focus'],
  why:'Visible filter tags explain a short list even after its settings disappear. Removing a tag widens one dimension while preserving the other constraints and a sensible keyboard position.',
  watch:'Remove the middle tag by keyboard and continue without touching the pointer. Undo that change. Remove every tag and inspect focus after the last removal.',
  limit:'A long row of tags can bury the first result. Group related values or collapse with a visible count. Preserve an accessible way to inspect every active constraint.',
  apply:'Show each active filter as a clearly named removal action. Preserve other selections and return focus to a neighboring tag or a useful remaining control. Support undo.',
  check:'Remove the first, middle and last tags with Enter. Verify the correct count, focus destination and restored values after Undo.',
  note:['Where did that constraint come from?','Baymard reports difficulty when active filters are hidden. The practice design uses plain buttons and keeps a local stack of removed values. Focus placement here is an implementation choice to test.']
},({v:[key,index,level],box,all,one,action,show})=>{
  const rows=[['Area',areas[index]],['Level',level?'Hard':'Easy'],['Feature','Shade']];
  const removed=[];
  box.innerHTML=`<div class="wx-row"></div>${button('undo','Undo removal')}<div class="wx-stack"></div>`;
  function paint(focus){
    const kept=rows.map((r,i)=>i).filter(i=>!removed.includes(i));
    const valid=[w=>w.area===rows[0][1],w=>w.level===rows[1][1],w=>w.tags.includes('Shade')];
    const found=walks.filter(w=>kept.every(i=>valid[i](w)));
    one('.wx-row').innerHTML=kept.map(i=>button(i,(key?rows[i][0]+' · ':'')+rows[i][1]+' ×',`aria-label="${key?rows[i][0]+' · ':''}${rows[i][1]} × Remove ${rows[i][0].toLowerCase()} filter"`)).join('')||'All walks';
    action('undo').setAttribute('aria-disabled',!removed.length);
    all('.wx-row button').forEach((el,j)=>el.onclick=()=>{
      removed.push(kept[j]);paint(Math.min(j,kept.length-2));
    });
    action('undo').onclick=()=>{if(removed.length){const i=removed.pop();paint(kept.filter(x=>x<i).length)}};
    one('.wx-stack').innerHTML=list(found,withTags,4);
    if(focus!=null)(all('.wx-row button')[focus]||action('undo')).focus();
    show(size(found)+' · '+kept.length+' filters',
      `${key?'Labeled':'Values only'} / ${kept.map(i=>rows[i].join(' = ')).join(' AND ')||'no constraint'}\nRemoved · ${removed.map(i=>rows[i][1]).join(' → ')||'none'}`);
  }
  paint();
});

function sorted(rows,stable){
  return rows.slice().sort((a,b)=>a.km-b.km||(stable?a.id-b.id:0));
}
refine({
  id:'stable-order',title:'Stable order across pages',keywords:'tie breaker pagination stable sort deterministic unique ID duplicate results',
  fields:[pick('Break distance ties','Arrival order|Stable route ID',0,'Compare a server that returns equal distances in varying order with a fixed secondary key.'),range('Page size',2,5,3,' walks','Move the boundary through ties.')],
  refs:[rest('sort-search-results','Secondary sort keys'),pagination],
  related:['sort','pagination','result-cursor'],
  why:'Several walks can share a distance. If tied items come back in a different order on page two, the reader may see the same walk twice and miss another.',
  watch:'Request the second page with the incoming order reversed. Compare arrival order with a fixed route ID. Keep the distances unchanged.',
  limit:'A unique tie-breaker stabilizes a fixed collection. A new item inserted before the boundary can still shift every offset. Compare the next lesson on cursors.',
  apply:'Append a unique persistent sort key after the chosen order. Preserve the visible sort criterion and use identical ordering across page requests.',
  check:'Shuffle the arrival order between requests. Concatenate the pages and verify each ID appears once in its expected place. Then test insertion separately.',
  note:['How did this walk end up on both pages?','Elastic documents secondary sort keys and explains how inconsistent tie-breaking affects paging. The exercise reverses the input list before the second sort to reproduce the symptom with unchanged records.']
},({v:[stable,n],box,one,action,show})=>{
  const first=sorted(walks,stable).slice(0,n);
  box.innerHTML=`<b>First page</b><p>${first.map(w=>w.title).join(' · ')}</p>
    <div class="wx-row">${button('reverse','Reverse arrival for page 2')}${button('same','Same arrival')}</div><div class="wx-stack"></div>`;
  function paint(reverse){
    const second=sorted(reverse?walks.slice().reverse():walks,stable).slice(n,n*2);
    const count=second.filter(w=>first.includes(w)).length;
    one('.wx-stack').innerHTML=list(second,w=>tile(w,chip(w.km+' km · #'+w.id)+(first.includes(w)?' '+chip('Repeated','wx-warn'):'')));
    show(count+' repeated on page 2',`${stable?'Distance → ID':'Distance only'} / ${reverse?'reversed':'same'} arrival\n${first.map(w=>w.id).join(', ')} | ${second.map(w=>w.id).join(', ')}`);
  }
  action('reverse').onclick=()=>paint(true);
  action('same').onclick=()=>paint(false);paint(true);
});
const added={...walks[0],id:99,title:'New quay',km:1};
function nextPage(pageSize,method,change){
  const original=sorted(walks,true),first=original.slice(0,pageSize),last=first.at(-1);
  const updated=sorted(change===1?[...walks,added]:change===2?walks.filter(w=>w!==first[0]):walks,true);
  const active=method===2?original:updated;
  const second=method===0?active.slice(pageSize,pageSize*2):
    active.filter(w=>w.km>last.km||w.km===last.km&&w.id>last.id).slice(0,pageSize);
  return {first,last,second,expected:original.slice(pageSize,pageSize*2),updated};
}
refine({
  id:'result-cursor',title:'Cursor or page offset',keywords:'keyset pagination result boundary snapshot point in time insertion deletion',
  fields:[pick('Resume with','Row offset|Last distance and ID|Frozen list',0,'Compare a row number, the last sort key and an unchanged snapshot.'),range('Page size',2,5,3,' walks','Move the page boundary before editing data.')],
  refs:[pagination],
  related:['stable-order','pagination','stale-while-refreshing'],
  why:'When a new record moves the first page down, skipping a fixed number of rows can repeat the last item. A cursor resumes after the last sort key. A frozen snapshot keeps the original list.',
  watch:'Add a shorter walk or remove an earlier row between requests. Compare the first item on page two with the original continuation. Inspect the live and frozen counts.',
  limit:'A cursor alone cannot hold changing sort values still. Snapshots can expire or cost resources and will not include fresh items. Provide a clear refresh path.',
  apply:'Choose a stable ordered cursor for browsing. Use a snapshot where continuity matters, keep filters and sort fixed and offer a deliberate refresh for newer items.',
  check:'Insert or delete a row before the boundary. Verify no duplicates or skips under the intended policy. Also test resorting, snapshot expiration and refresh.',
  note:['What happens when the collection changes mid-scroll?','Elastic explains search_after and point-in-time queries. This exercise compares a live offset, an ordered key pair and a frozen array. It alters only rows before the boundary, leaving other sort keys fixed.']
},({v:[method,n],box,one,action,show})=>{
  box.innerHTML=`<p></p><div class="wx-row">${button('add','Insert earlier walk')}${button('remove','Remove earlier walk')}${button('reset','Unchanged')}</div><div class="wx-stack"></div>`;
  function paint(change){
    const {first,last,second,expected,updated}=nextPage(n,method,change);
    one('p').textContent='First page · '+first.map(w=>w.title).join(' · ');
    one('.wx-stack').innerHTML=list(second,w=>tile(w,chip(w.km+' km · #'+w.id)+(first.includes(w)?' '+chip('Repeated','wx-warn'):'')));
    const wrong=second[0]!==expected[0];
    show((wrong?'Boundary shifted':'Same continuation')+' · originally next was '+expected[0].title,
      `${['Unchanged','Inserted New quay','Removed '+first[0].title][change]} · live ${updated.length} / read ${method===2?walks.length:updated.length}\n${method===0?'Skip '+n:(method===2?'Snapshot':'Live')+' after ('+last.km+', '+last.id+')'} → ${second.map(w=>w.id).join(', ')}`);
  }
  action('add').onclick=()=>paint(1);action('remove').onclick=()=>paint(2);action('reset').onclick=()=>paint(0);
  paint(1);
});

const variants=walks.slice(0,5).flatMap((w,i)=>['North','South','West'].map((start,j)=>({...w,start,score:99-i*7-j*2})));
function dedupe(rows,max){
  const counts=new Map();
  return rows.slice().sort((a,b)=>b.score-a.score).filter(row=>{
    const n=(counts.get(row.id)||0)+1;
    counts.set(row.id,n);
    return n<=max;
  });
}
refine({
  id:'result-variants',title:'Group near-duplicates',keywords:'grouping deduplication distinct product variants collapse result diversity',
  fields:[range('Starts per walk',1,3,1,'','Keep only the highest-ranked starts within each walk.'),range('Visible slots',3,6,5,'','Count distinct walks within the first screen.')],
  refs:[api('distinct','Grouping records')],
  related:['ranking-priority','filter-counts'],
  why:'Several starts for one walk can fill the screen. Capping the visible variants per walk makes room for different routes while keeping alternatives available.',
  watch:'Allow three starts per walk. Count unique titles. Then cap at one and open the starts for Pine bridge. Filter to South only and recheck the counts.',
  limit:'A different starting point can change accessibility or duration. Grouping by a similar name can also merge distinct places. Use a reliable identity and preserve variant details.',
  apply:'Use a stable parent ID to group related results after filtering. Preserve the best eligible variant and expose all matching alternatives on demand.',
  check:'Count matching starts separately from unique walks. Apply a start filter before grouping, then verify every group has an eligible representative and reachable alternatives.',
  note:['How much of the first page is actually different?','Algolia documents distinct as a cap on returned variants per shared value. Here each route has three fictional starts and a fixed score. The details list exposes every eligible start in the group.']
},({v:[max,n],box,one,show})=>{
  box.innerHTML='<label><input type="checkbox">South starts only</label><div class="wx-stack"></div>';
  function paint(){
    const available=variants.filter(w=>!one('input').checked||w.start==='South');
    const eligible=dedupe(available,max),visible=eligible.slice(0,n);
    one('.wx-stack').innerHTML=list(visible,w=>tile(w,chip(w.start)+`<details><summary>Matching starts</summary>${available.filter(x=>x.id===w.id).map(x=>x.start).join(' · ')}</details>`));
    show(new Set(visible.map(w=>w.id)).size+' different walks in '+visible.length+' results',
      `${available.length} starts → ${eligible.length} results at ${max} per walk → ${n} slots\nParent IDs · ${visible.map(w=>w.id).join(' → ')}`);
  }
  one('input').onchange=paint;paint();
});
g.workshop.searchModels={distance,gap,subset,walks,sorted,nextPage,relax,dedupe,variants};
g.pairs.push(
  ['typo-tolerance','query-expansion','Misspelling or different vocabulary?','Separate a few letter edits from an intentionally broader concept.'],
  ['ranking-priority','snippet-context','Why did it rank here?','Distinguish a ranking rule from the matching words a reader can inspect.'],
  ['facet-logic','facet-impact','How many will remain?','Choose a rule for combining features before predicting the size of the next set.'],
  ['stable-order','result-cursor','Why does page two repeat a walk?','Change tie order on fixed data, then change the data under fixed ordering.']
);
})();
