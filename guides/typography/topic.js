'use strict';
(()=>{
const items=[],studies=[],sources={};
const fields={};
function numbers(rows){
 for(const row of rows.trim().split('\n')){
  const [key,title,lo,hi,base,step=1,unit='']=row.split('|');
  fields[key]=[title,+lo,+hi,+base,+step,unit];
 }
}
function select(key,label,choices,base=0){
 const names=choices.split('|');
 fields[key]=[label,0,names.length-1,base,1,'','',names];
}
numbers(`
wght|Weight|100|1000|640|10
wdth|Width|25|151|100
opsz|Optical size|8|144|48
GRAD|Grade|-200|150|0|5
slnt|Slant|-10|0|0|1|°
YTLC|Lowercase height|416|570|514
YTUC|Capital height|528|760|712
YTAS|Ascender height|649|854|750
YTDE|Descender depth|-305|-98|-203
YTFI|Figure height|560|788|738
XTRA|Counter width|323|603|468
XOPQ|Vertical stroke|27|175|96
YOPQ|Horizontal stroke|25|135|79
pair|AV adjustment|-95|160|-35|5| ‰
track|Tracking|-70|165|0|5| ‰
word|Word gap|-12|48|0|1| px
size|Type size|64|140|115|1| px
leading|Line height|85|210|135|5|%
measure|Column width|48|100|87|1|%
body|Body size|19|38|25|1| px
indent|First line|0|100|0|2| px
gap|Paragraph gap|0|56|20|2| px
base|Baseline interval|18|50|34|1| px
shift|Baseline shift|-35|45|0|1| px
drop|Initial size|25|132|86|1| px
gutter|Gutter|0|85|30|1| px
margin|Page margin|20|100|46|1| px
heading|Headline size|85|168|133|1| px
detail|Event size|14|42|24|1| px
lines|Headline gap|75|174|118|1| px
offset|Image position|-170|150|0|1| px
disc|Disc radius|45|242|143|1| px
tilt|Headline angle|-22|22|0|1|°
copies|Repetitions|1|12|5
rhythm|Repeat interval|8|50|23|1| px
stroke|Outline|0|7|2|1| px
ghost|Ink offset|0|27|8|1| px
alpha|Ink coverage|15|100|85|1|%
rule|Rule weight|1|18|3|1| px
rail|Grid columns|2|12|6
bleed|Extension|0|23|14|1| px
trim|Trim offset|-14|14|5|1| px
tone|Text brightness|0|210|40|1
`);
select('family','Typeface','Roboto Flex|Georgia · serif|Courier · mono|Arial · sans');
select('case','Capitalization','Capitals|Title case|Lowercase');
select('align','Alignment','Flush left|Centered|Flush right|Justified');
select('palette','Ink and paper','Vermilion & cream|Amber & night|Blue & mist|Black & paper|Sage & plum');
select('guide','Construction guides','Off|On',1);
select('flow','Columns','One|Two|Three',1);
select('wrap','Line breaks','Default|Balance|Pretty');
select('layer','Layer order','Type in front|Image in front');
select('blend','Ink blending','Normal|Multiply|Screen|Difference');
select('mark','Image geometry','Sun|Diamond|Square');
select('face2','Body family','Roboto Flex|Georgia · serif|Courier · mono|Arial · sans',1);
function add(group,scene,refs,heading,evidence,test,rows){
 const ids=[];
 for(const line of rows.trim().split('\n')){
  const [id,title,keys,why,watch,limit,goal]=line.split('|');
  const controls=keys.split(' ').map(key=>{
    const [name,base]=key.split('='),f=fields[name].slice();
    if(base!==undefined)f[3]=+base;
    return f;
  });
  const names=keys.split(' ').map(k=>k.split('=')[0]);
  items.push({id,title,keys:names,fields:controls,group,scene,refs:refs.split(' ')[0],why,watch,limit,
    prompt:goal+' Keep the Echo Bay event copy fixed. '+watch});
  ids.push(id);
 }
 studies.push([ids.join(' '),heading,refs,evidence,test]);
}
add('Variable type','sample','variable flex axes','What is actually changing inside the font?',
'Roboto Flex contains thirteen axes. Weight, width, slant and optical size are registered axes. The other nine are specific to this design or shared with a smaller set of fonts. The samples use the font’s actual ranges. Axis values are design coordinates, not pixel measurements.',
'Set weight to 400, then 900. Return to 400 and raise grade instead. Compare the end of the word with the vertical guide.',`
weight|Variable weight|wght wdth opsz|Increasing weight changes how much of each letter is occupied by ink. The designer can also change the spacing and outlines.|Compare the stems and the right edge at 400 and 900.|Heavy strokes can close small openings.|Give the display line a heavy weight with open counters.
width|Designed width|wdth=75 wght opsz|A width axis redraws letters to occupy more or less horizontal space. Even the stroke proportions can change.|Watch the O and the end of the word as width falls.|At a very narrow width similar shapes become harder to tell apart.|Fit the name using a condensed cut of the same family.
grade|Grade versus weight|GRAD=110 wght size|Grade adjusts darkness while aiming to preserve advances. That lets you correct color without shifting the layout.|Compare the final letter against the fixed marker as you increase grade.|This behavior depends on the typeface and its other axes.|Make the title slightly darker through grade while preserving its advance.
optical|Optical sizing|opsz size wght|A display cut can use tighter spacing and finer detail. A small-text cut can give counters and spacing more room.|Keep type size fixed and compare both ends of optical size.|Setting a large optical size does not enlarge the text.|Use the small-text optical cut for the caption and a display cut for the title.
slant|Slant and italic|slnt=-8 wght wdth|A slant axis leans the upright design. A separately drawn italic may also replace letterforms.|Compare the angle of the verticals at zero and minus ten degrees.|A slanted roman does not demonstrate cursive italic construction.|Lean the upright letters ten degrees without changing the character set.
`);
add('Letter anatomy','sample','height flex variable','Where do letters sit on the line?',
'Letters share a baseline. Lowercase x marks a different height from a capital, a tall stem can rise above the capitals and a tail can descend below the baseline. The dotted lines show reference levels in the default font. Rounded letters can overshoot them.',
'Compare H, x, b and p. Set the capital height near its minimum, then raise the lowercase height. Check which letters can still be distinguished at a glance.',`
x-height|X-height|YTLC=565 YTUC wght=400|The lowercase body occupies a larger fraction of the em when the x-height rises.|Watch the x between H and b against the dotted guides.|More height leaves less distinction between short and tall forms.|Raise the x-height while retaining distinct ascenders.
cap-height|Cap height|YTUC=620 YTLC size|Flat-topped capitals establish a reference height for signs and labels.|Watch the top of H relative to the lowercase x.|The nominal font size also includes room beyond a capital.|Align the flat capitals with the adjacent graphic.
ascender|Ascenders|YTAS=835 YTUC YTLC|The upper stem of b extends above the short letters, giving the word a less uniform outline.|Change the b while holding the cap height steady.|Tall stems need clearance from the previous line.|Give the lowercase letters taller ascenders while keeping capitals stable.
descender|Descenders|YTDE=-275 YTLC size|The stem of p reaches below the baseline. More negative coordinates lengthen the tail.|Trace the bottom of p below the solid rule.|Deep descenders can collide with a tightly spaced line below.|Lengthen the descenders and reserve space below the baseline.
figures|Figure height|YTFI=620 YTUC wght|Numerals and uppercase letters can have separate vertical proportions.|Compare the tops of 8 and H as figure height changes.|Height does not control whether numbers have equal advances.|Bring the numerals closer to the height of the capitals.
`);
add('Letter anatomy','sample','flex axes','How does the space inside a letter change?',
'The Roboto Flex XTRA axis changes interior width. XOPQ changes thickness measured along the horizontal direction, which you see on a vertical stroke. YOPQ measures in the other direction. These dimensions can interact at extreme combinations.',
'Increase XOPQ and then YOPQ separately. Follow the left edge of H and its crossbar. Try the same settings on O.',`
counter|Counters and apertures|XTRA=565 XOPQ YOPQ|A counter is an interior space. In an open letter like e, the opening to the outside is its aperture.|Compare the enclosed O with the opening of e.|Changing counter width also changes the surrounding shape.|Open the counters so the lettering retains visible interior space.
stem|Stem weight|XOPQ=142 XTRA YOPQ|A stroke measured across the letter thickens the uprights independently of the horizontal bars.|Compare the uprights of H with the crossbar.|The axis affects several shapes together.|Strengthen the main stems while keeping the connecting bars light.
stress|Stroke contrast|YOPQ=42 XOPQ=145 XTRA|Unequal thickness across the two directions creates a stronger rhythm of heavy and light strokes.|Inspect O at its top and at its side.|These two widths alone do not rotate the stress axis.|Contrast sturdy verticals with fine horizontal strokes.
`);
add('Spacing','spacing','kern spacing letter','Which gap did the instruction change?',
'Kerning targets a pair. Tracking applies across a run. In this specimen the manual AV offset and tracking use thousandths of an em. The first line is the reference at zero added spacing. Word spacing is a separate adjustment in specimen pixels.',
'At 100 pixels, add 100 units to the AV pair. V and everything after it shift by ten pixels. Set tracking to 100 instead and count how many spaces move.',`
kerning|Pair kerning|pair track size=100|The diagonal sides of A and V can leave a wedge of space. A local adjustment changes this pair without opening the whole word.|Compare the space in AV with the space in VE.|A correction for one size or typeface can be wrong for another.|Tuck V closer to A and preserve the other pairs.
tracking|Tracking|track=60 pair=0 wght|Adding space to a run changes its texture and its total length.|Follow the end of WAVE and check the internal rhythm.|Too much tracking breaks a word into separate symbols.|Open the capital lettering evenly across the line.
word-gap|Word spacing|word=18 track pair=0|The gap between words marks a boundary independently of gaps inside words.|Watch the break between WAVE and FM.|A large break can split one name into two groups.|Give the words a clear boundary without changing the tracking.
baseline-shift|Baseline shift|shift=22 track size=98|Moving a glyph vertically can create an accent without changing the line’s baseline.|Compare V with the guide under the rest of the line.|In body text an unexplained shift can resemble a superscript.|Lift one letter as an accent while preserving the original baseline.
`);
add('Reading rhythm','text','measure leading spacing','How can the next line be easier to find?',
'Measure is the length of a line. Line height controls how far apart successive lines sit in this specimen. Longer lines require a longer return to the next start. Reader, size and medium all matter. The fixed panel makes clipping visible.',
'Make the column narrow while keeping the body at 25 px, then make it wide. Read the line about the ferry aloud at two line heights. Compare how often you lose the next line.',`
leading|Leading and line height|leading=150 body measure|Changing line height changes the space from one baseline to the next while leaving letter height alone.|Compare descenders and ascenders across adjacent lines.|Too much separation can make each line feel independent.|Increase line spacing to give the descenders room.
measure|Measure and line length|measure body leading|A narrow measure creates more returns for the same text.|Count how many words survive on the first line at each width.|A fixed character target cannot guarantee comfortable reading.|Shorten the reading column and check where lines wrap.
body-size|Body size|body=29 leading face2|A larger size occupies more horizontal and vertical space, so fewer words fit in the frame.|Compare the bottom line at 20 and 32 pixels.|Glyphs in different families have different apparent sizes.|Choose a body size that keeps the full paragraph visible.
paragraphs|Paragraph spacing|gap=32 indent body|A distinct space separates paragraphs without changing the rhythm within each block.|Compare the gap above the second paragraph with the normal line spacing.|Very wide gaps can imply a new section.|Separate paragraphs with a modest gap and keep line spacing fixed.
indent|First-line indent|indent=50 gap=0 leading|An inset on the first line marks a paragraph start while keeping the block dense.|Compare the first line of the second paragraph with the lines below.|An indent and a large gap can duplicate the same cue.|Mark new paragraphs with a first-line indent and minimal vertical space.
`);
add('Reading rhythm','text','justify wrap grid','What is happening at the line endings?',
'Justification changes spacing to fill a measure. Balancing redistributes line breaks in short blocks. Support for CSS text-wrap values depends on the browser. The poster uses English copy without automatic hyphenation.',
'Choose three columns and justified text, then switch to flush left. Find the largest word gap. Keep the alignment fixed and widen the gutters.',`
alignment|Alignment and rag|align=1 measure body|A flush edge gives the eye a repeated anchor. A ragged edge records the changing length of each line.|Trace both edges of the paragraph.|Centering a long passage moves the start of each line.|Align the paragraphs to a common left edge with a natural rag.
justify|Justification and rivers|align=3 flow=1 gutter|Justification distributes extra space between words. Wide spaces can form distracting channels across lines.|Check the short columns for gaps running through several rows.|A narrow column with long words leaves few places to distribute space.|Even out the edges and inspect the spaces between words.
wrap|Balanced headlines|wrap=1 measure body=31|Balancing can move words to an earlier break so that the last line is less isolated.|Compare the headline breaks at several widths.|The browser may choose the same breaks or limit balancing to short blocks.|Balance the short headline across two or three lines.
columns|Column count|flow=1 gutter body=22|Columns divide one continuous story into shorter parallel measures.|Read down one column and locate the continuation.|Overflow can make the last column inaccessible in a fixed frame.|Set the article in two reading columns with clear continuation.
gutter|Gutter width|gutter=48 flow body=23|The strip between columns separates lines that might otherwise appear continuous.|Compare the gap between columns with typical word spacing.|A wider gutter leaves less space for text.|Widen the column gutter without changing the page margins.
baseline|Baseline grid|base leading body|A grid provides a repeatable vertical interval. Text stays in phase only when its line advance agrees with the grid.|Set size to 25, leading to 140% and interval to 35, then change leading.|The horizontal rules are a reference, not automatic snapping.|Match line advance to the grid interval across the page.
drop-cap|Drop capital|drop indent gap|An enlarged initial occupies several lines and gives the opening a strong entry point.|Inspect how the first few lines wrap around the initial.|A large decorative initial can consume a narrow measure.|Use a drop capital at the start of the first paragraph.
`);
add('Poster typography','poster','type font caps','Which line do you read first?',
'A type hierarchy gives the event, timing and supporting details different roles. Scale, darkness and position can reinforce one another or compete. The display face can change without altering the venue name or date.',
'Shrink the headline and raise the event size. Look away and glance back. Say which fact you read first before you restore the original proportions.',`
hierarchy|Visual hierarchy|heading=140 detail wght=850|A larger, heavier headline attracts attention before small supporting information.|Compare the first word with the date and venue.|A huge headline can crowd out the reason to attend.|Make the festival name the strongest element and the date second.
families|Serif, sans and mono|family heading wght=800|A family changes letter construction and spacing. A monospaced face reserves equal advances for ordinary letters.|Compare the E terminals and the width of BAY.|The serif and mono samples use local fonts, so outlines can vary.|Use a bold serif for the headline and quiet sans-serif details.
pairing|Typeface pairing|family=1 face2=0 detail|Two faces can separate the voice of the title from practical information.|Compare the forms of E in the headline and venue.|The two faces may compete if both carry equally strong details.|Pair a serif headline with a compact sans-serif information line.
case|Capitals and mixed case|case=1 heading track|Capitals create a more rectangular silhouette. Mixed case adds varied heights.|Inspect the contour of Bay and its descender.|All caps can require different spacing and width.|Use compact uppercase lettering for the event name.
lockup|Headline lockup|lines heading tilt|The distance between two display lines determines whether they read as one mark.|Compare the gap between ECHO and BAY with the gap to the venue.|A tight setting can make strokes overlap.|Stack the two words into one compact title block.
angle|Typographic rotation|tilt=-8 heading offset|A rotated baseline creates a diagonal direction against the horizontal rules.|Check where both ends of the title land.|A tilted block can collide with dates or edges.|Angle the title while keeping secondary information level.
`);
add('Poster composition','poster','grid margins document','How can the page hold together?',
'A modular grid gives independent elements common edges. Margins reserve the perimeter. The translucent guides here are construction marks. Additional columns create more alignment options without forcing extra text columns.',
'Toggle the grid off and on. Increase the left margin, compare the changed edges with the stationary image, then shift the image to recover space.',`
grid|Modular grid|rail margin guide|Repeated divisions give the title and graphic common reference points.|Follow the column edges through the composition.|A visible grid can make an intentionally loose composition feel rigid.|Align the poster to six equal divisions.
margins|Margins and negative space|margin=70 disc heading|An inset gives text room around its outer edges. The graphic can fill that space or leave it open.|Watch the edge of the title against the frame.|Increasing margins reduces usable space.|Give the name a generous inset and keep the corners clear.
balance|Asymmetric balance|offset disc mark|A large graphic away from the title can counter its visual weight without mirroring its shape.|Move the graphic toward the right edge and compare the two halves.|The perceived balance depends on the colors and viewer.|Balance a left-aligned title with a large right-hand shape.
crop|Cropping and scale|disc=220 offset=92 mark|A shape that crosses the page edge implies a larger form beyond the frame.|Follow the missing segment at the right edge.|Clipping too much can obscure the original shape.|Crop a large geometric sun beyond the right edge.
rules|Rules and dividers|rule detail margin|Stronger rules separate groups but also become graphic elements themselves.|Compare the horizontal rules to the strokes of the venue line.|Too much rule weight competes with the information.|Use fine rules to bracket the event details.
repeat|Repetition and rhythm|copies rhythm disc|Repeated arcs create direction and rhythm through regular intervals.|Trace the gaps between successive arcs.|A tight interval can turn separate shapes into a solid mass.|Repeat concentric rings at equal intervals behind the title.
`);
add('Ink and production','poster','blend marks contrast','What changes when layers meet?',
'The illustration uses RGB layers. A blend mode changes how overlapping colors combine, while moving an ink layer changes its registration. In the trim study, the dashed rectangle is the intended cut and the shifted white line simulates cutting error. All distances are illustrative screen units.',
'Set bleed to zero and move the trim line. Then increase bleed beyond the shift. Check for an exposed paper edge. Ask the printer for a production specification.',`
palette|Color palette|palette mark wght|Changing paper, ink and accent together alters the color relationships across the whole page.|Compare the date on pale and dark paper.|RGB previews cannot predict exact printed ink colors.|Use a limited palette of warm stock, dark type and one bright ink.
contrast|Tonal contrast|tone heading detail|When type approaches the luminance of the background its edges become harder to distinguish.|Compare the fine caption and heavy letters at high brightness.|This sample is a visual test. Measure the actual color pairs before judging accessibility.|Darken the small information line for clear separation from the stock.
layers|Overlap and layer order|layer offset=-135 disc=175|The front shape masks parts of the one underneath, creating a cue to depth.|Switch the foreground and inspect the covered letters.|Too much masking can destroy the word shape.|Place the title in front of the overlapping disc.
blending|Ink blend modes|blend=1 offset=-154 alpha|A blend operator combines source and backdrop channels where layers meet.|Compare the overlap with uncovered ink.|Screen blending is an illustration of RGB compositing.|Use a translucent multiply layer where the sun meets the headline.
outline|Outline lettering|stroke heading wght|An outline retains the contour but exposes the background through the stroke interior.|Inspect the corners and small openings of the B.|A thin contour can disappear at thumbnail size.|Replace solid headline ink with a single consistent outline.
registration|Registration offset|ghost alpha tilt|Separating two impressions exposes a colored fringe along the letters.|Follow the edges of the second impression.|A strong offset creates a second competing word.|Offset one ink impression slightly down and right.
bleed|Bleed and trim|bleed trim margin|Extra artwork past the planned cut protects against small shifts in the trim position.|Find where the white cut reaches bare edge stock.|Real bleed and safety margins depend on the print process.|Extend the background beyond the trim and keep text within the safe area.
`);
numbers(`
hang|Quote outdent|0|75|48|1|% em
proofsize|Proof size|26|42|34|1| px
proofwidth|Text block|280|640|445|5| px
jpSize|Letter size|24|42|35|1| px
rubySize|Reading size|30|75|50|5|%
jpGap|Line height|105|210|155|5|%
screen|Dot spacing|6|44|24|1| px
screenTurn|Screen angle|0|90|24|1|°
coverage|Ink area|5|77|45|1|%
trap|Edge overlap|0|20|9|1| px
drift|Red plate shift|-24|24|7|1| px
`);
select('allowBreak','Soft hyphens','Ignore|Use marked breaks',1);
select('nobreak','Time and units','Ordinary spaces|Keep together',1);
select('orientation','Latin letters','Mixed|Upright|Sideways');
select('combine','Two digits','Separate|Fit in one cell',1);
select('ruby','Pronunciation','Off|Over|Under',1);
select('printing','Red ink','Knockout|Overprint',1);
select('viewPlate','Plate preview','Both|Teal only|Red only');
add('Line edges','proof','cssBreaks linebreaks','Which characters belong together?',
 'CSS Text distinguishes optional hyphens from visible hyphens. The Unicode line breaking rules describe nonbreaking glue. The quotation example uses an explicit optical outdent to illustrate hanging punctuation across browsers.',
 'Compare the same width before and after the edit. Then narrow the column until the compromise becomes visible.',`
soft-hyphens|Discretionary hyphens|allowBreak proofwidth=285 proofsize|A soft hyphen marks a possible break inside a long word. It stays invisible until the line breaks there.|Watch the end of the first line. Narrow the text block and check the same word at two widths.|Hand-picked points depend on language and spelling. They can still leave a long piece that overflows.|Mark optional hyphenation points in the festival copy. Verify that only chosen line endings show a hyphen.
nonbreaking|Nonbreaking spaces|nobreak proofwidth=295 proofsize|A nonbreaking space keeps a number with its unit. The pair moves as a single piece if the line is short.|Look at 18 July and 500 m. Change the width until an ordinary space strands a number.|Too many joined words leave large gaps or force overflow when users enlarge the text.|Keep dates and distances together using nonbreaking spaces. Test the narrowest column and enlarged text.
hanging-quotes|Hanging punctuation|hang proofwidth proofsize|A dark quotation mark can leave the first full letter looking indented. Moving just the first line toward the margin aligns that letter with the lines below.|Compare the E with the vertical rule. Stop when the left edge looks even with the next line.|The best offset depends on the glyph and face. Excessive outdent can clip the quote at a page edge.|Optically align an opening quote with the prose edge. Check the first letter against the rule and preserve the quote.
`);
add('Japanese typesetting','japan','vertical rubyGuide jpLayout','How do the columns and small characters read?',
 'The W3C explains vertical writing, sideways Latin runs, upright number combinations and ruby annotations. Echo Bay uses Japanese festival labels to compare these decisions. It uses a Japanese font on your device. The small reading for 港 is みなと, meaning harbor.',
 'Read the vertical version from the top of the rightmost column. Check Latin letters, the two date digits and the clearance around a reading.',`
vertical-type|Vertical text orientation|orientation=1 jpSize jpGap|Vertical lines run top to bottom here and advance leftward. Mixed orientation keeps Japanese characters upright and turns Latin runs.|Find ECHO and compare its direction with 音楽. Adjust the space between columns.|Rotating an entire label also turns glyphs that normally stay upright. A language review and a suitable font still matter.|Set Japanese display text in vertical right-to-left columns. Verify the Latin name and reading order with a native reader.
tate-chu-yoko|Tate-chu-yoko numerals|combine jpSize jpGap|Two digits can sit horizontally inside one upright cell in a vertical date. That shortens the date without turning the reader’s head.|Look for 18 before the day marker 日. Toggle the pair and compare the position of the next character.|Long runs will be squeezed. Restrict the treatment to short groups that remain readable at the intended size.|Combine the two date digits into one vertical cell and keep the other text in normal mixed orientation. Verify the result at label size.
ruby|Ruby annotations|ruby rubySize jpGap|A small reading sits beside a base character. The relationship survives reflow because the markup links the two.|Watch the red みなと beside 港. Try the opposite side and reduce the distance between columns.|Very small readings or dense lines can become illegible. Pronunciation, grouping and placement depend on the language.|Attach a pronunciation with ruby and rt markup. Test over and under positions for collisions at the smallest size.
`);
add('Print separations','press','halftone trapping overprint','What is actually on each plate?',
 'Adobe describes screen frequency, trapping and overprint. This enlarged illustration uses circular dots and a two-ink multiply preview. The red shape moves independently of the opening in the teal plate. The distances are specimen pixels, with no press profile, absorbency or dot gain.',
 'Inspect each plate. Switch to both and displace the red plate to find exposed paper or an overlap.',`
halftone-screen|Halftone screen|screen coverage screenTurn|A grid of small dots creates a lighter apparent tone. Changing the spacing also changes the dot radius here so the nominal ink area stays fixed.|Compare the dot field with the solid swatch on the right. Step back, then rotate the screen.|Display pixels can introduce patterns of their own. Screen spacing here is illustrative and cannot specify a press frequency.|Generate a halftone proof with constant fractional ink area. Verify spacing, dot size and angle at two magnifications.
trap-ink|Trapping adjoining inks|trap drift viewPlate|A slightly smaller hole in the lower ink lets red overlap its edge. That overlap can close a paper-colored seam if a plate shifts.|At a seven-pixel shift, increase overlap from zero past seven. Inspect the shrinking hole in the teal plate.|Too much overlap creates a dark rim. Ask the printer for tolerances and which color should spread.|Preview a two-plate trap with controlled misalignment. Find the smallest overlap that closes the seam on both sides.
overprint|Knockout and overprint|printing drift viewPlate|A knockout leaves a hole for the red shape. Overprinting keeps teal underneath, so the inks mix where they coincide.|Check teal only for a hole. Return to both and compare the center color and the edge at the same shift.|Real inks vary in opacity. A screen multiply blend is a teaching preview and cannot predict final color.|Show both ink separations for knockout and overprint. Keep plate positions fixed while verifying the shared area.
`);

const fonts=['Bay, sans-serif','Georgia, serif','Courier New, monospace','Arial, sans-serif'];
const palettes=[['#f7e9c9','#16303a','#f3502e'],['#182d40','#fff3ce','#ffa13e'],['#d7e7ec','#14365f','#2973cc'],['#f5f4ed','#121318','#999892'],['#cbdebb','#432344','#ac5346']];
const defaults=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f[3]]));
function render(item,v,uid){
 if(item.proof)return item.proof(item,v,uid);
 const o={...defaults},id=item.id;
 item.keys.forEach((k,i)=>o[k]=v[i]);
 const [paper,ink,accent]=palettes[o.palette],fg=id==='contrast'?'rgb('+[o.tone,o.tone,o.tone].join(',')+')':ink;
 const axis=item.keys.filter(k=>k.length===4&&/^(wght|wdth|opsz|slnt|[A-Z]{4})$/.test(k)).map(k=>"'"+k+"' "+o[k]).join(',');
 const type='font-family:'+fonts[o.family]+';font-weight:'+o.wght+';font-optical-sizing:none;font-variation-settings:'+(axis||'normal')+';letter-spacing:'+o.track/1000+'em';
 const text=(x,y,n,s,style='',color=fg)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" style="'+style+'" fill="'+color+'">'+s+'</text>';
 const line=(x,y,X,Y,w=1,color=fg,dash='')=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 const small='letter-spacing:2px;font-weight:650',footer=text(45,548,19,'ECHO BAY    /    TYPE LAB',small)+text(750,548,19,'EB—07','text-anchor:end');
 let content='';
 if(item.scene==='proof'){
   const quote=id==='hanging-quotes',soft=id==='soft-hyphens';
   const copy=quote?'“Echo Bay belongs to us,” says Jo.':soft?'A night of im&shy;prov&shy;i&shy;sa&shy;tion at the pier.':'Doors open on 18 July, 500 m from the quay.';
   const sample=live=>{
     const block=live&&id==='nonbreaking'&&o.nobreak?copy.replace('18 July','18&nbsp;July').replace('500 m','500&nbsp;m'):copy;
     const css='width:'+o.proofwidth/8+'cqw;font-size:'+o.proofsize/8+'cqw;line-height:1.13;hyphens:'+(live&&o.allowBreak?'manual':'none')+';text-indent:'+(live&&quote?-o.hang/100:0)+'em;';
     return '<section style="height:25cqw"><b style="color:#a43620;font-size:2cqw;letter-spacing:.14em">'+(live?'LIVE SETTING':'REFERENCE')+'</b><div style="border-inline:1px dashed #bb5c45;margin-top:1.3cqw;'+css+'" lang="en">'+block+'</div></section>';
   };
   return '<div class="eb-paper"><div class="eb-label">ECHO BAY / '+item.title+'</div><div style="margin:3cqw 0 0 4cqw">'+sample(false)+sample(true)+'</div></div>';
 }
 if(item.scene==='japan'){
   const jp=(live)=>{
     const ruby=id==='ruby'&&live&&o.ruby;
     const size=id==='ruby'?32:o.jpSize;
     const css='writing-mode:vertical-rl; height:46cqw;line-height:'+o.jpGap/100+';font-size:'+size/8+'cqw;font-family:"Yu Gothic","Noto Sans CJK JP",sans-serif;text-orientation:'+(live&&id==='vertical-type'?['mixed','upright','sideways'][o.orientation]:'mixed')+';';
     const port=ruby?'<ruby style="ruby-position:'+(o.ruby===2?'under':'over')+'">港<rt style="color:#a43620;font-size:'+o.rubySize+'%">みなと</rt></ruby>':'港';
     const digits='<span style="color:#a43620;text-combine-upright:'+(id==='tate-chu-yoko'&&live&&o.combine?'all':'none')+'">18</span>';
     return '<section style="width:49%;display:grid;justify-items:center;gap:2cqw"><b style="font-size:2cqw;letter-spacing:.14em">'+(live?'LIVE SETTING':'REFERENCE')+'</b><div lang="ja" style="'+css+'">ECHO BAY<br>'+port+'の音楽祭<br>七月'+digits+'日</div></section>';
   };
   return '<div class="eb-paper"><div class="eb-label">ECHO BAY / Harbor music festival · July 18</div><div style="display:flex;margin-top:3cqw">'+jp(false)+jp(true)+'</div></div>';
 }
 if(item.scene==='press'){
   content=text(45,60,24,item.title,small)+line(45,84,755,84,2);
   if(id==='halftone-screen'){
     const d=o.screen,r=d*Math.sqrt(o.coverage/100/Math.PI);
     content+='<defs><pattern id="'+uid+'-dots" width="'+d+'" height="'+d+'" patternTransform="rotate('+o.screenTurn+')" patternUnits="userSpaceOnUse"><circle cx="'+d/2+'" cy="'+d/2+'" r="'+r+'" fill="'+ink+'"/></pattern></defs>'+
       rect(45,120,500,350,'url(#'+uid+'-dots)')+'<g opacity="'+o.coverage/100+'">'+rect(565,120,190,350,ink)+'</g>'+
       text(45,518,19,'DOTS   /   '+o.screen+' px pitch    ·    '+o.screenTurn+'°',small)+text(565,518,19,o.coverage+'% TINT',small);
   }else{
     const clear=id==='overprint'&&o.printing,cutout=118-(id==='trap-ink'?o.trap:0);
     const hole='M'+(400-cutout)+' 295a'+cutout+' '+cutout+' 0 1 0 '+cutout*2+' 0a'+cutout+' '+cutout+' 0 1 0 '+(-cutout*2)+' 0Z';
     content+='<g style="isolation:isolate">'+(o.viewPlate!==2?'<path fill="#239b9b" fill-rule="evenodd" d="M45 115H755V475H45Z'+(clear?'':hole)+'"/>':'')+
       (o.viewPlate!==1?'<circle cx="'+(400+o.drift)+'" cy="295" r="118" fill="#ee543a" style="mix-blend-mode:multiply"/>':'')+'</g>'+
       text(45,523,20,['BOTH INKS','TEAL PLATE','RED PLATE'][o.viewPlate],small)+text(755,523,20,clear?'OVERPRINT':id==='trap-ink'?'TRAP   /   '+o.trap+' px':'KNOCKOUT','text-anchor:end');
   }
 }else if(item.scene==='poster'){
   const m=o.margin,x=585+o.offset,y=270,r=o.disc,reg=id==='registration';
   const image='<g opacity="'+(id==='blending'?o.alpha/100:1)+'" style="mix-blend-mode:'+['normal','multiply','screen','difference'][o.blend]+'">'+
     (o.mark===0?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+accent+'"/>':'<g transform="rotate('+(o.mark===1?45:0)+' '+x+' '+y+')">'+rect(x-r*.85,y-r*.85,1.7*r,1.7*r,accent)+'</g>')+
     Array.from({length:o.copies},(_,i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r+i*o.rhythm)+'" stroke="'+accent+'" stroke-width="4" fill="none"/>').join('')+
     Array.from({length:6},(_,i)=>line(x-r-75,310+i*16,x+r+60,310+i*16,6+i*1.5,paper)).join('')+'</g>';
   const title=(dx,color)=>'<g transform="translate('+dx+' '+dx+') rotate('+o.tilt+' '+m+' 280)" style="font-kerning:normal">'+
     [ ['ECHO','BAY'],['Echo','Bay'],['echo','bay'] ][o.case].map((word,i)=>text(m,252+i*o.lines,o.heading,word,type+(id==='outline'?';stroke:'+fg+';stroke-width:'+o.stroke:''),id==='outline'?'none':color)).join('')+'</g>';
   const letters=(reg?'<g opacity="'+o.alpha/100+'">'+title(o.ghost,accent)+'</g>':'')+title(0,fg);
   content=(id==='layers'&&o.layer||id==='blending'?letters+image:image+letters)+
     text(m,57,20,'SOUND FESTIVAL',small)+text(800-m,57,20,'07  /  12','text-anchor:end;'+small)+line(m,79,800-m,79,o.rule)+
     line(m,455,800-m,455,o.rule)+text(m,504,o.detail,'PIER 04   /   18 JULY','font-family:'+fonts[o.face2]+';font-weight:600')+
     text(m,544,18,'DOORS  19.00      •      NORTH HARBOUR',small);
   if(id==='grid'&&o.guide)for(let i=0;i<=o.rail;i++){
     const a=m+(800-2*m)*i/o.rail;
     content+=line(a,20,a,570,1,'#176698','6 5');
   }
   if(id==='bleed'){
     const b=24-o.bleed;
     content+=rect(0,0,800,b,'#c8c0ac')+rect(0,590-b,800,b,'#c8c0ac')+rect(0,0,b,590,'#c8c0ac')+rect(800-b,0,b,590,'#c8c0ac')+
     '<rect x="24" y="24" width="752" height="542" fill="none" stroke="#293939" stroke-width="2" stroke-dasharray="7 6"/><rect x="'+(24+o.trim)+'" y="24" width="752" height="542" stroke="white" stroke-width="4" fill="none"/>';
   }
 }else if(item.scene==='sample'){
   const sample=['counter','stem','stress'].includes(id)?'HOe':id==='figures'?'H82':item.group==='Letter anatomy'?'Hxbp':'ECHO';
   const scale=o.size;
   const base=item.keys[0],ref={...o,[base]:fields[base][3]};
   if(base==='wght')ref.wght=400;
   if(base==='opsz')ref.opsz=14;
   const reference=type.replace("'"+base+"' "+o[base],"'"+base+"' "+ref[base]).replace('font-weight:'+o.wght,'font-weight:'+ref.wght);
   content=text(45,60,21,item.title,small)+line(45,85,755,85,2)+text(45,119,18,'REFERENCE    /    '+base+' '+ref[base],small)+text(45,230,scale,sample,reference)+
    line(45,278,755,278)+text(45,315,18,'LIVE    /    '+base+' '+v[0],small)+
    line(45,460,760,460,2,accent)+line(45,460-scale*.514,755,460-scale*.514,1,ink,'5 7')+
    line(45,460-scale*.712,755,460-scale*.712,1,ink,'5 7')+line(390,128,390,500,1,accent,'6 4')+
    text(45,460,scale,sample,type)+footer;
 }else if(item.scene==='spacing'){
   const word='WAVE FM';
   content=text(45,60,22,item.title,small)+line(45,84,755,84,2)+text(45,144,18,'REFERENCE    /    NO ADDED SPACE',small)+
   text(40,255,o.size,word,'font-optical-sizing:none;font-weight:'+o.wght)+line(45,307,755,307)+text(45,354,18,'LIVE    /    MANUAL ADJUSTMENTS',small)+
   line(40,475,755,475,2,accent)+text(40,475,o.size,'WA<tspan dx="'+(o.size*o.pair/1000)+'" dy="'+(-o.shift)+'">V</tspan><tspan dy="'+o.shift+'">E FM</tspan>',type+';word-spacing:'+o.word+'px')+footer;
 }else{
   const width=690*o.measure/100,headline=id==='wrap';
   const css='width:'+width/8+'cqw;font-family:'+fonts[o.face2]+';font-size:'+o.body/8+'cqw;line-height:'+o.leading/100+';text-align:'+['left','center','right','justify'][o.align]+';column-count:'+(item.keys.includes('flow')?o.flow+1:1)+';column-gap:'+o.gutter/8+'cqw;';
   return '<div class="eb-paper"><div class="eb-label">ECHO BAY &nbsp; / &nbsp; FIELD NOTES &nbsp; — &nbsp; 07</div><div class="eb-head" style="width:'+width/8+'cqw;text-wrap:'+['wrap','balance','pretty'][o.wrap]+';font-size:'+(headline?o.body*.21:5.7)+'cqw">'+(headline?'A small island with room for an entire orchestra':'After the last ferry')+'</div><div style="'+css+(id==='baseline'?'background:repeating-linear-gradient(transparent 0 '+(o.base-1)/8+'cqw,#cf6a54 '+(o.base-1)/8+'cqw '+o.base/8+'cqw)':'')+'">'+
   (id==='drop-cap'?'<span style="float:left;font-size:'+o.drop/8+'cqw;line-height:.9;color:#ae3824;padding-right:1cqw">T</span>he':'The')+
   ' last ferry leaves just before the bells. Across the bay, a line of lanterns marks the path to the old pier. A brass band is warming up in the boat shed.<div style="margin-top:'+o.gap/8+'cqw;text-indent:'+o.indent/8+'cqw">At dusk, the tide turns. Music carries over the water and the lamps begin to sway. By midnight the whole harbour is singing.</div></div></div>';
 }
 return '<svg viewBox="0 0 800 590" role="img" aria-label="Echo Bay · '+item.title+'" style="background:'+paper+'">'+content+'</svg>';
}
function mount(root){
 const board=document.createElement('div');board.className='eb-board';root.append(board);
 return {set(item,v){board.innerHTML=render(item,v,root.id||"type")},draw(){},reset(){}};
}
window.guide={items,studies,sources,mount,title:'Typography & graphic design',noun:'studies',
 description:'A print studio for an imaginary music festival. Live poster, type specimens and editorial page.',
 intro:'Study the same Echo Bay festival identity at three scales. The variable face is Roboto Flex. Serif, mono and Arial examples use fonts on your device. Distances are specimen units. Extreme settings intentionally expose collisions and clipping.',
 pairs:[
 ['soft-hyphens','nonbreaking','Allow or prevent a break?','Narrow both blocks. Follow the marked word and the date.'],
 ['vertical-type','tate-chu-yoko','A run or a cell?','Check the English name, then the short date.'],
 ['trap-ink','overprint','Overlap the edge or the whole area?','Inspect each teal plate alone. Then compare the combined inks.'],
 ['weight','grade','Weight or grade?','Compare the right edge while you darken the letters.'],
 ['x-height','ascender','Body or stem?','Compare the top of x with the top of b.'],
 ['kerning','tracking','One gap or the whole run?','Check AV and the last M separately.'],
 ['measure','leading','Measure or leading?','Compare words per line with distance between lines.'],
 ['paragraphs','indent','Gap or indent?','Look at the second paragraph opening.'],
 ['hierarchy','families','Family change','Keep the words fixed and inspect their terminals.'],
 ['balance','crop','Fit or crop?','Watch how much of the sun you can see.'],
 ['outline','registration','Contour or offset?','Compare the double edges inside the letters.']
 ]};
})();
