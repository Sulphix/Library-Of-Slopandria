// Compare the text sequence with the shapes the platform can actually produce.
// Controls operate on fixed proof strings, including deliberately broken forms.
(() => {
  'use strict';
  const {chapter,sources,pick,html,du,esc}=window.guide.sheets;
  sources({
    casing:['Unicode · Sharp s and final sigma','https://www.unicode.org/faq/casemap_charprop.html'],
    cssCase:['W3C · Language-sensitive text transformation','https://www.w3.org/TR/css-text-3/#text-transform-property'],
    normalize:['Unicode · Normalization forms','https://unicode.org/reports/tr15/'],
    clusters:['Unicode · Grapheme cluster boundaries','https://unicode.org/reports/tr29/'],
    segmenter:['MDN · Intl.Segmenter','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter'],
    emoji:['Unicode · Emoji sequences and presentation','https://unicode.org/reports/tr51/'],
    indic:['Microsoft · Shaping Devanagari','https://learn.microsoft.com/en-us/typography/script-development/devanagari'],
    joining:['W3C · Arabic joining and shaping','https://www.w3.org/TR/alreq/'],
    softSpace:['Unicode · Zero width space','https://www.unicode.org/reports/tr14/#ZW'],
    linePolicy:['W3C · Line breaking in Korean and Japanese','https://www.w3.org/TR/css-text-3/#line-breaking'],
    emphasis:['W3C · Emphasis marks','https://www.w3.org/TR/css-text-decor-3/#emphasis-marks']
  });

  // Dots in the code readout separate scalars, which may share one printed glyph.
  const codes=s=>Array.from(s,c=>'U+'+c.codePointAt(0).toString(16).padStart(4,'0').toUpperCase()).join('  ·  ');
  const unicodeFace='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  function twice(item,left,right,make){
    const row=(n)=>{
      const [tag,body]=make(n);
      return '<div class="eb-sample"><span class="eb-sample-label">'+esc(tag)+'</span>'+body+'</div>';
    };
    return html(item,'<div class="eb-compare">'+row(0)+row(1)+'</div>',left,right);
  }
  function letters(s,n,lang='en',extra=''){
    return '<div class="eb-glyphs" lang="'+lang+'" style="font-size:'+du(n)+';'+esc(extra)+'">'+esc(s)+'</div>';
  }
  const size=(n,max=n+8)=>['Proof size',40,max,n,1,' px'];
  const sample=s=>pick('Sample',s);

  function transform(item,[mode,s,n]){
    const str=item.fields[1][7][s];
    let a,b,language;
    switch(item.id){
      case 'turkish-i':
        language='tr'; a=str.toLocaleUpperCase('en');b=str.toLocaleUpperCase('tr');break;
      case 'greek-sigma':
        language='el';a=Array.from(str,c=>c.toLocaleLowerCase('el')).join('');b=str.toLocaleLowerCase('el');break;
      case 'sharp-s':
        language='de';a=str;b=str.toLocaleUpperCase('de');break;
    }
    const names=item.fields[0][7];
    return twice(item,'Source  ·  '+str,'Language  ·  '+language,live=>{
      const k=live?mode:0,word=k?b:a;
      return [(live?'Live':'Reference')+'  ·  '+names[k]+'  ·  '+Array.from(word).length+' code points',
        letters(word,n,language)];
    });
  }
  chapter({
    group:'Writing systems',question:'What can a case transform change besides height?',
    refs:'cssCase casing',
    note:'These proofs run actual locale-aware string conversions. Turkish maps lowercase dotted and dotless i to different capitals. Lowercasing Greek uses word context. The default uppercase mapping of German ß expands to SS. These transformations can change both content and width. Keep the original text for editing.',
    experiment:'In the Turkish sample, change the language for the same input. In Greek, compare mapping one character at a time against the whole word. In German, count the resulting letters before you fit the line.',
    lessons:[
      ['turkish-i','Turkish dotted I',[pick('Case rules',['English','Turkish'],1),sample(['izmir','iki','ıslık izi']),size(106)],
       'Turkish distinguishes dotted i and dotless ı. Uppercasing with an English mapping can collapse that distinction.',
       'Compare the two dots in the capitals of izmir. In ıslık izi, only the last two i letters should gain dotted capitals.',
       'A single language setting is unreliable for mixed-language labels and names. The example uses a single Turkish language run.',
       'Uppercase the Turkish headings with their own language context. Preserve the editable originals and other languages.',
       'Compare i, ı, I and İ with a fluent reviewer. Check both case directions and copy the original text back.',transform],
      ['greek-sigma','Greek final sigma',[pick('Lowercase',['One letter at a time','Whole word'],1),sample(['ΚΟΣΜΟΣ','ΧΟΡΟΣ','ΣΕΙΣΜΟΣ']),size(108)],
       'A capital sigma can become σ inside a Greek word or ς at the end. Converting isolated letters loses the context needed to choose.',
       'Follow both sigmas in ΚΟΣΜΟΣ. Only the last one should acquire a descending tail.',
       'Correct lowercasing cannot recover accents absent from the source. Editing existing lowercase text needs a different check.',
       'Lowercase Greek headings as complete language runs. Preserve each original title and its punctuation.',
       'Compare a word with medial and final sigma, including a version followed by punctuation. Confirm accents with a Greek reader.',transform],
      ['sharp-s','Capital expansion of ß',[pick('Presentation',['Original','Default capitals'],1),sample(['Straße','groß','Fuß']),size(108)],
       'The default uppercase transform turns one ß into two S letters. The string can gain a character as well as a wider outline.',
       'Compare Straße with STRASSE. Look at the code-point counts above the proofs.',
       'Some names and publications call for capital ẞ. Automatic conversion cannot choose editorial policy or recover every original spelling.',
       'Allow room for German headings that expand under capitalization. Preserve the original value and the publication’s preferred spelling.',
       'Check Straße in narrow and wide settings. Confirm the full label fits and the stored spelling survives a case change.',transform]
    ]
  });

  function normalized(item,[mode,s,n]){
    const str=item.fields[1][7][s],forms=item.fields[0][7];
    return twice(item,'Input  ·  '+str,'Unicode normalization',live=>{
      const form=forms[live?mode:0],out=str.normalize(form);
      return [(live?'Live':'Reference')+'  ·  '+form+'  ·  '+codes(out),letters(out,n)];
    });
  }
  // The fallback only enumerates these particular examples. It makes no claim
  // to implement Unicode segmentation in browsers without Intl.Segmenter.
  const cuts=[['e\u0301','c','h','o'],['👩‍🎤','b','a','y'],['👍🏽','s','e','t']];
  function truncate(item,[unit,s,n]){
    const raw=cuts[s].join(''),hasIntl=typeof Intl.Segmenter==='function';
    const clusters=hasIntl?Array.from(new Intl.Segmenter('en',{granularity:'grapheme'}).segment(raw),p=>p.segment):cuts[s];
    return twice(item,'Source  ·  '+raw,hasIntl?'Intl.Segmenter':'Marked sample boundaries',live=>{
      const whole=live&&unit;
      const shown=(whole?clusters:Array.from(raw)).slice(0,n).join('');
      return [(whole?'Graphemes':'Code points')+'  ·  '+codes(shown),letters(shown+'…',97,'en','font-family:BayProof,'+unicodeFace)];
    });
  }
  chapter({
    group:'Unicode text',question:'Why can two identical-looking labels have different lengths?',
    refs:'normalize clusters segmenter',
    note:'NFC composes canonically equivalent sequences where possible. NFD exposes the decomposed sequence. NFKC also folds compatibility characters, which can discard meaningful distinctions. Grapheme boundaries solve a separate problem. They group text for operations such as truncation even when several code points remain.',
    experiment:'Check the scalar values above the accent in each row. Then shorten the singer label to one unit. Compare the code point remaining with the full grapheme cluster.',
    lessons:[
      ['unicode-normalization','Canonical normalization',[pick('Normalize to',['NFD','NFC'],1),sample(['é','Å','ñ']),size(124)],
       'The same accented letter can use one code point or a base and a combining mark. Canonical normalization puts equivalent text into a chosen representation.',
       'The glyph may look identical. Compare the U+ values above it and switch both rows to NFD.',
       'Normalization cannot repair an incorrect accent or font. A decomposed sequence also need not have a one-character equivalent.',
       'Normalize equivalent accented labels consistently at the comparison boundary. Keep the original text for display and editing.',
       'Compare precomposed é with e followed by a combining acute. Verify a match after normalization while unaccented e stays distinct.',normalized],
      ['compatibility-forms','Compatibility normalization',[pick('Normalize to',['NFC','NFKC'],1),sample(['①','Ⅳ','²']),size(124)],
       'Compatibility normalization can turn a circled digit into an ordinary digit or a single Roman numeral into letters.',
       'Try the circled one, then the Roman four. Compare both the shape and the number of U+ entries.',
       'A superscript or enclosure can carry meaning. A folded value may be useful for matching and unsuitable for replacing display text.',
       'Use a separate normalized comparison key where compatibility forms should match. Keep the user’s exact display string.',
       'Test ① against 1 and ² against 2. Verify each intended match and ensure the original superscript still displays.',normalized],
      ['grapheme-cut','Grapheme-safe truncation',[pick('Count by',['Code points','Graphemes'],1),sample(cuts.map(a=>a.join(''))),['Units to keep',1,3,1,1]],
       'A visible character can contain several code points. Cutting at an extended grapheme boundary keeps the accent or joined emoji with its base.',
       'Keep one unit of the singer label. Look for the microphone, then compare the accented first letter of écho.',
       'Grapheme counts do not measure display width. Script-specific editing can also need finer tailoring than the default segmentation.',
       'Truncate labels only at whole grapheme boundaries. Preserve the full accessible name, original string and ellipsis.',
       'Check a decomposed accent, a joined emoji and an emoji modifier at the cut. Measure the final rendered width including the ellipsis.',truncate]
    ],
    pairs:[['unicode-normalization','compatibility-forms','Canonical or compatibility forms?','Compare the accented letter and the circled digit. See which changes appearance.']]
  });

  function pictographs(item,[mode,s,n]){
    const isJoin=item.id==='emoji-joiner',str=item.fields[1][7][s];
    const label=isJoin?'ZERO WIDTH JOINER':'Presentation request';
    return twice(item,label,isJoin?'U+200D':'VS15  /  VS16',live=>{
      const k=live?mode:0;
      const out=isJoin?str.split(' + ').join(k?'\u200d':''):str+(k?'\ufe0f':'\ufe0e');
      return [item.fields[0][7][k]+'  ·  '+codes(out),letters(out,n,'en','font-family:"Segoe UI Symbol",'+unicodeFace)];
    });
  }
  chapter({
    group:'Unicode text',question:'Why does a symbol turn into an image or split in two?',
    refs:'emoji clusters',
    note:'A valid variation sequence can request text or emoji presentation. A zero width joiner can link particular emoji into one recommended sequence. Platforms and available fonts decide what is actually drawn, so the scalar readout remains useful even when your two pictures match.',
    experiment:'Toggle the selector after the sun. Next toggle only the joiner between the person and microphone. Compare the scalars and the rendered glyphs on two systems.',
    lessons:[
      ['emoji-presentation','Text and emoji presentation',[pick('Request',['Text','Emoji'],1),sample(['☀','✈','♥']),size(124)],
       'A variation selector after a supported symbol requests a text-style glyph or an emoji. The base symbol can stay the same.',
       'Watch U+FE0E switch to U+FE0F after the sun. Compare the outlines and the baseline.',
       'Some systems resolve both forms to the same glyph. A selector cannot force a particular color, vendor drawing or appearance.',
       'Mark supported editorial symbols for the intended text or emoji presentation. Preserve the original base characters and accessible labels.',
       'Inspect the selector in the output and compare the symbol at caption size on more than one platform. Check fallback when the form is missing.',pictographs],
      ['emoji-joiner','Joined emoji sequences',[pick('Sequence',['Separate','Joined'],1),sample(['👩 + 🎤','👨 + 🎨','👩 + 💻']),size(123)],
       'A zero width joiner between supported emoji can turn two neighboring symbols into one image, such as a singer.',
       'Track U+200D between the same two emoji. Check whether the individual microphone is still visible.',
       'Support depends on the sequence and the font. An unsupported combination can show separate pictures even when the joiner survives.',
       'Keep the complete supported emoji sequence during layout, editing and export. Preserve the text alternative.',
       'Inspect the scalar sequence after saving and pasting. Test a fallback platform and confirm truncation keeps the sequence intact.',pictographs]
    ]
  });

  function shaping(item,[mode,s,n]){
    const raw=item.fields[1][7][s],arabic=item.id==='arabic-joining';
    const font=arabic?'"Segoe UI",Tahoma,sans-serif':'"Nirmala UI","Noto Sans Devanagari",Mangal,sans-serif';
    const lang=arabic?'ar':'hi';
    return twice(item,'Source order',codes(raw),live=>{
      const whole=live&&mode;
      const style='font-family:'+font+';font-size:'+du(n)+';line-height:1.55;white-space:nowrap';
      const marked=Array.from(raw,c=>'<span style="display:inline-block;border-block-end:.34cqw solid #a6351d;margin-right:2cqw">'+
        (/[\u093f\u094d]/u.test(c)?'◌':'')+c+'</span>').join('');
      const out=whole?raw:arabic?Array.from(raw).join('\u200c'):marked;
      return [(live?'Live':'Reference')+'  ·  '+item.fields[0][7][whole?1:0],
        '<div style="'+esc(style)+'" lang="'+lang+'" dir="'+(arabic?'rtl':'ltr')+'">'+out+'</div>'];
    });
  }
  chapter({
    group:'Writing systems',question:'Why does a letter change when it gains a neighbor?',
    refs:'joining indic',
    note:'Arabic joining depends on the characters on both sides. The isolated Arabic row deliberately inserts U+200C between the letters. Devanagari shaping groups letters and marks into syllables and can reorder glyphs. Dotted circles here expose the isolated marks. The scalar strip shows the original input in logical order.',
    experiment:'Compare the same Arabic word with and without forced breaks. In Devanagari, locate the vowel sign or virama in the separated source, then identify the resulting syllable in the shaped line. Use a font that covers the script.',
    lessons:[
      ['arabic-joining','Arabic contextual joining',[pick('Connection',['ZWNJ between letters','Natural joining'],1),sample(['بيت','كتب','شمس']),size(95,102)],
       'Arabic letters select different forms according to their neighbors. Blocking the joins breaks the shape of the word even without adding visible spaces.',
       'Read from right to left. Follow the joins in بيت, meaning house. The upper proof deliberately blocks each connection.',
       'Some letters naturally interrupt a join. A non-joiner can be required by the spelling, so deleting every one also breaks real text.',
       'Shape complete Arabic words with the correct language and direction. Keep intentional joining controls and avoid wrapping each letter separately.',
       'Compare connected and naturally disconnected letters in context. Verify copy order, line breaks and intended joins with a fluent reviewer.',shaping],
      ['vowel-reordering','Pre-base vowel signs',[pick('Shaping',['Isolated symbols','Shaped syllable'],1),sample(['कि','वि','मि']),size(90,99)],
       'The Devanagari short i sign follows the consonant in storage. Shaping places part of the sign to its left in these syllables.',
       'Locate the dotted circle showing the isolated sign. In कि, follow the stroke that moves left of क.',
       'Visual order varies by script and syllable. Storing marks in the order you see them can break shaping and editing.',
       'Keep Devanagari syllables in logical order and shape each run together. Preserve the text and language metadata.',
       'Verify क followed by U+093F displays as कि. Test cursor movement, paste and fallback fonts without reversing the stored characters.',shaping],
      ['conjunct-forms','Devanagari conjuncts',[pick('Shaping',['Isolated symbols','Shaped cluster'],1),sample(['क्ष','त्र','क्त']),size(90,99)],
       'A virama between consonants lets a shaper form a conjunct, often replacing a full visible consonant with part of a cluster.',
       'Find U+094D in the middle of the source. Compare क्ष and क्त with the three isolated symbols above.',
       'The exact conjunct or half form depends on font and language. Splitting a syllable across text runs may expose a visible virama.',
       'Preserve the consonant and virama sequence in one properly shaped run. Keep source order, language and all intentional format characters.',
       'Check a conjunct, a half form and an explicit virama with a reader of the script. Verify no mark detaches after wrapping or copying.',shaping]
    ],
    pairs:[['vowel-reordering','conjunct-forms','Move a mark or join consonants?','Compare the second scalar and its role in the complete syllable.']]
  });

  function wrapping(item,[mode,width,n]){
    const ko=item.id==='korean-breaks',jp=item.id==='kinsoku',lang=ko?'ko':jp?'ja':'en';
    const font=ko?'"Malgun Gothic","Noto Sans CJK KR",sans-serif':jp?'"Yu Gothic","Noto Sans CJK JP",sans-serif':'Bay,sans-serif';
    return twice(item,ko?'Hangul  ·  horizontal':jp?'Japanese  ·  horizontal':'Route  ·  U+200B',width+' em  ·  '+n+' px',live=>{
      const active=!!live&&!!mode;
      const raw=ko?'여름 음악 축제에 가요':jp?'今夜は港へ。音楽を聴く。':['Echo','Bay','Stage','Door'].join(active?'\u200b':'');
      const rule=ko?'word-break:'+(active?'keep-all':'normal'):jp?'line-break:'+(active?'strict':'anywhere'):'overflow-wrap:normal';
      const style='font:400 '+du(n)+' / 1.15 '+font+';width:'+width+'em;outline:.2cqw dashed #a6351daa;'+rule;
      return [(live?'Live':'Reference')+'  ·  '+item.fields[0][7][+active],
        '<div lang="'+lang+'" style="'+esc(style)+'">'+raw+'</div>'];
    });
  }
  chapter({
    group:'Break opportunities',question:'Where may the next line begin?',
    refs:'linePolicy jpLayout softSpace',
    note:'Korean can break at syllable boundaries or prefer word spaces. Japanese composition normally keeps a full stop off the beginning of a line. The permissive version here deliberately allows it. A zero width space introduces a specific soft break without printing a hyphen. The dashed edge shows the available measure in em units.',
    experiment:'Narrow the Korean and Japanese measures one em at a time. Find a word or punctuation mark that moves as a unit. In the route proof, widen the block until no break is needed.',
    lessons:[
      ['korean-breaks','Korean word boundaries',[pick('Break at',['Syllables','Words'],1),['Measure',5,13,7,1,' em'],['Proof size',26,42,38,1,' px']],
       'Korean text can fill a line by breaking between syllables or move a complete word to the next line. The second choice leaves more uneven right edges.',
       'Look for 축제에 in the summer festival line. In a narrow proof, check whether all three syllables stay together.',
       'Keeping every word whole can overflow long names. The preferred behavior depends on the publication and the actual copy.',
       'Use the requested Korean line-breaking convention for event labels. Keep the text, font and available column width fixed.',
       'Compare syllable and word boundaries with a Korean reviewer. Test a long name and a mixed-language date at narrow widths.',wrapping],
      ['kinsoku','Japanese punctuation at breaks',[pick('Break rule',['Anywhere','Strict Japanese'],1),['Measure',5,14,5,1,' em'],['Proof size',26,42,38,1,' px']],
       'A closing mark such as 。 belongs with what precedes it. A strict Japanese break policy can move a character back to keep the mark off the next line’s start.',
       'At five em, look at the first character on the second line. Compare the full stop after 港へ.',
       'Line-breaking engines vary in punctuation spacing and hanging. A single CSS setting does not reproduce every editorial convention.',
       'Use Japanese line-breaking rules for the text block. Preserve punctuation, reading order and the actual measure.',
       'Check narrow lines ending with closing punctuation and lines near an opening bracket. Verify line starts and ends with a Japanese reviewer.',wrapping],
      ['zero-width-space','Zero width space',[pick('Optional breaks',['None','Marked boundaries'],1),['Measure',4,13,5,1,' em'],['Proof size',26,46,43,1,' px']],
       'A zero width space offers a break inside a continuous label while leaving no visible mark when the whole string fits.',
       'Compare EchoBayStageDoor at five and thirteen em. At the narrow setting the reference crosses the dashed edge.',
       'The invisible character can survive copying. For a literal identifier, use a display-only break opportunity and preserve the original value.',
       'Allow a long label to wrap at meaningful internal boundaries without a printed hyphen. Keep identifiers intact when copied.',
       'Check narrow and wide layouts. Paste the identifier into plain text and compare its code points with the stored string.',wrapping]
    ]
  });

  chapter({
    group:'Japanese typesetting',question:'How does an emphasis mark follow a word?',
    refs:'emphasis jpLayout',
    note:'CSS text emphasis positions a mark next to each eligible typographic unit. Punctuation and spacing have their own rules. A dot or sesame mark can emphasize a span without changing the weight of the characters. This horizontal Japanese label uses the fonts on the reader’s device.',
    experiment:'Find the two characters meaning music, 音楽. Move the marks below them and compare the edge clearance. Try the hollow and sesame shapes at small size.',
    lessons:[
      ['kenten','Japanese emphasis marks',[pick('Mark',['None','Solid dot','Hollow circle','Sesame'],1),pick('Position',['Above','Below']),size(68,85)],
       'Small repeated marks pick out selected characters without bolding or underlining the whole line.',
       'Watch the two marks beside 音楽. Change their shape and side but keep the neighboring words still.',
       'Marks need room between lines. Ruby annotations, punctuation and vertical writing can change the appropriate position.',
       'Apply Japanese emphasis marks to the specified phrase. Preserve the surrounding weight, reading order and base characters.',
       'Count the marks on the intended characters. Check punctuation, ruby and adjacent lines at the smallest size.',
       (item,[shape,pos,n])=>twice(item,'Japanese  ·  音楽  /  music',pos?'Below':'Above',live=>{
         const k=live?shape:0,mark=['none','filled dot','open circle','filled sesame'][k];
         const style='text-emphasis:'+mark+' #a6351d;text-emphasis-position:'+(pos?'under':'over')+' right';
         return [(live?'Live':'Reference')+'  ·  '+item.fields[0][7][k],
           '<div lang="ja" style="font:400 '+du(n)+' / 1.8 &quot;Yu Gothic&quot;,sans-serif">港の<span style="'+style+'">音楽</span>祭</div>'];
       })]
    ]
  });
})();
