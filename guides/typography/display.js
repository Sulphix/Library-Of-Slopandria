// Real browser typesetting for curved headings, decorations and copy editing.
(() => {
  'use strict';
  const g=window.guide;
  const {chapter,sources,pick,ink,teal,rust,red,tint,gold,paper,white,
    label,line,path,rect,dot,group,box,sheet,html,du,esc,proofFace}=g.sheets;
  sources({
    svgText:['W3C · Positioning text along a path','https://www.w3.org/TR/SVG2/text.html#TextOnPath'],
    fitType:['W3C · textLength and lengthAdjust','https://www.w3.org/TR/SVG2/text.html#TextElementTextLengthAttribute'],
    illustratorPath:['Adobe · Moving and flipping type on a path','https://helpx.adobe.com/illustrator/desktop/design-with-text/edit-format-text/create-type-on-a-path.html'],
    decoration:['W3C · Underline position, thickness and ink skipping','https://www.w3.org/TR/css-text-decor-4/'],
    dashEdit:['Microsoft style guide · Choosing dashes and minus signs','https://learn.microsoft.com/en-us/style-guide/punctuation/dashes-hyphens'],
    copyEdit:['Unicode · Quotation marks and apostrophes','https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-6/'],
    markCodes:['Unicode · General punctuation chart (PDF)','https://www.unicode.org/charts/PDF/U2000.pdf#page=4'],
    editQuotes:['Butterick · Straight and curly quotes','https://practicaltypography.com/straight-and-curly-quotes.html'],
    editPrimes:['Butterick · Foot and inch marks','https://practicaltypography.com/foot-and-inch-marks.html'],
    editPause:['Butterick · Ellipses','https://practicaltypography.com/ellipses.html'],
    editSpaces:['Office québécois de la langue française · Types of spaces','https://vitrinelinguistique.oqlf.gouv.qc.ca/24565/la-typographie/espacement/types-despacements']
  });

  function onPath(id,d,text,n,spacing,start,color){
    return '<defs><path id="'+id+'" d="'+d+'"/></defs>'+
      path(d,'none',teal,1.8,'stroke-dasharray="6 5"')+
      '<text font-size="'+n+'" text-anchor="middle" fill="'+color+'" font-family="'+proofFace+'" letter-spacing="'+spacing+'">'+
      '<textPath href="#'+id+'" startOffset="'+start+'%">'+esc(text)+'</textPath></text>';
  }
  function curveTitle(item,[bow,start,tracking],uid){
    const d='M94 322Q400 '+(322-2*bow)+' 706 322';
    const art=line(94,322,706,322,'#9b8c75',1.8)+
      onPath(uid+'-bend',d,'ECHO BAY',76,tracking,start,ink)+dot(94,322,7,rust)+dot(706,322,7,rust)+
      label(94,472,21,'Path start',rust,640)+label(706,472,21,'Path end',rust,640,'end');
    return sheet(item,art,'Curve rise  '+bow,'Text center at  '+start+'%',
      'Echo Bay follows a quadratic curve with a rise of '+bow+' units. The middle of the name is anchored '+start+' percent along its length. Letters beyond the two end points can disappear.');
  }
  function circleTitle(item,[direction,r,tracking],uid){
    const left=400-r,right=400+r;
    const arc=(a,b,sweep)=>'M'+a+' 296 A'+r+' '+r+' 0 0 '+sweep+' '+b+' 296';
    const art=dot(400,296,187,white)+dot(400,296,51,red)+
      path('M328 319L373 288L407 326L446 295L472 319Q405 370 328 319Z',teal)+
      onPath(uid+'-upper',arc(left,right,1),'ECHO BAY',43,tracking,50,ink)+
      onPath(uid+'-lower',direction?arc(left,right,0):arc(right,left,1),'PIER 18',43,tracking,50,rust)+
      dot(left,296,6,teal)+dot(right,296,6,teal)+
      label(53,282,20,'LOWER ARC',teal,710)+label(53,320,26,direction?'Left to right':'Right to left',ink,650)+
      label(745,282,20,'BASELINE',teal,710,'end')+label(745,320,26,'r = '+r,ink,650,'end');
    return sheet(item,art,'Upper path fixed',direction?'Lower type upright':'Lower type inverted',
      'The upper arc reads Echo Bay. The lower arc reads Pier 18 and follows the baseline '+(direction?'from left to right with upright letters.':'from right to left with inverted letters.'));
  }
  function fitWidth(item,[adjust,width,n]){
    const attr='font-family="'+proofFace+'"';
    let body=label(54,128,22,'Natural length',teal,690)+
      label(54,252,n,'ECHO BAY',ink,400,'start',attr)+
      line(54,281,746,281,'#a2967c',2,'7 5')+
      label(54,329,22,item.fields[0][7][adjust],rust,690)+
      rect(54,352,width,117,white)+
      label(54,450,n,'ECHO BAY',ink,400,'start',attr+' textLength="'+width+'" lengthAdjust="'+(adjust?'spacingAndGlyphs':'spacing')+'"')+
      line(54,344,54,480,rust,2)+line(54+width,344,54+width,480,rust,2);
    return sheet(item,body,'Target width  '+width,'Type size  '+n,
      'Echo Bay appears first at its natural width. The lower line is fitted to '+width+' units by changing '+(adjust?'both letter shapes and spaces.':'the spaces between characters.'));
  }
  chapter({
    group:'Display lettering',question:'How can the title follow a curve or fit an exact opening?',
    refs:'svgText illustratorPath fitType sourceSerif',
    note:'These proofs position real text in SVG. The open curve uses a centered text anchor at a percentage of path length. On the lower semicircle reversing the path changes both travel direction and the side on which letter bodies sit. In the straight line, lengthAdjust can redistribute spacing or also scale glyphs. A font’s designed width axis is a separate choice.',
    experiment:'Move the curved title close to one endpoint. Look for clipped letters. Then reverse the lower arc and check the number 18. On the straight line fit 440 units and watch the O as you allow the glyphs to scale.',
    lessons:[
      ['type-on-path','Type on a curved path',[['Curve rise',-110,110,88,2],['Center along path',25,75,50,1,'%'],['Letter spacing',-2,8,3]],
       'A flexible baseline turns each letter to follow the local slope. The letters stay upright relative to their own part of the curve.',
       'Compare the first and last letters with the horizontal line. Move the center along the path and watch the two red endpoints.',
       'Tight inside curves can crowd adjacent letters. On an open SVG path characters whose centers lie beyond an endpoint can disappear.',
       'Set the title as editable type on the indicated curve. Preserve letterforms, wording and intended reading direction.',
       'Move the anchor to both extremes, then center the final title. Verify the first and last letters survive export and tight pairs remain distinct.',curveTitle],
      ['circular-type','Upright circular lettering',[pick('Lower path',['Continue around','Reverse lower arc'],1),['Path radius',109,150,136],['Letter spacing',-2,8,3]],
       'Following one direction all the way around a ring turns the bottom letters upside down. A second path can carry that caption upright.',
       'Read the red number 18 without tilting your head. Flip the lower path and inspect which side of the dotted baseline holds the letters.',
       'Reversing the path changes the radial position of the letter bodies. The two lines may need different radii for an even band.',
       'Give the lower inscription its own path and direction. Keep both text strings editable and preserve the top line’s position.',
       'Read the bottom upright, check the numerals in order and compare inner and outer margins at the intended size.',circleTitle],
      ['fit-text-length','Fitting a fixed width',[pick('Adjust',['Spacing only','Spacing and glyphs'],1),['Target length',350,670,414,2],['Type size',70,111,98]],
       'Forcing a line into a fixed space can change the gaps, the letters themselves or both. The same line width can hide very different shapes.',
       'Use the O as a gauge. Compare it with the top line at the same size, then inspect the gap between E and C.',
       'Spacing alone can create collisions or distracting holes. Scaling shapes can distort stroke width. A redrawn condensed face may fit more naturally.',
       'Fit the title to the measured opening while preserving the type design wherever possible. Compare spacing adjustments with a true width variant.',
       'Measure the final advance and inspect overhangs, stroke proportions and pair spacing. Check again with the longest approved title.',fitWidth]
    ],
    pairs:[['type-on-path','circular-type','Position or direction?','Moving the anchor follows a path. Reversing the lower arc changes where its letters stand.']]
  });

  function underline(item,[mode,offset,stroke]){
    const row=(skip,heading)=>
      '<div class="eb-sample"><span class="eb-sample-label">'+esc(heading)+'</span>'+
      '<div class="eb-glyphs" style="font-size:'+du(106)+'"><span style="text-decoration-line:underline;text-decoration-color:'+rust+
      ';text-decoration-skip-ink:'+skip+';text-decoration-thickness:'+du(stroke)+';text-underline-offset:'+du(offset)+'">spring quay</span></div></div>';
    return html(item,'<div class="eb-compare">'+row('none','Continuous line')+
      row(mode?'auto':'none',mode?'Automatic gaps near ink':'Continuous line')+'</div>',
      'Offset  '+offset,'Thickness  '+stroke);
  }
  chapter({
    group:'Text decoration',question:'Why does an underline slice through the tails of letters?',
    refs:'decoration sourceSerif',
    note:'CSS can move an underline away from the baseline, change its thickness or let the browser omit segments near glyph ink. Here the two lines share a face, an offset and a thickness. Automatic skipping uses local browser rules and can differ between scripts.',
    experiment:'Choose a small offset and a thick rule, then inspect the y and q. Move the rule below all tails and look for the point where both rows match.',
    lessons:[
      ['skip-ink','Underline ink skipping',[pick('Lower underline',['Continuous','Skip ink'],1),['Underline offset',-4,38,10],['Line thickness',2,14,7]],
       'A small interruption where a letter descends lets the outline remain distinct. Increasing the offset moves the whole line down instead.',
       'Compare the red rule under g, p, y and q. The lower row asks the browser to leave gaps near their tails.',
       'Some browsers and scripts handle ink skipping differently. A very thick or distant decoration can weaken the connection with its text.',
       'Keep the original text and face. Place an underline that clears descenders and test whether automatic ink skipping helps at the working size.',
       'Compare continuous and automatic lines over real descenders. Check the thinnest size, neighboring text lines and every supported writing system.',underline]
    ]
  });

  // Every example stores the literal characters. The proof and code readout
  // come from the same strings so a similar-looking substitution is visible.
  const code=c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0');
  function copyLesson({id,title,choices,strings,n=98,base=1,alternatives,why,watch,limit,prompt,verify}){
    const fields=[pick('Live treatment',choices,base),pick('Copy',strings),['Proof size',Math.round(n*.55),n,n-10]];
    function proof(item,[setting,s,size]){
      const versions=alternatives(s);
      function row(mode,name){
        const {text,lang='en'}=versions[mode];
        return '<div class="eb-sample"><span class="eb-sample-label">'+name+' · '+esc(choices[mode])+'</span>'+
          '<div class="eb-glyphs" lang="'+lang+'" style="font-size:'+du(size)+'">'+
          text.map((part,i)=>i%2===1?'<span class="eb-cue">'+esc(part)+'</span>':esc(part)).join('')+'</div></div>';
      }
      const {mark}=versions[setting];
      return html(item,'<div class="eb-compare">'+row(0,'Reference')+row(setting,'Live')+'</div>',
        'Live characters',mark?Array.from(mark,code).join('  ·  '):'No space');
    }
    return [id,title,fields,why,watch,limit,prompt,verify,proof];
  }
  chapter({
    group:'Editorial punctuation',question:'Which mark says “through” and which one means “subtract”?',
    refs:'dashEdit markCodes sourceSerif',
    note:'Microsoft’s editorial guide uses the en dash for ranges, the em dash for interruptions and a minus sign for negative numbers. The proof keeps the same words and numbers while changing only the punctuation. Glyph width and vertical placement come from the font. Editorial punctuation conventions can vary by language and publication.',
    experiment:'Compare the en dash with the hyphen in a page range. In the arithmetic row, inspect how the horizontal bar lines up with the plus. Read the character values below each example.',
    lessons:[
      copyLesson({
        id:'range-dash',title:'Hyphen, en dash and em dash',
        choices:['Hyphen-minus','En dash','Em dash'],strings:['Pages','Years','Dates'],n:96,
        alternatives:i=>['-','–','—'].map(mark=>({mark,text:[['pp. 18','2019','July 3'][i],mark,['21','2024','10'][i]]})),
        why:'A short range mark links two endpoints without reading like a sentence interruption. An en dash can separate dates or page numbers at a glance.',
        watch:'Check the length of the red stroke between the same numbers. The footer identifies the exact mark, even if a font gives two marks similar shapes.',
        limit:'Some house styles write “to” in ranges. In a phrase starting with “from”, the matching word “to” can be clearer. A minus sign serves a different purpose.',
        prompt:'Apply the publication’s range convention to dates and page spans. Preserve numeric values, compound words and literal identifiers.',
        verify:'Compare endpoints with the source and verify the character used in each range. Read complete sentences and check line breaks.'
      }),
      copyLesson({
        id:'math-minus',title:'Minus sign alignment',
        choices:['Hyphen-minus','Minus sign','En dash'],strings:['Difference','Negative value','Signed shift'],n:99,
        alternatives:i=>['-','−','–'].map(mark=>({mark,text:[['8 ',mark,' 3 + 1'],['',mark,'4 + 8'],['+6  ',mark,'6']][i]})),
        why:'The mathematical minus belongs to the same family of horizontal strokes as the plus. Its height and length can differ visibly from a word hyphen.',
        watch:'Compare the red mark with the crossbar of the plus. Verify U+2212 in the live proof.',
        limit:'The font controls alignment. Programming languages, formulas and import formats often expect an ASCII hyphen-minus. Blind replacement can break them.',
        prompt:'Use a true minus for displayed negative values and subtraction where the output supports it. Keep raw values and machine-readable expressions intact.',
        verify:'Compare the minus with a plus at the same size, check negative signs survive copying and test any data export separately.'
      })
    ],
    pairs:[['range-dash','math-minus','From one number to another, or subtraction?','Check the meaning before choosing between a dash and a mathematical sign.']]
  });

  chapter({
    group:'Editorial punctuation',question:'Why do these tiny quotation marks point the wrong way?',
    refs:'copyEdit markCodes editQuotes editPrimes sourceSerif',
    note:'Unicode describes language-dependent quotation pairs and distinguishes punctuation apostrophes from modifier letters. An English elision can begin with a right single quotation mark, even at the start of a line. Prime and double prime have their own codes. The examples below choose one convention for each locale. Follow the intended publication’s language and house style.',
    experiment:'Start a line with a shortened year. Compare U+2018 with U+2019. Then switch to a physical measurement and compare U+2032 and U+2033 with closing quotation marks.',
    lessons:[
      copyLesson({
        id:'quotation-pairs',title:'Language-specific quotes',
        choices:['Straight double','English','German','French'],strings:['Pier','Song','Place'],n:89,
        alternatives:i=>[['"','"','en'],['“','”','en'],['„','“','de'],['«','»','fr']].map(([a,b,lang])=>{
          const word=['Pier 18','Coda','Echo Bay'][i],space=lang==='fr'?'\u00a0':'';
          return {mark:a+b,text:['',a,space+word+space,b],lang};
        }),
        why:'Quotation marks follow the conventions of a language. One opening mark sits low in the German example, and the French pair uses angle marks with interior space.',
        watch:'Find the left quote’s height and the right quote’s direction. In the French row inspect the space between the word and each guillemet.',
        limit:'Regional, nested and house conventions differ. Replacing straight marks everywhere can damage code, musical notation or measurements.',
        prompt:'Apply the specified quotation convention using the text’s language. Preserve the wording, code spans, measurements and existing nesting.',
        verify:'Proof openings, closings and quotes inside quotes. Check the actual characters and keep interior nonbreaking spaces where the style requires them.'
      }),
      copyLesson({
        id:'leading-apostrophe',title:'Leading apostrophes',
        choices:['Opening single quote','Apostrophe','Straight mark'],strings:['Year','Decade','Elision'],n:116,
        alternatives:i=>['‘','’',"'"].map(mark=>({mark,text:['',mark,['98','80s','tis'][i]]})),
        why:'A shortened year begins with a mark for omitted digits. Automatic quote replacement at the beginning of a word can choose the opposite shape.',
        watch:'Inspect the red apostrophe before the first letter or digit. U+2019 is also the closing single quote in English.',
        limit:'This is an English punctuation example. A letter-like apostrophe in another orthography may be a different character with different text behavior.',
        prompt:'Repair opening quotes accidentally substituted for leading English elision marks. Keep actual quotations and language-specific letters untouched.',
        verify:'Inspect shortened years and leading omissions at paragraph starts and after spaces. Confirm the intended apostrophe remains after smart-quote processing.'
      }),
      copyLesson({
        id:'measurement-primes',title:'Prime and double prime',
        choices:['Curly quotes','Primes','Straight keyboard marks'],strings:['Height','Length','Span'],n:123,
        alternatives:i=>[['’','”'],['′','″'],["'",'"']].map(([a,b])=>({mark:a+b,text:[['5','7','9'][i],a,[' 8',' 11',' 3'][i],b]})),
        why:'Prime and double prime can label feet and inches. A curly quotation mark suggests quoted speech and may lean or curl in a different direction.',
        watch:'Inspect the marks after each number. Compare the strokes of the primes with the shapes produced by automatic smart quotes.',
        limit:'The same primes can denote angular units in other contexts. Some workflows use plain straight marks or explicit unit names for compatibility.',
        prompt:'Set the intended foot and inch marks in the dimension labels and exclude them from smart-quote conversion. Preserve every numeric value and unit.',
        verify:'Check both prime characters in the exported text, proof the selected font and verify the dimensions against the source.'
      })
    ],
    pairs:[['leading-apostrophe','measurement-primes','Missing digits or a unit?','Compare the leading punctuation on a shortened year with the trailing marks in a measurement.']]
  });

  chapter({
    group:'Editorial punctuation',question:'How much space belongs inside a pause or before punctuation?',
    refs:'editPause editSpaces markCodes sourceSerif',
    note:'Butterick recommends the single ellipsis character for his convention. Other house styles specify three separated periods. The Office québécois de la langue française distinguishes a narrow nonbreaking space from ordinary word spacing and generally prefers no space before an exclamation or question mark. The French proof compares alternatives so the edition’s own rules can decide.',
    experiment:'Read the exact code sequence for three periods and for the ellipsis. In the French line compare the width before the mark using no space, a full no-break space and a narrow one.',
    lessons:[
      copyLesson({
        id:'ellipsis',title:'The ellipsis character',
        choices:['Three periods','Ellipsis','Separated periods'],strings:['Wait','Then','Well'],n:101,
        alternatives:i=>['...','…','.\u00a0.\u00a0.'].map(mark=>({mark,text:[['Wait','Then','Well'][i],mark]})),
        why:'A single ellipsis lets the typeface design the spacing of its three dots. Three separate full stops inherit the widths of three individual periods.',
        watch:'Compare the area between the dots and the end of the line. The code sequence shows whether the pause is one character or several.',
        limit:'Style guides disagree on ellipsis spacing, especially in quotations. Never replace dots inside code, filenames or deliberate numeric notation without review.',
        prompt:'Set prose ellipses according to the agreed editorial convention. Preserve quoted meaning, literal strings and required punctuation around omissions.',
        verify:'Inspect the character sequence and line wrapping near an omission. Compare with the style guide at sentence endings.'
      }),
      copyLesson({
        id:'french-spacing',title:'French punctuation spaces',
        choices:['No space','Narrow no-break','Full no-break','Word space'],strings:['Question','Exclamation','Greeting'],n:95,
        alternatives:i=>['','\u202f','\u00a0',' '].map(mark=>({mark,text:[['Prêt','Bravo','Salut'][i],mark+(i?'!':'?')],lang:'fr'})),
        why:'The space before certain French punctuation affects the visible gap. A narrow no-break space can create a small pause while keeping the mark attached.',
        watch:'Compare the red mark’s distance from the final letter. Check U+202F against U+00A0. The width depends on the typeface.',
        limit:'A Québec publication may prefer no space here. Browser and font fallback can also change the narrow space’s width. Follow the target edition.',
        prompt:'Apply the publication’s French spacing rules before question and exclamation marks. Keep the text, accents and unrelated spacing intact.',
        verify:'Check the encoded space and the rendered width. Reflow near a line ending and ensure no mark becomes stranded.'
      })
    ]
  });
})();
