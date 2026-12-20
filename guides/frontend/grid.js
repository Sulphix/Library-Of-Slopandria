// Use CSS Grid's real track algorithm, including intrinsic limits and implicit tracks.
(() => {
  const {study,css,spec,mdn,thumb,px}=window.guide.shop;
  const fractions=spec('Flexible grid tracks','css-grid-2/#fr-unit');
  const template=css('Track sizing functions','grid-template-columns');
  const sheet=(count)=>Array.from({length:count},(_,i)=>`<div>${['Silt','Mist','Reed','Slate','Dusk','Pearl','Lake','Fern'][i]}</div>`).join('');
  const tiles=`& .tiles{display:grid;gap:12px;outline:1px dashed #7b8b82}
    & .tiles>div{background:#216456;color:white;border-radius:4px;padding:14px 12px;font:600 16px/1.35 system-ui}
    & .tiles>div:nth-child(2n){background:#f0bb81;color:#533117}
    & .tiles>div:nth-child(3n){background:#c9d8c6;color:#18453b}`;
  const cols=['50% 50%','1fr 1fr','1fr 2fr'];
  const tracks=(el)=>getComputedStyle(el).gridTemplateColumns.split(' ').map(n=>Math.round(parseFloat(n))).join(' + ')+' px';
  study({
    group:'Column arithmetic',question:'Why do two 50 percent columns overflow when I add a gap?',start:'fraction-tracks',
    controls:['Grid width/256 660 4/ px','Gap/0 60 2/ px'],defaults:[448,28],
    links:[fractions,template,css('Gutters','gap')],
    heading:'Compute the gutter before dividing remaining space',
    evidence:'Percentage columns both use the same definite container width. Two halves consume all of it before the gutter. Fractional tracks divide the room remaining after fixed costs. These short labels fit their tracks. Wider content can impose its own minimum and change the result.',
    experiment:'At 448 px add a 28 px gutter. Two percentage tracks each take 224 px. Equal fractional tracks take 210 px. Switch to a weighted split and measure the remaining 420 px.',
    rows:[
      ['percent-tracks','Percentage tracks','Each column takes a percentage of the whole grid. A separate gap can push their combined width past the edge.','Subtracting a constant gap in every percentage expression is easy to forget when the layout changes.','Scroll the lane to see how far the second column extends.','Measure the total used by two percentage columns plus the gap. Keep both cards intact. Check a range of gaps and remove unintended overflow.'],
      ['fraction-tracks','Fractional tracks','Two equal fractions share the space left after the fixed gap. The column widths shrink as the gap grows.','Long unbreakable content can impose a larger automatic minimum.','Compare the gap increase with the decrease in each track width.','Split the remaining width into equal fractional columns. Preserve the gutter. Test narrow widths and long content for unexpected minimums.'],
      ['weighted-tracks','Weighted fractions','With these short labels a two-fraction column gets twice the space of a one-fraction column after the gap.','When a track reaches its minimum the visible ratio can change.','Compare the measured widths with each other, then add the gap back.','Allocate the main column twice the flexible share of its neighbor. Keep the gap fixed. Verify actual track widths and define the narrow fallback.']
    ],
    recipe:([m,,d])=>`.tiles { display: grid; grid-template-columns: ${cols[m]}; gap: ${d}px; }`,
    page([m,w,d]){
      return {w:w+36,html:`<div class="desk"><div class="sample-title">ROOM LEFT FOR CONTENT</div><div class="tiles stripe" tabindex="0" role="region" aria-label="Two-column area">${sheet(2)}</div></div>`,
        css:tiles+`& .tiles{grid-template-columns:${cols[m]};gap:${d}px;overflow:auto;padding-block:12px}
          & .tiles>div{min-height:100px;display:grid;align-content:end}`,
        mount:({find,report})=>()=>{const el=find('.tiles');report('Columns '+tracks(el),'Gap '+px(d),'Overflow '+px(el.scrollWidth-el.clientWidth))}
      };
    }
  });
  const colLimit=['min-content','max-content','fit-content(176px)'];
  const fixed=' minmax(0, 1fr)';
  study({
    group:'Label columns',question:'How can the sidebar fit its longest label without taking over the page?',start:'fit-track',
    controls:['Grid width/284 628 4/ px','Longest label/Two words,Pickup window,Full instruction','Label size/14 22/ px'],defaults:[424,1,16],
    links:[template,spec('Track sizes','css-grid-2/#track-sizes')],
    heading:'Share a label width across multiple rows',
    evidence:'The first track is sized using every label. The second can shrink to zero. A fit-content track tries to stay within its argument, bounded by its automatic minimum and maximum content width. A word wider than the suggested cap can still win. The minimum, maximum and cap here all apply to the shared track.',
    experiment:'At 424 px compare the width left for the right column, then select Full instruction. Compare a short label with the cap. Watch the word breaks with larger type.',
    rows:[
      ['minimum-track','Minimum content track','The longest unbreakable part of any label determines the first column’s lower bound. Other words wrap inside it.','Narrow labels can produce very tall rows.','Look at which label forces a minimum width for every row.','Make the label column as narrow as its unbroken words allow. Keep all values aligned. Check row heights with a translated label.'],
      ['maximum-track','Maximum content track','The grid reserves enough width for the widest label without optional wrapping.','A very long label can consume almost the entire grid.','Switch to the longest label and inspect the value column.','Reserve each label’s preferred one-line width in a shared column. Preserve row relationships and test whether the longest label crowds out the values.'],
      ['fit-track','Fit-content track','A preferred maximum lets short labels determine the width but encourages long labels to wrap at a chosen limit.','The track can grow beyond the argument to satisfy a minimum.','Read the measured shared width before and after the long label exceeds 176 px.','Cap the label track with fit-content while keeping the value column flexible. Verify short labels, long phrases and an unbreakable product code.']
    ],
    recipe:([m])=>`.order { display: grid; grid-template-columns: ${colLimit[m]+fixed}; }`,
    page([m,w,n,size]){
      const name=['Pickup time','Pickup date and time at the studio','When you can collect a finished piece after the final firing'][n];
      return {w:w+36,html:`<div class="desk"><div class="sample-title">ORDER SUMMARY</div><div class="order" tabindex="0" role="region" aria-label="Order details"><b>Glaze</b><div>Celadon</div><b>${name}</b><div>Saturday at 2 pm</div><b>Studio</b><div>Riverside</div></div></div>`,
        css:`& .order{display:grid;grid-template-columns:${colLimit[m]+fixed};gap:6px;overflow:auto}
          & .order b{padding:9px 10px;background:#d7e4d7;color:#154d41;font-size:${size}px;overflow-wrap:normal}
          & .order div{background:#f7dfb5;padding:9px 10px;overflow-wrap:break-word;min-width:76px}`,
        mount:({find,report})=>()=>{const el=find('.order');report('Shared columns '+tracks(el),'Grid height '+px(el.offsetHeight),'Spill '+px(el.scrollWidth-el.clientWidth))}
      };
    }
  });
  const nextRow=['auto','minmax(76px, auto)','1fr','56px 86px'];
  study({
    group:'Unplanned grid rows',question:'Why do rows below my template have a different height?',start:'implicit-rows',
    controls:['Inventory/6 8','Description/Label,Short note,Long note'],defaults:[8,2],
    links:[css('Implicit rows','grid-auto-rows'),fractions,spec('Explicit and implicit tracks','css-grid-2/#implicit-grids')],
    heading:'The first row has its own rule',
    evidence:'Only the first row is explicitly sized. Automatic placement creates later rows. Grid-auto-rows supplies their sizing rule and can repeat a list of track sizes. In an auto-height grid, equal flexible implicit rows can grow to fit the tallest contribution. A fixed sequence can force the text to scroll within one card.',
    experiment:'Compare the first row with the rest. The third tile has extra copy. Change it to Label and check which later rows also shrink. In the fixed sequence, scroll the third tile to see the rest of the copy.',
    rows:[
      ['implicit-rows','Automatic implicit rows','New grid rows can take their height from the content they contain. A description expands the row it occupies.','Relying only on the explicit first row can leave later tiles at an unintended height.','Compare row two with row three as the description changes.','Size added rows automatically. Preserve the first row and test both short and long descriptions in later cards.'],
      ['row-floor','Row height floor','A minimum keeps even a short row spacious. The automatic maximum still lets longer content expand the row.','A large floor multiplies whitespace throughout a long result list.','Change to Label and inspect the height of the last row.','Set a minimum row height with automatic expansion. Preserve text visibility. Test a one-line and a wrapped description without clipping.'],
      ['equal-rows','Equal flexible rows','Equal flexible rows in this auto-height grid are sized to accommodate the tallest implicit row.','One verbose item can make every other row needlessly tall.','Follow the bottom row while editing the description in row two.','Give implicit rows equal flexible sizing. Leave the first row independent. Verify that long content expands all flexible rows in this auto-height grid.'],
      ['row-pattern','Repeating row sizes','A list of row sizes repeats as the browser adds implicit rows. The sequence starts after the explicit first row here.','Fixed heights can hide extra content or require an inner scrollbar.','Compare the second and fourth rows and scroll the long tile.','Alternate the heights of added rows. Preserve the explicit opening row. Verify the pattern when new cards arrive and provide an overflow policy.']
    ],
    recipe:([m])=>`.tiles {
  display: grid; grid-template-columns: 1fr 1fr;
  grid-template-rows: 52px;
  grid-auto-rows: ${nextRow[m]};
}`,
    page([m,count,n]){
      const copy=['',' · A copper glaze.',' · Copper breaks to pale blue inside a narrow foot. Each piece carries a shallow hand-cut line near the rim.'][n];
      return {w:512,html:`<div class="desk"><div class="tiles stripe">${sheet(count).replace('Reed</div>',`Reed${copy}</div>`)}</div></div>`,
        css:tiles+`& .tiles{grid-template-columns:1fr 1fr;grid-template-rows:52px;grid-auto-rows:${nextRow[m]};gap:7px}
          & .tiles>div{padding:9px;overflow:auto;font-size:15px}`,
        mount:({find,report})=>()=>{const el=find('.tiles'),tile=find('.tiles>div:nth-child(3)');
          if(tile.scrollHeight>tile.clientHeight){tile.tabIndex=0;tile.setAttribute('role','region');tile.setAttribute('aria-label','Reed details')}
          report('Row heights '+getComputedStyle(el).gridTemplateRows.replaceAll('px','').split(' ').map(n=>Math.round(+n)).join(' / ')+' px','Third tile overflow '+px(tile.scrollHeight-tile.clientHeight))}
      };
    }
  });
  const schemes=['"image" "info" "buy"','"image info" "image buy"','"image info" "buy buy"'];
  study({
    group:'Grid regions',question:'Can I move a purchase button below both columns without moving the HTML?',
    controls:['Grid width/270 650 10/ px','Details/Title,One line,Description'],defaults:[460,2],
    links:[spec('Named areas','css-grid-2/#grid-template-areas-property'),css('Grid area placement','grid-area'),mdn('Grid and accessibility','CSS/Guides/Grid_layout/Accessibility')],
    heading:'Name each region and keep the source order',
    evidence:'Each quoted row in the template names grid cells. A repeated name must form a single rectangle. The image, explanation and action remain in the same source sequence in all three versions. Changing their area sizes leaves the keyboard and reading sequence alone.',
    experiment:'Compare the image and purchase bar in the two side-by-side versions. Make the description longer. Check which region now grows and whether the action remains visible at 270 px.',
    rows:[
      ['single-area-column','Single area column','One named area per row makes the component read down the page. Every piece can use the full width.','An oversized image can push the action far below the title.','Compare the label width with the illustration.','Stack named regions in a single column. Preserve the source sequence. Check how image height affects access to the primary action on a short screen.'],
      ['span-rows','Shared image column','Repeating the image name vertically lets it span the description and action rows.','A long description can stretch the shared image area and change the crop.','Read the image’s lower edge against the bottom of the action.','Let the artwork span both rows beside the description and action. Preserve DOM order. Test one line and several paragraphs at two widths.'],
      ['span-columns','Full-width action','Repeating the action name horizontally reserves a full row across both columns.','A large full-width button can dominate secondary content if repeated on every card.','Compare the action width with the entire top row.','Span the purchase action across both columns. Keep the illustration and title above it. Verify the area map, focus path and long translations.']
    ],
    recipe:([m])=>`.card { display: grid; grid-template-areas: ${schemes[m]}; }
.art { grid-area: image; }
.copy { grid-area: info; }
.action { grid-area: buy; }`,
    page([m,w,n]){
      return {w:w+36,html:`<div class="desk"><div class="board"><div class="art">${thumb}</div><div class="copy"><h3>Quiet forms</h3><p>${['','Clay · $42','Three vessels finished in soft green, rust and ivory. Every shape is thrown by hand.'][n]}</p></div><button aria-pressed="false">Reserve</button></div></div>`,
        css:`& .board{display:grid;grid-template-columns:${m?'minmax(0,2fr) minmax(0,3fr)':'minmax(0,1fr)'};grid-template-areas:${schemes[m]};gap:10px}
          & .art{position:relative;grid-area:image;min-height:${m?'120px':'156px'};overflow:hidden;border-radius:6px}
          & .art img{position:absolute;width:100%;height:100%;object-fit:cover}
          & .copy{grid-area:info;padding:12px;background:#efe2ca;border-radius:6px}
          & .copy p{font-size:15px;margin-top:8px}
          & .copy h3{font-size:22px}
          & .board button{grid-area:buy}
          & .board button[aria-pressed=true]{background:#813c27}`,
        mount:({find,report})=>{
          const btn=find('.board button');
          const show=()=>report('Image height '+px(find('.art').offsetHeight),'Action width '+px(btn.offsetWidth),btn.getAttribute('aria-pressed')==='true'?'Reserved locally':'Available');
          btn.onclick=()=>{btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));show()};
          return show;
        }
      };
    }
  });

  const headers=mdn('Table headers and scope','HTML/Reference/Elements/th');
  const table=`& table{border-spacing:0;border-collapse:separate;width:100%;font-size:15px;text-align:left;line-height:1.35}
    & caption{text-align:left;margin-bottom:12px;color:#175449;font:700 13px/1.4 system-ui;letter-spacing:.07em}
    & th,& td{padding:10px 12px;border-bottom:1px solid #fffaf0;text-align:left;vertical-align:top}
    & th{background:#d6e5dc;font-weight:650;color:#123e36}
    & thead th{background:#14574c;color:white}
    & td{background:#efe2ca;font-variant-numeric:tabular-nums}`;
  study({
    group:'Table sizing',question:'How can I stop one long table entry from moving every column?',
    controls:['Table width/280 620 10/ px','Last item/Short,Two words,Full description'],defaults:[400,2],
    links:[css('Table layout','table-layout'),headers,mdn('Column groups','HTML/Reference/Elements/colgroup')],
    heading:'Let the content or the column plan set the widths',
    evidence:'Automatic table layout can consider later rows. A fixed layout with an explicit table width first looks for column widths, then widths in the first row. Columns without widths share the remaining space. This example keeps the table structure and header scope. Long text can wrap.',
    experiment:'At 400 px switch between a short and full final description. Watch the numeric column under each rule. With Defined columns, inspect the half-width item column at the narrowest setting.',
    rows:[
      ['table-auto','Automatic table layout','The browser can adjust the shared column widths to accommodate text added anywhere in the table.','A late row can shift previously visible values and disrupt scanning.','Compare the quantity position before and after the long item arrives.','Let content size the table columns. Preserve header associations. Compare the first rows with and without a long final entry and measure visible shifts.'],
      ['table-fixed','Fixed table layout','An explicit table width and a fixed layout keep later cell content out of the column calculation. Unspecified columns share the leftover room.','A late value can wrap badly or overflow a narrow column.','Only the final row’s height should change as its text grows.','Use fixed layout on a table with a known width. Preserve all rows and headers. Verify stable column positions and wrapping of the longest cell.'],
      ['table-columns','Defined columns','Column widths reserve room for important values before the browser lays out the other cells.','Percentage allocations can squeeze a column when the entire table narrows.','The first column occupies half of the table. Compare the room left for totals.','Set a width on the descriptive column in a fixed table. Keep the table semantics. Test long translated labels and the widest amount at small sizes.']
    ],
    recipe:([m])=>`table { table-layout: ${m?'fixed':'auto'}; width: 100%; }`+(m===2?'\ncol:first-child { width: 50%; }':''),
    page([m,w,n]){
      const names=['Cup','Dish',['Bowl','Bowl set','Three porcelain bowls with a wide speckled rim'][n]];
      return {w:w+36,html:`<div class="desk"><div class="table-wrap">
        <table><caption>ORDER 148 · RECEIPT</caption><colgroup><col><col><col></colgroup>
        <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Total</th></tr></thead>
        <tbody>${names.map((name,i)=>`<tr><th scope="row">${name}</th><td>${[4,2,1][i]}</td><td>$${[48,28,66][i]}</td></tr>`).join('')}</tbody></table>
        </div></div>`,
        css:table+`& table{table-layout:${m?'fixed':'auto'}}& col:first-child{width:${m===2?'50%':'auto'}}& .table-wrap{overflow:auto}`,
        mount:({all,find,report})=>()=>report('Columns '+all('thead th').map(e=>e.offsetWidth).join(' / ')+' px','Last row '+px(find('tbody tr:last-child').offsetHeight))
      };
    }
  });
  const colnames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'];
  const times=['Firing','Clay','Slip','Glaze','Tools','Packing','Studio','Repairs','Hosting','Delivery'];
  study({
    group:'Frozen headers',question:'Can I keep both the month and row name visible in a wide table?',start:'sticky-corner',
    controls:['Horizontal offset/0 300 10/ px','Vertical offset/0 190 10/ px'],defaults:[140,110],
    links:[css('Sticky positioning','position'),css('Stack levels','z-index'),headers],
    heading:'Decide which headings should keep their place',
    evidence:'The table scrolls inside one local region. Header cells stick to the start of the chosen axis. Where two sticky bands overlap, the corner needs its own stack level and an opaque background. The sticky offsets are visual. The table still uses row and column headers for its data.',
    experiment:'Start partway down and to the right. Adjust each offset. Select Both axes and use the arrow keys inside the table to reach a distant cost. Identify its row and month without returning to the start.',
    rows:[
      ['sticky-head','Sticky header row','Column headings stay visible as rows move under them. They still travel horizontally with their columns.','Row names can slide off the left edge.','Scroll vertically and check whether each month stays over its values.','Stick the column headers to the top of the local scroller. Preserve native table markup. Test long headings and horizontal movement.'],
      ['sticky-column','Sticky first column','Keeping row headings at the inline start preserves their names while other columns scroll beneath them.','The stationary column can take too much room on a narrow screen.','Scroll sideways and follow the same cost label.','Freeze the first column with a logical inset. Preserve its row headers and verify that the remaining viewport can show a full value.'],
      ['sticky-corner','Both axes','A cell fixed to both sticky edges covers the crossing of the header strip and first column.','A transparent corner or missing stack level can let scrolling text show through.','Check Cost at the top left while both offsets change.','Keep the header row and first column sticky. Use opaque fills and layer the corner above both. Test diagonal scrolling and keyboard access.']
    ],
    recipe:([m])=>[
      m!==1?'thead th { position: sticky; top: 0; z-index: 2; }':'',
      m!==0?'tr > th:first-child { position: sticky; inset-inline-start: 0; z-index: 1; }':'',
      m===2?'thead tr > th:first-child { z-index: 3; }':''
    ].filter(Boolean).join('\n'),
    page([m,x,y]){
      return {
        html:`<div class="desk"><div class="sample-title">MONTHLY COSTS · ILLUSTRATIVE</div><div class="costs" tabindex="0" role="region" aria-label="Monthly costs in dollars">
          <table aria-label="Sample monthly costs in dollars"><thead><tr><th scope="col">Cost</th>${colnames.map(n=>'<th scope="col">'+n+'</th>').join('')}</tr></thead>
          <tbody>${times.map((label,j)=>`<tr><th scope="row">${label}</th>${colnames.map((_,k)=>'<td>$'+(14+(j*11+k*7)%89)+'</td>').join('')}</tr>`).join('')}</tbody></table>
        </div><p class="shop-tip center-cell"></p></div>`,
        css:table+`& .costs{max-height:203px;overflow:auto;position:relative}
          & table{width:1034px;table-layout:fixed}
          & th:first-child{width:114px}
          ${m!==1?'& thead th{position:sticky;top:0;z-index:2}':''}
          ${m!==0?'& tr>th:first-child{position:sticky;inset-inline-start:0;z-index:1}':''}
          ${m===2?'& thead tr>th:first-child{z-index:3}':''}`,
        mount:({find,report})=>{
          const el=find('.costs');el.scrollTop=y;el.scrollLeft=x;
          const cells=Array.from(el.querySelectorAll('td')),caption=find('.center-cell');
          const show=()=>{
            const bounds=el.getBoundingClientRect(),x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
            const idx=cells.findIndex(cell=>{const r=cell.getBoundingClientRect();return x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom});
            caption.textContent=idx<0?'':('Center cell · '+times[Math.floor(idx/colnames.length)]+' · '+colnames[idx%colnames.length]+' · '+cells[idx].textContent);
            report('Scrolled right '+px(el.scrollLeft),'Down '+px(el.scrollTop),'Sticky '+['months','costs','months and costs'][m]);
          };
          el.onscroll=show;return show
        }
      };
    }
  });
  const multi=spec('Multiple columns','css-multicol-1/');
  const flowCopy='A quiet week in the studio starts with wet clay and a stack of sketches. The first job is to make enough cups for the market. By noon each cup has a foot ring and a thin coat of slip. The handles must wait until the clay can support them. Later we move the finished work to a shelf near the door. ';
  const multicolBody=`& .story{font:16px/1.35 Georgia,serif;color:#273d32;column-rule:1px solid #ab977b}
    & .story p{font:inherit;margin:0}
    & .story b{font:700 15px/1.3 system-ui;color:#13534a}
    & .story span{display:inline}
    & .story span::before{content:'· ';color:#9e451c;font-weight:bold}`;
  const preferred=['column-count: 3','column-width: 150px','columns: 150px 2'];
  study({
    group:'Article columns',question:'How can a story gain columns as the page widens?',
    controls:['Article width/276 720 12/ px','Column gap/10 36 2/ px'],defaults:[528,18],
    links:[multi,css('Preferred column width','column-width'),css('Column count','column-count')],
    heading:'One reading sequence flows down each column',
    evidence:'A column count alone fixes the requested number here. A preferred width lets the browser find how many columns fit, including gaps. Supplying both gives an upper bound on the count. Actual columns can be wider than the target, or narrower if even one cannot fit. This layout flows one article rather than independent cards.',
    experiment:'At a width of 528 px count the columns with a preferred width of 150 px. Change the gap and find the point at which a column disappears. Compare the three approaches at 720 px.',
    rows:[
      ['column-count','Requested count','A fixed number of columns shares the available text area after subtracting the gutters.','The same count can leave very few words per line in a narrow component.','Compare the line lengths at both width extremes.','Set a preferred count for this short article. Keep its continuous reading sequence and check when a narrow layout needs fewer columns.'],
      ['column-width','Preferred width','The browser chooses how many columns fit a target width and shares the leftover room.','The actual width can change abruptly when one more column becomes possible.','Read the measured column widths as a third column appears.','Use a preferred column width to adapt an article. Keep the gap and text fixed. Check the widths immediately before and after an extra column appears.'],
      ['column-cap','Capped column count','Combining a target width with a count lets the article collapse while limiting how many columns can appear.','A low cap in a very wide area can yield overly long lines.','Compare this two-column ceiling with Preferred width at the widest setting.','Limit the article to two columns while providing a target width. Preserve paragraph order. Verify one column when narrow and no third column when wide.']
    ],
    recipe:([m,,d])=>`.story { ${preferred[m]}; column-gap: ${d}px; }`,
    page([m,w,d]){
      return {w:w+36,html:`<div class="desk"><div class="sample-title">KILN JOURNAL · 02</div><div class="story"><p>${flowCopy}</p></div></div>`,
        css:multicolBody+`& .story{${preferred[m]};column-gap:${d}px}`,
        mount:({find,page,report})=>()=>{const cols=[...find('.story p').getClientRects()];
          report('Fragments '+cols.length,'First width '+px(cols[0].width/(+page.style.zoom||1)),'Gap '+px(d))}
      };
    }
  });
  const colRules=['column-fill: balance','column-fill: auto','column-fill: balance'];
  study({
    group:'Column breaks',question:'How can I keep a short note from splitting across columns?',start:'avoid-column',
    controls:['Height/198 360 6/ px','Note length/Short,Two lines,Long'],defaults:[264,2],
    links:[multi,css('Column filling','column-fill'),css('Break inside','break-inside')],
    heading:'Choose the reading break inside a fixed height',
    evidence:'Column-fill controls how to distribute material in this constrained article. Balance tries to minimize differences in filled height. Auto fills a column before starting another. Avoid-column discourages an internal break in the tinted note. A browser can relax that request to make progress if the note is too tall to fit.',
    experiment:'Use a long note and compare where it breaks. The strip below reports how many fragments the note occupies. Lower the height and scroll across if the article needs an extra column.',
    rows:[
      ['balance-columns','Balanced flow','The browser tries to give columns comparable filled heights even with unused room below.','A large indivisible block can defeat a neatly balanced ending.','Compare the bottom of the final paragraph with the bottom of the first column.','Balance a short multicolumn story. Keep heading order. Inspect the final lines and how the note splits at different panel heights.'],
      ['fill-columns','Sequential fill','With a definite height the first column fills before copy moves into the next one.','A small tail of text can leave the last column almost empty.','Raise the height and watch for words that move back into the first column.','Fill a fixed-height article in sequence. Preserve normal reading order. Test enough extra content to require another column and keep it reachable.'],
      ['avoid-column','Keep a note together','Avoiding an internal column break encourages the browser to move a whole note to the next column.','An oversized note may still fragment. Keeping it whole can leave space before it.','Compare the highlighted note’s fragment count with Balanced flow.','Avoid splitting short editorial notes across columns. Keep copy and font size. Test both a fitting note and one taller than the column.']
    ],
    recipe:([m,h])=>`.story { columns: 2; height: ${h}px; ${colRules[m]}; }`+(m===2?'\n.note { break-inside: avoid-column; }':''),
    page([m,h,n]){
      const note=['Use a damp cloth.','Keep one sample for the next firing.','Leave the handles uncovered for an hour. Turn every piece so both sides dry evenly. Keep a second batch on the bottom shelf.'][n];
      return {w:530,html:`<div class="desk"><div class="story stripe" tabindex="0" role="region" aria-label="Studio article"><p>Our first dozen cups are ready for a second coat of glaze. A few show tiny pinholes below the rim.</p><div class="memo"><b>Workshop note</b><br>${note}</div><p>When the mugs reach the right temperature, we close the damper and take a break. Tomorrow we will open the kiln.</p></div></div>`,
        css:multicolBody+`& .story{height:${h}px;columns:2;column-gap:22px;${colRules[m]};overflow:auto;background:#f4efe4}
          & .memo{padding:8px 10px;background:#f4c888;break-inside:${m===2?'avoid-column':'auto'}}`,
        mount:({find,report})=>()=>{const box=find('.story');report('Note fragments '+find('.memo').getClientRects().length,'Extra width '+px(box.scrollWidth-box.clientWidth))}
      };
    }
  });
})();
