// These are native MathML proofs. Change the notation directly, retaining
// selectable text and the expression tree a math-aware reader can inspect.
(() => {
  'use strict';
  const g=window.guide;
  const {chapter,sources,pick,html,du,esc}=g.sheets;
  const element='https://developer.mozilla.org/en-US/docs/Web/MathML/Reference/Element/';
  sources({
    mathCore:['W3C · MathML Core','https://www.w3.org/TR/mathml-core/'],
    mathFonts:['Microsoft · OpenType MATH constants and glyph assemblies','https://learn.microsoft.com/en-us/typography/opentype/spec/math'],
    mathUnits:['NIST · SI unit rules and style','https://physics.nist.gov/cuu/Units/checklist.html'],
    mathFraction:['MDN · Fractions in MathML',element+'mfrac'],
    mathRoot:['MDN · Square roots',element+'msqrt'],
    mathScripts:['MDN · Scripts on mathematical terms','https://developer.mozilla.org/en-US/docs/Web/MathML/Tutorials/For_beginners/Scripts'],
    mathLimit:['MDN · Limits above and below an expression',element+'munderover'],
    mathAccent:['MDN · Accents above an expression',element+'mover'],
    mathTable:['MDN · Matrices and tables',element+'mtable']
  });
  const op=(v,attr='')=>'<mo '+attr+'>'+esc(v)+'</mo>';
  const id=(v,upright=false)=>'<mi'+(upright?' mathvariant="normal"':'')+'>'+esc(v)+'</mi>';
  const num=v=>'<mn>'+esc(v)+'</mn>';
  const row=s=>'<mrow>'+s+'</mrow>';
  const frac=(a,b)=>'<mfrac>'+row(a)+row(b)+'</mfrac>';
  const surround=(s,stretch,l='(',r=')')=>{
    const attr='stretchy="'+Boolean(stretch)+'"';
    return row(op(l,attr)+s+op(r,attr));
  };
  const accent='style="color:#a6351d"';
  const space=w=>'<mspace width="'+w+'em"></mspace>';
  const textToken=(s,attr='')=>'<mtext '+attr+'>'+esc(s)+'</mtext>';
  function notation([key,title,mode,labels,sets,size,render,why,watch,limit,prompt,verify]){
    const fields=[pick(mode,labels,1),pick('Example',sets),['Proof size',Math.round(.6*size),size,size-5]];
    function proof(item,[setting,s,n]){
      const compare=(live)=>{
        const k=live?setting:0;
        const [formula,display='normal']=render(k,s);
        return '<div class="eb-sample"><span class="eb-sample-label">'+(live?'Live':'Reference')+' · '+esc(labels[k])+'</span>'+
          '<div style="font-size:'+du(n)+';line-height:1;text-align:center"><math style="math-style:'+display+
          ';font-family:Cambria Math,STIX Two Math,math">'+formula+'</math></div></div>';
      };
      return html(item,'<div class="eb-compare">'+compare(false)+compare(true)+'</div>',
        'MathML  ·  '+sets[s],n+' units');
    }
    return [key,title,fields,why,watch,limit,prompt,verify,proof];
  }
  chapter({
    group:'Mathematical typesetting',question:'Which marks are quantities, units or operators?',
    refs:'mathUnits mathCore mathFonts',
    note:'NIST distinguishes italic symbols for quantities from upright SI unit symbols. MathML can distinguish a quantity identifier, a number, a word and an operator. Its operator dictionary contributes spacing according to context. All the equations here use native browser layout and a local math font, so details vary by system.',
    experiment:'Set the expression to time. Find the italic t and the upright s. Switch to subtraction and compare the two red minus signs. Only the second separates two terms.',
    lessons:[
      notation(['math-units','Upright unit symbols','Unit style',['Variable italic','Upright unit'],['Length','Time','Current'],94,
        (k,s)=>{
          const [symbol,value,unit]=[['d',12,'m'],['t',4,'s'],['I',6,'A']][s];
          return [id(symbol)+op('=')+num(value)+space(.17)+'<mrow '+accent+'>'+id(unit,k)+'</mrow>'];
        },
        'A change in slant helps distinguish a unit symbol from a variable. In a timing equation, t can represent elapsed time and s the unit second.',
        'Look at the red letter after the number. The quantity on the left stays italic while the unit on the right becomes upright.',
        'The meaning determines the style. A single letter may stand for a variable in another expression. SI conventions do not determine every editorial choice.',
        'Set SI unit symbols upright and ordinary scalar variables in italics. Preserve unit capitalization, numeric values and their separation.',
        'Check the same symbol in unit and variable roles, including any scripts. Read an exported sample with values and units intact.']),
      notation(['operator-spacing','Operator spacing','Apply spacing',['Plain text marks','Operator dictionary','Equal manual gaps'],['Subtract','Add','Two terms'],88,
        (k,s)=>{
          const sign=s===1?'+':'−';
          const mark=()=>k===0?textToken(sign,accent):op(sign,accent+(k===2?' lspace=".3em" rspace=".3em"':''));
          return [mark()+id(['x','a','u'][s])+mark()+id(['y','b','v'][s])];
        },
        'A sign attached to the next value plays a different role from a symbol between two terms. A typesetter can infer those roles from the operator’s position.',
        'Compare the space after the first red mark with the two spaces around the second. Try equal manual gaps.',
        'The operator dictionary depends on the surrounding expression tree. Incorrect grouping can make a prefix look like a binary operator.',
        'Use mathematical operator notation for signs and operations. Keep operand order, signs and intended grouping unchanged.',
        'Inspect a leading sign and the same symbol between terms. Confirm both roles still read correctly after editing or export.'])
    ],
    pairs:[['math-minus','operator-spacing','Shape or spacing?','First identify the minus character. Then compare a leading sign with a subtraction operator.']]
  });

  chapter({
    group:'Mathematical typesetting',question:'How much of this expression belongs under the bar?',
    refs:'mathCore mathFraction mathRoot mathScripts mathLimit mathFonts',
    note:'A fraction has a numerator and denominator. A root encloses a radicand. Combined scripts share a base, while nested scripts attach to another expression. For operators with movable limits, compact math can put the bounds to the side. The examples deliberately change grouping where indicated. Those versions can mean different things.',
    experiment:'Compare compact fractions with display fractions and check both terms of the denominator. In the root and script proofs say what is being squared or rooted before changing the setting.',
    lessons:[
      notation(['math-fractions','Stacked fractions','Fraction layout',['Linear with grouping','Stacked display','Stacked compact'],['Sum over term','Two sums','Difference'],64,
        (k,s)=>{
          const top=id('x')+op(s===2?'−':'+')+num(s===2?2:1);
          const bottom=s===0?id('n'):id('n')+op('+')+num(3);
          return [k?frac(top,bottom):surround(top,false)+op('/')+(s?surround(bottom,false):bottom),k===2?'compact':'normal'];
        },
        'A fraction bar groups everything above it and everything below it. A linear slash may need parentheses to carry the same meaning.',
        'Trace the complete numerator and denominator. Compare compact and display modes while keeping the same nominal size.',
        'A stacked fraction can increase line height. Font fraction substitutions for digit pairs do not describe an arbitrary numerator and denominator.',
        'Group both sides explicitly in a structured fraction. Preserve the expression when adapting it to an inline slash form.',
        'Read the expression aloud in both layouts, verify the scope of every denominator and check the surrounding line spacing.']),
      notation(['radical-scope','Radical scope','Expression under root',['First term only','Entire sum'],['Two numbers','Two variables','Three terms'],75,
        (k,s)=>{
          const x=s?id('x'):num(9),tail=op('+')+(s?id('y'):num(7))+(s===2?op('+')+id('z'):'');
          return ['<msqrt>'+x+(k?tail:'')+'</msqrt>'+(k?'':tail)];
        },
        'The roof of the radical marks the full expression inside the root. Moving a term across that boundary can change the value.',
        'Follow the bar above 9 and 7. The first expression gives 10. Putting both inside the root gives 4.',
        'These two layouts intentionally change the formula. Extending an overbar as decoration can introduce a mathematical error.',
        'Set the exact intended radicand as one group inside the radical. Preserve all terms outside the root and the original mathematical meaning.',
        'Trace the bar to its final operand. Substitute known numbers and compare with the approved expression before publishing.']),
      notation(['script-attachment','Script attachment','Power belongs to',['Index alone','Indexed symbol'],['Index i','Index n','Index j'],87,
        (k,s)=>{
          const base=id('a'),index=id(['i','n','j'][s]),power='<mn '+accent+'>2</mn>';
          return [k?'<msubsup>'+base+index+power+'</msubsup>':'<msub>'+base+'<msup>'+index+power+'</msup></msub>'];
        },
        'A small superscript can be attached to a subscript or to the main symbol. The relative height and size communicate which expression it modifies.',
        'Locate the red 2. First it squares the index. Then it marks the power of the indexed value.',
        'These expressions need not be equal. An author may assign a different meaning to an upper index, so confirm the notation first.',
        'Attach superscripts and subscripts to their intended bases in structured mathematical text. Preserve the author’s index and exponent conventions.',
        'Inspect the expression tree and read it aloud. Check nested script size, attachment and clearance in the exported version.']),
      notation(['movable-limits','Movable operator limits','Math style',['Compact','Display'],['Sum','Product','Union'],49,
        (k,s)=>{
          const operator=op(['∑','∏','⋃'][s],'movablelimits="true"');
          const start=row(id('i')+op('=')+num(1));
          const value='<msub>'+id(['x','x','A'][s])+id('i')+'</msub>';
          return ['<munderover>'+operator+start+id('n')+'</munderover>'+value,k?'normal':'compact'];
        },
        'Long formulas can put bounds above and below a large operator. Compact inline math can move the same limits to the side to save height.',
        'Find the starting value and n. Compare their position and the operator size as the mode changes.',
        'Moving bounds to the side can make the expression wider. Eligibility depends on the operator and its markup.',
        'Preserve the operator, expression and bound values while adapting movable limits to inline or display notation.',
        'Read back both limits in each mode. Check the surrounding lines and inspect a narrow column for overflow.'])
    ],
    pairs:[['math-fractions','radical-scope','Fraction bar or radical roof?','Identify everything inside the group before simplifying its appearance.'],['script-attachment','movable-limits','Does moving a script change the meaning?','In the script proof the base changes. The operator limits retain their meaning.']]
  });

  chapter({
    group:'Mathematical typesetting',question:'Why do the brackets stop halfway up a fraction?',
    refs:'mathCore mathFonts mathTable mathAccent',
    note:'An OpenType MATH table can supply larger variants or glyph parts for assembling a long symbol. MathML requests stretching in the direction associated with an operator. Brackets respond to the height of grouped content, while a vector arrow can respond to width. Matrix cells share column measurements across rows.',
    experiment:'Compare a round bracket with a square one around a fraction. Stretch an arrow across three letters. In the array proof find the column with a three-digit entry and inspect the row above.',
    lessons:[
      notation(['stretchy-fences','Stretchy delimiters','Bracket sizing',['Fixed size','Match contents'],['Parentheses','Square brackets','Braces'],62,
        (k,s)=>{
          const pair=['()','[]','{}'][s],f=frac(id('x')+op('+')+id('y'),id('n'));
          return [surround(f,k,pair[0],pair[1])];
        },
        'A tall fraction extends above and below ordinary brackets. A stretchable delimiter can enclose the entire grouped expression.',
        'Compare the top and bottom of the fraction with both bracket tips. Look for an even stroke in the enlarged version.',
        'Math font support and available variants affect the final shape. A stretchable delimiter must share the correct group with its contents.',
        'Use paired mathematical fences that grow with the grouped content. Preserve the intended delimiters, fraction and surrounding terms.',
        'Test a short term and a tall fraction. Confirm both sides reach the full expression without clipping or mismatched sizes.']),
      notation(['math-accents','Extending a vector arrow','Arrow sizing',['Fixed arrow','Match base width'],['Two letters','Three letters','Four letters'],73,
        (k,s)=>{
          const name=row(Array.from('ABCD'.slice(0,s+2),c=>id(c)).join(''));
          return ['<mover accent="true">'+name+op('→',accent+' stretchy="'+Boolean(k)+'"')+'</mover>'];
        },
        'An accent spanning a group shows which letters it modifies. A horizontal assembly can follow the width of the base.',
        'Lengthen the group. Compare the arrowhead and the length of the shaft between the two rows.',
        'An arrow over several letters has a specific mathematical meaning. A font without the needed pieces can leave a short or poorly aligned accent.',
        'Place the vector arrow over the complete intended group and allow it to stretch. Preserve all symbol names and the arrow direction.',
        'Compare the shortest and longest labels. Inspect end coverage, vertical clearance and the arrowhead after export.']),
      notation(['matrix-alignment','Matrix column alignment','Layout rule',['Independent rows','Shared columns'],['Two columns','Three columns','Wide first entry'],49,
        (k,s)=>{
          const values=[[[1,208],[75,3]],[[1,11,205],[87,3,6]],[[326,3],[5,18]]][s];
          const matrix='<mtable>'+values.map(values=>{
            const cells=values.map((v,j)=>'<mn '+(j===1?accent:'')+'>'+v+'</mn>');
            return '<mtr>'+(k?cells.map(c=>'<mtd>'+c+'</mtd>').join(''):'<mtd>'+cells.join(space(.5))+'</mtd>')+'</mtr>';
          }).join('')+'</mtable>';
          return [surround(matrix,true,'[',']')];
        },
        'A matrix uses one column width across every row. Independently centered rows drift when the longest number changes position.',
        'Trace the centers of the red entries. They share a column only when each number occupies a separate table cell.',
        'Fixed table spacing can exceed a narrow measure. Padding rows with spaces depends on glyph widths and loses the cell relationships.',
        'Set the matrix with one cell per entry and consistent column alignment. Preserve the exact row order and values.',
        'Trace every column vertically, count the cells in each row and verify brackets still enclose all entries after export.'])
    ],
    pairs:[['stretchy-fences','math-accents','Which direction should the symbol grow?','Brackets follow the height of the group. The arrow follows its width.']]
  });
  g.scope+=' Equation proofs use native MathML. Use a current browser with a math font to inspect symbol stretching and script placement.';
})();
