// Inline SVG illustrations use a small viewBox, so the browser, not a resampled
// bitmap, applies each view transform, stroke or fill rule.
(() => {
  const {study,mdn,px}=window.guide.shop;
  const svg=(attr)=>mdn('SVG '+attr,'SVG/Reference/Attribute/'+attr);
  const fractions=['xMidYMid meet','xMidYMid slice','none'];
  const caption='M28 34H92Q84 47 103 58Q119 80 91 98H29Q1 80 17 58Q36 47 28 34Z';
  const base=`& .frame{margin:auto;position:relative;max-width:100%;outline:1px dashed #7e9c8b}
    & .frame svg{display:block;max-width:100%;margin:auto}
    & .frame .back{fill:#edbd82}
    & .frame .fill{fill:#176054}
    & .frame .glaze{stroke:#ffe5a7;stroke-width:4;fill:none}`;
  study({
    group:'SVG viewports',question:'Why does my SVG icon look squashed or have empty space on the sides?',start:'svg-meet',
    controls:['Viewport width/120 360 10/ px','Viewport height/90 242 4/ px'],defaults:[280,166],
    links:[svg('viewBox'),svg('preserveAspectRatio')],
    heading:'The drawing and its window have separate dimensions',
    evidence:'The drawing occupies a square viewBox of 120 by 120 units. Meet and slice preserve equal scale on both axes. Meet chooses the smaller scale to show the full drawing. Slice chooses the larger one to cover the viewport. None uses the two scale factors independently. The hatch is outside the painted square.',
    experiment:'Set the viewport width to 280 px and height to 166 px. Compare the dark circle’s shape and the four corner marks. Change both dimensions to 210 px and check whether the three modes converge.',
    rows:[
      ['svg-meet','Fit the viewBox','Uniform scaling fits the entire drawing in its window. A mismatched ratio leaves room beside it.','Extra whitespace inside the source viewBox still counts when the drawing is fitted.','All four corner marks remain visible. Inspect the stripes outside the drawing.','Keep the complete SVG visible with meet alignment. Preserve the viewBox. Test square, wide and tall hosts and check the apparent margins.'],
      ['svg-slice','Cover the viewport','The larger scale fills the viewport while preserving the original geometry. Excess artwork extends beyond the visible bounds.','An icon near an edge can be clipped even when its dimensions are valid.','Find the missing corner marks. The central circle stays round.','Fill a decorative SVG viewport with slice. Preserve proportions and choose deliberate alignment. Check the crop on both portrait and landscape hosts.'],
      ['svg-stretch','Independent axes','Allowing separate horizontal and vertical scales makes the viewBox match a differently shaped window.','Circles become ellipses and a familiar symbol can lose its proportions.','Compare the dark circle against the same circle with Fit the viewBox.','Use independent SVG scaling only for artwork that tolerates stretching. Preserve the host size. Verify circles, logos and any text against the undistorted reference.']
    ],
    lang:'html',recipe:([m,w,h])=>`<svg width="${w}" height="${h}" viewBox="0 0 120 120"
     preserveAspectRatio="${fractions[m]}">…</svg>`,
    page([m,w,h]){
      return {w:408,html:`<div class="desk"><div class="frame stripe" style="width:${w}px">
        <svg role="img" aria-label="Glazed pot, circular stamp and four corner marks" width="${w}" height="${h}" viewBox="0 0 120 120" preserveAspectRatio="${fractions[m]}" style="overflow:hidden">
          <rect class="back" width="120" height="120"/><circle cx="60" cy="21" r="10" fill="#723c26"/><path class="fill" d="${caption}"/>
          <path class="glaze" d="M18 67Q60 80 102 67M18 74Q60 87 102 74"/>
          <path stroke="#64371e" stroke-width="3" fill="none" d="M5 18V5H18M102 5H115V18M5 102V115H18M102 115H115V102"/>
        </svg></div></div>`,
        css:base,
        mount:({find,report})=>()=>{const ct=find('svg').getCTM();
          if(ct)report('Scale X '+ct.a.toFixed(2),'Scale Y '+ct.d.toFixed(2),'Window '+w+' × '+h)}
      };
    }
  });
  const vectors=['none','non-scaling-stroke'];
  study({
    group:'SVG stroke scaling',question:'Can the drawing grow without making its outline thicker?',start:'non-scaling-stroke',
    controls:['Icon size/80 300 10/ px','Stroke value/1 8'],defaults:[210,3],
    links:[svg('vector-effect'),svg('viewBox'),svg('stroke-width')],
    heading:'Separate path scale from line thickness',
    evidence:'Both outline icons use the same path and 120-unit viewBox. The left reference is 120 CSS px wide. The right icon changes size. A normal stroke scales with the drawing. Non-scaling-stroke asks the SVG renderer to keep the specified stroke width in the host coordinate space. The reported width is the simple expected value here before page zoom.',
    experiment:'Set both widths to 120 px. Compare them, then set the right width to 240 px. At a stroke value of 3 the ordinary right stroke should be 6 CSS px. Check the non-scaling version at a small size too.',
    rows:[
      ['scaled-stroke','Scaling outline','A path’s regular stroke grows with the viewBox transform, preserving its relative thickness.','A small rendering can become too fine and a large one can feel heavy next to other controls.','Double the icon width. Compare the right rim with the left.','Scale the SVG stroke with its path. Keep the drawing geometry. Compare the smallest and largest placements for line weight and legibility.'],
      ['non-scaling-stroke','Non-scaling outline','A non-scaling stroke can keep its weight steady while the path expands or contracts.','At a very small size a fixed stroke can close gaps in the symbol.','Set a thick stroke and narrow the right icon. Look for filled gaps.','Apply a non-scaling stroke where line weight must remain steady. Preserve path proportions. Test twice the size and inspect internal gaps at the smallest size.']
    ],
    lang:'html',recipe:([m,,d])=>`<path fill="none" stroke="#176054" stroke-width="${d}"
      vector-effect="${vectors[m]}" d="${caption}"/>`,
    page([m,w,d]){
      const draw=(n,mode)=>`<svg role="img" aria-label="Vase at ${n} CSS pixels" width="${n}" height="${n}" viewBox="0 0 120 120"><path d="${caption}" stroke="#176054" stroke-width="${d}" vector-effect="${vectors[mode]}" fill="none"/></svg>`;
      return {w:500,html:`<div class="desk"><div class="sample-title">120 PX REFERENCE · ${w} PX EXAMPLE</div><div class="pair">${draw(120,0)+draw(w,m)}</div></div>`,
        css:`& .pair{display:flex;align-items:center;justify-content:center;gap:14px}
          & .pair svg{display:block;background:#efe2ca;border-radius:4px}`,
        mount:({report})=>()=>report('Expected stroke · left '+px(d),'Right '+px(m?d:d*w/120))
      };
    }
  });
  const joins=['miter','bevel','round'];
  study({
    group:'Path corners',question:'Why does a thick SVG corner grow a long spike?',start:'miter-join',
    controls:['Corner opening/20 108 4/°','Stroke width/4 30 2/ px'],defaults:[44,20],
    links:[svg('stroke-linejoin'),svg('stroke-miterlimit')],
    heading:'Compare the centerline and the outside turn',
    evidence:'The dashed line is the original path. A miter extends the outside edges until they meet. An acute angle can send that intersection far from the vertex. The miter limit in this study is 4. SVG falls back to a bevel when the ratio exceeds that limit. A round join uses an arc at the corner.',
    experiment:'Use a 20 px stroke. Close the angle from 44° to 20° and look for the miter’s change to a bevel. Compare all three versions at 60° with the same width.',
    rows:[
      ['miter-join','Miter join','The two outer edges extend to a sharp point. Tight angles increase its reach until the miter limit intervenes.','Very acute corners can suddenly flatten when the limit is exceeded.','Move from 32° to 28° and compare the tip.','Use mitered corners with an explicit limit. Keep the centerline and stroke width. Test a wide turn and a tight one on either side of the fallback threshold.'],
      ['bevel-join','Bevel join','Joining the two outer endpoints directly cuts off the projecting tip.','The flattened corner can make a fine arrow or letter less distinctive.','Look at the horizontal edge at the top of the turn.','Bevel sharp icon joins to prevent long spikes. Preserve the path. Compare the corner silhouette with a miter at narrow and broad angles.'],
      ['round-join','Round join','A circular arc softens the transition around the outside of a bend.','A broad rounded corner can make a geometric mark appear heavier around the turn.','Compare the curved edge with the dashed point beneath it.','Round the joins of the outline. Keep the same centerline and width. Verify edge continuity in small and enlarged versions.']
    ],
    lang:'html',recipe:([m,,d])=>`<path stroke-linejoin="${joins[m]}" stroke-miterlimit="4"
      stroke-width="${d}" fill="none" stroke="currentColor" d="…"/>`,
    page([m,a,d]){
      const r=a*Math.PI/360,x=132*Math.sin(r),y=132*Math.cos(r);
      const path=`M${155-x} ${70+y}L155 70L${155+x} ${70+y}`;
      return {w:360,html:`<div class="desk"><div class="frame stripe">
        <svg role="img" aria-label="Enlarged bend and centerline" viewBox="0 0 310 222">
          <path d="${path}" fill="none" stroke="#176054" stroke-width="${d}" stroke-linejoin="${joins[m]}" stroke-miterlimit="4"/>
          <path d="${path}" fill="none" stroke="#ffdda0" stroke-width="2" stroke-dasharray="6 4"/>
        </svg></div></div>`,
        css:base+' & .frame{width:310px}',
        mount:({report})=>()=>report('Angle '+a+'°','Ratio '+(1/Math.sin(r)).toFixed(2),m===0&&1/Math.sin(r)>4?'Miter limit exceeded':'Join '+joins[m])
      };
    }
  });
  const caps=['butt','square','round'];
  study({
    group:'Line endings',question:'Why does a progress stroke extend beyond its measured endpoint?',start:'round-cap',
    controls:['Stroke width/4 36 2/ px','Path length/70 254 4/ px'],defaults:[22,190],
    links:[svg('stroke-linecap'),svg('stroke-width')],
    heading:'A path endpoint can differ from its painted end',
    evidence:'The dotted guides mark the exact start and end of an open horizontal path. A butt cap ends there. A square or round cap extends by half the stroke width on each end. These offsets are measured in the drawing’s coordinate system. Stroke width and viewBox units match CSS pixels in this sample before preview scaling.',
    experiment:'At width 22 and path length 190, compare the square and round tips with the flat version. Both extended versions paint 212 px of total width, despite different silhouettes.',
    rows:[
      ['butt-cap','Butt cap','A flat cap stops at the mathematical endpoint, preserving the visible centerline length.','Flat ends can look abruptly cut when the surrounding shape language is rounded.','The stroke stops exactly at the dotted guides.','Use a butt cap where the length should match the path. Preserve the endpoints. Verify alignment at both guides with a thick and thin stroke.'],
      ['square-cap','Square cap','A square ending extends the rectangular stroke by half its width on each side.','The visible stroke can collide with an adjacent mark even when the path endpoints do not touch.','Measure the extra length beyond the dotted guides.','Use square caps for projecting line ends. Preserve the intended visible span by accounting for the added width. Check adjoining strokes.'],
      ['round-cap','Round cap','Semicircular ends soften the line while projecting beyond the path endpoints.','At small values a rounded progress bar can look farther along than its centerline suggests.','Compare the visible extension with half the stroke width.','Use rounded line caps and compensate for their projection where exact length matters. Preserve the scale and check zero, low and full values.']
    ],
    lang:'html',recipe:([m,d,n])=>`<line x1="20" x2="${20+n}" y1="50" y2="50"
      stroke-linecap="${caps[m]}" stroke-width="${d}" stroke="currentColor"/>`,
    page([m,d,n]){
      const a=20,b=a+n;
      return {w:352,html:`<div class="desk"><div class="sample-title">PAINTED EXTENT</div><div class="frame">
        <svg role="img" aria-label="Stroke between two endpoint guides" width="310" height="100" viewBox="0 0 310 100">
          <line x1="${a}" y1="50" x2="${b}" y2="50" stroke-width="${d}" stroke="#176054" stroke-linecap="${caps[m]}"/>
          <path d="M${a} 14V86 M${b} 14V86" stroke="#b65027" stroke-width="2" stroke-dasharray="4 3"/>
        </svg></div></div>`,
        css:base+' & .frame{width:310px;background:#efe2ca}',
        mount:({report})=>()=>report('Path '+px(n),'Expected paint '+px(n+(m?d:0)))
      };
    }
  });

  const hole=(m,n)=>`M18 18H262V184H18Z M${140-n} ${101-n}${m===2?`V${101+n}H${140+n}V${101-n}`:`H${140+n}V${101+n}H${140-n}`}Z`;
  study({
    group:'Holes in vector shapes',question:'Why did the hole in my imported logo fill in?',
    controls:['Inner half-size/16 68 2/ units','Outline width/1 9/ units'],defaults:[48,3],
    links:[svg('fill-rule'),svg('paint-order')],
    heading:'The winding of each subpath matters',
    evidence:'The outer and inner subpaths first run in the same direction. Nonzero filling uses a signed winding count, so they reinforce each other. Evenodd checks crossing parity, which leaves this inner region empty. Reversing the inner path also opens a hole under nonzero filling. The thin outlines show both contours regardless of fill.',
    experiment:'Look for the stripe through the center. Compare the second and third methods and inspect the direction of the inner path in the sample markup. Increase the outline width and note how it occupies both sides of each boundary.',
    rows:[
      ['nonzero-fill','Nonzero winding','Nested contours with matching directions can add their winding counts. The inner region remains filled.','An imported path with unexpected winding can close a counter or aperture in the logo.','Find the outlined inner square with a solid center.','Review subpath order and winding under nonzero fill. Preserve the outside shape. Verify which regions remain filled after the export.'],
      ['evenodd-fill','Even-odd fill','An even number of crossings from the outside leaves the inner square transparent here. The contour directions can match.','Overlapping regions can also become holes when their crossing count is even.','The background stripes appear inside the center without changing the path.','Use evenodd on the intended compound SVG path. Keep both contours unchanged. Check the center, overlapping regions and browser rendering at export size.'],
      ['reverse-contour','Reversed inner contour','Reversing the inner path cancels the outer winding inside the square under nonzero filling.','A path optimizer that changes direction can alter the result if it ignores compound geometry.','Compare the hole with Even-odd fill and read how the inner contour changes.','Reverse the intended hole’s contour while retaining nonzero fill. Preserve the path bounds. Check winding direction and transparency after optimization.']
    ],
    lang:'html',recipe:([m,n,d])=>`<path fill-rule="${m===1?'evenodd':'nonzero'}" d="${hole(m,n)}"
      fill="#176054" stroke="#dc8141" stroke-width="${d}"/>`,
    page([m,n,d]){
      return {w:378,html:`<div class="desk"><div class="frame stripe">
        <svg role="img" aria-label="Two nested rectangular contours" width="280" height="202" viewBox="0 0 280 202">
          <path fill-rule="${m===1?'evenodd':'nonzero'}" d="${hole(m,n)}" fill="#176054" stroke="#dc8141" stroke-width="${d}"/>
        </svg></div></div>`,
        css:base+' & .frame{width:280px}',
        mount:({find,report})=>()=>report('Fill '+getComputedStyle(find('path')).fillRule,'Directions '+(m===2?'opposite':'same'),m?'Open center':'Filled center')
      };
    }
  });
  const rhythm=(m,n,d)=>[
    `stroke-dasharray="${n} ${100-n}" stroke-dashoffset="${d}"`,
    `stroke-dasharray="${n/4} ${(100-n)/4}" stroke-dashoffset="${d}"`,
    `stroke-dasharray="100 100" stroke-dashoffset="${100-n+d}"`
  ][m];
  study({
    group:'Stroke progress',question:'How can I reveal just part of an SVG path?',start:'normalized-progress',
    controls:['Painted amount/20 80 2/ units','Dash offset/0 18/ units'],defaults:[62,8],
    links:[svg('pathLength'),svg('stroke-dasharray'),svg('stroke-dashoffset')],
    heading:'Measure in one hundred units instead of pixels',
    evidence:'A pathLength of 100 calibrates distance calculations on the stroke. The dash and gap numbers here are unitless. Percentages in stroke-dasharray have different reference rules. Positive offsets shift the pattern toward its start. The last example deliberately adds the offset to a reveal formula. It shows how a second adjustment can shorten a progress indication.',
    experiment:'Set offset to zero and amount to 60. Compare one continuous segment, four shorter segments and an equivalent reveal. Change the offset to 10. Only the reveal now has a total visible length of 50 units.',
    rows:[
      ['normalized-progress','Normalized path','A dash and gap that sum to the normalized path length paint one segment around the ring.','A nonzero offset can place part of the segment across the starting seam.','Follow the top tick. The continuous segment can wrap around it.','Normalize the stroke path to 100 units. Preserve the geometry. Check a single dash against known fractions and avoid percentage units with a different reference.'],
      ['repeat-dashes','Repeated dash pattern','A shorter dash and gap cycle repeats around the same path. Four equal cycles can keep the total painted amount constant.','Round line caps can make the gaps visually smaller or merge neighboring segments.','Count four marks and compare their total coverage with Normalized path.','Repeat a normalized dash pattern an exact number of times. Preserve total coverage. Check the seam, cap shape and spacing at several values.'],
      ['dash-reveal','Dash offset reveal','A dash as long as the path can be shifted to expose just its remaining section. Here increasing the extra offset reduces the visible amount.','Combining phase correction and progress in one offset can produce a misleading reading.','Compare 60 units at offsets 0 and 10. The starting edge stays at the tick.','Reveal the stroke with a full-length dash and a computed offset. Keep the start point fixed. Verify actual coverage at zero, half and full progress.']
    ],
    lang:'html',recipe:([m,n,d])=>`<circle cx="110" cy="110" r="80" pathLength="100"
  transform="rotate(-90 110 110)" fill="none" stroke="#176054"
  stroke-width="16" ${rhythm(m,n,d)}/>`,
    page([m,n,d]){
      const total=m===2?n-d:n;
      return {w:400,html:`<div class="desk"><div class="frame">
        <svg role="img" aria-label="Stroke example with ${total} visible units" width="220" height="220" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="80" fill="none" stroke="#e6d5bd" stroke-width="16"/>
          <circle cx="110" cy="110" r="80" pathLength="100" transform="rotate(-90 110 110)" fill="none" stroke="#176054" stroke-width="16" ${rhythm(m,n,d)}/>
          <path d="M110 10V36" stroke="#a04424" stroke-width="2"/>
          <text x="110" y="119" text-anchor="middle" fill="#164b41" font-size="27" font-weight="650">${total} / 100</text>
        </svg></div></div>`,
        css:base+' & .frame{width:220px;outline:none}',
        mount:({report})=>()=>report('Normalized length 100','Painted '+total,'Pattern offset '+d)
      };
    }
  });
})();
