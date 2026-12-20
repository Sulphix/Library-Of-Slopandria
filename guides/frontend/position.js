// Deliberately nested elements. Every demonstration scrolls inside its own sample.
(() => {
  const {study,css,spec,mdn,thumb,px,art}=window.guide.shop;
  const pos=css('How positioned elements move','position');
  const transform=css('Containing blocks and transforms','transform');
  const overflow=css('Clipping and scrolling','overflow');
  const sticky=spec('Sticky offsets','css-position-3/#sticky-pos');
  const stack=css('Local stacking levels','z-index');
  const move=(m,x,y)=>m===0?`margin: ${y}px 0 0 ${x}px`:`position: ${m===1?'relative':'absolute'}; top: ${y}px; left: ${x}px`;
  study({
    group:'In-flow and overlay placement',question:'Why does moving my badge leave a hole in the layout?',start:'relative-offset',
    controls:['Move right/0 108 2/ px','Move down/0 88 2/ px'],defaults:[56,40],
    links:[pos,spec('Relative and absolute offsets','css-position-3/#relative-positioning')],
    heading:'Follow the position of the next block',
    evidence:'The hatched rectangle is a positioned containing block. The highlighted badge starts first in document order. An ordinary margin changes where the badge is laid out. Relative positioning places it in flow before shifting the painted result. Absolute positioning removes it from that flow. The price strip below reveals the difference.',
    experiment:'Set the vertical offset to 40 px and change the technique. Compare the price strip’s top distance with the badge’s visible position. Then return the offsets to zero.',
    rows:[
      ['margin-offset','In-flow margin','A margin before the badge takes up layout room, so the following price moves along with the badge.','Vertical margins can collapse in ordinary block flow. This sample encloses its children in a flow root.','Move down and look for the price staying directly below the badge.','Create space in the layout before the badge. Keep its order and verify that the price moves with it at several line lengths.'],
      ['relative-offset','Relative offset','A relative offset moves the painted badge but keeps its original place in the flow.','The shifted badge can cover the price even though its old slot remains.','Compare the original empty strip with the badge’s new position.','Apply a small relative adjustment without moving the next block. Keep its reserved space. Check overlap at narrow widths and enlarged text.'],
      ['absolute-overlay','Absolute overlay','An absolute badge uses the positioned ancestor for its coordinates. The next block takes the vacated space.','The parent can become too short when all its contents are positioned this way.','The price starts at the top even as the badge moves.','Anchor the badge to the card with absolute positioning. Keep the price in normal flow. Verify the containing block, card height and overlap with long text.']
    ],
    recipe:([m,x,y])=>`.panel { position: relative; display: flow-root; }
.badge { ${move(m,x,y)}; }`,
    page([m,x,y]){
      return {w:424,html:`<div class="desk"><div class="sample-title">GIFT EDITION</div><div class="lane stripe"><div class="badge">Limited</div><div class="price">$42 · Pair</div></div></div>`,
        css:`& .lane{display:flow-root;position:relative;min-height:196px;outline:1px dashed #7b8b82}
        & .badge{${move(m,x,y)};padding:11px 20px;width:max-content;background:#973c22;color:white;font-weight:650;border-radius:4px}
        & .price{background:#e8bc83;text-align:right;padding:16px;font-weight:650}`,
        mount:({find,report})=>()=>report('Badge top '+px(find('.badge').offsetTop),'Price strip top '+px(find('.price').offsetTop))
      };
    }
  });
  const stackRules=['z-index: auto','z-index: 0','isolation: isolate','z-index: 3'];
  study({
    group:'Layer boundaries',question:'Why is a high z-index still behind the next card?',start:'stacking-context',
    controls:['Badge layer/0 8/ layers','Overlap/14 95 3/ px'],defaults:[6,35],
    links:[stack,css('Isolated groups','isolation'),transform],
    heading:'The parent’s level decides when the children compete',
    evidence:'Both cards are positioned. The right card occupies level 2. A positioned parent with auto z-index and no other stacking trigger here lets its badge compete in the shared context. A numeric parent value or isolation creates a local context. Then the badge and its parent participate together in the outer order. The badge’s number only decides its place inside that group.',
    experiment:'Move the badge from 1 to 6. In Shared layers it crosses the right card. In Local context increasing its number cannot lift it. Select Raised parent to see the whole left group move forward.',
    rows:[
      ['shared-layers','Shared layers','A badge can compete with the neighboring card when its parent leaves both in the same stacking context.','Equal stacking levels may depend on painting order. A transform on an ancestor can also create a new boundary.','Pass level 2 and watch the right edge of the badge.','Compare the two positioned elements in the same stacking context. Preserve their positions. Verify the winning layer on either side of the neighbor’s level.'],
      ['stacking-context','Local stacking context','A positioned parent with a numeric stack level groups its descendants. A high child level cannot outrank the neighboring group.','Raising only the child can leave a menu covered by a sibling forever.','The cut-off badge stays behind the right tile as you raise its own level.','Trace stacking contexts from the obstructed badge to the competing card. Preserve document order. Compare changing the child and changing their nearest competing ancestor.'],
      ['isolated-stack','Isolated component','An isolated card deliberately starts its own stack. High levels inside the component stay contained.','A child meant to cover neighboring content can get trapped inside the local order.','The badge is contained even without a numeric level on the parent.','Isolate a self-contained card so its decorative layers remain local. Keep external overlays outside that context. Verify both the decoration and neighboring content.'],
      ['raise-parent','Raised parent','Placing the whole left context above the right one moves the parent and its badge together.','The parent’s background can now cover content that should have stayed visible.','Inspect the overlap of the two colored cards as well as the badge.','Raise the competing parent only when the entire group should move forward. Preserve internal layer order. Check overlapping card bodies and the badge at multiple widths.']
    ],
    recipe:([m,z])=>`.card { position: absolute; ${stackRules[m]}; }
.badge { position: absolute; z-index: ${z}; }
.next { position: absolute; z-index: 2; }`,
    page([m,z,x]){
      return {w:460,html:`<div class="desk"><div class="sample-title">TWO NEIGHBORING CARDS</div><div class="deck"><div class="card">Clay${art()}<div class="badge">BATCH 08</div></div><div class="next">Glaze${art(1)}</div></div></div>`,
        css:`& .deck{position:relative;height:220px;isolation:isolate}
          & .card,& .next{position:absolute;width:55%;height:182px;border-radius:9px;padding:13px;font:600 19px/1.1 Georgia,serif}
          & .deck .card{background:#f7d8ad;${stackRules[m]}}
          & .deck .next{right:0;top:38px;z-index:2;background:#a5cdbf;text-align:right}
          & .deck svg{width:125px;margin:0 auto}
          & .badge{position:absolute;right:-${x}px;top:74px;padding:11px 16px;background:#962e23;color:white;letter-spacing:1px;font:700 15px/1.3 system-ui;z-index:${z};border-radius:5px}`,
        mount:({find,report})=>()=>{const parent=find('.card'),badge=find('.badge');
          report('Parent '+getComputedStyle(parent).zIndex,'Badge '+getComputedStyle(badge).zIndex,'Neighbor 2',m===2?'Isolation on':'')}
      };
    }
  });
  const rows=(n)=>Array.from({length:n},(_,i)=>`<div class="product"><b>${String(i+1).padStart(2,'0')}</b><span>${['Cup','Vase','Plate','Saucer','Jug','Bowl'][i%6]} · ${['Clay','Pine','Ash'][i%3]}</span><span>$${[12,42,19,10,26,22][i%6]}</span></div>`).join('');
  const scrollCss=`& .scroller{position:relative;height:222px;overflow:auto;outline:1px solid #aeb8a6;background:#efe2ca}
    & .heading-strip{background:#15584e;color:white;font-weight:650;padding:9px 14px;min-height:42px}
    & .product{display:grid;grid-template-columns:34px 1fr max-content;gap:8px;align-items:center;padding:0 12px;height:53px;font-size:15px;background:#f3e7d4;border-bottom:1px solid #fffaf0}
    & .product b{color:#8f371d}
    & .product:nth-child(odd){background:#f9efdf}
    & .scroller:focus-visible{outline-offset:2px}
    & .shop-actions{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}`;
  const region='class="scroller" tabindex="0" role="region" aria-label="Local catalog scroll area"';
  function depth(el){
    const meter=document.createElement('div'),level=document.createElement('div');
    meter.setAttribute('aria-hidden','true');
    meter.style.cssText='height:5px;background:#d7e3d8;position:relative';
    level.style.cssText='height:100%;background:#a04424';
    meter.append(level);
    el.after(meter);
    return ()=>{level.style.width=100*el.scrollTop/Math.max(1,el.scrollHeight-el.clientHeight)+'%'};
  }
  const positionKinds=['absolute','sticky','fixed'];
  const offset=(node,box,page)=>Math.round((node.getBoundingClientRect().top-box.getBoundingClientRect().top)/(+page.style.zoom||1));
  study({
    group:'Anchors while scrolling',question:'Why does my fixed header move with its section?',
    controls:['Initial scroll/0 350 10/ px','Inset/0 42 2/ px'],defaults:[160,12],
    links:[pos,sticky,transform],
    heading:'Separate the scroller from its surrounding frame',
    evidence:'An outer transformed frame establishes a containing block for fixed descendants. Inside it a positioned list scrolls. Its absolute header scrolls with the list. A sticky header stays in flow and is constrained by its own product group. The fixed header is anchored to the transformed frame. Without such a containing block a fixed box normally uses the viewport.',
    experiment:'Scroll slowly from zero until the first product group ends. Watch the sticky label yield to the second group. Repeat with Fixed to frame. Its position stays tied to the local frame throughout.',
    rows:[
      ['scroll-absolute','Absolute in a scroller','The header is positioned inside the list. Its coordinates belong to the list content, so scrolling moves it away.','An absolute overlay can obscure the first entries and then disappear when needed.','Start at zero and follow the green label upward.','Position the caption inside the scrolling content. Preserve list order and reserve any required top clearance. Verify that the caption scrolls away with the list.'],
      ['sticky-boundary','Sticky section edge','The header stays near the leading edge while its own section has room. The end of that section pushes it away.','A short parent can end the sticky effect before the reader expects.','Scroll past item 06 and watch the heading leave its edge.','Use a sticky label within each section. Keep the local scroll region. Verify the initial inset and the point where the next section takes over.'],
      ['fixed-containing-block','Fixed to frame','A transformed ancestor can become the reference for a fixed descendant. The inner list moves independently.','An incidental transform on a page wrapper can unexpectedly capture a viewport-level overlay.','The header remains over both groups. Its inset belongs to the outer frame.','Check which ancestor establishes the fixed containing block. Preserve list scrolling and verify that the overlay stays anchored to the intended frame.']
    ],
    recipe:([m,,pad])=>`.frame { transform: translateZ(0); }
.list { position: relative; overflow: auto; height: 222px; }
.label { position: ${positionKinds[m]}; top: ${pad}px; }`,
    page([m,y,pad]){
      return {w:446,html:`<div class="desk"><div class="frame"><div ${region}><div class="group"><div class="heading-strip">First batch</div>${rows(6)}</div><div class="marker">Second batch</div>${rows(6)}</div></div><p class="shop-tip">Scroll inside the list or use the arrow keys.</p></div>`,
        css:scrollCss+`& .frame{transform:translateZ(0)}
          & .heading-strip{position:${positionKinds[m]};top:${pad}px;inset-inline:0;z-index:1}
          & .marker{padding:10px 12px;background:#e6ab72;font-weight:650}`,
        mount:({find,page,report})=>{const el=find('.scroller'),h=find('.heading-strip');el.scrollTop=y;
          const progress=depth(el);
          const show=()=>{progress();report('Scroll '+px(el.scrollTop),'Label top '+px(offset(h,el,page)),'Group ends at '+px(offset(find('.marker'),el,page)))};
          el.onscroll=show;return show}
      };
    }
  });
  const overflowKinds=['visible','hidden','clip'];
  study({
    group:'Sticky ancestors',question:'Why did my sticky label stop working after I clipped a wrapper?',start:'hidden-ancestor',
    controls:['Initial scroll/0 260 4/ px','Sticky inset/0 36 2/ px'],defaults:[96,8],
    links:[pos,overflow,sticky],
    heading:'The nearest scroll container may be the wrong one',
    evidence:'A middle wrapper has no height limit, so it never needs to move. With overflow hidden it still creates a scroll container and the sticky child uses that ancestor. With visible or clip the sticky element instead uses the outer scroller. Clip can cut off painting without offering programmatic scrolling. The side tab reveals whether clipping is active.',
    experiment:'Set an initial scroll of 96 px. Inspect the green label with each wrapper setting. Scroll back to zero to compare the orange tab protruding from the wrapper edge. Then raise the inset.',
    rows:[
      ['sticky-scrollport','Outer scrollport','Visible overflow leaves the intermediate wrapper out of the scroll-container chain. The sticky header tracks the moving list.','Protruding content can still paint outside that wrapper.','Check the sticky header and the orange tab extending into the margin.','Leave the intermediate container free of accidental scrolling. Preserve the sticky inset and check protruding decoration at narrow widths.'],
      ['hidden-ancestor','Hidden overflow ancestor','A wrapper with hidden overflow can capture the sticky reference even when that wrapper never visibly scrolls.','Changing the sticky child’s layer number cannot change which scroll container it follows.','The heading scrolls off with the wrapper. Go back to zero to see the clipped tab.','Inspect overflow on every ancestor when a sticky item fails. Preserve necessary clipping. Test the actual scroll region and verify which ancestor governs the header.'],
      ['clip-ancestor','Clipping without scrolling','Clip limits painting without making the wrapper a scroll container. The header can still track the outer list.','Clip offers no way to scroll hidden controls into view. Avoid it around content that needs access.','The orange tab is cut off, yet the header stays visible.','Use clip for decorative spill where scrolling is unnecessary. Keep keyboard targets fully visible. Verify both the clipped tab and sticky header.']
    ],
    recipe:([m,,pad])=>`.wrapper { overflow: ${overflowKinds[m]}; }
.label { position: sticky; top: ${pad}px; }`,
    page([m,y,pad]){
      return {w:460,html:`<div class="desk"><div ${region}><div class="wrapper"><div class="heading-strip">Glaze tests</div>${rows(12)}</div></div></div>`,
        css:scrollCss+`& .scroller{padding-inline:20px;background:#d7e3d8}
          & .wrapper{overflow:${overflowKinds[m]}}
          & .heading-strip{position:sticky;top:${pad}px}
          & .heading-strip::before{content:'';position:absolute;inset:10px auto 10px -14px;width:20px;background:#e58b48}`,
        mount:({find,page,report})=>{const el=find('.scroller'),h=find('.heading-strip');el.scrollTop=y;
          const progress=depth(el);
          const show=()=>{progress();report('Outer scroll '+px(el.scrollTop),'Inner scroll '+px(find('.wrapper').scrollTop),'Label top '+px(offset(h,el,page)))};
          el.onscroll=show;return show}
      };
    }
  });

  const remove=['auto','hidden','clip'];
  study({
    group:'Overflow access',question:'Why does setting scrollTop sometimes do nothing?',
    controls:['Panel height/132 244 8/ px','Requested scroll/0 300 10/ px'],defaults:[172,110],
    links:[overflow,spec('Scroll containers','css-overflow-3/#overflow-properties'),mdn('Scroll position','API/Element/scrollTop')],
    heading:'Clipping and scrolling answer different questions',
    evidence:'An overflowing box with auto permits normal scrolling. Hidden removes the usual user scrolling controls but still permits programmatic scrolling. Clip forbids scrolling, including assignments to scrollTop. This example contains only sample rows. Invisible keyboard targets inside a clipped area can make a real interface unusable.',
    experiment:'Press Next rows twice, try the wheel or arrow keys, then press Top. Compare the requested scroll with the measured position. The browser also clamps valid requests at the end of real content.',
    rows:[
      ['auto-overflow','Scroll on overflow','The panel provides native scrolling when its contents need more room. Scripted movement also works.','Small nested scroll areas can be difficult to discover, particularly when scrollbars are hidden by the operating system.','Try the arrow keys after focusing the region.','Use a bounded, labeled scroll region. Preserve all rows. Verify mouse, keyboard and touch access to the first and final entries.'],
      ['programmatic-scroll','Hidden overflow','The content is clipped to the panel, but a script can still move the scroll position.','Relying on ordinary scrolling can strand content when no working controls are available.','The Next rows button moves the list even without a native scrollbar.','Use hidden overflow only with a deliberate accessible navigation method. Preserve item order. Verify that controls reveal all content and restore the start.'],
      ['overflow-clip','Hard clipping','Clip cuts the paint at the boundary without creating a scroll container. A scrollTop request has no effect.','Controls or important information beyond the edge cannot be brought into view by scrolling.','The measured position stays at zero after a positive request.','Clip decorative spill without creating a scroller. Keep all interactive content inside. Test keyboard focus and confirm the clipped box stays stationary.']
    ],
    recipe:([m,h,y])=>`.list { overflow: ${remove[m]}; height: ${h}px; }\n/* Then request scrollTop = ${y} on the list. */`,
    page([m,h,y]){
      return {w:456,html:`<div class="desk"><div class="shop-actions"><button>Top</button><button>Next rows</button></div><div ${region}>${rows(12)}</div><p class="shop-tip"></p></div>`,
        css:scrollCss+`& .scroller{overflow:${remove[m]};height:${h}px}`,
        mount:({find,all,report})=>{
          const el=find('.scroller'),[top,next]=all('button'),status=find('.shop-tip');
          const show=()=>{status.textContent='Last request '+px(y)+' · actual '+px(el.scrollTop);report('Viewport '+px(el.clientHeight),'Rows '+px(el.scrollHeight),'Overflow '+getComputedStyle(el).overflowY)};
          const seek=n=>{y=n;el.scrollTop=n;show()};
          top.onclick=()=>seek(0);next.onclick=()=>seek(Math.round(el.scrollTop)+106);el.onscroll=show;seek(y);return show
        }
      };
    }
  });
  const shiftSnap=(m,h)=>['scroll-padding-top: 0','scroll-padding-top: '+h+'px','scroll-padding-top: 0'][m];
  study({
    group:'Clearance under a header',question:'Why is a heading hidden under the toolbar when I jump to it?',start:'scroll-padding',
    controls:['Toolbar height/30 70 2/ px','Jump to/Item 3,Item 4,Item 5'],defaults:[48,1],
    links:[spec('Scroll padding and margin','css-scroll-snap-1/#scroll-padding'),css('Scroll padding','scroll-padding-top'),css('Scroll margin','scroll-margin-top')],
    heading:'Move the viewing edge or enlarge one target',
    evidence:'The header overlays a vertical scroll region. The browser snaps each item to the start. Scroll padding moves the whole region’s preferred viewing edge. Scroll margin extends one target’s area above its painted edge. Neither changes ordinary spacing between items. Here item 4 alone receives a target margin.',
    experiment:'Jump to item 4, then 3. Compare the target’s top edge with the toolbar height. Use All stops to clear the toolbar on both items. In One target, only item 4 has the additional clearance.',
    rows:[
      ['obscured-anchor','Covered start','A snap target can be correctly aligned to the top of a scroller and still be covered by an overlay.','A visible toolbar can obscure the very heading that a jump was meant to reveal.','The selected row starts behind the green strip.','Reproduce the obscured target in a local scroll area. Preserve toolbar height. Measure the overlap and check how much of the heading remains visible.'],
      ['scroll-padding','All stops','Scroll padding reserves part of the scrollport for an overlay. Every start-aligned snap uses the inset viewing edge.','A stale fixed offset can leave titles obscured when the toolbar wraps or changes height.','Select two different items. Both start below the toolbar.','Set scroll padding on the scrolling ancestor. Preserve content spacing. Test several targets, including the first and last, at different toolbar heights.'],
      ['scroll-margin','One target','A margin on one target moves its snap area upward. That can leave room above its visible content.','Other targets receive no clearance, and near the end there may be too little scroll range.','Compare item 4 with its neighbors. All three keep the same layout height.','Add scroll margin to the specific target that needs clearance. Keep ordinary layout spacing. Verify the corrected jump and compare an adjacent untreated target.']
    ],
    recipe:([m,h])=>`.list { scroll-snap-type: y mandatory; ${shiftSnap(m,h)}; }
.row { scroll-snap-align: start; }`+(m===2?`\n.row:nth-child(4) { scroll-margin-top: ${h}px; }`:''),
    page([m,h,target]){
      return {w:440,html:`<div class="desk"><div class="mask"><div ${region}>${rows(9)}</div><div class="heading-strip">Catalog · target ${target+3}</div></div><p class="shop-tip"></p></div>`,
        css:scrollCss+`& .mask{position:relative}
          & .scroller{scroll-snap-type:y mandatory;${shiftSnap(m,h)}}
          & .product{height:104px;align-items:start;padding-top:10px;scroll-snap-align:start}
          & .product:nth-child(4){scroll-margin-top:${m===2?h:0}px}
          & .product:nth-child(${target+3}){background:#ffcb8e}
          & .mask .heading-strip{position:absolute;inset:0 0 auto;min-height:0;height:${h}px;padding:0 12px;display:grid;align-content:center;pointer-events:none;background:#154c44ed}`,
        mount:({find,all,page,report})=>{
          const el=find('.scroller'),row=all('.product')[target+2];
          const show=()=>{
            const distance=offset(row,el,page);
            find('.shop-tip').textContent='Target top '+px(distance)+' · toolbar ends at '+px(h);
            report('Scroll position '+px(el.scrollTop),distance<h?'Target starts above clear area':'Target starts clear');
          };
          // Ask for a point only 1 px away from the desired stop so the
          // browser resolves the snap area without moving the surrounding guide.
          el.scrollTop=row.offsetTop-(m===1||m===2&&target===1?h:0)+1;
          el.onscroll=show;return show
        }
      };
    }
  });
  const logical=spec('Flow-relative edges','css-logical-1/#flow-relative-margins');
  const direction=mdn('Direction on HTML elements','HTML/Reference/Global_attributes/dir');
  const edges=(m,n)=>[
    `margin-left: ${n}px; border-left: 6px solid; text-align: left;`,
    `margin-inline-start: ${n}px; border-inline-start: 6px solid; text-align: start;`,
    `margin-inline-end: ${n}px; border-inline-end: 6px solid; text-align: end;`
  ][m];
  study({
    group:'Writing direction',question:'Why does the accent stay on the left when the language changes?',start:'inline-start',
    controls:['Direction/Left to right,Right to left','Indent/6 78 2/ px'],defaults:[1,36],
    links:[logical,direction,css('Logical start margin','margin-inline-start')],
    heading:'Name a physical side or the edge where reading begins',
    evidence:'These two examples use horizontal writing. With a right-to-left base direction, inline start is on the right. Logical end is on the opposite side. A physical left edge stays left. HTML dir sets the direction for the whole sample card. Only the label is translated here.',
    experiment:'Change the direction and follow the stripe, text alignment and outer indentation. Compare logical and physical sides for the same right-to-left label.',
    rows:[
      ['physical-left','Physical left','A physical left margin and border stay on the same side of the screen when text direction changes.','An accent meant to introduce the text may end up at the end of a right-to-left sentence.','The green stroke stays on the left in both languages.','Keep a genuinely physical left edge independent of writing direction. Preserve the text’s base direction and verify the purpose of that fixed location in both languages.'],
      ['inline-start','Logical start','A logical starting margin, border and text alignment follow the beginning of the line.','Decorations with a fixed physical meaning may need to stay on one side regardless of language.','The stripe moves to the right for the Arabic heading.','Use logical start properties for the label’s leading edge. Keep its width and text unchanged. Test a right-to-left container and long mixed labels.'],
      ['inline-end','Logical end','Logical end follows the trailing edge. In a horizontal right-to-left layout it falls on the left.','Trailing alignment can make the first character hard to locate across uneven labels.','Compare the Arabic ending edge with Logical start and switch directions.','Align the trailing annotation to inline end. Keep the leading content in reading order. Verify both directions and the measured end spacing.']
    ],
    recipe:([m,,n])=>`.label { ${edges(m,n)} }`,
    page([m,dir,n]){
      return {
        html:`<div class="desk"><div class="sample-title">${dir?'ARABIC · RTL':'ENGLISH · LTR'}</div><div class="stripe"><div class="story" lang="${dir?'ar':'en'}" dir="${dir?'rtl':'ltr'}">${dir?'مجموعة جديدة':'New collection'}</div></div></div>`,
        css:`& .story{${edges(m,n)}border-color:var(--green);font:600 24px/1.5 system-ui;background:#f2d5a5;padding:20px;overflow-wrap:anywhere}`,
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.story'));report(cs.direction.toUpperCase(),'Left '+cs.marginLeft,'Right '+cs.marginRight)}
      };
    }
  });
  const bidi=mdn('The bidirectional isolate element','HTML/Reference/Elements/bdi');
  const guest=['ليلى','Mira','08 آدم'];
  const mixed=(m,n,count)=>{
    const node=['span','bdi','span dir="rtl"'][m];
    return `Maker <${node}>${guest[n]}</${node.split(' ')[0]}>: ${count} pieces`;
  };
  study({
    group:'Mixed-direction labels',question:'Why does the number move to the wrong side of an Arabic name?',start:'bidi-isolate',
    controls:['Maker/Arabic,English,Number then Arabic','Pieces/2 24'],defaults:[0,12],
    links:[bidi,direction],
    heading:'Keep an unknown name separate from the surrounding sentence',
    evidence:'The surrounding phrase is left to right. In an ordinary inline span, neutral punctuation and numbers can interact with adjacent right-to-left text. A bdi element isolates the inserted name and defaults to automatic direction. A known direction can be set explicitly. Automatic direction looks for a strong character, so a number by itself is insufficient.',
    experiment:'With Arabic selected, compare where the piece count appears relative to the maker. Try a number before the Arabic name. Inspect the reported base direction and the punctuation on both sides.',
    rows:[
      ['inline-bidi','Unisolated text','An ordinary inline run participates in the surrounding bidirectional text. A digit after punctuation can appear visually beside the wrong word.','The same template can look fine with a left-to-right name and become misleading with another script.','Find where the piece count appears in the English sentence.','Reproduce a mixed-direction label in its real paragraph. Preserve the original characters. Test Arabic and Latin names beside punctuation and digits.'],
      ['bidi-isolate','Bidirectional isolation','An isolated name can choose its own direction while keeping nearby punctuation and numbers in the outer sentence.','Automatic direction can choose poorly when the first strong letter belongs to another language.','The item count follows the whole inserted name. Compare the reported direction for all three options.','Wrap unknown inline names in bdi. Keep surrounding text and punctuation intact. Check Arabic, Latin and number-prefixed inputs visually and in copied text.'],
      ['explicit-direction','Explicit direction','An explicit direction isolates an inline run and gives it a known base direction. Embedded letters still have their own directional behavior.','Forcing right-to-left direction on every name is a poor choice when the source language varies.','Try the English name. The reported base remains right to left.','Set dir on an inserted phrase only when its base direction is known. Preserve surrounding punctuation. Test names with leading numbers and a second script.']
    ],
    lang:'html',recipe:([m,n,count])=>mixed(m,n,count),
    page([m,n,count]){
      return {
        html:`<div class="desk"><div class="sample-title">MAKER DIRECTORY</div><div class="sentence" dir="ltr">${mixed(m,n,count)}</div><p class="shop-tip">Highlighted region · maker’s name</p></div>`,
        css:`& .sentence{font:500 22px/1.9 system-ui}
          & .sentence>*{background:#f2d5a5;border-radius:4px}`,
        mount:({find,report})=>()=>report('Phrase LTR','Name base '+getComputedStyle(find('.sentence>*')).direction.toUpperCase(),'Pieces '+count)
      };
    }
  });
})();
