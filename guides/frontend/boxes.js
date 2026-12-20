// Real layout boxes. All distances in the readouts use unscaled layout pixels.
(() => {
  const {study,css,mdn,spec,art,px,gap}=window.guide.shop;
  const sizing=spec('Intrinsic sizes','css-sizing-3/#intrinsic-sizes');
  const label='Kiln firing · Open studio';
  const fit=['min-content','max-content','fit-content'];
  const borderRule=(m,p,b,i)=>`.card {
  width: ${m===2?'auto':'100%'};
  box-sizing: ${m===0?'content-box':'border-box'};
  margin-inline: ${i}px;
  padding: ${p}px;
  border: ${b}px solid #14574c;
}`;
  study({
    group:'Width and edges',question:'Why does a full-width card stick out when I add padding?',start:'border-box',
    controls:['Padding/2 36 2/ px','Border/1 12/ px','Outer margin/0 36 2/ px'],defaults:[16,4,12],
    links:[css('Box sizing','box-sizing'),spec('Normal block widths','CSS2/visudet.html#blockwidth')],
    heading:'Which edges are included in the width?',
    evidence:'The hatched lane is the containing block. Orange surrounds the content, green marks the border and the outer margin is transparent. A 100% content width leaves the padding, border and margins to find more room. Border sizing includes the first two. An auto width in normal block flow also allows for the specified side margins. A flex or grid item can follow different sizing rules.',
    experiment:'Set the outer margin to zero. Add 10 px of padding on each side and compare the width of the green outline. Restore a 12 px margin and compare Border box with Auto block width.',
    rows:[
      ['content-box','Content box','A declared width fixes the space for the content. The border and padding extend beyond that measurement.','A full-width box can create a horizontal scrollbar when either edge gains padding.','Scroll to the far end of the card. Look at how much of the border falls outside the lane.','Size the text area independently of the frame. Preserve the edge treatment. Measure the complete width and check the available space before adding padding.'],
      ['border-box','Border box','Padding and borders use part of the declared width. Increasing them leaves less space for the content.','Margins still take space outside the border. Extremely thick edges can exceed the requested size.','Set the outer margin to zero and vary padding. Watch the content shrink inside fixed green edges.','Use border-box on the card. Preserve the outside width and padding. Check wrapped labels and any nonzero external margins at the narrowest layout.'],
      ['auto-block-width','Auto block width','A normal block with an automatic width fills the room left after its margins and edges.','This calculation changes for floats, intrinsically sized media and flex items.','Compare the margin on both sides. The green border fits between them.','Remove the explicit full width on the in-flow block. Keep the two outside margins. Verify the computed border width and check for horizontal scrolling.']
    ],
    recipe:([m,p,b,i])=>borderRule(m,p,b,i),
    page([m,p,b,i]){
      return {
        html:`<div class="desk"><div class="sample-title">PACKING LABEL</div><div class="lane stripe" tabindex="0" role="region" aria-label="Label width test"><div class="card"><div class="inside"><b>Loam · 08</b><br>Earthenware</div></div></div></div>`,
        css:`& .lane{overflow:auto;outline:1px dashed #7b6546;padding-block:12px}
          & ${borderRule(m,p,b,i)}
          & .card{background:#e8b17a}
          & .inside{padding:10px 6px;font-size:16px;background:#fffaf0;color:var(--ink)}`,
        mount:({find,report})=>()=>report('Lane '+px(find('.lane').clientWidth),'Border box '+px(find('.card').offsetWidth),'Content '+px(find('.inside').offsetWidth),'Spill '+px(Math.max(0,find('.lane').scrollWidth-find('.lane').clientWidth)))
      };
    }
  });
  study({
    group:'Content-sized labels',question:'How wide should a label be when I do not know the text length?',start:'fit-content',
    controls:['Available width/210 630 10/ px','Label text/Day class,Workshop title,Full listing','Type size/16 32/ px'],defaults:[330,1,23],
    links:[sizing,mdn('Fit content','CSS/Reference/Values/fit-content')],
    heading:'Measure the text at both wrapping limits',
    evidence:'Min-content uses available soft breaks to find a minimum. Max-content lays out text without taking those optional breaks. Fit-content takes the available size bounded by those two measurements. This label permits normal word breaks. The fit-content keyword on a box differs from the function that caps a grid track.',
    experiment:'Select Workshop title. Increase the available width until the fit stops changing. Compare that upper bound to Max-content. With Day class selected, check whether widening the lane still widens the label.',
    rows:[
      ['intrinsic-label','Min-content width','The longest unbreakable segment sets a lower bound. Shorter words can fall onto separate lines.','A long name can still need more room than the whole panel.','Follow the word that sets the width while the rest wraps.','Size the compact caption from its min-content width. Keep normal word wrapping. Compare a short label with an unbroken identifier and check vertical space.'],
      ['max-content','Max-content width','The label grows to fit all words on a single line when there are no forced breaks.','An uncapped line can extend far beyond the available column.','Scroll the lane to the right and compare the width with the text ending.','Use max-content for the intrinsic one-line measurement. Preserve spaces. Test the longest translation and add a cap or wrap policy if it exceeds the host.'],
      ['fit-content','Fit-content width','A short label hugs its text. A longer one uses the available width and then wraps between words.','The intrinsic minimum can still overflow when no usable break exists.','Widen the lane until the amber label stops growing.','Let the label fit its contents up to the available size. Preserve the surrounding flow. Test short, long and single-token text at several widths.']
    ],
    recipe:([m])=>`.ticket { width: ${fit[m]}; overflow-wrap: normal; }`,
    page([m,w,n,size]){
      return {w:w+36,html:`<div class="desk"><div class="sample-title">AT THE STUDIO</div><div class="lane stripe" tabindex="0" role="region" aria-label="Label sizing test"><div class="ticket">${['Day class',label+' on Saturday','Thrown stoneware workshop with Mira · Tickets for Sunday afternoon'][n]}</div></div></div>`,
        css:`& .lane{overflow:auto;padding-block:12px;outline:1px dashed #85633c}
          & .ticket{width:${fit[m]};color:#552d19;background:#f2c887;border-radius:4px;padding:8px 14px;overflow-wrap:normal;font:600 ${size}px/1.26 Georgia,serif}`,
        mount:({find,report})=>()=>{const el=find('.ticket');report('Label '+px(el.offsetWidth),'Lane '+px(w),'Lines '+Math.round((el.offsetHeight-16)/(size*1.26)))}
      };
    }
  });
  const after=(mode,n)=>mode===1?-n:n;
  study({
    group:'Vertical margins',question:'Why do two vertical margins leave just one gap?',
    controls:['First bottom/6 52 2/ px','Second magnitude/4 48 2/ px'],defaults:[32,14],
    links:[spec('Collapsing margins','CSS2/box.html#collapsing-margins'),mdn('Margin collapse','CSS/Guides/Box_model/Margin_collapsing')],
    heading:'The layout mode changes the arithmetic',
    evidence:'Adjoining positive margins of normal sibling blocks can collapse to the larger margin. A negative margin reduces the positive amount. For multiple negative margins the most negative one participates. Grid items have separate margins, so two positive margins here add. Parent and child margins have their own conditions for collapse.',
    experiment:'Use 32 px and 14 px. The gap changes from 32 to 18 to 46 px. Make the negative margin larger than the first margin to see the boxes overlap.',
    rows:[
      ['margin-collapse','Margin collapse','Two adjoining vertical margins of ordinary blocks can share the same space. The larger one sets the gap.','Changing the smaller margin can appear to do nothing. Borders and new layout contexts can change which margins meet.','Increase the second margin slowly through the first value. Watch when the gap starts growing.','Measure the gap between adjacent blocks. Preserve their flow and compare both margins to the actual edge distance. Assign spacing to one side if two competing values are misleading.'],
      ['negative-margin','Negative margin','A negative top margin pulls the following block back toward the first one. A collapsed positive margin can offset that pull.','A large pull can hide text or cover a focus indicator.','Raise the second value past the first. A negative readout means overlap.','Pull the second block toward its neighbor with a negative block margin. Keep the source order. Check actual edge separation with wrapped and enlarged text.'],
      ['grid-margins','Independent grid margins','Margins on separate grid items stay separate. The two edges can contribute their full space between rows.','Existing margins can double the space expected when converting a block list to a grid.','Compare the total with the sum of the two margins.','Use a grid for independent row margins. Keep item order and widths. Measure the combined space and remove redundant margins before adding a row gap.']
    ],
    recipe:([m,a,b])=>`.list { display: ${m===2?'grid':'block'}; }\n.first { margin-bottom: ${a}px; }\n.next { margin-top: ${after(m,b)}px; }`,
    page([m,a,b]){
      return {
        html:`<div class="desk"><div class="sample-title">PICKUP TIMES</div><div class="list stripe"><div class="first">Saturday · 10 am</div><div class="next">Sunday · 2 pm</div></div></div>`,
        css:`& .list{display:${m===2?'grid':'block'};padding:12px;border:1px dashed #83a29a}
          & .list div{padding:14px 16px 27px;background:var(--green);font-weight:600;color:white;border-radius:6px}
          & .list .first{margin-bottom:${a}px}
          & .list .next{margin-top:${after(m,b)}px;padding-block:14px;background:#f1bf83;color:#382a1b}`,
        mount:({find,report})=>()=>report('First '+px(a),'Second '+px(after(m,b)),'Edge gap '+px(gap(find('.next'),find('.first'))))
      };
    }
  });

  const bfc=mdn('Containing floats','CSS/Guides/Display/Block_formatting_context');
  const floatFix=['.summary { display: block; }','.actions { clear: both; }','.summary { display: flow-root; }'];
  study({
    group:'Float containment',question:'Why does a thumbnail stick out below its card?',start:'flow-root',
    controls:['Image side/84 172 4/ px','Summary/Single line,Short note,Long note'],defaults:[136,0],
    links:[bfc,css('Clearing a float','clear')],
    heading:'Which element moves when a float is cleared?',
    evidence:'The image floats beside the text. An ordinary block can measure its height from the short text while the float continues below it. Clear moves the following block past earlier floats. Flow-root creates an independent block formatting context around the summary so its automatic height encloses its own float.',
    experiment:'Use a short line under a tall thumbnail. Compare where the pale summary ends and where the dark footer begins. Then lengthen the text until it determines the height.',
    rows:[
      ['floating-image','Floating image','A floated picture shifts the lines beside it. The parent can end before the bottom of the picture.','Text in the next block can also wrap around the exposed part of the float.','Track the pale background relative to the image and footer.','Float the thumbnail beside the summary. Keep its aspect ratio. Compare long and short text and check whether the next section also wraps.'],
      ['clear-float','Clear a following block','Clear pushes the next block below a preceding float in the same context.','The parent can still end early, leaving the image outside its background.','Look at the hatched space between the pale summary and green footer.','Clear both float sides on the following section. Preserve the float and check the gap and parent border with a one-line caption.'],
      ['flow-root','Flow root','A new block formatting context encloses internal floats. The parent grows to hold the tallest part of this layout.','A float outside the new context also interacts differently with this block.','The pale background now extends to the bottom of the thumbnail.','Use display flow-root on the floated card. Keep normal content overflow visible. Test both a tall thumbnail and a long summary for spill into the next card.']
    ],
    recipe:([m])=>'.thumb { float: left; }\n'+floatFix[m],
    page([m,side,n]){
      return {
        html:`<div class="desk"><div class="sample-title">FROM THE KILN</div><div class="strip stripe"><div class="summary"><div class="thumb">${art()}</div><b>Vase No. 8</b>${n?'<p>'+('A pale gold slip breaks into soft lines across the shoulder. ').repeat(n===1?1:4)+'</p>':''}</div><div class="actions">Pickup in store</div></div></div>`,
        css:`& .strip{display:flow-root}
          & .summary{display:${m===2?'flow-root':'block'};padding:12px;background:#efe2ca}
          & .thumb{float:left;width:${side}px;max-width:48%;aspect-ratio:1/1;margin-right:12px;background:#d9e3da;border-radius:4px;display:grid;place-items:center}
          & .actions{clear:${m===1?'both':'none'};padding:12px;background:var(--green);color:white;font-weight:600}`,
        mount:({find,report})=>()=>{const box=find('.summary'),pic=find('.thumb');
          report('Summary '+px(box.offsetHeight),'Image past edge '+px(Math.max(0,-gap(box,pic)-box.offsetHeight)),'Footer gap '+px(gap(find('.actions'),box)))}
      };
    }
  });
  const shapes=['inset(5% 7% 5% 7%)','circle(44%)','polygon(0 6%,58% 6%,96% 50%,58% 94%,0 94%)'];
  study({
    group:'Text around shapes',question:'Can the copy follow the outline of an illustration?',
    controls:['Picture width/112 214 2/ px','Clearance/0 18/ px','Body size/15 21/ px'],defaults:[168,8,17],
    links:[spec('Float shapes','css-shapes-1/#shape-outside-property'),css('Distance from a shape','shape-margin')],
    heading:'Draw the edge and the wrapping boundary separately',
    evidence:'Shape-outside defines the area that a float excludes from neighboring lines. Clip-path cuts the visible image to match it. Shape-margin asks for more room around the wrap shape within the float’s margin box. Whole words can leave larger gaps. The readout samples actual line starts.',
    experiment:'Switch from a rectangle to a circle and read the first few offsets. Add clearance and watch for words that move to the next line. Increase the type size to change the line spacing.',
    rows:[
      ['inset-wrap','Inset wrap','An inset boundary brings text closer than the edges of a padded rectangular float.','The text may cover part of the image if its painted edge extends past the boundary.','Follow the straight space between the image and copy.','Set an inset shape on the floated illustration. Preserve image proportions. Check the first and last lines for overlap at two font sizes.'],
      ['circle-wrap','Circular wrap','Lines near the top and bottom can move closer to the center of the circular image.','Very short lines can break a paragraph into hard-to-read fragments.','Read the line starts above and below the widest part of the circle.','Wrap body copy around a circular float. Match the clipping and exclusion radii. Verify clearance and words per line in a narrow column.'],
      ['polygon-wrap','Polygon wrap','A polygon can follow a slanted edge and reserve a different width at each line.','An intricate silhouette can produce distracting changes in line length.','Watch the central point push adjacent words farther right.','Simplify the silhouette into a wrap polygon. Keep the same picture and text. Check that long words and larger text stay clear of every edge.']
    ],
    recipe:([m,w,pad])=>`.image {
  float: left;
  width: ${w}px;
  shape-outside: ${shapes[m]};
  clip-path: ${shapes[m]};
  shape-margin: ${pad}px;
}`,
    page([m,w,pad,size]){
      return {w:514,html:`<div class="desk"><div class="sample-title">FIELD NOTES · NO. 7</div><div class="image">${art(1)}</div><p class="copy">At dawn we unload the kiln. Each cup has a blush of iron where the glaze ran thin. The tallest vessel sits near the door, still warm enough to fog the glass. We bring it outside to see how its colors change under an open sky. The first light picks out two lines around its shoulder.</p></div>`,
        css:`& .image{float:left;width:${w}px;aspect-ratio:1;display:grid;place-items:center;background:#e8c597;clip-path:${shapes[m]};shape-outside:${shapes[m]};shape-margin:${pad}px}
          & .image svg{width:82%}
          & .copy{font:${size}px/1.48 Georgia,serif}`,
        mount:({find,page,report})=>()=>{const copy=find('.copy'),range=document.createRange();range.selectNodeContents(copy);
          const origin=copy.getBoundingClientRect().left;
          const starts=[...range.getClientRects()].slice(0,5).map(r=>Math.round((r.left-origin)/(+page.style.zoom||1)));
          report('First line offsets '+starts.join(' / ')+' px')}
      };
    }
  });
  const ratioRule=m=>['auto','4 / 3','auto 4 / 3'][m];
  study({
    group:'Space for images',question:'Why does the text jump when a picture loads?',start:'reserve-ratio',
    controls:['Image width/160 400 10/ px','Initial preview/Waiting,Loaded'],defaults:[300,1],
    links:[css('Preferred aspect ratio','aspect-ratio'),mdn('Image dimensions','HTML/Reference/Elements/img')],
    heading:'Make the initial reservation visible',
    evidence:'A replaced element such as an image can supply an intrinsic ratio. One explicit ratio keeps the frame even after the image arrives. The auto plus ratio syntax lets an available natural ratio replace the fallback. Here a source is added locally on command. The dashed line records the caption position for the waiting state. The offset is a geometric measurement, separate from a browser layout stability score.',
    experiment:'Start in Waiting and load the local illustration. Compare the solid caption with the dashed guide. The asset is 5 to 3, so replacing a 4 to 3 reservation moves the caption up.',
    rows:[
      ['unreserved-image','Unreserved image','The caption starts high when a missing source supplies no intrinsic image height. Adding the image can move everything below.','A late shift can move an action away from a pointer just as someone reaches it.','Compare the old caption line with the new one after loading.','Reproduce the delayed image with dimensions unset. Preserve its true proportions. Measure the caption shift and reserve the correct space before shipping.'],
      ['reserve-ratio','Fixed aspect ratio','An explicit ratio gives the image a height from its width before the source is available. The frame stays stable.','Cover fitting can crop the actual picture when it arrives with different proportions.','The dashed line stays on the caption even as the picture appears.','Reserve the desired image ratio. Preserve the card width. Test a delayed portrait and landscape image and check both the crop and caption position.'],
      ['intrinsic-ratio','Fallback aspect ratio','A fallback ratio reserves room until the browser learns the image’s intrinsic proportions. Then the natural ratio can take over.','A guessed fallback can still move a caption when the real dimensions differ.','Toggle the source and observe the smaller upward shift.','Supply an automatic image ratio with an accurate fallback. Preserve the full picture. Test a different source ratio and measure remaining layout movement.']
    ],
    recipe:([m,w])=>`img { width: ${w}px; height: auto; aspect-ratio: ${ratioRule(m)}; object-fit: cover; }`,
    page([m,w,loaded]){
      return {
        w:450,html:`<div class="desk"><div class="sample-title">NEW COLLECTION</div><div class="photo stripe"><img alt=""><div class="caption">Volume 04 · Stoneware</div></div><button type="button"></button><p class="shop-tip">Dashed line · waiting caption</p></div>`,
        css:`& .photo{width:${w}px;position:relative;margin:0 auto 24px}
          & .photo::before{content:'';position:absolute;z-index:1;inset-inline:-8px;top:var(--origin);border-top:2px dashed #9d421e}
          & .photo img{width:100%;height:auto;aspect-ratio:${ratioRule(m)};object-fit:cover}
          & .caption{padding:9px 10px;background:#f6cb90;font-size:15px;font-weight:650}`,
        mount:({find,report})=>{
          const img=find('img'),card=find('.photo'),caption=find('.caption'),toggle=find('button');
          const origin=caption.offsetTop;
          card.style.setProperty('--origin',origin+'px');
          const show=()=>report('Image height '+px(img.offsetHeight),'Caption shift '+px(caption.offsetTop-origin),img.naturalWidth?'Asset loaded':'Waiting');
          const set=value=>{
            loaded=value;
            if(loaded)img.src='collection.svg';else img.removeAttribute('src');
            toggle.textContent=loaded?'Remove picture':'Load picture';show();
          };
          img.onload=show;toggle.onclick=()=>set(!loaded);set(loaded);
          return {measure:show,cancel:()=>{img.onload=null}};
        }
      };
    }
  });
})();
