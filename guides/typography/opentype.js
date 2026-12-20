// Each line here is real selectable text. Source Serif 4 contains the features
// below. Never replace the strings with presentation characters or SVG outlines.
(() => {
  'use strict';
  const {chapter,sources,pick,html,du,esc}=window.guide.sheets;
  const ot='https://learn.microsoft.com/en-us/typography/opentype/spec/features_';
  sources({
    otCaps:['Microsoft · OpenType c2sc and case',ot+'ae'],
    otFrac:['Microsoft · OpenType frac',ot+'fj'],
    otForms:['Microsoft · OpenType liga, locl, lnum, onum and ordn',ot+'ko'],
    otFigures:['Microsoft · OpenType pnum, smcp, subs, sups and tnum',ot+'pt'],
    otZero:['Microsoft · OpenType zero',ot+'uz'],
    sourceSerif:['Adobe · Source Serif 4 and its license','https://github.com/adobe-fonts/source-serif'],
    cssFontFeatures:['W3C · Selecting font features in CSS','https://www.w3.org/TR/css-fonts-4/#font-feature-settings-prop']
  });

  // One-slot features can be confined to a run (such as the 2 in H2O).
  // Modes explicitly set mutually exclusive numeral features to avoid relying
  // on a font’s default. The other row remains independent of the controls.
  function specimen([id,title,label,modes,samples,size,tag,why,watch,limit,goal,verify]){
    const fields=[pick(label,modes.map(x=>x[0]),1),
      pick('Sample',samples),['Proof size',Math.round(size*.45),Math.min(size+12,134),Math.min(size,126),1,' px']];
    function proof(item,[setting,s,n]){
      const raw=samples[s];
      const show=(mode,fixed)=>{
        const [name,settings,lang='en']=modes[mode];
        const style='font-feature-settings:'+settings;
        let copy=esc(raw),css='',rows=1;
        switch(id){
          case 'tabular-figures': {
            rows=2;
            copy=raw.split(' · ').map(x=>'<span style="display:block;width:max-content;border-right:.28cqw solid #a6351d;padding-right:.35cqw">'+x+'</span>').join('');
            css=style;
            break;
          }
          case 'note-superiors':
          case 'subscript-figures': {
            const tag=id==='note-superiors'?'sup':'sub';
            copy=copy.replace(/\d+/g,t=>'<'+tag+' style="font-size:inherit;vertical-align:baseline;color:#a6351d;'+style+'">'+t+'</'+tag+'>');
            break;
          }
          case 'drawn-caps': {
            copy='<span style="font-size:'+(mode===0?'78%':'100%')+';'+style+'">'+copy+'</span>';
            break;
          }
          case 'oldstyle-figures':
          case 'case-punctuation':
            // A baseline marker is an actual inline box whose bottom sits on the baseline.
            copy='<span aria-hidden="true" style="position:relative;display:inline-block;width:0;height:0"><span style="position:absolute;bottom:0;left:0;width:90cqw;border-block-end:.18cqw dashed #a6351d99"></span></span>'+copy;
            css=style;
            break;
          default: css=style;
        }
        return '<div class="eb-sample"><span class="eb-sample-label">'+(fixed?'Reference':'Live')+' · '+esc(name)+'</span>'+
          '<div class="eb-glyphs" lang="'+lang+'" style="font-size:'+du(n)+';line-height:'+(rows===2?'1':'1.12')+';'+css+'">'+copy+'</div></div>';
      };
      return html(item,'<div class="eb-compare">'+show(0,true)+show(setting,false)+'</div>','Source Serif 4  ·  '+n+' px',tag);
    }
    return [id,title,fields,why,watch,limit,goal,verify,proof];
  }

  chapter({
    group:'OpenType lettering',question:'Which characters does the typeface redraw?',
    refs:'otForms otFigures otCaps cssFontFeatures sourceSerif',
    note:'OpenType can map a sequence to one glyph or choose another form of a single character. In Source Serif 4 the letters in an ffi ligature still copy as three letters. Lowercase and uppercase have separate small-cap switches. A scaled capital loses stroke width along with height.',
    experiment:'Copy the two words into plain text. Zoom in on the joins and stroke weights in the original. Turn the feature off and verify the reference and live forms agree.',
    lessons:[
      ['standard-ligatures','Standard ligatures','Letter joins',[['Separate','\'liga\' 0'],['Common ligatures','\'liga\' 1']],['office','afflict','fine'],134,'liga',
       'A single drawn form can replace neighboring letters so their strokes meet cleanly. The text underneath still contains each letter.',
       'Compare the f and the next dot or stem. In office, follow the bar across ffi.',
       'The available joins depend on the face. Tracking can also make a browser disable optional ligatures.',
       'Enable common ligatures in running text. Keep the spelling, type size and tracking unchanged.',
       'Compare fi, ffi and fl joins with ligatures off and on. Copy and search the words to verify the source letters survive.'],
      ['small-caps','Small capitals','Cap treatment',[['Mixed case','\'smcp\' 0,\'c2sc\' 0'],['Lowercase to small caps','\'smcp\' 1,\'c2sc\' 0'],['All small caps','\'smcp\' 1,\'c2sc\' 1']],['Echo Bay','Harbor','FM Live'],99,'smcp  /  c2sc',
       'Small capitals give lowercase letters a capital shape at a smaller height. A separate switch can shrink existing capitals, too.',
       'Compare E with cho, then try All small caps. Check the original capitals in FM Live.',
       'A font may supply only one set. Acronyms, names and abbreviations can lose distinctions if all letters share a height.',
       'Set the section names in real small capitals. Preserve the full-size initials and original text casing.',
       'Compare initials and former lowercase letters. Check the acronym separately and confirm the font includes the requested glyphs.'],
      ['drawn-caps','Drawn and scaled capitals','Construction',[['Regular caps at 78%','\'c2sc\' 0'],['Drawn small caps','\'c2sc\' 1'],['Full height','\'c2sc\' 0']],['ECHO','BAY FM','TIDE'],140,'c2sc',
       'Scaling a capital reduces every stroke. A drawn small capital lets the designer keep stronger strokes and adjust its width at a similar height.',
       'Compare the stems of E or T. The reference scales the whole word to 78% for a visual approximation.',
       'The chosen scale only approximates this font. Small-cap heights vary, and equally tall glyphs can occupy different widths.',
       'Replace shrunken all-cap labels with the family’s drawn small capitals. Keep the labels and surrounding body text fixed.',
       'Compare stem darkness and the final character position at actual use size. Recheck line breaks after substitution.'],
      ['case-punctuation','Case-sensitive punctuation','Punctuation',[['Default forms','\'case\' 0'],['Capital forms','\'case\' 1']],['E—B','«BAY»','[FM]'],139,'case',
       'Marks designed for a line of lowercase text can look low beside capitals. The case feature selects forms intended to sit with capitals.',
       'Follow the dash, quotation marks or brackets relative to the fixed baseline. The letters stay in place.',
       'A face may adjust only a few marks. Applying the same treatment to surrounding lowercase text can move its punctuation too high.',
       'Use case-sensitive punctuation in the uppercase lockup. Preserve the actual dash, quotes, letterforms and baseline.',
       'Compare the marks against the capital midline at display and label sizes. Check that the paragraph below keeps ordinary punctuation.']
    ].map(specimen),
    pairs:[['small-caps','drawn-caps','Which letters shrink, and how?','Inspect the real small-cap proportions alongside scaled capitals.']]
  });

  chapter({
    group:'Numeral design',question:'Are the numbers the same width, the same height, or both?',
    refs:'otFigures otForms otZero cssFontFeatures',
    note:'Tabular figures have equal advances. Lining figures share a common vertical scheme. These decisions are independent. Compare the same number of digits at both widths, then examine ascenders and descenders in oldstyle figures. The slash in a zero is a font substitution.',
    experiment:'Start with 1111 and 8888. Compare the two end markers. In the oldstyle proof find a digit that extends below the line. In the ticket code check which character acquires a slash.',
    lessons:[
      ['tabular-figures','Tabular and proportional figures','Digit width',[['Proportional','\'pnum\' 1,\'tnum\' 0'],['Tabular','\'pnum\' 0,\'tnum\' 1']],['1111 · 8888','1701 · 8028','1.11 · 8.88'],64,'tnum  /  pnum',
       'Equal advances keep columns steady when a narrow 1 replaces an 8. Proportional digits can sit closer together in prose.',
       'Compare the end marks for 1111 and 8888 in each pair. A different digit count still needs alignment.',
       'Tabular digits alone cannot align decimal points when the whole-number parts have different lengths.',
       'Use tabular figures for changing balances and retain proportional figures in prose. Preserve values and precision.',
       'Swap 1111 for 8888 while measuring both ends. Verify no following label shifts, then check decimal alignment at different magnitudes.'],
      ['oldstyle-figures','Oldstyle and lining figures','Figure style',[['Lining','\'lnum\' 1,\'onum\' 0'],['Oldstyle','\'lnum\' 0,\'onum\' 1']],['in 1593','at 1947','by 356'],122,'onum  /  lnum',
       'Oldstyle figures rise and fall among lowercase letters. Lining figures create a more even upper edge beside capitals.',
       'Follow the 9 or 3 below the dashed baseline and compare it to the lowercase letters.',
       'Oldstyle descenders can crowd a rule or the next row. The style alone tells you nothing about equal digit widths.',
       'Use oldstyle numerals in text passages and lining figures in uppercase titles. Keep the values and line spacing.',
       'Check 0 through 9 against the baseline. Verify descenders clear the next row and tabular columns still line up where requested.'],
      ['slashed-zero','Slashed zero','Zero form',[['Plain zero','\'zero\' 0'],['Slashed zero','\'zero\' 1']],['O0O0','B0-O7','0O-90'],151,'zero',
       'A diagonal stroke distinguishes the digit 0 from the letter O in a code. The underlying number stays a zero.',
       'Only zeros should acquire a stroke. Compare the two central characters or switch to B0-O7.',
       'A slashed zero can resemble Ø. Test the actual alphabet, font and display size before adopting it.',
       'Enable a slashed zero in ticket codes while keeping the stored identifier and letter O unchanged.',
       'Compare O, 0 and Ø at the smallest size. Copy and paste the ticket code and check each character.']
    ].map(specimen),
    pairs:[['tabular-figures','oldstyle-figures','Digit width or vertical rhythm?','Compare the end markers and the baseline in the two proofs.']]
  });

  chapter({
    group:'Numbers in context',question:'What is above or below the main baseline?',
    refs:'otFrac otFigures otForms',
    note:'Fraction, ordinal and position features supply specially drawn smaller forms. The footnote and formula proofs style only the relevant digits, leaving the rest untouched. Font substitutions affect glyphs. Keep links, quantities and mathematical structure in the document as well.',
    experiment:'Try the multi-digit samples. Compare the size and position of both sides of the slash with those of the four ordinary numbers. Check readability at the smallest proof size.',
    lessons:[
      ['fraction-forms','Diagonal fractions','Fraction style',[['Slash and digits','\'frac\' 0'],['Built fraction','\'frac\' 1']],['3/16','1/2','15/32'],137,'frac',
       'A fraction feature draws a smaller numerator above and a denominator below the middle of the line with a sloping bar between them.',
       'Watch what happens to both digits in 16. Compare the opening around the slash.',
       'Some fonts support only common fractions. Turning this on for a whole article can also restyle dates or reference codes.',
       'Set fractional measurements with the font’s diagonal fraction feature. Scope it to the quantity and keep dates and codes untouched.',
       'Test 1/2, 3/16 and 15/32. Check the denominator, slash and line height, and verify a nearby date remains ordinary.'],
      ['note-superiors','Footnote superiors','Note number',[['Full size','\'sups\' 0'],['Superior','\'sups\' 1']],['Bay1','Pier12','FM38'],135,'sups',
       'A raised, reduced number marks an aside without giving it the weight of the surrounding word.',
       'Compare the red 1 with the top and bottom of B. Check two digits in Pier12.',
       'Small flags can disappear in a dense line. Raising a number cannot supply the link or the note text.',
       'Use real superior digits for linked footnote references. Keep note numbering and body line spacing intact.',
       'Compare single- and double-digit notes. Check clearance above and confirm the links reach the intended notes.'],
      ['subscript-figures','Subscript figures','Index position',[['On baseline','\'subs\' 0'],['Subscript','\'subs\' 1']],['H2O','CO2','C12H22'],127,'subs',
       'A lower, smaller index lets the reader distinguish a quantity attached to a symbol from a separate full-size number.',
       'Compare the red digits with the O or H. Look for clearance below the letters.',
       'A font feature alone does not encode a formula. Use appropriate markup and avoid shifting a lowered glyph down a second time.',
       'Set the formula indices with subscript semantics and the font’s subscript forms. Preserve the original characters and other symbols.',
       'Inspect the lowered digits in two adjacent lines. Check that no second baseline shift is applied and that the formula remains readable.'],
      ['ordinal-forms','Ordinal indicators','Suffix form',[['Full-size letters','\'ordn\' 0'],['Ordinal letters','\'ordn\' 1']],['1st 2nd','3rd 4th','18th'],108,'ordn',
       'An ordinal feature can supply small raised letters after a number, making the rank marker visually secondary.',
       'Follow st and nd while the numbers stay on their original baseline.',
       'Ordinal spelling and placement vary by language and editorial style. Some fonts transform every selected letter.',
       'Apply the publication’s preferred ordinal treatment only to rank expressions. Keep language-specific spellings and values.',
       'Compare one-, two- and three-digit ranks with ordinary numbers. Check that letters in the next word are unaffected.']
    ].map(specimen),
    pairs:[['note-superiors','subscript-figures','Above or below the line?','Compare the marked digits with the untouched capitals.']]
  });

  chapter({
    group:'Writing systems',question:'Can the same letters have different regional forms?',
    refs:'otForms sourceSerif',
    note:'The OpenType locl feature lets a type designer supply alternatives for a specified language and script. Microsoft uses Bulgarian Cyrillic as an example. The comparison labels the same letter sample Russian and Bulgarian so Source Serif 4 can select different glyphs. In a document use the language of the actual text.',
    experiment:'Compare the shape of г and т in the two rows. Copy both samples, then verify the characters match. Try a second font before assuming the alternatives are universal.',
    lessons:[
      ['localized-forms','Localized Cyrillic forms','Language',[['Russian','\'locl\' 1','ru'],['Bulgarian','\'locl\' 1','bg']],['вгдт','жзик','лпцч'],144,'locl  ·  ru / bg',
       'A font can draw the same Cyrillic characters differently for a Bulgarian and a Russian reader. A language tag supplies the context.',
       'Compare the lower shape of д and the stems of т, then select another group of letters.',
       'Fonts and shaping engines vary. A language tag cannot invent missing regional forms, and relabeling real prose changes its meaning for assistive tools.',
       'Mark passages with their correct language and choose a typeface with the needed localized forms. Keep the Unicode text unchanged.',
       'Compare representative letters in both language contexts. Confirm the same stored characters, test fallback fonts and ask a fluent reader to review.']
    ].map(specimen)
  });
})();
