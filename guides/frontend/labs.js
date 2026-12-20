// Each study uses live HTML and CSS inside its own measured, scoped sample.
(() => {
  const g=window.guide;
  const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  const components=g.items.filter(x=>x.chapter===3);
  for(const s of components)s.variants=components.map(x=>x.id);
  const review=g.preview;
  g.preview=(s,v=s.values)=>{
    if(s.chapter===1&&s.id!=='gutters')return g.items.find(r=>r.id===['auto-fit','auto-fill','fixed-grid'][v[3]]);
    if(s.group==='Responsive images')return g.items.find(r=>r.id===(v[0]===2?'stretch':v[0]===1?'contain':s.id==='focal-point'?'focal-point':'cover'));
    return review(s,v);
  };
  const limited={'Grid and flow':v=>v[3]===2?{1:'Fixed two uses two equal tracks. Select Auto fit or Auto fill to use a minimum.'}:{}};
  g.inactive=(s,v)=>limited[s.group]?.(v)||{};
  g.guidance=(s,[width,min,size,rule,count])=>{
    const help={};
    if(s.chapter===0){
      const target=width*rule/100;
      if(width<340||width>=720)help[1]='Try 500 px of page width to cross the stacking threshold.';
      if(target>34)help[2]='The fluid size exceeds every minimum here. Lower the slope to 3 cqi or narrow the page.';
      else if(target<=size)help[3]='The minimum is active. Increase the slope to see the heading grow.';
    }
    if(s.chapter===1){
      if(rule===0&&count<=2)help[1]='Try six products to see the minimum limit the number of columns.';
      if(count===2)help[3]='Auto fit and Fixed two can coincide here. Compare with six products.';
    }
    return help;
  };
  const mdn=(title,path)=>['MDN · '+title,'https://developer.mozilla.org/en-US/docs/Web/'+path];
  const css=(title,prop)=>mdn(title,'CSS/Reference/Properties/'+prop);
  const wcag=(title,path)=>['W3C · '+title,'https://www.w3.org/WAI/WCAG22/Understanding/'+path+'.html'];
  const reflow=wcag('Reflow','reflow');
  const width='Sample width/280 900 10/ px/Simulated CSS size. The readout shows any preview scaling.';
  const thumb='<img src="collection.svg" width="1000" height="600" alt="Three ceramic vessels on a sunlit shelf">';
  const mast='<div class="loam">LOAM   /   04</div>';
  function lesson(spec){
    return (spec.question?g.series:g.add)({...spec,render(root,s,v,t,state){
      if(!state.fresh)return;
      state.fresh=false;
      state.cancel?.();state.cancel=null;state.measure=null;root.onchange=null;
      const uid='fs-'+root.id,scope='#'+uid;
      const data=spec.page(v,uid,state.ui,state.before),w=data.w||620,adaptive=!data.w;
      const style=`
       &{container-type:inline-size;font:16px/1.48 'Segoe UI',sans-serif;color:#232e28;background:#fffaf0;margin-inline:auto;--green:#14574c;--orange:#993e24;--line:#c3b5a2;--cream:#fffaf0;--ink:#172e29;--soft:#ece3d4;--accent:var(--green)}
       & *{box-sizing:border-box}
       & .loam{color:inherit;letter-spacing:3.5px;font:700 14px/1.3 system-ui;padding:15px 20px;border-bottom:1px solid #7e786840}
       & img{display:block;max-width:100%;height:auto}
       & button,& select,& input{font:inherit;letter-spacing:normal;color:inherit}
       & button{font:600 15px/1.3 'Segoe UI',sans-serif;border:1px solid transparent;border-radius:6px;padding:10px 14px;background:var(--accent);color:white;cursor:pointer}
       & button:disabled{opacity:.62;cursor:not-allowed}
       & :is(button,input,select):focus-visible{outline:3px solid #9c3815;outline-offset:3px}
       & button:hover:not(:disabled){filter:brightness(.91)}
       & h3,& h4{font:600 27px/1.1 Georgia,serif;letter-spacing:-.02em;color:inherit;margin:0;text-transform:none}
       & p{margin:0;color:inherit;font:inherit}
       & [hidden]{display:none!important}
       & label{font:inherit;color:inherit;display:block}
       & .tag{font:650 13px/1.3 system-ui;letter-spacing:.045em}
       ${data.css}
      `;
      root.innerHTML=`<style>${style.replaceAll('&',scope)}</style>
        <div class="fs-page" id="${uid}" style="width:${w}px;${adaptive?'max-width:100%':''}" ${adaptive?'data-adapt':''}>${mast}${data.html}</div>
        <div class="fs-read" role="status"></div>`;
      const page=root.querySelector(scope),find=q=>page.querySelector(q),all=q=>[...page.querySelectorAll(q)];
      function report(...facts){
        const scale=+page.style.zoom;
        if(!root.contains(page))return;
        const status=root.querySelector('.fs-read');
        const result=[page.offsetWidth+' CSS px',...facts,scale>0&&scale<.999?'Scaled to '+Math.round(scale*100)+'%':''].filter(Boolean).join(' · ');
        if(status.textContent!==result)status.textContent=result;
      }
      state.resize();
      const mounted=data.mount({page,find,all,report,ui:state.ui,before:state.before});
      state.measure=typeof mounted==='function'?mounted:mounted.measure;
      state.cancel=mounted.cancel;
      state.measure();
    }});
  }
  // Later chapters use the same mounted page, measurement and reset lifecycle.
  g.shop={lesson,mdn,css,wcag,thumb};
  lesson({
    group:'Intrinsic sizing',variants:true,
    controls:['Rule/Default flex minimum,Shrink the item,Wrap long text',width,'Sidebar/55 175 5/ px','Code length/10 48/ letters'],
    links:[css('Minimum width','min-width'),css('Overflow wrapping','overflow-wrap'),mdn('Intrinsic minimum size','CSS/Reference/Values/min-content'),reflow],
    heading:'The box and its text can fail separately',
    evidence:'The sidebar has a fixed flex basis. A long reference without spaces can set a large automatic minimum on the other item. Setting min-width to zero allows the item to shrink. The string can still escape its box. Overflow-wrap anywhere lets the browser break the text and also affects intrinsic sizing. The dashed boundary marks the available row. Overflow is confined to this example.',
    experiment:'Set the sample to 360 px and length to 36. Compare the item width and the overflow readout in each mode. Then raise the width until the unbroken string fits.',
    rows:[
      ['min-content','Intrinsic minimum',[0,360,95,36],
        'A flex item normally protects its content’s minimum size. A single unbreakable name can make that minimum unexpectedly wide.',
        'An identifier or long translated word can push a neighboring column out of view. Flexible growth alone cannot fix it.',
        'Look for the dashed right edge of the code panel and the measured overflow.',
        'Test the card with a long unbroken identifier and a fixed sidebar. Measure the element’s minimum width at a narrow viewport.','min-content intrinsic size flex automatic minimum'],
      ['min-width','Let a flex child shrink',[1,360,95,36],
        'A zero minimum lets the code panel fit the remaining space. This separates the layout constraint from the text inside it.',
        'A long code can still draw outside the smaller panel. Shrinking the box alone leaves the string unbroken.',
        'The dashed box now fits. Follow the text past its right edge.',
        'Set min-width to zero on the flexible item. Preserve the sidebar and verify the actual text still fits.','min-width 0 flexbox overflow basis'],
      ['long-text','Wrap a long identifier',[2,360,95,36],
        'Emergency wrapping gives the browser a break point inside a long token. The code can reflow within the available space.',
        'Wrapping short labels unnecessarily can make scanning harder. Some codes need a clear copy action as well.',
        'Increase the code length until a new line appears. Overflow should stay at zero.',
        'Allow long identifiers to wrap without inserting characters. Keep ordinary prose wrapping normally and check narrow widths.','overflow-wrap anywhere long url localization']
    ],
    page([mode,w,side,len]){
      return {w,html:`<div class="test"><div class="rail"><div class="side">${thumb}<b>Clay</b></div><div class="flex"><h3>Batch</h3><div class="sku">${'LOAM2026STONEWARE'.repeat(4).slice(0,len)}</div></div></div></div>`,
        css:`& .test{padding:18px 12px;overflow:auto}
        & .rail{display:flex;gap:12px;align-items:flex-start}
        & .side{flex:0 0 ${side}px;min-width:0}
        & .side img{width:100%;height:104px;object-fit:cover;border-radius:6px}
        & .side b{display:block;font:600 14px/1.3 system-ui;margin-top:8px}
        & .flex{flex:1 1 0;min-width:${mode?'0':'auto'};outline:2px dashed #bb603c;outline-offset:-1px;padding:8px;overflow-wrap:${mode===2?'anywhere':'normal'}}
        & .flex h3{font-size:clamp(16px,5cqi,23px)}
        & .sku{font:15px/1.7 Consolas,monospace;margin:14px 0;color:#155248}`,
        mount:({find,report})=>()=>{
          const holder=find('.test'),el=find('.flex');
          report('Item '+el.offsetWidth+' px','Overflow '+Math.max(0,holder.scrollWidth-holder.clientWidth)+' px','Code '+len+' characters');
        }
      };
    }
  });
  lesson({
    group:'Card alignment',variants:true,
    controls:['Alignment/Natural flow,Push price down,Shared rows',width,'Second heading/Short,Long,Very long','Card gap/4 36 2/ px','Guides/Hidden,Visible'],
    links:[mdn('Subgrid','CSS/Guides/Grid_layout/Subgrid'),css('Grid row definitions','grid-template-rows'),reflow],
    heading:'A common baseline can be shared or accidental',
    evidence:'The first mode lets content determine natural height. The second uses a flex column and an automatic margin to push the last item down. The third makes each card span four rows of the parent grid and inherit their sizes with subgrid. On very narrow samples the two cards stack and their rows are independent. Compare the measured offsets in paired mode.',
    experiment:'Set the second heading to Very long at 650 px. Trace the dotted description and price lines across both cards in each mode. Then shrink the sample below 390 px.',
    rows:[
      ['natural-cards','Independent card flow',[0,650,2,16,1],
        'Natural flow keeps each description close to its own title, with little unused space.',
        'Different heading lengths shift descriptions and prices to different heights. Comparing products takes more eye movement.',
        'Change just the second heading. Follow the first dotted line.',
        'Let each product card follow its content. Preserve source order and test short and translated headings side by side.','card natural flow price alignment'],
      ['pinned-price','Bottom-aligned prices',[1,650,2,16,1],
        'An automatic top margin absorbs spare vertical room above the price, placing it at the bottom of an equal-height card.',
        'The descriptions can still begin on different rows. A single aligned edge does not synchronize the whole card.',
        'The price lines meet while the descriptions can still shift.',
        'Use equal-height flex cards and push the price down with an automatic margin. Keep variable-length descriptions visible.','auto margin align self flex equal height cards'],
      ['subgrid','Subgrid rows',[2,650,2,16,1],
        'Sharing row sizes across related cards makes the tallest heading reserve the right space for both descriptions and prices.',
        'An unusually long heading adds space to every sibling on that row. Narrow layouts often work better as a single column.',
        'Lengthen the second name. Both descriptions should move together.',
        'Use CSS subgrid for shared image, heading, detail and price tracks. Keep a usable fallback and inspect a single-column layout.','css grid nested cards row alignment']
    ],
    page([mode,w,length,gap,show]){
      const titles=['Serving set',['Table set','Studio collection in green and rust','Limited edition tableware for late summer gatherings'][length]];
      const cards=titles.map((title,i)=>`<div class="card">${thumb}<h3>${title}</h3><p>${i?'Three pieces, one finish.':'Hand glazed in small batches.'}</p><strong>${i?'$96':'$84'}</strong></div>`).join('');
      return {w,html:`<div class="shelf">${cards}</div>`,
        css:`& .shelf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px ${gap}px;padding:17px}
        & .card{min-width:0;display:flex;flex-direction:column;gap:13px;background:#efe7d9;padding:12px;border-radius:8px}
        & .card h3{font-size:clamp(19px,4cqi,26px)}
        & .card p{font-size:15px}
        & .card img{width:100%;height:105px;object-fit:cover;border-radius:4px}
        & .card strong{color:var(--green);font-size:18px;${mode===1?'margin-top:auto':''}}
        ${mode===2?'@supports (grid-template-rows:subgrid){& .card{display:grid;grid-row:span 4;grid-template-rows:subgrid;align-items:start}}':''}
        ${show?'& .card :is(p,strong){border-top:1px dashed #aa441b}':''}
        @container (width < 390px){& .shelf{grid-template-columns:minmax(0,1fr)}}`,
        mount:({page,report,all})=>()=>{
          const delta=q=>Math.round(Math.abs(all(q)[1].getBoundingClientRect().top-all(q)[0].getBoundingClientRect().top)/(+page.style.zoom||1));
          if(page.offsetWidth<390)return report('Stacked cards · independent rows');
          report('Description offset '+delta('.card p')+' px','Price offset '+delta('.card strong')+' px',mode===2&&!CSS.supports('grid-template-rows','subgrid')?'Flex fallback':'');
        }
      };
    }
  });
  const imagePosition=css('Object position','object-position');
  lesson({
    group:'Responsive images',
    controls:['Fit/Cover,Contain,Stretch',width,'Frame ratio/0.8 3.2 0.1/ to 1/Width divided by height.','Horizontal focus/0 100 5/%','Vertical focus/0 100 5/%'],
    links:[css('Object fit','object-fit'),imagePosition,css('Aspect ratio','aspect-ratio')],
    heading:'Frame size and source size are separate decisions',
    evidence:'One original 1000 × 600 vector illustration is placed in a frame with the chosen width-to-height ratio. Cover fills it by cropping, contain keeps the whole illustration, and fill stretches it. Object-position aligns the spare space or cropped area on each axis. A 100% position aligns the far edges. The visible percentage describes the source area, independent of resolution.',
    experiment:'Compare all three fits at a ratio of 1.0. With Cover, move the horizontal focus to keep the red vase. Widen the ratio beyond 1.67 and use the vertical control instead.',
    rows:[
      ['cover','Edge-to-edge crop',[0,610,2.4,50,45],
        'Cover enlarges the illustration just enough to fill the entire frame without changing the vessels’ proportions.',
        'The source loses its top and bottom in a wide frame or its sides in a tall frame. Important details can disappear.',
        'Change the frame ratio and watch the rim of the red vessel and the edge of the shelf.',
        'Use object-fit cover in a responsive hero. Preserve the subject’s proportions and verify the crop at both extremes.','hero aspect ratio object fit crop'],
      ['focal-point','Focal position',[0,440,1,100,50],
        'Moving the alignment shifts which part of the oversized picture stays inside the frame. Here the red vessel anchors the right edge.',
        'A position only has a visible effect along an axis with extra image or frame space. A fixed focal point may fail for a different composition.',
        'Move horizontal focus left and right. Compare which vase disappears.',
        'Align the crop to the important subject with object-position. Check both portrait and landscape frames.','object-position art direction responsive imagery focal point'],
      ['stretch','Stretched image',[2,440,1,50,50],
        'Stretch makes each image edge meet the frame independently. It fills the slot without cropping away source pixels.',
        'Mismatched ratios distort proportions. A product can look taller or shorter than the object a customer receives.',
        'Watch the round green bowl change shape. Compare it with Contain.',
        'Demonstrate non-uniform image scaling on a neutral sample. Compare with contain and preserve the original aspect ratio in the final product view.','fill stretch nonuniform scaling'],
      ['contain','Show the complete image',[1,440,1,50,50],
        'Contain scales every part of the source into the frame while preserving shape. All three vessels remain visible.',
        'Unused space appears when the aspect ratios differ. Forcing a stretch fills that space by distorting objects.',
        'Switch to Stretch. Look at the opening of the round green bowl.',
        'Use contain for uncropped product images. Give unused space an intentional surface color and check that shapes stay round.','letterboxing object fit contain fill']
    ],
    page([fit,w,ratio,x,y]){
      return {w,html:`<div class="crop">${thumb}</div><div class="desc"><h3>Glaze studies</h3><span class="tag">01 — 03</span></div>`,
        css:`& .crop{width:100%;aspect-ratio:${ratio};background:repeating-linear-gradient(45deg,#ded6c6 0 7px,#e6dfd0 7px 14px)}
        & .crop img{width:100%;height:100%;object-fit:${['cover','contain','fill'][fit]};object-position:${x}% ${y}%}
        & .desc{padding:17px;display:flex;align-items:center;justify-content:space-between;gap:8px}
        & .desc h3{font-size:clamp(20px,5cqi,29px)}`,
        mount:({find,report})=>()=>{
          const pic=find('img'),visible=Math.min(ratio/(5/3),5/3/ratio);
          report('Frame '+pic.offsetWidth+' × '+pic.offsetHeight,fit===2?'Stretched · shape changes':
            fit?'Full image · '+Math.round((1-visible)*100)+'% spare frame':Math.round(visible*100)+'% of source visible',fit===2?'':ratio<5/3?'Horizontal alignment':'Vertical alignment');
        }
      };
    }
  });
  limited['Responsive images']=([mode,,ratio])=>{
    const off='Stretch has no spare space to align.';
    if(mode===2)return {3:off,4:off};
    return ratio<5/3?{4:'This frame varies horizontally. A wider ratio activates vertical alignment.'}:
      {3:'This frame varies vertically. A narrower ratio activates horizontal alignment.'};
  };
  function luminance(rgb){
    const c=rgb.map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*c[0]+.7152*c[1]+.0722*c[2];
  }
  g.contrast=(rgb,bg)=>{
    const x=luminance(rgb),y=luminance(bg);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  const color=rgb=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
  lesson({
    group:'Color roles and contrast',
    controls:['Palette/Pine,Clay,Ink','Surface/Linen,Charcoal','Accent strength/15 100 5/%','Button label/White,Charcoal','Adapt for dark/Off,On'],
    links:[wcag('Contrast minimum','contrast-minimum'),wcag('Non-text contrast','non-text-contrast'),['USWDS · Design tokens','https://designsystem.digital.gov/design-tokens/']],
    heading:'The same color has several neighbors',
    evidence:'The sample mixes an accent with an opaque background in sRGB. We compute relative luminance from the resulting channels. At WCAG AA, normal text usually needs at least 4.5 to 1. Essential visual cues for an enabled control or graphical object generally need 3 to 1 against their adjacent color. The button-label and outline checks are separate. A ratio in this sample cannot certify a whole page.',
    experiment:'Keep the linen surface and weaken the accent until the text check fails. Observe the outline. Switch to charcoal and change both the accent and its label. Decisions use the unrounded ratios.',
    rows:[
      ['text-contrast','Foreground contrast',[0,0,85,0,0],
        'A visible lightness difference helps readers distinguish a letter from its background. Saturation alone can hide a weak pairing.',
        'A color strong enough for an icon can still fail for small text. A single check cannot cover gradients or photographs.',
        'Lower accent strength. Compare the small label and the outlined swatch as the ratios change.',
        'Measure normal text against its actual solid background and keep the unrounded contrast at or above 4.5 to 1. Test both themes.','WCAG AA relative luminance contrast ratio accessibility'],
      ['control-contrast','Control boundaries',[1,0,70,0,0],
        'An outline can identify a control against its surroundings. The label inside a filled action has a separate foreground and background.',
        'A high-contrast label alone may leave an essential boundary hard to see. Check the visual information that identifies each state.',
        'Watch the outline score and the label score. Change just the label color.',
        'Check necessary control boundaries against adjacent surfaces separately from the text inside. Verify focus and selection with additional cues.','non text contrast icons input border contrast'],
      ['theme-tokens','Theme remapping',[0,1,100,1,1],
        'Mapping a semantic accent to a lighter value on a dark background can preserve the separation between a link and its surface.',
        'Making an accent lighter can reduce the contrast of white text placed on it. Related foreground roles need their own mapping.',
        'Disable adaptation on the dark surface. Then restore it and toggle the button label.',
        'Define accent and on-accent tokens for two themes. Verify both pairs and leave a non-color identifier for each action.','semantic colors design tokens dark mode light theme']
    ],
    page([tone,dark,pct,label,adapt]){
      const paper=dark?[28,37,43]:[255,250,240],ink=dark?'#f8f2e7':'#162b2a';
      const orig=(dark&&adapt?[[132,218,191],[255,174,132],[182,198,255]]:[[17,76,67],[151,55,23],[50,60,130]])[tone];
      const accent=orig.map((c,i)=>Math.round(paper[i]+pct/100*(c-paper[i]))),text=label?[20,32,34]:[255,255,255];
      const a=g.contrast(accent,paper),b=g.contrast(text,accent);
      const note=(n,floor)=>n.toFixed(3)+'∶1 · '+(n>=floor?'meets ':'below ')+floor;
      return {html:`<div class="sample"><div class="tag">SAMPLE PAIRS</div><h3>Earth pigments</h3>
        <div class="pair"><span class="demo-link">Care instructions</span><strong>${note(a,4.5)}</strong></div>
        <div class="pair"><span class="swatch"><i></i>Glaze sample</span><strong>${note(a,3)}</strong></div>
        <div class="pair"><span class="demo-action">Save finish</span><strong>${note(b,4.5)}</strong></div></div>`,
        css:`& .sample{background:${color(paper)};color:${ink};padding:22px;--sample:${color(accent)}}
        & h3{margin:8px 0 18px;font-size:clamp(22px,6cqi,34px)}
        & .pair{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:12px 0;border-top:1px solid #93948665}
        & .pair strong{font:600 14px/1.35 system-ui}
        & .demo-link{color:var(--sample);text-decoration:underline}
        & .swatch{display:flex;align-items:center;gap:8px}
        & .swatch i{width:24px;height:24px;border:3px solid var(--sample);border-radius:5px}
        & .demo-action{font-weight:600;background:var(--sample);color:${color(text)};padding:9px 16px;border-radius:6px}`,
        mount:({report})=>()=>report('Accent '+color(accent),'Surface '+color(paper),'Label '+color(text))
      };
    }
  });
  limited['Color roles and contrast']=v=>!v[1]?{4:'Adaptation applies on the charcoal surface.'}:{};
  lesson({
    group:'Editorial type',
    controls:['Text measure/24 74 2/ ch/One ch uses the width of the font’s zero glyph.','Body size/14 24/ px','Line height/1 2.2 0.05/×','Heading scale/1.2 3.2 0.1/×','Typeface/Book,Modern,Utility'],
    links:[['USWDS · Typography','https://designsystem.digital.gov/components/typography/'],css('Line height','line-height'),reflow],
    heading:'Measure the line that actually fits',
    evidence:'Body width is limited in ch, but the available slot can be narrower. A line-height multiplier scales with body type. The heading scale separately multiplies the body size. Line count comes from the rendered paragraph. Installed font metrics, zoom and text length change the result. These are comparison settings, not universal targets.',
    experiment:'Fix size at 18 px and reduce the measure. Watch the line count. Keep the same measure while switching typeface, then raise the body size and check for clipping.',
    rows:[
      ['measure','Reading measure',[32,18,1.5,2,0],
        'A bounded column shortens the return from one line end to the next. It can keep prose readable inside a wide layout.',
        'Very short lines create frequent breaks. A ch width only approximates a character count in proportional type.',
        'Read the first sentence at two widths and compare actual line counts.',
        'Set a maximum prose measure relative to the typeface. Keep margins fluid and test long words on a narrow panel.','line length measure responsive text ch units'],
      ['leading','Line spacing',[42,18,1.8,2,0],
        'Space between baselines helps readers distinguish adjacent lines. A unitless multiplier follows font-size changes.',
        'Too much space makes related lines look separate. Very tight spacing can crowd descenders and accents.',
        'Change line height without changing size. The measured line count stays put while the block grows.',
        'Tune unitless line height with the intended font. Check accents, descenders and large text without clipping.','leading line-height typography vertical rhythm'],
      ['type-scale','Type hierarchy',[42,17,1.5,2.7,1],
        'A deliberate size difference lets a heading signal the start of a new section before the reader processes the words.',
        'A large desktop heading can wrap into many lines in a small slot. Body size and hierarchy need testing together.',
        'Reduce the heading scale while keeping the body constant. Compare where the paragraph begins.',
        'Use a consistent heading-to-body ratio. Preserve body readability and verify the headline at long copy lengths.','typographic scale design language hierarchy frontend aesthetics']
    ],
    page([measure,size,leading,ratio,family]){
      const face=['Georgia,serif','system-ui,sans-serif','Consolas,monospace'][family];
      return {html:`<div class="feature"><div class="prose"><span class="tag">FIELD NOTES   /   08</span>
      <h3>A glaze made of ash</h3><p>After the kiln cools, a pool of green appears where the glaze ran thick. At the rim it thins to honey. Turn the bowl toward a window and a fine network of lines catches the light.</p></div></div>`,
      css:`& .feature{padding:clamp(18px,5cqi,36px);background:#f2e7d6}
      & .prose{font:${size}px/${leading} ${face};max-width:${measure}ch;margin:auto}
      & .prose h3{font:600 ${ratio}em/1.07 ${face};margin:14px 0 16px}
      & .tag{color:var(--orange)}`,
      mount:({report,find})=>()=>{
        const el=find('p'),height=parseFloat(getComputedStyle(el).lineHeight);
        report('Limit '+measure+'ch','Column '+el.offsetWidth+' px',Math.round(el.offsetHeight/height)+' lines',height.toFixed(1)+' px line height','Heading '+(size*ratio).toFixed(1)+' px');
      }};
    }
  });
  const apg=(name,path)=>['WAI · '+name,'https://www.w3.org/WAI/ARIA/apg/patterns/'+path+'/'];
  const status=wcag('Status messages','status-messages');
  lesson({
    group:'Pointer and keyboard states',
    controls:['Preview/Live,Hover,Focus,Press,Disabled','Focus width/1 6/ px','Press travel/0 8/ px','Transition/0 450 25/ ms','Motion preference/System,Reduce'],
    links:[mdn('Focus visibility','CSS/Reference/Selectors/:focus-visible'),mdn('Hover','CSS/Reference/Selectors/:hover'),mdn('Active state','CSS/Reference/Selectors/:active'),mdn('Reduced motion','CSS/Reference/At-rules/%40media/prefers-reduced-motion'),apg('Button pattern','button')],
    heading:'A picture of focus is different from real focus',
    evidence:'In Live mode, use a pointer or Tab to the button, then hold Space. The preview options expose a named visual state without moving keyboard focus. Disabled uses the native disabled attribute. The saved state is independent of pointer pressure. Reduced motion removes travel and transitions while retaining visible press feedback. The system preference remains in force.',
    experiment:'Tab to Save finish and hold Space. Release to toggle it. Switch to Disabled and confirm that the next Tab skips it. Compare the same action with motion reduced.',
    rows:[
      ['hover-state','Hover feedback',[1,3,3,125,0],
        'A change under the pointer can identify an interactive target before activation. A persistent button shape keeps it identifiable while at rest.',
        'Touch users may never hover. Essential information or actions cannot depend on this cue alone.',
        'Switch Preview to Live. Move on and off the button without clicking.',
        'Add a restrained hover response. Preserve a clear resting affordance and test with touch and keyboard only.','mouseover hover button microinteraction'],
      ['focus-visible','Keyboard focus',[2,4,3,125,0],
        'An outer ring identifies the next keyboard target without requiring a persistent selection. Space or Enter can then activate the button.',
        'A forced outline does not prove that the control can actually receive focus. A clipped or low-contrast ring can disappear.',
        'Change ring width, then return to Live and reach the button with Tab.',
        'Use a visible keyboard focus style. Preserve its outline at every container edge and verify activation independently of focus.','focus-visible accessibility tab keyboard focus ring'],
      ['active-state','Press and release',[3,3,5,100,0],
        'A brief pressed treatment acknowledges input before the action completes. A separate saved indicator records the result after release.',
        'If a persistent toggle and a held press look identical, a person can confuse the current action with its lasting result.',
        'Hold Space in Live mode, then release. Compare the temporary press with the saved status.',
        'Distinguish active, toggled and disabled states. Keep an accessible toggle name and verify state after release.','active pointerdown unavailable disabled selected pressed'],
      ['reduced-motion','Reduced motion',[0,3,6,325,1],
        'Color and text can confirm a state change without moving the control. Respecting a reduced-motion preference preserves this feedback.',
        'Removing all feedback leaves the action ambiguous. The interface still needs a visible and programmatic result.',
        'Try Live mode with Reduce selected. The saved state still changes without travel.',
        'Honor reduced-motion preferences. Remove decorative travel while preserving press, focus and result feedback.','prefers-reduced-motion transition interaction animation']
    ],
    page([mode,ring,travel,duration,preference],uid,ui){
      const forced=['live','hover','focus','down','disabled'][mode],system=motion?.matches;
      const reduced=!!preference||system;
      return {html:`<div class="statecard">${thumb}<div><h3>Garden glaze</h3>
        <button type="button" class="act ${forced}" aria-pressed="${!!ui.saved}" ${mode===4?'disabled':''}>Save finish</button>
        <p class="saved" role="status"></p></div></div>`,
      css:`& .statecard{display:flex;align-items:center;gap:26px;padding:24px;flex-wrap:wrap}
        & .statecard>div{flex:1 1 190px}
        & .statecard img{width:44%;border-radius:8px;aspect-ratio:1.04;object-fit:cover}
        & button.act{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin:26px 0 18px;font-size:16px;min-height:44px;background:#16594f;transition:background ${reduced?0:duration}ms,transform ${reduced?0:duration}ms;filter:none}
        & button.act:is(.hover,.live:hover){background:#197967;box-shadow:0 3px 0 #092c29}
        & button.act:is(.focus,:focus-visible){outline:${ring}px solid #963719;outline-offset:4px}
        & button.act:is(.down,.live:active){background:#0d342e;box-shadow:inset 0 2px 6px #0006;transform:translateY(${reduced?0:travel}px)}
        & button.act:disabled{background:#606760;opacity:.76;cursor:not-allowed}
        & .saved{font:600 15px/1.5 system-ui}
        @container (width < 490px){& .statecard img{width:100%;height:130px}}`,
      mount:({find,report})=>{
        const el=find('.act');
        function read(){
          find('.saved').textContent=mode===4?'Saving unavailable':ui.saved?'✓ In your collection':'Not saved';
          const real=el.disabled?'Disabled':el.matches(':active')?'Pressed':el.matches(':focus-visible')?'Keyboard focus':el.matches(':hover')?'Hover':'Rest';
          report(mode?'Preview '+forced:'Live · '+real,ring+' px focus ring',reduced?'Reduced motion':travel+' px travel over '+duration+' ms');
        }
        el.onclick=()=>{ui.saved=!ui.saved;el.setAttribute('aria-pressed',ui.saved);read()};
        for(const e of ['pointerenter','pointerleave','focus','blur','pointerdown','pointerup','keyup','keydown'])el.addEventListener(e,()=>requestAnimationFrame(()=>{if(el.isConnected)read()}));
        return read;
      }};
    }
  });
  limited['Pointer and keyboard states']=v=>{
    const reason='Motion is reduced. Travel and transition are suppressed.';
    if(motion?.matches)return {2:reason,3:reason,4:'Your system requests reduced motion. Movement stays off in both views.'};
    return v[4]?{2:reason,3:reason}:{};
  };
  lesson({
    group:'Form validation',variants:true,
    controls:['Validate/After submit,On blur,As you type','Initial entry/Empty,One letter,Sample word','Minimum letters/2 8','Error style/Text only,Text and outline','Hint position/Before input,After input'],
    links:[['MDN · Client-side form validation','https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation'],mdn('Invalid state','Accessibility/ARIA/Reference/Attributes/aria-invalid'),['WAI · Form notifications','https://www.w3.org/WAI/tutorials/forms/notifications/'],wcag('Error identification','error-identification')],
    heading:'When does an incomplete answer become an error?',
    evidence:'This local practice form accepts a word of at least the chosen number of letters A to Z. No sign-in or network request is involved. The field has a label, a linked hint and an error description. The code only marks it invalid after the chosen trigger. A failed submit returns focus. Real international text needs a rule suited to the language.',
    experiment:'Start with one letter. Tab out, return to type and submit. Change the validation trigger and compare when the first actionable message appears. Correct the word and confirm the warning clears.',
    rows:[
      ['submit-errors','Submit validation',[0,1,4,1,0],
        'Waiting until submission lets a person type without being told an unfinished word is wrong. Focus then returns to the field that needs work.',
        'On a long form, waiting until the end can force a person to retrace many steps.',
        'Select Check label with one letter. Fix the entry without leaving the field.',
        'Validate on submission, explain the repair in words and focus the incorrect field. Preserve entered values on failure.','form error prevention required submit invalid'],
      ['blur-errors','Validate on exit',[1,1,4,1,0],
        'Leaving the field can signal a completed attempt. A nearby message then appears while the context is still fresh.',
        'A person can leave temporarily to look up information. A premature warning can interrupt their task.',
        'Type one letter and use Tab. Check the message with the keyboard.',
        'Validate touched fields on blur and clear a stale warning when corrected. Keep native labels and associated descriptions.','onblur touched field validation'],
      ['inline-errors','Live validation',[2,0,4,1,0],
        'Immediate feedback can guide a constrained entry while the person is editing. The message describes a specific next change.',
        'Validating every partial word can be distracting. Announcing repeated identical errors makes this worse.',
        'Type one letter at a time until the message clears. Then add a digit.',
        'Show a precise live constraint for a short code. Avoid repeated announcements and test correction with a keyboard.','inline error validation accessible form feedback']
    ],
    page([when,preset,min,outline,position],uid,ui){
      if(ui.preset!==preset){ui.value=['','A','Stoneware'][preset];ui.preset=preset}
      if(ui.when!==when){ui.touched=false;ui.when=when}
      const hint=`<p id="${uid}-hint" class="hint">Use at least ${min} letters, A to Z. Try “Stoneware”.</p>`;
      return {html:`<form novalidate><h3>Personalize a pot</h3>
        <label for="${uid}-word">Sample word (required)</label>${position?'':hint}
        <input id="${uid}-word" type="text" required maxlength="20" autocomplete="off" aria-describedby="${uid}-hint ${uid}-error">
        ${position?hint:''}<p class="err" role="status" id="${uid}-error"></p>
        <button type="submit">Check label</button></form>`,
        css:`& form{padding:26px;max-width:480px;margin:auto}
        & form label{display:block;font-weight:650;margin-top:22px}
        & .hint{font-size:15px;margin-top:5px}
        & input[type=text]{display:block;background:white;border:2px solid #747b78;padding:9px 12px;width:100%;font-size:17px;border-radius:6px;margin:10px 0}
        & input[aria-invalid=true]{${outline?'border-color:#a92d13;box-shadow:0 0 0 1px #a92d13':''}}
        & .err{font-size:15px;color:#992d17;min-height:28px;margin:10px 0}
        & .err.ok{color:#14574c}`,
        mount:({find,report})=>{
          const input=find('input'),error=find('.err');
          input.value=ui.value;
          const check=submit=>{
            const value=input.value;
            const issue=!value?'Enter a word.':!/^[a-zA-Z]+$/.test(value)?'Use letters A to Z only.':value.length<min?'Add '+(min-value.length)+' more '+(min-value.length===1?'letter.':'letters.'):'';
            input.setCustomValidity(issue);
            const active=ui.touched&&!!issue;
            if(active)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
            const msg=active?issue:submit&&!issue?'✓ Ready to print. Nothing was sent.':'';
            if(error.textContent!==msg)error.textContent=msg;
            error.classList.toggle('ok',!issue);
            report(['Submit','Blur','Live'][when],value.length+' of 20 entered',active?'Error visible':ui.touched?'Valid':'Awaiting validation');
            if(submit&&issue)input.focus();
          };
          input.oninput=()=>{ui.value=input.value;if(when===2)ui.touched=true;check(false)};
          input.onblur=()=>{if(when===1){ui.touched=true;check(false)}};
          find('form').onsubmit=e=>{e.preventDefault();ui.touched=true;check(true)};
          return ()=>check(false);
        }};
    }
  });
  lesson({
    group:'Panel navigation',variants:true,
    controls:['Pattern/Automatic tabs,Manual tabs,Accordion','Open panel/Material,Delivery,Care','Heading size/14 22/ px','Panel inset/8 32 2/ px'],
    links:[apg('Tabs','tabs'),apg('Accordion','accordion'),wcag('Keyboard','keyboard')],
    heading:'Focus can move before selection',
    evidence:'The tabs expose one panel at a time. Left and Right move focus. Home and End reach the extremes. In automatic mode the focused tab also opens. Manual mode waits for Space, Enter or a click. In an accordion, each header is a button with its own expanded state. Multiple answers can remain open.',
    experiment:'Focus Material, press Right twice and watch which panel is selected. Compare manual activation, then open two accordion sections without closing the first.',
    rows:[
      ['auto-tabs','Automatic tabs',[0,0,16,18],
        'When a panel is ready immediately, changing it with arrow-key focus lets people scan sections without an extra activation.',
        'If a panel needs a slow request, loading on every focus change interrupts keyboard exploration.',
        'Use Tab to reach the selected tab, then press Right. The content follows.',
        'Create a labeled tablist for local panels. Support arrows, Home and End, keep one tab stop and link every tab to its panel.','ARIA roving tabindex tabs keyboard component pattern'],
      ['manual-tabs','Manual tabs',[1,0,16,18],
        'Separating focus from activation lets people browse available labels while the current panel stays in view.',
        'When focus and selection look identical it can be hard to tell whether a panel actually opened.',
        'Use Right, then Space. The focus outline moves before the filled tab.',
        'Move focus with arrows and commit selection with Space or Enter. Make focused and selected states visually distinct.','lazy tabs manual activation keyboard navigation'],
      ['accordions','Accordion sections',[2,0,16,18],
        'Each heading can reveal its own detail in place. Keeping two panels open supports direct comparison.',
        'Collapsing information can hide essential details. Expanding many sections also moves later controls down the page.',
        'Open Delivery and Care. Confirm Material remains open.',
        'Use buttons inside headings with linked panels and expanded states. Verify keyboard activation and simultaneous expansion.','accordion sections progressive disclosure FAQs']
    ],
    page([mode,start,font,pad],uid,ui){
      const names=['Material','Delivery','Care'];
      const copy=['Stoneware with an ash glaze. The pale rim comes from a second dip.','Packed in recycled paper. The set ships in one box when all pieces are ready.','Wash by hand with warm water. Rest upside down on a soft cloth to dry.'];
      if(ui.key!==mode+':'+start)Object.assign(ui,{key:mode+':'+start,index:start,open:[start]});
      const tabs=mode!==2;
      const button=j=>`<button type="button" id="${uid}-tab${j}" aria-controls="${uid}-panel${j}" ${tabs?'role="tab"':''}>${names[j]}</button>`;
      const panel=j=>`<div class="detail" id="${uid}-panel${j}" role="${tabs?'tabpanel':'region'}" aria-labelledby="${uid}-tab${j}" ${tabs?'tabindex="0"':''}>${copy[j]}</div>`;
      const panels=tabs?`<div role="tablist" aria-label="Product details">${names.map((n,j)=>button(j)).join('')}</div>${names.map((n,j)=>panel(j)).join('')}`:names.map((n,j)=>`<h4>${button(j)}</h4>${panel(j)}`).join('');
      return {html:`<div class="product"><h3>Garden collection</h3>${panels}</div>`,
        css:`& .product{padding:21px}
        & h3{margin:0 0 22px}
        & h4{margin:8px 0}
        & [role=tablist]{display:flex;flex-wrap:wrap;gap:8px}
        & .product button{font:600 ${font}px/1.3 system-ui;background:#e6decb;color:var(--ink);border:1px solid #ac9f85;padding:9px 13px}
        & .product button:is([aria-selected=true],[aria-expanded=true]){background:var(--green);color:white;border-color:var(--green)}
        & .product h4 button{width:100%;display:flex;justify-content:space-between}
        & .product button[aria-expanded]::after{content:'+'}
        & .product button[aria-expanded=true]::after{content:'−'}
        & .detail{padding:${pad}px;margin:9px 0;background:#f0e9da;border-left:3px solid var(--green)}
        & .detail:focus-visible{outline:2px solid #a34925;outline-offset:3px}`,
        mount:({all,report})=>{
          const btns=all('.product button'),panels=all('.detail');
          function read(){
            btns.forEach((btn,j)=>{
              const chosen=tabs?j===ui.index:ui.open.includes(j);
              btn.setAttribute(tabs?'aria-selected':'aria-expanded',chosen);
              if(tabs)btn.tabIndex=chosen?0:-1;
              panels[j].hidden=!chosen;
            });
            const focused=btns.indexOf(document.activeElement);
            report(tabs?(mode?'Manual tabs':'Automatic tabs'):'Accordion',focused>=0?'Focus '+names[focused]:'',
              tabs?'Showing '+names[ui.index]:ui.open.length+' of 3 expanded');
          }
          btns.forEach((btn,j)=>{
            btn.onclick=()=>{
              if(tabs)ui.index=j;
              else ui.open=ui.open.includes(j)?ui.open.filter(n=>n!==j):ui.open.concat(j);
              read();
            };
            btn.onfocus=()=>{if(mode===0)ui.index=j;read()};
            btn.onblur=read;
            if(tabs)btn.onkeydown=e=>{
              const next={ArrowLeft:(j+2)%3,ArrowRight:(j+1)%3,Home:0,End:2}[e.key];
              if(next==null)return;
              e.preventDefault();btns[next].focus();read();
            };
          });
          return read;
        }};
    }
  });
  let beforeLoad;
  lesson({
    group:'Async content',variants:true,
    controls:['Result/Products,No matches,Error then success','Wait/200 2400 100/ ms','Reserve space/None,Empty box,Skeleton','Rows/1 4'],
    links:[status,['web.dev · Reducing layout shifts','https://web.dev/articles/optimize-cls'],wcag('Error identification','error-identification')],
    heading:'Test the interval between a request and its result',
    evidence:'Load uses a local timer. No service is contacted. The pending region reports busy, then shows products, an empty result or a recoverable error. A retry or clearing the filter leads to products. Watch the lower rule move when content arrives. The readout is a local offset change in CSS pixels. It is not a page-level layout shift score.',
    experiment:'Compare None with Skeleton at three rows and a one-second wait. Start loading. Check movement, then try the error and retry path. In a split comparison, Load starts both versions.',
    rows:[
      ['skeleton','Loading placeholders',[0,1000,2,3],
        'Reserving a slot like the final result keeps later content in place. Static placeholders can indicate what kind of content is coming.',
        'A placeholder that predicts the wrong height still causes movement. A loading shape cannot explain a permanent failure.',
        'Select Load collection. Compare how far the lower line moves after the wait.',
        'Reserve space for pending results, use a busy region and a short status, then verify the offset after content loads.','async skeleton loading layout shift pending CLS'],
      ['empty-state','Empty result',[1,1000,2,3],
        'A successful search with zero results tells the user the current filter found nothing. Offering to clear it creates a way forward.',
        'A blank panel can look like an unfinished request. A retry cannot repair an overly narrow filter.',
        'Load once, read the result, then clear the filter.',
        'Distinguish empty data from unavailable data. Explain the current constraint and let the user reset it without losing context.','zero results empty no data state'],
      ['retry-state','Recoverable error',[2,1000,2,3],
        'Identifying a failed request and leaving a retry action makes the next step explicit. The status can change without moving keyboard focus.',
        'A retry is misleading when the action cannot succeed. Repeating a consequential operation also requires duplicate protection.',
        'Load once to see failure. The same control can now retry successfully.',
        'Preserve the user’s selection after a failed read. Announce the error and make retry keyboard-operable. Test failure and recovery.','error loading retry disabled aria busy status']
    ],
    page([result,wait,reserve,n],uid,ui,before){
      const items=Array.from({length:n},(_,i)=>`<div class="result">${thumb}<b>${['Garden','Dune','Grove','Mist'][i]}</b><span>$${[58,49,32,28][i]}</span></div>`).join('');
      const placeholders='<div class="result ghost" aria-hidden="true"></div>'.repeat(n);
      const html=`<div class="request"><h3>Studio stock</h3><button type="button">Load collection</button>
        <div class="message" role="status">Ready to load</div>
        <div class="results" aria-busy="false"></div><div class="guide">Next collection ↓</div></div>`;
      return {html,css:`& .request{padding:22px}
        & .request button{margin:18px 0 12px}
        & .message{min-height:26px;margin:0 0 8px}
        & .result{display:flex;align-items:center;gap:12px;padding:8px;border-top:1px solid var(--line);height:68px}
        & .result img{width:72px;height:50px;object-fit:cover;border-radius:4px}
        & .result span{margin-left:auto}
        & .result.ghost{background:linear-gradient(90deg,#d1d6cc 0 18%,transparent 18% 21%,#e0e0d6 21% 80%,transparent 80%) 0 50% / 100% 45px no-repeat;border-color:transparent}
        & .guide{padding-top:10px;border-top:2px solid var(--green);font:600 14px/1.4 system-ui;color:var(--green)}`,
        mount:({find,report})=>{
          const btn=find('button'),results=find('.results'),message=find('.message'),marker=find('.guide');
          let timer=null,stage='Ready',change=0,attempt=0;
          function read(){report(stage,wait+' ms local timer','Offset change '+change+' px')}
          function load(){
            if(timer!==null)return;
            attempt++;
            if(!before&&g.baseline()?.item.group==='Async content')beforeLoad?.();
            stage='Pending';change=0;btn.setAttribute('aria-disabled','true');
            results.setAttribute('aria-busy','true');message.textContent='Checking stock…';
            results.style.minHeight=(reserve?68*n:0)+'px';
            results.innerHTML=reserve===2?placeholders:'';
            const start=marker.offsetTop;
            read();
            timer=setTimeout(()=>{
              timer=null;
              const final=attempt===1?result:0;
              stage=['Loaded','Empty','Failed'][final];
              message.textContent=[n+(n===1?' result':' results'),'No matches for this filter.','The stock check failed. Try again.'][final];
              results.style.minHeight='0px';results.innerHTML=final?'':items;
              results.setAttribute('aria-busy','false');btn.removeAttribute('aria-disabled');
              btn.textContent=['Load again','Clear filter','Retry'][final];
              change=marker.offsetTop-start;read();
            },wait);
          }
          if(before)beforeLoad=load;
          btn.onclick=load;
          return {measure:read,cancel(){clearTimeout(timer);if(beforeLoad===load)beforeLoad=null}};
        }};
    }
  });
  const motionPair=()=>motion?.matches?
    ['focus-visible','active-state',[0],'Focus vs press without movement','Compare the outline with the pressed color and inset shadow. The system keeps both views still.']:
    ['reduced-motion','active-state',[4],'Reduced vs moving press','Compare how far the button moves while pressed. System-level reduced motion still takes priority.'];
  g.watchMotion=refresh=>motion?.addEventListener('change',()=>{
    g.focusPairs([motionPair()]);refresh('Pointer and keyboard states');
  });
  g.focusPairs([
    ["container","stack",[0],"Wide vs narrow hero","Only the sample width changes. Watch the image and the action switch rows."],
    ["auto-fit","auto-fill",[3],"Auto fit vs auto fill","With two products, compare each card’s width and the empty track on the right."],
    ["tokens","shape",[2],"Subtle vs rounded corners","Look at the image edge and action while color and spacing stay fixed."],
    ["cover","contain",[0],"Cover vs contain","Compare cropping and spare space in a frame of the same size."],
    ["text-contrast","theme-tokens",[4],"Fixed vs adaptive accent","Compare the same accent with and without dark-theme adaptation. Check both foregrounds."],
    ["measure","type-scale",[3],"Compact vs large heading","Compare where the body starts. Typeface and line length stay the same."],
    motionPair()
  ]);
  g.keywords([
    ["container","site layout inside a narrow column component width"],
    ["container fluid stack","responsive layouts mobile CSS media queries container queries breakpoints adaptive design"],
    ["auto-fit auto-fill fixed-grid gutters subgrid","grids responsive CSS layout web design columns grid-template-columns"],
    ["tokens spacing shape theme-tokens","design systems semantic tokens components visual direction frontend aesthetics"],
    ["toggle disclosure radios","component patterns interaction states controls buttons switch options web keyboard input"]
  ],{
    'container':'responsive layouts',
    'tokens':'design systems',
    'auto-fit':'grids',
    'toggle':'component patterns',
    'focus-visible':'interaction states'
  });
  g.questions([
    ["container","Why does this section break in a narrow sidebar?"],
    ["auto-fit","Why does the last row leave so much empty space?"],
    ["tokens","How can I change a theme without editing every button?"],
    ["radios","How do I let someone choose just one option?"],
    ["long-text","Why does one long word push the page sideways?"],
    ["subgrid","How do I line up prices when descriptions wrap?"],
    ["focal-point","Why does the important part of a photo get cut off?"],
    ["text-contrast","Can people read this text against its background?"],
    ["measure","Why is this paragraph hard to follow?"],
    ["focus-visible","How can I see where the Tab key took me?"],
    ["blur-errors","When should a form show an error?"],
    ["manual-tabs","Should moving between tabs switch the panel immediately?"],
    ["retry-state","How can someone recover when loading fails?"]
  ]);

  lesson({
    group:'Cascade conflicts',question:'Why does an earlier CSS rule still win?',start:'specificity',
    controls:['Rule order/Brand first,Brand last','Brand accent/Pine,Indigo,Plum'],defaults:[0,0],
    links:[mdn('Specificity','CSS/Guides/Cascade/Specificity'),
      mdn('Cascade layers','CSS/Reference/At-rules/%40layer')],
    heading:'Two declarations compete for one custom property',
    evidence:'These are normal author declarations on the same element. A later layer wins before selector weights are compared. Inside one layer the more specific selector wins. Equal weights here leave source order to decide. Important declarations reverse layer priority. The preview reads the actual computed property.',
    experiment:'Set Brand first. Reverse the order for each technique. Inspect which changes affect the badge. In the layers example the store layer is ordered after brand and overrides its stronger selector.',
    rows:[
      ['source-order','Source order','Two equal selectors in the same context leave the last declaration in control.','Order only decides a tie after higher-priority cascade rules have been resolved.','Switch the rule order and watch the winner flip.','Resolve duplicate equal-weight declarations by ordering them explicitly. Preserve selectors. Verify the computed property before and after the change.'],
      ['specificity','Selector specificity','Two matching classes outweigh one in the same layer, even when the stronger selector comes first.','Increasing selector weight makes later overrides harder. Layers can decide first.','Count the class names on the brand and store rules.','Show which selector wins for the sample badge. Preserve CSS order. Reduce unnecessary specificity and inspect the computed property in both themes.'],
      ['layers','Cascade layers','A declared layer order gives the store override priority over the brand rule, despite its lower selector weight.','Normal unlayered rules would outrank both layers. Important rules reverse the order.','The store badge stays amber even when the stronger brand selector moves last.','Separate normal brand and store declarations into named layers. Keep selector weights. Verify the store override after reversing file order.']
    ],
    page([m,order,tone],uid){
      const brand=['#195345','#354d94','#753360'][tone],shop='#98411c';
      const selector=m?'.tag.sale':'.sale';
      const rules=[[selector,'brand',brand],['.sale','store',shop]];
      if(order)rules.reverse();
      const names=['brand','store'].map(n=>uid+'-'+n);
      const rulesCSS=rules.map(([sel,name,color])=>{
        const declaration='& '+sel+'{--label-ink:'+color+'}';
        return m===2?'@layer '+uid+'-'+name+'{'+declaration+'}':declaration;
      }).join('\n');
      return {
        css:(m===2?'@layer '+names.join(',')+';':'')+rulesCSS+`
          & .tile{padding:24px;display:grid;gap:12px}
          & .tile p{font-size:15px}
          & .sale{color:white;background:var(--label-ink);padding:9px 14px;justify-self:start;border-radius:4px}
          & .rule{padding:12px 10px;border-inline-start:6px solid;background:#eee7da;font:15px/1.6 monospace;overflow-wrap:anywhere}
        `,
        html:'<div class="tile"><span class="tag sale">IN SEASON</span><h3>Vessel No. 8</h3><p>'+
          (m===2?'Layer order · brand then store':'Both rules share one layer')+'</p>'+
          rules.map(([sel,name,color])=>'<div class="rule" style="border-color:'+color+'">'+name+' &nbsp; '+sel+' { --label-ink: '+color+' }</div>').join('')+'</div>',
        mount:({find,report})=>()=>{const win=getComputedStyle(find('.sale')).getPropertyValue('--label-ink').trim();
          report('Winner '+(win===brand?'brand':'store'),win)}
      };
    }
  });
  lesson({
    group:'Grid placement',question:'Can I fill holes in a grid without confusing keyboard users?',start:'dense',
    controls:['Columns/3 5','Feature span/2 3','Row height/48 86 2/ px'],defaults:[3,2,64],
    links:[mdn('Grid auto-placement','CSS/Guides/Grid_layout/Auto-placement'),mdn('Grid accessibility','CSS/Guides/Grid_layout/Accessibility')],
    heading:'Compare visual order with source order',
    evidence:'The first two products span several columns. Sparse placement moves forward. Dense placement can send a later item back to an earlier opening. The explicit example places product 6 first. None of these CSS rules changes the DOM sequence. The readout sorts visible tiles by their actual top and left edges.',
    experiment:'Use three columns and two-column features. Press Tab across all six products. Compare the focused product number with the visual order shown below the grid.',
    rows:[
      ['sparse','Sparse placement','The placement cursor keeps moving forward when the next wide tile will not fit.','Earlier gaps can waste space on a photo wall.','Look at the gap beside product 1.','Use sparse auto-placement for a meaningful product sequence. Preserve document order. Verify keyboard traversal against each row at three widths.'],
      ['dense','Dense placement','The browser tries earlier gaps for later items, packing more tightly.','A small item can jump visually ahead of a wide item while focus still follows the DOM.','Read the numbers across row one and then press Tab.','Test dense packing on an unordered gallery. Keep the same source sequence. Check focus order and revert if the jumps obscure meaning.'],
      ['explicit-grid','Explicit grid lines','Placing one item at a named position reserves its area before automatic placement.','Moving the most important control visually will not put it first in the reading sequence.','Product 6 takes row one and column one.','Place a featured tile at a fixed grid line. Preserve span constraints. Verify the first focus target and decide whether the source order also needs changing.']
    ],
    page([m,n,span,h]){
      return {
        css:`& .wall{display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));grid-auto-flow:row${m===1?' dense':''};grid-auto-rows:${h}px;gap:9px;padding:16px}
          & .wall button{padding:2px;font-size:18px;background:#d6e5dc;color:var(--green)}
          & .wall button:nth-child(-n+2){grid-column:span ${span};background:var(--green);color:white}
          & .wall button:last-child{background:#e8bc83;${m===2?'grid-row:1;grid-column:1;':''}}
          & .wall button[aria-pressed=true]{box-shadow:inset 0 0 0 4px var(--orange)}
          & .hint{padding:10px 16px;font-size:15px}`,
        html:'<p class="hint">Select a sample · Tab follows 1 to 6</p><div class="wall">'+
          [1,2,3,4,5,6].map(i=>'<button aria-pressed="false">'+i+'</button>').join('')+'</div>',
        mount:({all,report})=>{
          const tiles=all('.wall button');
          tiles.forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));
          return ()=>report('Visual order '+tiles.slice().sort((a,b)=>a.offsetTop-b.offsetTop||a.offsetLeft-b.offsetLeft).map(b=>b.textContent).join(' → '));
        }
      };
    }
  });
  lesson({
    group:'Scroll snapping',question:'How can I stop a gallery between two cards or center the next one?',
    controls:['Card width/110 230 10/ px','Gap/6 40 2/ px','Scroll padding/0 50 5/ px'],defaults:[170,18,20],
    links:[mdn('Scroll snap','CSS/Guides/Scroll_snap/Basic_concepts'),css('Scroll snap alignment','scroll-snap-align')],
    heading:'Choose a stop and an alignment point',
    evidence:'Proximity gives the browser discretion to snap near a target. Mandatory snapping requires a valid resting position when one is available. Padding in this study moves only the leading edge of the snap area. The first and last cards cannot move beyond the scroll range. Devices and browsers choose the details of the motion.',
    experiment:'Scroll slowly and stop partway past a card. Compare proximity and mandatory stops. Increase the left padding, then switch to center alignment and inspect a middle card.',
    rows:[
      ['proximity','Proximity snapping','Proximity snapping lets a scroll stop between cards. Release near a snap point and the browser can pull the card into alignment.','The threshold depends on the browser and input device.','Move a short distance and release between two cards.','Add optional horizontal snapping to a gallery. Keep native scrolling. Verify touch, wheel and keyboard access to every card.'],
      ['mandatory','Mandatory snapping','A required stop aligns a card after scrolling so the next view starts predictably.','Content wider than the viewport and large gaps need extra testing.','Use the Next button and inspect the leading edge after release.','Align gallery cards to required start stops. Preserve native keyboard navigation. Test zoom and the widest item for inaccessible content.'],
      ['center-snap','Center alignment','Using the center of the snap area keeps an interior card prominent with neighboring cards in view.','At the ends the gallery may not have enough scrollable space to center a card.','Compare an interior card with the last one.','Center each interior card at rest. Keep peek space on both sides. Check first and last items and account for scroll padding.']
    ],
    page([m,size,gap,pad]){
      return {
        css:`& .strip{display:flex;gap:${gap}px;overflow-x:auto;scroll-snap-type:x ${m?'mandatory':'proximity'};scroll-padding-left:${pad}px;padding:14px 0}
          & .strip:focus-visible{outline:3px solid var(--orange);outline-offset:-3px}
          & .sample{flex:0 0 ${size}px;scroll-snap-align:${m===2?'center':'start'};padding-bottom:10px;background:#e6d5bd;color:#39322b}
          & .sample:nth-child(even){background:#c8dcd1}
          & .sample:nth-child(even) img{transform:scaleX(-1)}
          & .sample strong{display:block;padding:10px}
          & .shift{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:16px}
          & .shift span{font-size:14px}`,
        html:'<div class="shift"><button>Previous</button><button>Next</button><span>'+
          ['Optional start','Required start','Required center'][m]+' · inset '+pad+' px</span></div><div class="strip" role="region" aria-label="Gallery" tabindex="0">'+
          Array.from({length:8},(_,j)=>'<div class="sample">'+thumb+'<strong>Study '+(j+1)+'</strong></div>').join('')+'</div>',
        mount:({find,all,report})=>{
          const strip=find('.strip'),buttons=all('.shift button');
          const show=()=>report('Scroll position '+Math.round(strip.scrollLeft)+' px','Span '+strip.scrollWidth+' px');
          buttons.forEach((b,j)=>b.onclick=()=>strip.scrollBy({left:(j?1:-1)*(size+gap),behavior:'instant'}));
          strip.onscroll=show;
          return show;
        }
      };
    }
  });
})();
