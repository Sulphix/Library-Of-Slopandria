// Flex sizing, distribution and wrapping each have their own measured fixture.
(() => {
  const {study,css,spec,px,widths}=window.guide.shop;
  const flex=spec('Resolving flexible lengths','css-flexbox-1/#resolve-flexible-lengths');
  const axes=spec('Alignment and axes','css-flexbox-1/#alignment');
  const mold=(count)=>Array.from({length:count},(_,i)=>`<div>${String.fromCharCode(65+i)}</div>`).join('');
  const bars=`& .shelf{display:flex;gap:8px;outline:1px dashed #7e9c8b}
    & .shelf>div{min-width:0;display:grid;place-items:center;min-height:56px;background:#14574c;color:#fff;font:650 17px/1.3 system-ui;border-radius:4px}
    & .shelf>div:nth-child(3n+2){background:#f0c48d;color:#4a361d}
    & .shelf>div:nth-child(3n){background:#5b4e83}`;
  const rail=(count,title,extra='')=>`<div class="desk"><div class="sample-title">${title}</div><div class="shelf stripe">${mold(count)}</div>${extra}</div>`;
  const grow=[['1','1'],['1','2'],['1','1'],['0.25','0.25']];
  const growth=(m)=>grow[m].map((n,i)=>n+' 1 '+(m===2?0:(i?184:92))+'px');
  study({
    group:'Growing flex items',question:'Why do two items with the same flex grow value stay different widths?',start:'flex-auto-grow',
    controls:['Row width/360 700 10/ px','Gap/0 36 2/ px'],defaults:[540,12],
    links:[flex,css('Growth factor','flex-grow'),css('Starting size','flex-basis')],
    heading:'The number distributes extra room',
    evidence:'The first two layouts begin with bases of 92 and 184 px. After subtracting the gap and both bases, flex grow allocates the remaining width. Zero bases make the entire width after the gap available for sharing. A grow sum below one can leave some free space unused. The labels here have no minimum width, padding or border.',
    experiment:'At 540 px with a 12 px gap there are 252 px left after the starting widths. Equal growth adds 126 px to each. Switch to zero bases and check the new widths. Then compare a total growth factor of one half.',
    rows:[
      ['flex-auto-grow','Equal growth','Equal growth factors add the same amount to each starting width. The original size difference remains.','Unequal bases can defeat a request for identical card sizes.','B begins 92 px wider. Resize the row and see whether the difference changes.','Give each item equal growth from its intended base. Hold the gap fixed. Verify that both gain the same width when the parent expands.'],
      ['weighted-growth','Weighted growth','A double factor gives B twice as much of the extra room as A. The final ratio also depends on the bases.','A maximum size can freeze a growing item and send the rest elsewhere.','Compare the gains above 92 and 184 px as the row gets wider.','Allocate free space in a one-to-two ratio. Preserve the starting widths. Measure gains after removing the gap and test at a maximum-width boundary.'],
      ['zero-basis','Zero flex basis','Starting at zero lets equal factors divide all available room evenly.','A content minimum, unequal padding or a fixed constraint can prevent equal visible boxes.','The two measured widths now agree. Compare the same row with Equal growth.','Give both panels a zero flex basis and equal growth. Keep readable inner padding. Measure widths with a long title and define how the text reflows.'],
      ['partial-growth','Partial growth','Two factors of one quarter consume half the extra room. The other half stays free in this row.','Normalizing every pair of factors to a ratio would incorrectly predict a full row.','Look at the striped area left after B. Compare it with half the free room.','Allow the two items to take only a quarter each of positive free space. Preserve both bases. Check how much room remains for alignment.']
    ],
    recipe:([m,w,d])=>`.row { display: flex; width: ${w}px; gap: ${d}px; }
.a { flex: ${growth(m)[0]}; }
.b { flex: ${growth(m)[1]}; }`,
    page([m,w,d]){
      const [a,b]=growth(m);
      return {w:w+36,html:rail(2,'SHELF WIDTHS',`<p class="shop-tip">Starting widths · ${m===2?'0 and 0':'92 and 184'} px</p>`),
        css:bars+`& .shelf{gap:${d}px}& .shelf>div:first-child{flex:${a}}& .shelf>div:last-child{flex:${b}}`,
        mount:({all,report})=>()=>{const nodes=all('.shelf>div');
          report('Width A + B · '+widths(nodes),'Gap '+px(d),'Unused '+px(Math.round(w-d-nodes.reduce((s,n)=>s+parseFloat(getComputedStyle(n).width),0))))}
      };
    }
  });
  const shares=[[1,1],[.5,1],[1,0],[1,1]];
  const shrink=([m,b,d])=>{
    const a=2*b,size=a+b-d;
    return {a,b,size,sa:shares[m][0],sb:shares[m][1],minimum:m===3?a-18:0};
  };
  study({
    group:'Shrinking flex items',question:'Which side of the toolbar loses space first?',start:'scaled-shrink',
    controls:['Base B/120 180 10/ px/A always starts twice as wide.','Shortfall/24 132 6/ px'],defaults:[150,90],
    links:[flex,css('Shrink factor','flex-shrink'),css('Minimum width','min-width')],
    heading:'Divide a deficit using scaled factors',
    evidence:'A shrink factor is multiplied by the inner flex base size. Here A starts twice as wide, so matching factors normally take twice the width from A. A minimum can stop one participant early and leave its neighbor to absorb more of the deficit. The shortfall excludes the 8 px gap. The readout rounds the browser’s measured widths.',
    experiment:'At 300 and 150 px with 90 px missing, equal factors lose 60 and 30 px. Halve the first factor to lose 45 px each. Enable the floor on A and identify which item now gives up 72 px.',
    rows:[
      ['scaled-shrink','Scaled shrink','The larger flex base carries more of the deficit when both shrink factors match.','Automatic minimum content sizes can interrupt that proportional split.','A loses twice the width lost by B.','Use matching shrink factors on different bases. Preserve the gap and test the actual amount each panel loses before and after a content minimum is reached.'],
      ['balanced-shrink','Equal pixel loss','Halving A’s factor offsets its double starting width. The two scaled values match and the losses agree.','The balance changes when the ratio of starting widths changes.','Compare A and B loss at two shortfalls.','Balance the scaled shrink factors for these two known bases. Preserve their starting ratio and check equal absolute losses at two narrow sizes.'],
      ['no-shrink','Protected end item','A zero shrink factor leaves B at its base size. A absorbs the entire shortfall here.','Protecting too many controls can squeeze the only remaining text field out of view.','B remains at its starting width as the deficit grows.','Protect the end action with zero shrink. Preserve its label. Test the smallest host and change layout before the flexible field becomes unusable.'],
      ['shrink-floor','Minimum while shrinking','A lower size bound stops A after an 18 px loss. Remaining demand moves to B.','A second minimum can leave the row wider than its parent.','Find the point where A stops giving up space.','Set a minimum on the important panel. Preserve flexible sizing above it and measure when the neighbor starts carrying the leftover deficit.']
    ],
    recipe:v=>{const {a,b,size,sa,sb,minimum}=shrink(v);return `.row { display: flex; width: ${size+8}px; gap: 8px; }
.a { flex: 0 ${sa} ${a}px; min-width: ${minimum}px; }
.b { flex: 0 ${sb} ${b}px; min-width: 0; }`},
    page(v){
      const {a,b,size,sa,sb,minimum}=shrink(v);
      return {w:Math.max(390,a+b+44),html:`<div class="desk">
        <div class="sample-title">BEFORE · ${a} + ${b} px</div><div class="shelf original">${mold(2)}</div>
        <div class="sample-title" style="margin-top:20px">AFTER · ${v[2]} px LESS</div><div class="shelf smaller stripe">${mold(2)}</div></div>`,
        css:bars+`& .original{width:${a+b+8}px;opacity:.76}
          & .original>div:first-child{width:${a}px}& .original>div:last-child{width:${b}px}
          & .smaller{width:${size+8}px}
          & .smaller>div:first-child{flex:0 ${sa} ${a}px;min-width:${minimum}px}
          & .smaller>div:last-child{flex:0 ${sb} ${b}px}`,
        mount:({all,report})=>()=>{const nodes=all('.smaller>div');
          report('Final '+widths(nodes),'A lost '+px(a-nodes[0].offsetWidth),'B lost '+px(b-nodes[1].offsetWidth))}
      };
    }
  });
  const dist=['space-between','space-around','space-evenly','flex-start'];
  study({
    group:'Space between controls',question:'How can I push just the last action to the right?',
    controls:['Row width/320 660 10/ px','Buttons/2 4'],defaults:[470,3],
    links:[spec('Automatic margins in flex rows','css-flexbox-1/#auto-margins'),css('Alignment along the line','justify-content')],
    heading:'Choose where the spare room goes',
    evidence:'The controls do not grow, so free space is available after sizing. Justification distributes that remainder across the entire line. An automatic margin can instead absorb it at a single boundary before justification. This study uses no fixed gap, making the distribution visible. Real controls generally need minimum separation.',
    experiment:'Use three buttons. Compare the measured leading space to the first interior gap in each mode. Add a fourth button and look for the one mode that preserves a group on the left.',
    rows:[
      ['space-between','Space between','The first and last controls reach the ends of the line. Interior gaps divide the remaining width.','With only one item there are no gaps and it stays at the start.','A and the last control touch the ends of the stripe.','Distribute controls with space-between. Preserve source order. Test one, two and four controls and define a minimum gap for crowded rows.'],
      ['space-around','Space around','Each item receives equal room on each side. Neighboring contributions combine to make a double interior gap.','The outer margins will appear smaller than the interior gaps.','Compare space before A with the gap to B.','Use space-around on the action strip. Preserve button sizes. Confirm the outer spacing is about half an interior gap before any fixed gap is added.'],
      ['space-evenly','Space evenly','Both edges and all interior gaps share equally in the remaining width.','A separate gap adds extra interior distance and breaks the equal-spacing appearance.','Read the two measured distances. They agree within rounding.','Apply space-evenly to equalize the two end spaces with the inner ones. Preserve button widths and verify the result with multiple counts.'],
      ['flex-auto-margin','Auto margin split','An automatic start margin on the last item takes the spare width at that boundary, leaving earlier items together.','Once all available width is consumed there is no free room for the margin.','A and B remain adjacent with three or more controls.','Push the final action to the inline end with an auto margin. Keep related controls together, preserve focus order and test tight widths and right-to-left flow.']
    ],
    recipe:([m])=>`.row { display: flex; justify-content: ${dist[m]}; }`+(m===3?'\n.row > :last-child { margin-inline-start: auto; }':''),
    page([m,w,count]){
      return {w:w+36,html:rail(count,'AVAILABLE SPACE'),
        css:bars+`& .shelf{position:relative;gap:0;justify-content:${dist[m]}}
          & .shelf>div{flex:0 0 56px}
          & .shelf>div:last-child{margin-inline-start:${m===3?'auto':'0'}}`,
        mount:({all,report})=>()=>{const els=all('.shelf>div'),x=els.map(e=>e.offsetLeft);
          report('Before A '+px(x[0]),'First gap '+px(x[1]-x[0]-56),'Last gap '+px(x.at(-1)-x.at(-2)-56),'After last '+px(w-x.at(-1)-56))}
      };
    }
  });

  const cross=['center','baseline','stretch','flex-end'];
  study({
    group:'Matching different heights',question:'How do I make a small unit line up with a large price?',start:'flex-baseline',
    controls:['Price type/28 62 2/ px','Row height/100 180 5/ px'],defaults:[48,130],
    links:[spec('Aligning baselines','css-align-3/#baseline-alignment'),css('Cross-axis alignment','align-items')],
    heading:'Match a text baseline or the edges of a box',
    evidence:'Each pale box includes the text line and some padding. A short orange tick marks the first text baseline using an empty inline block with a bottom border. Center and end position whole boxes. Baseline uses the line inside each one. Stretch can enlarge a box with an automatic cross size.',
    experiment:'Compare the orange ticks at 48 px and 60 px. Switch from Center boxes to Text baseline. Increase row height with Stretch boxes active and check the measured item heights.',
    rows:[
      ['flex-center','Center boxes','Aligning two box centers keeps their surrounding space balanced even when they have different heights.','The text inside them can look uneven because its baselines differ.','Read the height of the stripe above and below each box.','Center these control boxes across the row. Preserve their intrinsic heights. Compare their outside edges and text baselines at two font sizes.'],
      ['flex-baseline','Text baseline','A shared first baseline puts the small unit on the same writing line as the large amount.','Icons or nested layouts can contribute unexpected or synthesized baselines.','The two orange marks should sit on one horizontal line.','Baseline-align the price and its unit. Keep font sizes distinct. Verify the baseline with tall digits, wrapped labels and fallback fonts.'],
      ['flex-stretch','Stretch boxes','Automatic cross sizes can stretch to fill the row. The text keeps its own line metrics inside.','A definite item height or a size limit can prevent the stretch.','The pale boxes match the stripe height while the orange baselines differ.','Stretch the backgrounds to equal heights. Keep type values independent and check content with a longer label and a fixed-height neighbor.'],
      ['flex-end','Bottom edges','In this horizontal row, cross-end alignment brings the lower box edges together.','Differences in padding or descender space can still leave the letters uneven.','Compare the bottoms of both boxes with their orange markers.','Align the control boxes to the end of the cross axis. Preserve their own heights. Check whether text alignment needs a baseline instead.']
    ],
    recipe:([m])=>`.price { display: flex; align-items: ${cross[m]}; }`,
    page([m,size,h]){
      return {w:412,html:`<div class="desk"><div class="sample-title">SMALL BOWL · 03</div><div class="cost stripe"><div>$32<i></i></div><div>each<i></i></div></div></div>`,
        css:`& .cost{display:flex;position:relative;align-items:${cross[m]};height:${h}px;gap:6px;justify-content:center;outline:1px dashed #7e9c8b}
          & .cost div{font:600 16px/1.1 Georgia,serif;padding:10px 12px;background:#ffe0b0;color:#452816}
          & .cost div:first-child{font-size:${size}px}
          & .cost i{display:inline-block;width:21px;border-bottom:3px solid #aa3717;margin-left:4px}`,
        mount:({all,report})=>()=>{const [a,b]=all('.cost i');
          report('Baseline difference '+px(Math.abs(a.offsetTop-b.offsetTop)),'Box heights '+all('.cost div').map(e=>e.offsetHeight).join(' / ')+' px')}
      };
    }
  });
  const wrapping=['nowrap','wrap','wrap-reverse'];
  study({
    group:'Line wrapping',question:'Why does a new row appear above the first one?',
    controls:['Row width/260 680 10/ px','Tile width/62 130 2/ px','Items/4 9'],defaults:[360,94,6],
    links:[css('Flex lines','flex-wrap'),spec('Line stacking','css-flexbox-1/#flex-wrap-property')],
    heading:'Wrap the line without changing the order inside it',
    evidence:'A row with nowrap keeps a single line. This study prevents the tiles from shrinking so the spill is visible in the local scroller. Wrap creates new lines in the cross direction. Wrap-reverse flips the direction in which those lines stack. A through F retain their underlying sequence.',
    experiment:'Start with six tiles at 360 px. Use the horizontal scroller in One line. Compare where A begins with normal and reversed wrapping. Widen the lane until all the tiles fit.',
    rows:[
      ['flex-nowrap','One line','All items stay together on the same line. Fixed tile widths can make that line wider than its container.','Hidden overflow can make the last actions unreachable.','Scroll the strip to find F at the default count.','Keep the strip on one line. Preserve item widths and give overflow a reachable local scroller. Verify the first and last item with touch and keyboard.'],
      ['flex-wrap','Wrap rows','A tile that no longer fits starts another line. Each new line can negotiate its own space.','Columns on different lines need not match when items grow independently.','Narrow the strip and watch the fifth item move onto the third line.','Wrap independent tiles to new lines. Keep their source order. Check one pixel before a wrap and compare the last row with the rest.'],
      ['wrap-reverse','Reversed lines','The cross direction flips so a later line can appear above an earlier one. Order within each line is unchanged.','Visual row order can conflict with reading or keyboard order.','Look at A on the lower line and read across it.','Reverse the visual stacking only for a nonsequential display. Preserve the underlying order. Verify that keyboard or reading sequence remains meaningful.']
    ],
    recipe:([m,w,n])=>`.strip { display: flex; flex-wrap: ${wrapping[m]}; overflow-x: auto; gap: 8px; }\n.strip > * { flex: 0 0 ${n}px; }`,
    page([m,w,n,count]){
      return {w:w+36,html:rail(count,'TILE ORDER').replace('class="shelf stripe"','class="shelf stripe" tabindex="0" role="region" aria-label="Tile strip"'),
        css:bars+`& .shelf{flex-wrap:${wrapping[m]};overflow:auto}
          & .shelf>div{flex:0 0 ${n}px}`,
        mount:({find,all,report})=>()=>{const shelf=find('.shelf'),nodes=all('.shelf>div');
          report('Lines '+new Set(nodes.map(el=>el.offsetTop)).size,'Spill '+px(shelf.scrollWidth-shelf.clientWidth),'Top row starts at '+nodes.slice().sort((a,b)=>a.offsetTop-b.offsetTop)[0].textContent)}
      };
    }
  });
  const rows=['flex-start','space-between','space-evenly','stretch'];
  study({
    group:'Space between lines',question:'Why does aligning each card still leave all rows at the top?',
    controls:['Panel height/220 360 10/ px','Tiles/4 6','Minimum gap/4 20 2/ px'],defaults:[260,6,8],
    links:[axes,css('Distribution across lines','align-content')],
    heading:'Separate the placement of lines from the placement of items',
    evidence:'Each row holds two fixed-width tiles, so there are always at least two flex lines. Align-content distributes unused cross-axis room among lines. Align-items works within a line. The gaps here set a minimum distance. Any space distributed between the lines adds to those gaps.',
    experiment:'Select four tiles. Compare the first line’s top offset and the gap under it in each mode. Stretch increases line heights, so the tiles stretch as well with automatic heights and stretch alignment.',
    rows:[
      ['pack-lines','Packed lines','The lines sit together at the start of the panel. Unused height remains below them.','Increasing panel height alone will not make the rows take equal shares of the panel.','Look for the unoccupied stripe at the bottom.','Pack wrapped rows at the start of their container. Keep a minimum gap. Verify the final row and bottom space in a tall panel.'],
      ['spread-lines','Space between lines','Spare height goes between the lines. The first and last lines touch the panel edges.','Two lines can end up very far apart in a tall container.','Add another row and notice the interior space shrink.','Distribute free height between lines. Keep the minimum gap and test a sparse and a dense collection.'],
      ['pad-lines','Evenly spaced lines','Equal portions of the spare height sit above, between and below the lines. Existing gaps still separate the rows.','An extra row gap makes the total middle distance larger than the outer insets.','Compare the top offset to the measured first gap after subtracting the minimum.','Use even distribution across flex lines. Preserve required row gaps. Measure the extra amount inside and at the edges.'],
      ['stretch-lines','Stretched lines','The lines grow to consume unused height. Their automatically sized tiles can stretch with them.','A fixed tile height can hide the increase in line size.','Read the first tile height while increasing the panel height.','Stretch wrapped lines and their flexible items. Preserve content minimums. Check whether the background fills the row while a larger label remains visible.']
    ],
    recipe:([m,h,,d])=>`.panel {
  display: flex;
  flex-wrap: wrap;
  height: ${h}px; gap: ${d}px;
  align-content: ${rows[m]};
  align-items: stretch;
}`,
    page([m,h,count,d]){
      return {w:374,html:rail(count,'ROW DISTRIBUTION'),
        css:bars+`& .shelf{position:relative;flex-wrap:wrap;gap:${d}px;align-content:${rows[m]};height:${h}px}
          & .shelf>div{flex:0 0 calc((100% - ${d}px)/2);min-height:44px}`,
        mount:({all,report})=>()=>{const [a,,c]=all('.shelf>div');report('Top '+px(a.offsetTop),'First row '+px(a.offsetHeight),'Gap below '+px(c.offsetTop-a.offsetTop-a.offsetHeight))}
      };
    }
  });
})();
