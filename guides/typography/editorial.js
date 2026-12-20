// A miniature page compositor. Fixed-width exercises count cells exactly.
// Other sheets below use live typesetting and the browser's own font metrics.
(() => {
  'use strict';
  const g=window.guide;
  const {chapter,sources,pick,guides,ink,teal,rust,red,tint,gold,paper,white,
    label,line,path,rect,dot,group,box,sheet,html,du,esc}=g.sheets;
  const adobe='https://helpx.adobe.com/indesign/desktop/';
  const format=adobe+'format-and-style-text/',tabs=format+'tabs-indents-and-spacing/';
  const pages=adobe+'create-and-organize-pages/page-numbers-chapters-and-sections/';
  const notes=adobe+'indexes-and-references/footnotes-and-endnotes/';
  sources({
    composition:['Adobe · Single lines and whole paragraphs','https://helpx.adobe.com/uk/indesign/desktop/format-and-style-text/composition-and-text-wrapping/set-text-composition.html'],
    knuth:['D. Knuth · Breaking paragraphs into lines (PDF)','https://www-cs-faculty.stanford.edu/~knuth/reflections-slides.pdf#page=56'],
    breaks:['W3C · Breaks, widows and orphans','https://www.w3.org/TR/css-break-3/'],
    keeps:['Adobe · Keep options and headings','https://helpx.adobe.com/incopy/desktop/format-text/paragraph-formatting/formatting-paragraphs.html'],
    thread:['Adobe · Thread text frames',adobe+'add-and-manage-text/add-and-import-text/thread-text-frames.html'],
    newspaper:['W3C · Balancing and spanning columns','https://www.w3.org/TR/css-multicol-1/'],
    textWrap:['Adobe · Shape wrap, jump and offset','https://helpx.adobe.com/au/indesign/using/text-wrap.html'],
    shapeWrap:['W3C · Exclusions around a shape','https://www.w3.org/TR/css-shapes-1/'],
    bookPages:['W3C · Facing pages, page margins and blank pages','https://www.w3.org/TR/css-page-3/'],
    running:['Adobe · Running heads and footers',pages+'create-running-headers-footers.html'],
    markers:['Adobe · Automatic folios and jump lines',pages+'add-page-numbers-and-markers.html'],
    numbering:['Adobe · Section and absolute numbering',pages+'switch-absolute-section-numbering.html'],
    footnotes:['Adobe · Footnotes',notes+'create-and-manage-footnotes.html'],
    endnotes:['Adobe · Endnotes',notes+'create-endnotes.html'],
    hanging:['Adobe · Hanging indents',tabs+'set-indents.html'],
    decimals:['Adobe · Decimal tabs and custom alignment',tabs+'specify-characters-for-decimal-tabs.html'],
    stops:['Adobe · Set and repeat tabs',tabs+'set-and-repeat-tabs.html'],
    leaders:['Adobe · InDesign reference, tab leaders (PDF)','https://helpx.adobe.com/content/dam/help/en/pdf/indesign_reference.pdf#page=340'],
    nested:['Adobe · Nested styles and lead-ins',format+'text-styles/created-nested-styles.html'],
    named:['Adobe · Paragraph and character styles',format+'text-styles/create-and-edit-text-styles.html'],
    override:['Adobe · Clearing overrides','https://helpx.adobe.com/uk/indesign/desktop/format-and-style-text/text-styles/override-text-styles.html']
  });
  const copies=[
      "The last ferry leaves at dusk. Meet the brass band by the old clock and follow the lights to the bay.",
      "A low drum rolls across the bay. Down by the stage a choir waits for the lamps to go out.",
      "Bring the blue pass to the south gate. Seats on the last ferry are free for all the bands."
  ];
  // Greedy mode retains the longest candidate. Optimal mode scores each
  // legal first line plus the already computed optimum for the remaining text.
  function compose(copy,width,optimal=true,lastWordCost=0){
    const words=copy.split(' '),n=words.length;
    const best=Array(n+1); best[n]={loss:0,lines:[]};
    for(let i=n-1;i>=0;i--){
      let row='';
      for(let j=i;j<n;j++){
        row+=(j===i?'':' ')+words[j];
        if(row.length>width)break;
        const loss=(j===n-1?(i===j?lastWordCost:0):(width-row.length)**2)+best[j+1].loss;
        if(!optimal||!best[i]||loss<=best[i].loss)best[i]={loss,lines:[row,...best[j+1].lines]};
      }
    }
    return best[0];
  }
  const mono=(x,y,n,s,fill=ink)=>label(x,y,n,s,fill,400,'start',
    'font-family="Consolas, Courier New, monospace" textLength="'+s.length*n*.6+'" lengthAdjust="spacingAndGlyphs"');
  function paragraph(item,[a,w,c]){
    const cost=item.id==='short-last-line',copy=copies[c];
    const before=compose(copy,w,cost),after=compose(copy,w,cost||a,cost?a:0);
    function proof(x,{lines,loss},name,show){
      let art=rect(x,111,342,334,white)+label(x+18,149,22,name,show?rust:teal,690);
      const left=x+19,edge=left+w*12;
      lines.forEach((s,i)=>{
        const y=202+i*31,tail=s.length*12;
        if(tail<w*12)art+=rect(left+tail,y-18,w*12-tail,21,i===lines.length-1?tint:'#f6c3ac');
        art+=mono(left,y,20,s);
      });
      art+=line(edge,165,edge,428,rust,1.8,'4 5');
      return art+label(x+171,480,22,lines.length+' lines   ·   cost '+loss,show?rust:teal,640,'middle');
    }
    const l=cost?'Choose without fee':'First fit',r=cost?'Choose with '+a:a?'Whole paragraph':'First fit';
    if(cost&&before.lines.at(-1).indexOf(' ')<0)before.loss+=a;
    return sheet(item,proof(40,before,l,false)+proof(418,after,r,true),
      w+' cells per line',cost?'Final word cost  '+a:'Coral  ·  unused cells',
      'The first composition costs '+before.loss+' under this rule. The second costs '+after.loss+'. Last lines are marked green.');
  }
  chapter({
    group:'Paragraph composition',question:'Can a worse first line make a better paragraph?',
    refs:'composition knuth',
    note:'A single-line composer can fill each line as it goes. A paragraph composer considers later consequences. This small dynamic program charges the square of each nonfinal line’s unused character cells. A separate exercise adds a penalty for a one-word final line and scores both versions by that rule. The model omits hyphenation, variable spaces and the richer costs used in TeX.',
    experiment:'Set the pass sample to 22 cells. First fit costs 38 and the paragraph layout costs 30. In the last-line proof add a penalty of 160. Compare both new costs and see which earlier line gives up a word.',
    lessons:[
      ['paragraph-composer','Whole-paragraph composition',[pick('Choose breaks',['First fit','Minimize total cost'],1),['Line cells',16,25,22],pick('Passage',['Ferry','Drum','Pass'],2)],
       'Saving a word for the next line can reduce the largest gaps later. A paragraph composer can compare several such choices before placing any line.',
       'Compare the red tails. Each nonfinal gap contributes its length squared to the score. The final green tail is free.',
       'Even spacing alone cannot judge phrasing. This fixed-pitch model permits breaks only at spaces and ignores the shape of letters.',
       'Choose line endings across the whole paragraph while preserving the original words, typeface and measure.',
       'Compare with line-by-line wrapping at two widths. Inspect the longest gap, the last line and any changes of meaning at the breaks.',paragraph],
      ['short-last-line','Short final lines',[['Single-word cost',0,240,160,5],['Line cells',16,25,22],pick('Passage',['Ferry','Drum','Pass'],2)],
       'Charging extra for a last line of one word can pull a neighboring word down. The cost makes that trade visible without editing the copy.',
       'At 22 cells follow bands. The left candidate ignores the penalty when choosing breaks. Both scores include it.',
       'A single-word ending can be intentional. A rigid penalty can leave less comfortable gaps earlier in the text.',
       'Reduce isolated final words by tuning paragraph breaks. Keep the copy intact and allow exceptions for deliberate endings.',
       'Check the number of words on the last line and the gaps above it. Repeat after changing the measure.',paragraph]
    ],
    pairs:[['paragraph-composer','short-last-line','Even rag or fuller ending?','Compare the last two lines with the same pass text at 22 cells.']]
  });

  // One line per row lets the reader count what crossed the boundary.
  const text=[
    'We reached the quay.','The tide was out.','A gold lamp swung.','The sky went red.','A band struck up.',
    'One bell answered.','We took our seats.','The ferry rocked.','A whistle blew.','The wind caught us.',
    'The ropes fell away.','We drifted past.','A gull swept low.','We waved at it.','The sun went down.',
    'Then we sailed on.','Someone waved.','The crowd cheered.','The horn sounded.','Night settled in.'
  ];
  const backmatter=['One song remained.','A lantern went out.','The doors opened.','Cold air rolled in.','Boots crossed by.','The floor creaked.','The piano stopped.','A chair scraped.'];
  function frame(x,y=102){
    return rect(x,y,342,390,white)+line(x+22,y+62,x+320,y+62,teal,2);
  }
  function textRow(x,i,s,idx,color=ink){
    return label(x+20,196+i*33,16,idx,teal,620)+label(x+52,196+i*33,24,s,color,410,'start','font-family="BayProof, Georgia, serif"');
  }
  function splitCount(mode,available,count,limit){
    if(available>=count)return count;
    if(mode==='keep-together')return limit?0:available;
    if(mode==='keep-next'||mode==='orphan-control')return available<limit+Number(mode==='keep-next')?0:available;
    return Math.max(0,Math.min(available,count-limit));
  }
  function splitProof(item,[n,slots,limit]){
    const headed=item.id==='keep-next',left=splitCount(item.id,slots,n,limit);
    const lines=headed?['Before the music',...text.slice(0,n-1)]:text.slice(0,n);
    let art=frame(40)+frame(418)+label(60,144,22,'First page  ·  '+slots+' free',teal,660)+label(438,144,22,'Second page',teal,660);
    for(let i=0;i<9-slots;i++)art+=textRow(40,i,backmatter[i],'','#868373');
    lines.forEach((s,i)=>{
      const first=i<left,x=first?40:418,r=first?9-slots+i:i-left;
      if(headed&&!i)art+=label(x+52,196+r*33,25,s,rust,730);
      else art+=textRow(x,r,s,i+1,rust);
    });
    if(slots>left)art+=box(60,174+(9-slots+left)*33,302,33*(slots-left)-4,teal);
    return sheet(item,art,'Here  '+left+'   ·   Next  '+(n-left),'Unused on first  '+(slots-left),
      'Rows in the new passage are colored red. '+left+' of '+n+' rows fit the first page under this rule. The rest move to page two.');
  }
  const lines=['Passage lines',4,9,7],room=['Free lines',1,8,6];
  chapter({
    group:'Pagination',question:'Which side of the break needs more lines?',
    refs:'breaks keeps',
    note:'In CSS fragmentation, orphans sets the minimum at the bottom of the first fragment and widows the minimum at the top of the next. Editorial usage varies, so state the position. The red passage fits a fresh nine-line page here. Each proof changes one constraint at a time and leaves earlier gray lines in place.',
    experiment:'With seven lines and six available, ask for at least three on the next page. Four stay behind. Now give the first page one space and require at least two lines there. All seven move.',
    lessons:[
      ['widow-control','Widow control',[lines,room,['Minimum on next',1,4,3]],
       'A lone last line at the top of a new page can look detached. Requiring several lines there moves the break earlier.',
       'Count the red lines on the second page. Raise its minimum from one to three while six lines remain on the first.',
       'A strong minimum can open a big hole at the bottom of the first page. Real systems may relax constraints on oversized paragraphs.',
       'Reserve a minimum number of paragraph lines after a page break. Keep existing words and leading unchanged.',
       'Find a case with only one trailing line. Verify the new page has the requested minimum and all lines remain in order.',splitProof],
      ['orphan-control','Orphan control',[lines,['Free lines',1,8,1],['Minimum on first',1,4,2]],
       'When too little of a paragraph fits at the bottom of a page, moving the beginning as well can keep the thought together.',
       'Leave one line available. Compare a minimum of one with a minimum of two, then open a second slot.',
       'A stringent minimum can push many short paragraphs forward and increase the page count.',
       'Prevent a paragraph from starting with a single line at the foot of a page. Preserve copy, margins and type size.',
       'Try one and two free lines. Verify where the first line starts and check that no content goes missing.',splitProof],
      ['keep-next','Keep a heading with text',[lines,['Free lines',1,8,2],['Following lines',0,3,2]],
       'A heading travels with a requested number of following lines. It can move even when the heading itself fits.',
       'Keep two slots free. Compare a heading with one required line against a heading that needs two following lines.',
       'Long chains of linked headings and paragraphs can make it hard to find a legal break. The heading counts among passage lines here.',
       'Keep each heading with the first lines of its section. Preserve the paragraph’s ability to break later.',
       'Place the heading near the page edge and change the space below it. Verify the heading never ends a page alone.',splitProof],
      ['keep-together','Keep a block together',[lines,['Free lines',1,8,4],pick('Block policy',['Allow split','Keep intact'],1)],
       'A keep-together rule moves an entire block if the remaining space cannot hold it. That is useful for a short caption or compact instruction.',
       'Watch all red lines move together, then increase the free space until the whole passage fits.',
       'A block taller than the page cannot satisfy this rule. A long keep can waste enough space to disrupt the spread.',
       'Keep short captions or instructions together without binding the entire article. Retain all the content.',
       'Try just below and exactly at the required height. Test an oversized block with a documented fallback.',splitProof]
    ],
    pairs:[['widow-control','orphan-control','A lonely ending or a lonely start?','Look at which edge of the page break each rule protects.'],['keep-next','keep-together','Keep the beginning or the whole block?','Compare which later lines may still cross the page boundary.']]
  });

  function flowCounts(id,a,b,c){
    // [available first, available second, story length, linked, balance]
    const [u,v,n,chain,balance]=id==='frame-thread'?[b,9,c,a,false]:
      id==='overset-text'?[a,b,c,true,false]:[b,b,c,true,a];
    const first=Math.min(u,balance?Math.ceil(n/2):n);
    const second=chain?Math.min(v,n-first):0;
    return {u,v,n,chain,first,second,overset:n-first-second};
  }
  function flow(item,[a,b,c]){
    const {u,v,n,chain,first,second,overset}=flowCounts(item.id,a,b,c);
    const column=item.id==='column-fill';
    function panel(x,rows,capacity,offset,tag){
      let art=frame(x)+label(x+18,144,22,tag,teal,650);
      for(let i=0;i<rows;i++)art+=textRow(x,i,text[offset+i],offset+i+1);
      if(capacity<9)art+=rect(x+5,175+capacity*33,332,33*(9-capacity),paper);
      art+=line(x+8,173+capacity*33,x+334,173+capacity*33,teal,2,'5 4');
      return art;
    }
    const name=column?'Column':'Frame';
    let body=panel(40,first,u,0,name+' A  ·  '+first+' / '+u)+panel(418,second,v,first,name+' B  ·  '+second+' / '+v);
    if(!column){
      body+=dot(378,170+u*33,8,chain?teal:rust)+box(407,166,17,17,teal,'');
      if(chain)body+=path('M378 '+(170+u*33)+' H399 V174 H414','none',teal,3)+path('M408 168L417 174L408 180Z',teal);
      if(overset)body+=label(chain?737:362,chain?174+v*33:161+u*33,29,'+',rust,850,'middle');
    }
    return sheet(item,body,n+' lines in the story',overset?overset+' outside frames':'All lines placed',
      first+' lines in the first frame and '+second+' in the second. '+overset+' lines are unplaced.');
  }
  chapter({
    group:'Story flow',question:'Where did the rest of the story go?',
    refs:'thread newspaper',
    note:'Threaded frames continue one story. Overset is the part the available frames cannot show. A plus marks the end of an overfilled thread here. Balancing can redistribute whole lines within a fixed total capacity. These models have numbered, unbreakable rows, so a change can be checked by counting.',
    experiment:'Break and restore the link between frames. Reduce the two capacities until their sum is one less than the story length. In the column proof, balance an odd number of lines and find the one extra line.',
    lessons:[
      ['frame-thread','Threaded text frames',[pick('Connection',['Separate','Threaded'],1),['Frame A rows',3,9,7],['Story lines',10,18,14]],
       'Linking frames lets the next unplaced line flow to another region. An empty box on its own cannot receive the remaining story.',
       'Follow the green path from A to B. Disconnect it and look for the plus at the end of A.',
       'A new connection changes reading order. Linking the wrong frames can send text to a later page with no clear path back.',
       'Thread each story through its frames in reading order. Preserve the text and all unrelated regions.',
       'Shorten the first frame and verify the correct next line starts the second. Check the end of the chain for hidden content.',flow],
      ['overset-text','Overset text',[['Frame A rows',3,9,7],['Frame B rows',3,9,5],['Story lines',9,20,14]],
       'Text beyond the final frame remains in the story but disappears from the page. A simple line budget exposes the missing tail.',
       'At seven plus five slots, fourteen lines leave two outside. Add two slots to B and watch the plus disappear.',
       'A real layout has variable line heights, images and keep rules. A raw character count cannot guarantee fit.',
       'Expose unplaced text and adjust the frame chain without deleting copy or shrinking body text without review.',
       'Verify the last line appears in print and export. Grow the story by one line and check that overflow is detected again.',flow],
      ['column-fill','Balanced column endings',[pick('Fill policy',['In order','Balance'],1),['Rows per column',6,9,9],['Story lines',6,18,13]],
       'Balancing shares the text between columns so the last two lines finish near the same height. Sequential filling uses the first column to capacity.',
       'Compare thirteen lines at nine rows per column. Look for a seven-six split, then a nine-four split.',
       'Balancing does not create capacity. Headings, unequal line heights or forced breaks can keep the endings uneven.',
       'Balance the last columns of the article while preserving reading order, measure and line spacing.',
       'Use both an even and an odd line count. Check that the final rows align as closely as possible without losing the last line.',flow]
    ],
    pairs:[['frame-thread','overset-text','Is the frame empty or full?','Check the connection first, then compare remaining lines to free rows.']]
  });

  function references(item,[place,count,n]){
    const onPage=place===0,first=Math.min(n,onPage?8-count:9);
    const x=onPage?40:418,top=459-(count-1)*32;
    const note=['1  The north quay closed','    to ferries at high tide.','    See the harbor log.'];
    let art=frame(40)+frame(418)+label(60,144,22,'Story  ·  1',teal,650)+label(438,144,22,'Story  ·  2',teal,650);
    for(let i=0;i<n;i++)art+=textRow(i<first?40:418,i<first?i:i-first,text[i],i+1);
    art+=label(330,184,19,'1',rust,800)+line(x+25,top-29,x+128,top-29,rust,2);
    for(let i=0;i<count;i++)art+=label(x+26,top+i*32,22,note[i],rust,560,'start','xml:space="preserve"');
    return sheet(item,art,'Body on page one  '+first,onPage?'Footnote  ·  page 1':'Endnote  ·  page 2',
      'The first line refers to note 1. Its '+count+' rows are reserved on page '+(onPage?'one.':'two.'));
  }
  function running(item,[policy,pos,kind]){
    const sections=[['The pier','Old town','Music hall','Night bus'],['Morning','Midday','Evening','Midnight']][kind];
    function page(x,j){
      const picks=[sections[2*j],sections[2*j+1]];
      let art=frame(x)+label(x+18,143,23,picks[policy],rust,700)+label(x+316,143,19,'0'+(j+4),ink,600,'end');
      for(let i=0;i<9;i++){
        if(i===0||i===pos){
          const ref=+(i===pos);
          art+=label(x+22,198+i*33,25,picks[ref],ref===policy?rust:teal,750);
        }else art+=textRow(x,i,text[i+9*j],'');
      }
      return art;
    }
    return sheet(item,page(40,0)+page(418,1),'Running title',policy?'Last heading':'First heading',
      'The running titles use the '+(policy?'last':'first')+' heading of each page, highlighted in red.');
  }
  chapter({
    group:'Story flow',question:'What information should travel with the text?',
    refs:'footnotes endnotes running',
    note:'A footnote normally uses the lower part of its column. An endnote belongs at the end of the document or story. This two-page illustration reserves whole rows plus one separating row. The running heads on the other sheet take the first or the last styled heading from the text on each page.',
    experiment:'Move the note and count the body lines on page one. In the running-head example, change the text in both sections. Verify that the two running titles pick up the new labels.',
    lessons:[
      ['footnote-placement','Footnotes and endnotes',[pick('Note position',['Foot of first page','End of story']),['Note lines',1,3,2],['Body lines',10,13,13]],
       'A note beside its reference shortens the search for context but takes room from the story. Deferring it to the end frees that space.',
       'Find the red 1 after the first line. Move its note and check the number of body lines on each page.',
       'The reference always remains on page one in this proof. Real notes can split and move along with the source paragraph.',
       'Choose a consistent placement for notes and retain links to their references. Keep the note text and body order intact.',
       'Check a long and a short note after reflow. Verify the reference points to the right text and no body line is hidden.',references],
      ['running-heads','Running heads',[pick('Take heading',['First on page','Last on page']),['Next heading row',2,7,5],pick('Sections',['Places','Times'])],
       'A running head can repeat a styled section heading automatically, giving readers a location cue on each page.',
       'The red heading supplies the running title. Switch to the last occurrence and replace the place names with times.',
       'The first and last headings can suggest different sections. Pages with no matching heading need an explicit fallback.',
       'Generate running heads from the correct section style. Preserve the headings in the story and avoid hand-entered repeated titles.',
       'Check pages with two headings and pages without any. Reflow a heading across a page boundary and confirm the running title follows.',(item,[policy,pos,kind])=>running(item,[policy,pos-1,kind])]
    ]
  });

  function spread(item,[a,b,c]){
    const margin=item.id==='mirror-margins',inside=margin?a:44,outside=margin?b:32;
    const page=margin?8:b,relative=margin?false:a===1;
    let body=rect(50,110,700,372,white)+rect(387,110,26,372,'#e6d9bf')+line(400,110,400,482,'#9b8c76',2);
    const positions=[];
    for(const j of [0,1]){
      const left=50+350*j,right=left+350;
      const from=left+(j?inside:outside),to=right-(j?outside:inside);
      const n=page+j,folio=relative?n-c+1:n;
      const side=margin?c:1;
      const x=side?(j?to:from):(j?from:to);
      const edge=side?j:1-j;
      body+=box(from,170,to-from,218,teal)+label(from,154,21,j?'EVENING':'MORNING',ink,670)+
        label(x,447,32,folio,rust,740,edge?'end':'start');
      for(let i=0;i<8;i++)body+=rect(from+6,186+i*25,(to-from-12)*(i===3?.62:i===7?.5:.95),8,'#46716c');
      if(!margin)body+=label((left+right)/2,445,18,'File '+n,ink,570,'middle');
      positions.push(folio);
    }
    return sheet(item,body,margin?'Inside  '+inside+'   ·   Outside  '+outside:'Section starts at file page '+c,
      margin?(c?'Outer folios':'Inner folios'):'Folios  '+positions.join(' / '),
      'A left-to-right spread with the spine in the center. Visible page numbers are '+positions.join(' and ')+'.');
  }
  function chapterStart(item,[a,p,rtl]){
    const next=p+1,skip=!!a&&next%2!==(a===2?1:0),first=next+Number(skip);
    let art=label(60,136,22,item.fields[0][7][a],rust,690)+label(400,136,23,'Reading order  '+(rtl?'←':'→'),teal,650,'middle');
    for(let i=0;i<4;i++){
      const n=p-1+i,x=60+174*(rtl?3-i:i),start=n===first,blank=skip&&n===next;
      const right=Boolean((n%2)^rtl);
      art+=rect(x,174,157,226,white)+rect(right?x:x+147,174,10,226,'#dfcfb3')+
        label(x+79,438,21,'Page '+n,start?rust:teal,640,'middle')+
        label(x+79,468,18,right?'Right':'Left',ink,500,'middle');
      if(blank){art+=label(x+79,292,21,'Blank','#776954',590,'middle');continue}
      const top=start?268:216;
      if(start)art+=label(x+79,231,25,'Act II',rust,740,'middle');
      for(let y=top;y<372;y+=22)art+=rect(x+23,y,110,6,start?rust:'#527467');
    }
    return sheet(item,art,skip?'One blank inserted':'No extra page','Act II  ·  page '+first,
      'After page '+p+', the next act starts on '+first+' in a '+(rtl?'right-to-left':'left-to-right')+' book.');
  }
  chapter({
    group:'Facing pages',question:'Which edge is the spine?',
    refs:'bookPages margins breaks markers numbering',
    note:'Inside and outside margins swap physical sides across a spread. This book starts on a recto, with odd positions on the right in left-to-right reading. Reverse the progression and rectos fall on the left. File positions count every page. Section folios can restart independently in this model.',
    experiment:'Set the inside margin to twice the outside margin. Locate the fold. Start Act II after page eight, then page nine. Compare the next available sheet side with a required recto.',
    lessons:[
      ['mirror-margins','Mirrored margins',[['Inside',19,91,60],['Outside',18,90,30],pick('Page numbers',['Inside','Outside'],1)],
       'A mirrored spread reserves matching space at the fold and at the two outer edges. The wider margin moves from right to left across the spine.',
       'Follow the two dotted text frames. Increase only the inside margin and inspect the gap across the fold.',
       'A flat screen cannot predict how much of a bound book disappears into the spine. Check a physical mockup.',
       'Mirror inside and outside margins across facing pages. Preserve the trim size and specified page-number alignment.',
       'Inspect a left page and a right page together. Verify the text stays readable near the fold on a bound sample.',spread],
      ['recto-start','Recto and verso starts',[pick('Start rule',['Next page','Verso','Recto'],2),['Last prior page',4,15,9],pick('Reading order',['Left to right','Right to left'])],
       'A particular chapter side may require an extra blank page. Recto is the front of a leaf, and its physical side follows reading direction.',
       'Follow the page numbers in reading order. After page nine, request a recto opening and find the skipped page.',
       'This illustration begins on the front of the first leaf. Digital single-page views may have no useful left or right side.',
       'Open each major section on the specified side for this reading direction. Keep existing page order and suppress decorations on intentional blanks.',
       'Try odd and even lengths before the chapter. Verify the new opening side, blank-page treatment and updated references.',chapterStart],
      ['section-folios','Section numbering',[pick('Visible numbers',['Continuous','Restart at section'],1),['First file page',10,28,12,2],['Section starts at',2,9,7]],
       'A printed folio can restart at a section even though the file still counts earlier pages. The two numbers serve different navigation tasks.',
       'Compare the small file position with the red folio. Shift the section start while keeping the same spread visible.',
       'Repeated folios are ambiguous without section context. File page 12 and printed page 12 may be different destinations.',
       'Generate section-aware folios while preserving absolute file order. Keep cross-references tied to the intended destination.',
       'Compare the first folio of each section with its file position. Insert a preliminary page and recheck contents and navigation.',spread]
    ],
    pairs:[['mirror-margins','section-folios','Page position or page label?','Locate the spine and compare the file positions with the printed folios.']]
  });

  function table(item,[mode,anchor,n]){
    const money=item.id==='decimal-tabs';
    const rows=['Harbor walk','Island ticket','Lantern launch','Late ferry'];
    const values=[['8.5','14.00','123.375','2.65'],['8,5','14,00','123,375','2,65'],['8:05','14:00','16:37','2:45']];
    let art=rect(40,108,720,376,white)+label(71,158,24,'Echo Bay  /  Programme',teal,710)+
      line(70,181,730,181,ink,2)+line(anchor,190,anchor,456,rust,2,'5 4');
    rows.forEach((s,i)=>{
      const y=243+i*64;
      art+=label(71,y,31,s,ink,500);
      if(money){
        const raw=values[n][i],k=raw.search(/[.,:]/),x=anchor-(mode===0?raw.length:k+.5)*21;
        art+=mono(x,y,35,raw,teal);
      }else{
        const page=[3,8,14,26][i],start=[264,270,308,216][i];
        for(let x=start;x<anchor-56;x+=n){
          if(mode===1)art+=dot(x,y-2,2.4,teal);
          if(mode===2)art+=line(x-4,y-8,x+4,y-8,teal,2.8);
        }
        art+=label(anchor,y,31,page,rust,630,'end');
      }
    });
    return sheet(item,art,'Tab stop  '+anchor,money?['Right edge','Separator'][mode]:['No leader','Dot leader','Dash leader'][mode],
      'Four entries on a programme. '+(money?'The amount strings use '+(mode?'separator':'right')+' alignment.':'Page numbers align on the right.'));
  }
  function hanging(item,[offset,measure,n]){
    const rows=['Meet the musicians on the lower deck before the ferry sails.','Return the paper lanterns to the crew on the pier.'];
    const list=rows.map((s,i)=>'<div style="font-size:'+du(n)+';line-height:1.2;padding-left:'+du(offset)+';text-indent:'+du(-offset)+';margin-top:2cqw">'+
      '<span style="display:inline-block;width:2em;text-indent:0;color:#a6351d;font-weight:720">0'+(i+1)+'</span>'+s+'</div>').join('');
    const body='<div style="width:'+du(measure)+';margin-top:5cqw;position:relative;padding-block:.3cqw;border-right:.22cqw dashed #a6351d">'+
      '<span aria-hidden="true" style="position:absolute;inset-block:0;left:'+du(offset)+';border-left:.21cqw dashed #00665988"></span>'+list+'</div>';
    return html(item,body,'Continuation inset  '+offset,'Number occupies  '+2*n);
  }
  chapter({
    group:'Lists and tables',question:'Which edge of each entry should line up?',
    refs:'decimals stops hanging leaders',
    note:'A decimal tab anchors a specific separator even with unequal precision. A right tab aligns the final edge. A leader repeats a mark in the intervening space. A hanging indent gives the first line a separate position from the continuation. The amount proof uses a fixed advance so the chosen anchor can be measured.',
    experiment:'Compare values at two precisions, then align a timetable at the colon. For the numbered list, match the continuation inset to the displayed number width. Resize the text and check again.',
    lessons:[
      ['decimal-tabs','Decimal tabs',[pick('Align at',['Right edge','Separator'],1),['Tab position',544,638,598],pick('Data',['Decimal point','Decimal comma','Time'])],
       'Aligning the separator keeps place values in the same column even when entries have different numbers of decimals.',
       'Follow the red line through the points or commas. Switch to the right edge and compare the number before each separator.',
       'Rows with no separator need a fallback. Currency signs and localized number formats can change how much space each side needs.',
       'Align amounts on the locale’s decimal separator while preserving precision, signs and the source values.',
       'Check a decimal comma, different fractional lengths and a whole number. Confirm the currency column still fits.',table],
      ['tab-leaders','Tab leaders',[pick('Connecting mark',['None','Dot','Dash'],1),['Tab position',475,714,682],['Repeat interval',11,30,16]],
       'A repeated mark bridges the space between a label and a distant value, helping the eye stay on the same row.',
       'Trace Lantern launch to page 14. Change the interval while keeping every page number on the red tab stop.',
       'Dark or closely spaced leaders can dominate the labels. Repeated literal characters can clutter copied or spoken text.',
       'Add restrained tab leaders from each entry to its page number. Leave the text and right tab positions unchanged.',
       'Check the longest and shortest entries. Verify every page number aligns and a copied entry contains no filler dots.',table],
      ['hanging-indent','Hanging indents',[['Continuation inset',0,95,54],['Measure',490,705,626],['Type size',22,31,27]],
       'Leaving the number outside the rest of the text gives wrapped lines a common start under the first word.',
       'Follow the vertical teal guide. Match the continuation inset to the number width, then change the size.',
       'A fixed inset can fail when numbering grows from two digits to three or when a new font has wider figures.',
       'Set numbered entries with a hanging indent. Align continuation lines to the text after the number, preserving item order and labels.',
       'Check short and long entries, larger numbers and enlarged type. Verify that every continuation starts under the first word.',hanging]
    ],
    pairs:[['decimal-tabs','tab-leaders','Which destination does the eye follow?','Compare the separator positions and the right edge of the page numbers.']]
  });

  function emblem(uid){
    return '<svg viewBox="0 0 180 180" role="img" aria-label="Round festival seal with a rising sun and white sails">'+
      '<defs><clipPath id="'+uid+'-bay"><circle cx="90" cy="90" r="90"/></clipPath></defs>'+
      '<g clip-path="url(#'+uid+'-bay)">'+rect(0,0,180,180,tint)+dot(119,59,39,red)+
      path('M0 108L42 74L72 108L114 81L144 96L180 61V138H0Z',teal)+rect(0,108,180,72,ink)+
      path('M62 36V104H23Z M68 55L91 104H68Z M21 112H101L87 125H33Z',white)+
      line(78,141,148,141,gold,5)+line(107,151,154,151,gold,4)+'</g></svg>';
  }
  function outside(item,[shape,distance,d],uid){
    const block=d+2*distance;
    const frame='width:'+du(block)+';height:'+du(block)+';padding:'+du(distance)+';float:right;'+
      (shape?'shape-outside:circle(50%);border-radius:50%;':'')+'outline:.2cqw dashed #a6351daa';
    const text='The last ferry leaves just before the bells. A line of lanterns marks the path to the old pier. At dusk the tide turns. Music carries over the water. By midnight the whole harbor is singing.';
    const content='<div style="padding-top:4cqw"><div style="'+frame+'">'+emblem(uid)+'</div>'+
      '<div style="font:400 3.65cqw/1.26 BayProof,Georgia,serif">'+text+'</div></div>';
    return html(item,content,shape?'Circular exclusion':'Box exclusion','Clearance  '+distance);
  }
  function straddle(item,[span,gap,n]){
    const style='font-size:'+du(n)+';line-height:1.05;font-weight:760;color:#a6351d;margin:0 0 2cqw;column-span:'+(span?'all':'none');
    const words='Three boats wait by the station. A tune drifts across the harbor. The crew raise flags on the jetty and the wind carries the sound along the shore. Lights come on at dusk and the last boat leaves at nine.';
    const body='<div style="margin-top:4cqw;column-count:2;column-gap:'+du(gap)+';font:400 3.05cqw/1.18 BayProof,Georgia,serif">'+
      '<div style="font-family:Bay,sans-serif;'+style+'">A night on the bay</div>'+words+'</div>';
    return html(item,body,span?'Heading spans both':'Heading in first column','Gutter  '+gap);
  }
  chapter({
    group:'Editorial layout',question:'Does the text flow around the art or restart below a heading?',
    refs:'textWrap shapeWrap newspaper',
    note:'A rectangular exclusion keeps the whole corner empty. A shape exclusion lets the line endings approach the round seal. Here the dashed boundary includes the clearance around the original drawing. The straddle proof uses the browser’s column-span property, which can create a new set of columns below the heading.',
    experiment:'Switch from a box to a circle and compare the lines nearest the seal’s upper and lower edges. In the two-column sample, span the heading and check where both body columns begin.',
    lessons:[
      ['contour-wrap','Contour text wrap',[pick('Exclusion',['Bounding box','Round contour'],1),['Clearance',4,43,17],['Seal diameter',137,265,245]],
       'A circular exclusion leaves room for longer lines near the top and bottom of the artwork. A box reserves its full width throughout.',
       'Compare the right edge of the first three lines with the dashed shape, then increase the clearance.',
       'Tight wrapping around a complex silhouette can create awkward very short lines. Start with a simple contour.',
       'Wrap the article around a simplified silhouette with consistent clearance. Keep the image, body size and copy fixed.',
       'Compare the shortest lines at several widths. Check that ascenders and punctuation clear the artwork and that reading order survives.',outside],
      ['spanning-head','Spanning headline',[pick('Heading span',['One column','Both columns'],1),['Gutter',20,76,45],['Headline size',37,56,48]],
       'A headline that spans the whole text frame makes a common entry point for both columns. Both body columns can begin at the same height.',
       'Watch where the first line on the right begins. Switch between one column and both, then adjust the gutter.',
       'A long headline can displace several body rows. Changing span also changes where a column break lands.',
       'Use a spanning headline above the columns and align the body starts. Preserve article order, copy and body size.',
       'Check a single-line and a wrapped heading. Follow the story through the break and inspect the final line.',straddle]
    ]
  });

  function cascade(item,[setting,b,c]){
    const nested=item.id==='nested-styles',local=item.id==='style-overrides';
    const primary=local?b:nested?b:c;
    const sizes=local?c:nested?c:b;
    let art='';
    const events=[['North pier','Ferry departure'],['Lantern walk','Meet the crew'],['Music hall','Evening set']];
    for(const [i,[name,copy]] of events.entries()){
      const override=local&&i===1&&!setting;
      const weight=override?300:primary;
      const style='font-weight:'+weight+';color:'+(override?rust:teal);
      const paragraph=!local&&!nested&&setting;
      const line=name+' — '+copy;
      let part;
      if(nested){
        const end=setting===0?line.indexOf(' '):setting===1?line.indexOf('—')+1:line.length;
        part='<span style="'+style+'">'+line.slice(0,end)+'</span>'+line.slice(end);
      }else if(paragraph){
        part='<span style="'+style+'">'+line+'</span>';
      }else{
        part='<span style="'+style+'">'+name+'</span> — '+copy;
      }
      art+='<div style="border-bottom:.16cqw solid #14344155;padding-block:2.5cqw;font-size:'+du(sizes)+';line-height:1.15;font-weight:410">'+part+'</div>';
    }
    const note=nested?item.fields[0][7][setting]:local&&!setting?'Middle override  ·  300':'Shared weight  ·  '+primary;
    return html(item,'<div style="padding-top:5.8cqw">'+art+'</div>',local?'Named style  ·  '+primary:'Programme  ·  3 entries',note);
  }
  const weight=['Style weight',440,940,740,10],listSize=['List type size',26,44,37];
  chapter({
    group:'Editorial styles',question:'Which words should follow one style change?',
    refs:'named nested override',
    note:'A paragraph style can affect an entire block. A character style targets a range. A nested rule can apply a character style through a boundary. This illustrated style system uses real font weights and a shared set of three entries. A local override can make one range ignore changes to its named attributes.',
    experiment:'Make the whole row bold, then restrict the treatment to each title. In the nested example change the stop from the first space to the dash. In the override example reduce the shared weight while the middle title remains red.',
    lessons:[
      ['style-scope','Character and paragraph styles',[pick('Scope',['Title range','Whole paragraph']),listSize,weight],
       'A named character style can change the title alone. Applying the same attributes at paragraph level also changes every detail in the row.',
       'Watch Ferry departure while changing the style weight and scope.',
       'A paragraph can include separate character styles that override some attributes. This specimen isolates one active rule.',
       'Define a paragraph style for the entry and a separate character style for its title. Preserve the wording and reading order.',
       'Change the title style once. Verify all titles update while descriptions retain their own styling.',cascade],
      ['nested-styles','Nested run-in styles',[pick('Style through',['First word','First dash','Full entry'],1),weight,listSize],
       'A delimiter can end an automatically styled lead-in. Each title can have a different length while its description starts in the body style.',
       'Compare the two words of North pier. Move the stop from the first word to the dash.',
       'A missing delimiter or a dash within a title can select the wrong range. Editorial rules need examples with irregular content.',
       'Apply a nested character style through the agreed separator in each list entry. Preserve the body style after it.',
       'Test a one-word and a longer title, then an entry with no separator. Verify the rule never consumes unrelated text.',cascade],
      ['style-overrides','Local style overrides',[pick('Exception',['Keep override','Clear override']),weight,listSize],
       'A local rule can hide a change to the named style. Clearing that exception lets the middle title inherit the same weight as the other two.',
       'Adjust weight while the second title stays light and red. Clear its override and adjust again.',
       'Clearing every local change can erase intentional emphasis. Review genuine exceptions and promote repeated ones to styles.',
       'Locate the conflicting local weight and remove only that override. Keep the named style and all intentional emphasis.',
       'Change the named style twice and confirm all intended titles follow. Check unrelated italic and emphasis spans remain intact.',cascade]
    ],
    pairs:[['style-scope','nested-styles','Hand-selected range or rule?','Compare the last styled character in all three entries.']]
  });
  Object.assign(g.sheets,{compose,copies,splitCount,flowCounts});
})();
