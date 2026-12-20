// A shared path is replayed through both brush settings. Store ink samples locally only.
(() => {
  const g=window.guide;
  // Frequent pixel comparisons and PNG exports use the same raster path on both canvases.
  g.contextOptions={willReadFrequently:true};
  g.inactive=(s,v)=>{
    if(s.chapter===4&&!v[3])return {2:'Add a second ink to see a registration offset.'};
    if(s.group==='Drawing pad'&&v[0]===0)return {3:'A circular tip looks the same at every angle. Try the flat or bristle tip.'};
    return s.off?.(v)||{};
  };
  function random(seed=87){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
  function paper(k,s,summary){
    k.head(s.title,summary,'#f8efdf');
    const rand=random();
    for(let i=0;i<1200;i++)k.box(15+rand()*690,53+rand()*337,rand()*2+.2,.75,'#90683626');
  }
  const sample=()=>{
    const rng=random();
    const curve=(x,y,sx,sy,offset=0)=>Array.from({length:110},(_,i)=>{
      const u=i/109,angle=u*Math.PI*2;
      return [x+sx*u+Math.sin(angle)*16+(rng()-.5)*5,y+sy*Math.sin(angle+offset)+(rng()-.5)*7,.17+.79*Math.sin(Math.PI*u)**.8];
    });
    return [curve(62,151,587,64,.55),curve(98,307,498,46,-.44)];
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function samples(points,v){
    const [,size,sensitivity,,smoothing,spacing]=v;
    const raw=points.map(([x,y,p],i)=>{
      const pen=p>=0?p:points.length===1?.92:.15+.85*Math.sin(i*Math.PI/(points.length-1))**.82;
      return [x,y,size*(1-(1-Math.max(.045,pen))*sensitivity/100)];
    });
    let last=raw[0],distance=0;
    const result=[last],interval=Math.max(.65,size*spacing/100);
    for(let i=1;i<raw.length;i++){
      const target=raw[i];
      const p=target.map((n,j)=>n+(last[j]-n)*(i===raw.length-1?0:smoothing/100));
      const len=Math.hypot(p[0]-last[0],p[1]-last[1]);
      if(len>0){
        for(let d=interval-distance;d<=len;d+=interval)result.push(last.map((n,j)=>n+(p[j]-n)*d/len));
        distance=(distance+len)%interval;
      }
      last=p;
    }
    return result;
  }
  g.stamps=samples;
  // Keep the shared pad available when another illustration is the last
  // open topic. Validate the same data for both direct and resumed links.
  function validPad(view){
    const paths=view?.paths;
    if(Array.isArray(paths)&&paths.length<=10000&&
      paths.reduce((n,p)=>n+(Array.isArray(p)?p.length:10001),0)<=10000&&
      paths.every(path=>path.length&&path.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&
        p[0]>=20&&p[0]<=700&&p[1]>=61&&p[1]<=391&&p[2]>=-1&&p[2]<=1)))return {paths};
  }
  let padMemory=validPad(window.guideState?.saved?.view);
  g.savedPractice=()=>padMemory;
  function pad(st){
    const cv=st.canvas,fresh=st.item.padSample||sample;
    st.paths=fresh();st.kind='Sample';st.progress=1;
    if(st.before)return {receive({paths,kind,progress}){st.paths=paths;st.kind=kind;st.progress=progress}};
    const abort=new AbortController(),listen=(name,fn)=>cv.addEventListener(name,fn,{signal:abort.signal});
    cv.classList.add('drawing');cv.tabIndex=0;
    cv.setAttribute('aria-keyshortcuts','Space ArrowUp ArrowDown ArrowLeft ArrowRight');
    cv.style.touchAction='none';cv.style.cursor='crosshair';
    let partner,active=null,penDown=false,raf=0,start=0,pen=false;
    const point=[360,222,-1];
    const button=(name,fn)=>{
      const el=document.createElement('button');el.textContent=name;el.onclick=fn;st.tools.append(el);return el;
    };
    const undo=button('Undo stroke',()=>{cancel();if(st.kind!=='Sample')st.paths.pop();update()});
    const clear=button('Clear pad',()=>{cancel();st.paths=[];st.kind='Your drawing';update()});
    button('Sample strokes',()=>{cancel();st.paths=fresh();st.kind='Sample';update()});
    const replay=button('Replay',()=>{
      if(raf){cancel();update();return}
      start=performance.now();
      function animate(now){
        st.progress=Math.min(1,(now-start)/2300);
        raf=st.progress<1?requestAnimationFrame(animate):0;
        update();
      }
      raf=requestAnimationFrame(animate);
    });
    const text=document.createElement('output');
    text.id='pad-instructions';st.tools.append(text);cv.setAttribute('aria-describedby',text.id);
    function cancel(){
      cancelAnimationFrame(raf);raf=0;st.progress=1;active=null;penDown=false;
    }
    function update(){
      undo.disabled=st.kind==='Sample'||!st.paths.length;clear.disabled=!st.paths.length;
      replay.disabled=!st.paths.length;replay.textContent=raf?'Stop replay':'Replay';
      const overLimit=st.paths.reduce((n,path)=>n+path.length,0)>10000;
      text.textContent=overLimit?'This sketch exceeds 10,000 points. Save a PNG before leaving the pad.':
        (pen?'Pen pressure. ':'')+'Draw on the paper. Use arrow keys to move and Space to start or stop a stroke.';
      partner?.receive({paths:st.paths,kind:st.kind,progress:st.progress});
      st.redraw();
    }
    function push(p,newLine){
      if(newLine){
        if(st.kind==='Sample')st.paths=[];
        st.kind='Your drawing';st.paths.push([]);
      }
      const path=st.paths.at(-1),q=path?.at(-1);
      if(path&&(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>=1.4))path.push(p.slice());
    }
    function pointer(e,first){
      const bounds=cv.getBoundingClientRect();
      let x=Math.round(720*(e.clientX-bounds.left)/bounds.width);
      let y=Math.round(460*(e.clientY-bounds.top)/bounds.height);
      pen=e.pointerType==='pen'&&e.pressure>0;
      push([clamp(x,20,700),clamp(y,61,391),pen?Math.round(e.pressure*1000)/1000:-1],first);
    }
    listen('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      cancel();st.cursor=null;active=e.pointerId;
      cv.setPointerCapture(active);pointer(e,true);update();
    });
    listen('pointermove',e=>{
      if(e.pointerId!==active)return;
      const events=e.getCoalescedEvents?.()||[];
      for(const sample of events.length?events:[e])pointer(sample,false);
      update();
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,e=>{
      if(e.pointerId===active){active=null;update()}
    });
    listen('keydown',e=>{
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(!dir&&e.key!==' '&&e.key!=='Escape')return;
      e.preventDefault();
      if(raf)cancel();
      if(e.key==='Escape'){penDown=false;st.cursor=null;update();return}
      if(e.key===' '&&!e.repeat){
        penDown=!penDown;if(penDown)push(point,true);
      }
      if(dir){
        const delta=e.shiftKey?24:7;
        point[0]=clamp(point[0]+delta*dir[0],20,700);point[1]=clamp(point[1]+delta*dir[1],61,391);
        if(penDown)push(point,false);
      }
      st.cursor=[...point,penDown];update();
    });
    listen('blur',()=>{penDown=false;st.cursor=null;update()});
    function save(){
      const count=st.paths.reduce((n,p)=>n+p.length,0);
      if(st.kind==='Your drawing'&&count<=10000)return {paths:st.paths};
    }
    function restore(view,here){
      if(here&&validPad(view)){
        st.paths=view.paths;st.kind='Your drawing';
      }
      update();
    }
    restore(padMemory,true);
    return {
      comparison(open,peer){partner=open?peer:null;update()},
      reset(){cancel();st.paths=fresh();st.kind='Sample';update()},
      update,saveView:save,restoreView:restore,
      promptSettings(){return 'Apply these settings to the project’s own paths. The practice strokes remain in the guide.'},
      dispose(){
        padMemory=save();cancel();abort.abort();
        cv.style.removeProperty('touch-action');cv.style.removeProperty('cursor');cv.classList.remove('drawing');
        for(const a of ['tabindex','aria-keyshortcuts','aria-describedby'])cv.removeAttribute(a);
      }
    };
  }
  g.drawingPad=pad;
  const ink=['The Met · Ink','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-ink'];
  const wash=['The Met · Watercolor','https://www.metmuseum.org/perspectives/materials-and-techniques-drawing-watercolor'];
  const print=['V&A · What is print?','https://www.vam.ac.uk/articles/what-is-print'];
  const screen=['MoMA · Screenprint','https://www.moma.org/collection/terms/screenprint'];
  const met=(label,id)=>['The Met · '+label,'https://www.metmuseum.org/perspectives/materials-and-techniques-printmaking-'+id];
  g.add({
    group:'Drawing pad',
    controls:['Tip/Round,Flat,Bristles','Diameter/4 54/ px','Pressure response/0 100 5/%','Tip angle/0 175 5/°','Smoothing/0 95 5/%','Stamp spacing/5 130 5/%/Distance as a share of the nominal diameter.','Ink per stamp/5 100 5/%','Overlay/Off,Input path'],
    links:[ink,['MDN · Pen pressure','https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pressure'],
      ['Adobe · Brush dynamics','https://helpx.adobe.com/photoshop/desktop/apply-painting-techniques/fill-objects-selections-layers/brush-dynamics-settings.html'],
      ['Adobe · Stroke smoothing','https://helpx.adobe.com/photoshop/desktop/repair-retouch/clean-restore-images/create-smoother-more-polished-brush-strokes-with-stroke-smoothing.html']],
    heading:'One path, many tools',
    evidence:'The first stroke replaces the sample. Draw with a mouse, touch or pen. An available pen signal controls width. Other pointers get a simulated taper along the path. The path is filtered, then stamped at regular distances. Each stamp adds translucent ink. The bristle tip uses eight separate tracks. The orange overlay is the recorded path. These are original brush models. Your most recent drawing can resume locally up to 10,000 points.',
    experiment:'Draw an S, pin it and alter just the tip or pressure. Replay both versions. Turn on the input path before increasing smoothing to check where a sharp corner was lost.',
    rows:[
      ['pressure','Pressure and taper',[0,30,95,35,10,10,70,0],
        'Mapping a stronger press to a wider tip makes the stroke swell. A tapered exit can direct the eye toward the next shape.',
        'Synthetic taper follows progress along the stroke. It cannot infer when a mouse user intended to press harder.',
        'Draw a long curve. Set Pressure response to zero to compare a constant width.',
        'Vary stroke diameter with pressure. Keep a minimum visible width, support a pointer fallback and verify the same curve at both extremes.','ink pen stylus pressure brush calligraphy draw'],
      ['broad-nib','Broad nib angle',[1,37,15,40,20,5,85,0],
        'A flat tip crosses more paper in one direction than another. Turning a corner changes the apparent width even with steady pressure.',
        'If the angle aligns with a long segment, that part can become hair-thin. Fast stamp spacing can break the edge.',
        'Draw a loop and rotate the angle while keeping the path still.',
        'Use a fixed broad-nib angle to create directional contrast. Check both rising and falling strokes on the same loop.','calligraphic chisel flat brush lettering'],
      ['bristle-fan','Split bristle tracks',[2,42,30,85,30,5,50,0],
        'A broad tip made of separate strands leaves visible channels. Rotation changes whether the tracks separate or overlap.',
        'A perfectly regular fan can look mechanical. Curves can close the paper gaps when paths converge.',
        'Follow one paper channel around a bend. Rotate the fan a quarter turn.',
        'Render individually separated bristle traces. Keep the gesture intact and inspect the negative gaps at a turn.','dry brush ink texture streaks rake'],
      ['smoothing','Stroke stabilization',[0,14,30,0,85,10,80,1],
        'Averaging toward recent samples reduces small jitters and rounds abrupt changes. The path overlay reveals the difference.',
        'Strong smoothing cuts corners. Catching up to the final point can create a straight tail.',
        'Draw a zigzag. Compare each tip with the orange original.',
        'Offer adjustable stroke smoothing with a raw-path overlay. Recheck sharp corners and the final endpoint.','stabilizer smoothing path filtering jitter'],
      ['stamp-spacing','Brush spacing',[0,25,5,0,20,95,90,0],
        'A digital stroke can be made from repeated tip impressions. Smaller spacing lets those impressions merge into a continuous band.',
        'Wide spacing turns a line into separate marks. At a narrow taper, even close stamps may separate.',
        'Move spacing above 100% and watch the paper gaps appear.',
        'Set dab spacing as a fraction of diameter. Compare the stroke at slow and fast pointer movement with a fixed recorded path.','dabs digital brush stamps spacing'],
      ['ink-flow','Ink buildup',[0,34,40,0,25,25,10,0],
        'Partly transparent stamps darken where they overlap. A slower change in coverage gives a softer transition across the stroke.',
        'Spacing and per-stamp strength interact. Dense impressions can become almost opaque even when each one is light.',
        'Draw across your own stroke. Compare the crossing with an isolated section.',
        'Build a tone with translucent dabs. Keep the path and spacing fixed and verify how repeated passes accumulate.','opacity flow stacking brush alpha blending']
    ],
    tools:pad,
    render(k,s,v,t,st){
      const [tip,size,pressure,angle,smooth,spacing,flow,overlay]=v;
      const {c,word,line,foot,ink,oval,rust}=k;
      paper(k,s,st.kind+' · '+['round','flat','bristles'][tip]);
      c.save();c.beginPath();c.rect(12,56,696,338);c.clip();
      const sets=st.paths.map(p=>samples(p,v)),total=sets.reduce((n,x)=>n+x.length,0);
      let shown=0;
      const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
      c.fillStyle=ink;c.globalAlpha=flow/100;
      for(const path of sets){
        for(const [x,y,w] of path){
          if(shown>=Math.ceil(st.progress*total))break;
          shown++;
          if(tip===2){
            for(let j=0;j<8;j++){
              const d=(j-3.5)*w/7;
              c.beginPath();c.arc(x+cs*d,y+sn*d,w*(j%3===0?.054:.041),0,Math.PI*2);c.fill();
            }
          }else{
            c.beginPath();c.ellipse(x,y,w/2,w*(tip?.115:.5),a,0,Math.PI*2);c.fill();
          }
        }
      }
      c.globalAlpha=1;
      if(overlay){
        for(const path of st.paths){
          line(path.map(p=>p.slice(0,2)),'#ef672f',1.8);
          for(let j=0;j<path.length;j+=5)oval(path[j][0],path[j][1],2,2,'#fcc465');
        }
      }
      if(!total)word('Draw here or choose Sample strokes',360,238,20,ink,600,'center');
      if(st.cursor){
        const [x,y,,down]=st.cursor;oval(x,y,10,10,null,rust,2);
        line([[x-16,y],[x+16,y]],down?rust:ink,1.7);line([[x,y-16],[x,y+16]],down?rust:ink,1.7);
      }
      c.restore();
      foot('Tip '+size+' px   ·   Ink '+flow+'%   ·   Smoothing '+smooth+'%',shown+' impressions');
    }
  });
  g.add({
    group:'Transparent wash',
    controls:['Paper moisture/0 100 5/%','Wash strength/10 90 5/%','Glazes/1 5','Lift/0 100 5/%','Paper grain/0 100 5/%'],
    links:[wash,ink],
    heading:'One landscape, separate edges and layers',
    evidence:'The same ridges and reflection are painted with translucent layers. A damp surface is approximated with feathered boundaries and displaced impressions. Extra glazes darken the front ridge and the lake. Lift restores some of the paper through a band of reflected light. This is a compositing model. It does not predict water transport, drying time or pigment staining.',
    experiment:'Pin the dry view. Change only moisture and watch the distant ridge. Add transparent passes one at a time, then lift light from the reflection. Compare at the same strength.',
    rows:[
      ['wet-dry','Wet on dry',[0,65,2,25,40],
        'A damp brush over dry paper gives a boundary that stays close to the intended stroke. A firm edge can pull the near ridge forward.',
        'Using the same edge everywhere can make distant and near forms compete. Rewetting some pigments can disturb the first layer.',
        'Follow the silhouette of the distant mountains. It stays distinct from the peach sky.',
        'Paint a crisp ridge over a dry wash. Preserve the underlying light and keep the far edge quieter than the foreground.','watercolour watercolor wet on dry hard edge'],
      ['wet-wet','Wet on wet',[85,65,2,25,40],
        'A wet surface lets adjacent washes spread into each other. A soft transition reduces the apparent contrast of the distant ridge.',
        'A very wet sheet makes exact boundaries difficult. Excess bloom can swallow small landmarks.',
        'Increase moisture and watch the edge near the sun. Compare the sharp boat.',
        'Use wet-on-wet transitions for the distant planes. Reserve a small dry accent and verify it remains legible.','watercolour soft bleed diffusion atmosphere wet in wet'],
      ['glazing','Transparent glazing',[15,40,4,25,40],
        'An additional transparent pass changes the value where it overlaps an earlier layer. Leaving part of the sheet untouched preserves light.',
        'Many passes can close the gap between midtones and shadow. Some pigments lift when rewetted.',
        'Compare the water under the boat with the pale sky as you add glazes.',
        'Build the lower planes in separate transparent glazes. Preserve the sky and check that midtones stay distinct.','watercolor ink wash layering transparent glaze'],
      ['lifting','Lifting a highlight',[15,65,3,90,40],
        'Removing some pigment exposes the lighter support. Broken horizontal marks make the sun’s reflection read as light on water.',
        'Heavily staining pigments may resist removal. Too much rubbing can damage real paper.',
        'Follow the column of broken light below the sun and reduce Lift to zero.',
        'Lift a broken reflected highlight from the darker wash. Preserve some color inside the light band.','watercolor reserve white blotting highlight reflection']
    ],
    render(k,s,[moisture,strength,layers,lift,grain]){
      const {c,box,oval,line,gradient,path,foot}=k;
      paper(k,s,'Mountain lake   /   Wash 02');
      c.save();c.beginPath();c.rect(23,60,674,326);c.clip();
      const rand=random(132),wet=moisture/100,alpha=strength/100;
      box(23,60,674,330,gradient(0,60,0,292,'#c7d6d3','#f9d1ab','#feedd1'));
      oval(507,146,43,43,'#fff6db');
      function ridge(coords,color,softness,load){
        c.save();c.globalAlpha=load;
        const pts=[];
        for(let i=1;i<coords.length;i++){
          const [x,y]=coords[i-1],[u,v]=coords[i];
          for(let j=0;j<20;j++){
            const t=j/20;
            pts.push([x+(u-x)*t,y+(v-y)*t+(rand()-.5)*(3+wet*17)]);
          }
        }
        pts.push([754,400],[-20,400]);
        if(wet)c.filter='blur('+(softness*wet*2)+'px)';
        line(pts,null,0,color);c.restore();
      }
      ridge([[-12,155],[44,160],[137,112],[207,180],[279,149],[366,210],[471,178],[548,213],[660,152],[760,162]],'#5c7285',14,alpha*.67);
      ridge([[-25,192],[83,152],[147,197],[206,186],[345,238],[412,217],[512,243],[650,192],[765,198]],'#466777',9,alpha*.83);
      for(let j=0;j<layers;j++){
        ridge([[-23,181],[64,202],[122,194],[210,231],[330,257],[414,256],[520,250],[628,222],[750,166]],'#284f57',5,alpha*.65);
      }
      box(20,265,685,130,'#f8e6c6');
      for(let j=0;j<layers;j++){
        c.save();c.globalAlpha=alpha*.79;
        box(20,266,685,124,gradient(0,266,0,385,'#9dac9d','#417d83','#254c5c'));c.restore();
      }
      for(let i=0;i<140;i++){
        const x=rand()*720,y=267+rand()*123;
        line([[x,y],[x+8+rand()*86,y+rand()]],i%2?'#f8efdf36':'#183d4b28',rand()*2+.4);
      }
      c.save();c.globalAlpha=lift/100;
      for(let i=0;i<75;i++){
        const u=rand(),x=508+(rand()-.5)*(25+u*100),w=(1+u*3)*rand()*18;
        line([[x-w/2,268+u*114],[x+w/2,268+u*114.5]],'#fff4dc',.6+rand()*2.9);
      }
      c.restore();
      path('M201 314L271 314L261 324L212 324Z M232 309L232 256L209 309Z M239 267L239 309L258 309Z','#243b42');
      line([[235,253],[235,318]],'#243b42',2);
      for(let i=0;i<8;i++)line([[215+rand()*19,329+i*3],[268-rand()*19,329+i*3]],'#243b4280',1.8);
      c.globalAlpha=grain/100;
      for(let i=0;i<9700;i++)box(23+rand()*674,60+rand()*326,.4+rand()*2,.6+rand()*1.7,i%2?'#fff5d85c':'#42282340');
      c.restore();
      foot('Moisture '+moisture+'%  ·  Strength '+strength+'%',layers+' passes   /   Lift '+lift+'%');
    }
  });
  const fruit='M344 108 C276 97 291 174 243 220 C174 288 228 390 330 373 C439 406 517 299 442 218 C396 167 417 100 344 108 Z';
  const leaf='M356 86 Q429 10 504 86 Q410 127 356 86Z';
  function pear(k,paint){
    const {c,path,ink}=k;
    c.save();c.translate(-137,0);
    c.save();c.clip(new Path2D(fruit));paint();c.restore();
    path(fruit,null,ink,2.4);
    path('M340 116 Q342 74 371 60 L383 64 Q353 88 349 119Z',ink);
    path(leaf,'#9b9f70',ink,2);path('M360 86 Q409 65 500 85',null,ink,2);
    c.restore();
  }
  function shade(x,y){return clamp(Math.hypot(x-283,y-180)/213,.07,1)}
  g.add({
    group:'Printing surfaces',variants:true,
    controls:['Process/Relief,Intaglio,Lithography,Screenprint','Stripe width/2 10/ px','Stripe spacing/12 26/ px','Ink/Pine,Indigo,Ochre'],
    pair:['relief-surface','intaglio','Raised ink vs recessed ink','Use identical width and spacing. Read the pale and inked stripes as an inverse pair.'],
    links:[print,met('Woodcut','woodcut'),met('Engraving','engraving'),met('Lithograph','lithograph'),screen],
    heading:'Locate the ink before guessing the process',
    evidence:'The left image is a synthetic impression. The right section exaggerates how ink is selected. In relief the lowered stripe is blank. In intaglio a recess holds ink. Lithography uses ink-receptive and water-receptive regions on a nearly level surface. Screenprinting pushes ink through open areas of a stencil. Identical printed lines can come from different processes. This diagram omits real pressure and sheet reversal.',
    experiment:'Set stripe width and spacing alike. Compare the relief and intaglio results. Then keep the printed marks alike and compare lithography with a screen.',
    rows:[
      ['relief-surface','Relief printing',[0,5,16,0],
        'Raised surfaces meet the ink roller and transfer the image. Cutting a channel removes a piece of the printing area.',
        'Very narrow raised islands can be fragile. A carved groove normally produces a light line on the sheet.',
        'Widen a channel. It makes the light stripe wider.',
        'Use a relief block with an inked surface and unprinted cuts. Confirm the same cut appears light in the impression.','relief woodcut linocut raised printing matrix'],
      ['intaglio','Intaglio printing',[1,5,16,0],
        'A recessed line retains ink after the surface is wiped. Paper picks up the ink in the groove under pressure.',
        'A black line by itself cannot identify the exact intaglio method. Burrs, wiping and plate tone can change its edge.',
        'The same channel now transfers a dark stripe. Compare with Relief.',
        'Use intaglio logic. Place ink in the recessed line, show the wiped surface and compare the resulting value against a relief impression.','intaglio plate gravure engraving etching recessed'],
      ['lithography','Lithography',[2,5,16,0],
        'A greasy mark on a prepared surface accepts printing ink while damp non-image areas repel it. The drawing can retain the character of a crayon or brush.',
        'The surface section is nearly flat. Texture alone cannot distinguish a lithograph from every other process.',
        'Look at the blue damp bands between inked marks on a level surface.',
        'Show a planographic lithograph. Keep the matrix flat and identify the greasy image areas and damp surroundings.','planographic lithograph greasy stone crayon'],
      ['screenprint','Screenprinting',[3,5,16,0],
        'Ink passes through the open areas of a mesh stencil. Blocked areas keep the paper clear.',
        'Fine isolated openings can close in a real screen. Additional colors require their own alignment.',
        'Trace the falling ink under the open stripes of the screen.',
        'Separate a design into screen stencils. Check that the open areas pass color and that blocked areas keep the paper visible.','silkscreen serigraphy stencil mesh screen printing']
    ],
    render(k,s,[mode,width,period,tint]){
      const {word,foot,line,box,c,ink,oval}=k,paint=['#18534c','#3c457e','#b45523'][tint];
      paper(k,s,'Printed mark   /   Section');
      pear(k,()=>{
        if(!mode)box(164,74,341,332,paint);
        for(let x=155;x<511;x+=period)box(x,78,width,330,mode?paint:'#f8efdf');
      });
      const base='#bc9973',surface='#966f50',water='#74adbf';
      const x0=389,end=682,scale=3.1,p=scale*period,w=scale*width;
      word('Section through the matrix',x0,113,18,ink,700);
      c.save();c.beginPath();c.rect(x0,135,end-x0,184);c.clip();
      box(x0,209,end-x0,mode===3?15:57,base);
      if(mode!==3)line([[x0,209],[end,209]],surface,2);
      if(!mode)box(x0,196,end-x0,13,paint);
      if(mode===3)box(x0,183,end-x0,26,paint);
      box(x0,288,end-x0,21,'#fffdf5');
      if(!mode)box(x0,283,end-x0,7,paint);
      for(let x=x0+p*.25;x<end;x+=p){
        if(mode<2){
          box(x,190,w,48,'#f8efdf',1);box(x,208,w,30,mode===1?paint:'#f8efdf',2);
        }else if(mode===2){
          box(x,198,w,11,paint);box(x+w+1,199,p-w-2,10,water);
        }else {
          box(x,208,w,17,paint);
          line([[x+w/2,224],[x+w/2,260]],paint,2);
          line([[x+w/2-4,252],[x+w/2,261],[x+w/2+4,252]],paint,2);
        }
        box(x,283,w,7,mode?paint:'#fffdf5');
      }
      c.restore();
      word(['Raised ink','Ink inside grooves','Ink and water','Ink through openings'][mode],x0,164,18,paint,700);
      word('Impression on paper',x0,338,17);
      foot('Stripe width '+width+' px   ·   pitch '+period+' px',mode?'Dark printed stripes':'Light carved stripes');
    }
  });
  const intaglio=g.add({
    group:'Intaglio marks',variants:true,
    controls:['Mark/Engraving,Etching,Drypoint,Aquatint','Line width/0.8 4 0.2/ px','Line spacing/5 18/ px','Ink strength/20 100 5/%','Burr/0 100 5/%','Grain size/0.5 2 0.1/ px'],
    links:[met('Engraving','engraving'),met('Etching','etching'),['The Met · Drypoint','https://www.metmuseum.org/essays/the-printed-image-in-the-west-drypoint'],['The Met · Aquatint','https://www.metmuseum.org/essays/the-printed-image-in-the-west-aquatint']],
    heading:'A line cut, bitten, scratched or built from grain',
    evidence:'These synthetic marks emphasize common visual clues. Engraving shows a tapering cut, etching a drawn line, drypoint a soft fringe from the burr and aquatint a grainy field of tone. Real examples overlap and artists frequently combine methods. The sample on the right enlarges a portion of the printed pear.',
    experiment:'Use a light ink setting and compare the same line spacing under engraving, etching and drypoint. Reduce Burr to zero. Switch to aquatint and inspect the tone in the magnified patch.',
    rows:[
      ['engraving','Burin engraving',[0,2,10,90,75,1],
        'A cutting tool can enter, widen and leave a metal plate. A swelling line gives form even before more lines are added.',
        'Uniformly heavy cuts can close small highlights. A taper alone is only one possible clue to the process.',
        'Follow a single curved cut from its fine entrance into the shaded side.',
        'Shape the engraved marks with tapered entries and exits. Keep the light side open and inspect the line widths at print size.','burin engraving incised intaglio metal plate'],
      ['etching','Etched line',[1,2,10,90,75,1],
        'Drawing through a ground exposes the plate where a line can be bitten. The freer gesture can resemble pen drawing.',
        'Depth and tone can vary across the plate. Even-width lines here are a comparison device, not a rule for every etching.',
        'Compare the steadier line thickness with the swelling engraved marks.',
        'Render a lightly irregular etched contour and vary the weight through spacing. Compare it with a tapered engraving.','acid etching ground bitten line printmaking'],
      ['drypoint','Drypoint burr',[2,2,10,90,75,1],
        'A scratched ridge of displaced metal can hold extra ink. That burr adds a soft dark fringe beside the cut.',
        'The delicate burr wears during printing. A late impression may look lighter and sharper than an early one.',
        'Lower Burr and keep the core line fixed. Watch the fringe disappear.',
        'Keep a thin incised core and add an uneven soft ink fringe. Compare a fresh and a worn impression.','velvety drypoint line burr'],
      ['aquatint','Aquatint tone',[3,2,10,90,75,1],
        'A fine, broken pattern of protected areas lets a plate print a field of tone. Light and dark can read like a wash at a distance.',
        'A magnified field can look coarse. Grain here illustrates the printed texture and does not model a chemical process.',
        'Watch the grain in the enlarged square while the whole pear still reads as a tonal mass.',
        'Build aquatint-like tonal fields from fine irregular grain. Preserve clear value groups when zoomed out.','aquatint grain rosin tonal intaglio wash']
    ],
    render(k,s,[mode,width,step,alpha,burr,grain]){
      const {c,line,box,oval,word,foot,ink,rust}=k;
      paper(k,s,'Print and enlarged detail');
      pear(k,()=>{
        const rand=random(18);
        c.globalAlpha=alpha/100;
        if(mode===3){
          const n=Math.floor(42500/(grain*grain));
          c.fillStyle=ink;c.beginPath();
          for(let i=0;i<n;i++){
            const x=184+rand()*300,y=96+rand()*296;
            if(rand()>shade(x,y)**1.5)continue;
            c.moveTo(x+grain,y);c.arc(x,y,grain*(.5+.6*rand()),0,Math.PI*2);
          }
          c.fill();return;
        }
        for(let j=40;j<440;j+=step){
          const pts=[];
          for(let i=0;i<=50;i++){
            const x=184+6*i,y=j+(1-((x-334)/150)**2)*42+(mode?rand()-.5:0);
            pts.push([x,y]);
          }
          if(mode===2&&burr){
            c.globalAlpha=alpha/100*burr/100*.24;
            for(let f=0;f<6;f++)line(pts.map(([x,y])=>[x,y+rand()*burr*.055]),'#422e2d',width*1.3);
          }
          c.globalAlpha=alpha/100;
          const values=pts.map(([x,y],i)=>width*(mode?1:.05+Math.sin(i/50*Math.PI)**1.7)*shade(x,y));
          const outline=[...pts.map(([x,y],i)=>[x,y-values[i]/2]),...pts.map(([x,y],i)=>[x,y+values[i]/2]).reverse()];
          line(outline,null,0,ink);
        }
      });
      const x=205,y=269;
      // Copy the actual high-resolution drawing before adding the locator.
      c.drawImage(c.canvas,x*2,y*2,120,120,403,101,250,250);
      box(x,y,60,60,null,0,rust,2);
      box(403,101,250,250,null,0,ink,2);
      line([[265,269],[403,101]],rust,1);line([[265,329],[403,351]],rust,1);
      word('Enlarged patch  ·  4.2×',403,384,16,ink,600);
      foot(['Swelling cut','Drawn line','Burr '+burr+'%','Grain '+grain+' px'][mode],'Ink '+alpha+'%');
    }
  });
  for(const s of intaglio)s.off=([mode])=>{
    const off={};
    if(mode===3)off[1]=off[2]='Aquatint uses fields of grain. Choose a line process for this setting.';
    if(mode!==2)off[4]='Choose Drypoint to vary the burr.';
    if(mode!==3)off[5]='Choose Aquatint to vary the grain.';
    return off;
  };
  const dotStudies=g.add({
    group:'Halftone screens',
    controls:['Screens/One ink,Two inks','Cell pitch/5 22/ px','Dot scale/30 130 5/%','First angle/0 85 5/°','Angle difference/0 45/°','Second plate offset/-12 12/ px'],
    links:[['Adobe · Halftone frequency','https://helpx.adobe.com/indesign/desktop/print/ink-and-color-management/specify-halftone-frequency-and-resolution.html'],['MoMA · Mechanical reproduction','https://post.moma.org/mechanical-reproduction-from-premise-to-press/'],print],
    heading:'Dot area, screen pitch and interference',
    evidence:'Each rotating square grid samples the same brightness field. Dark areas receive larger dots. The second grid adds a second transparent ink. Close angles create slow interference bands. These controls use screen pixels and an illustrative multiply blend. Press screens use physical units, and a resized display can add its own interference.',
    experiment:'Choose two inks and zero offset. Change the angle difference from zero to five degrees. Increase it again and compare the size of the repeating bands.',
    rows:[
      ['halftone','Halftone dots',[0,12,100,30,30,0],
        'Regularly spaced dots vary in size so the eye combines ink and paper into tone. A hand-stippled field can vary spacing as well.',
        'Too few cells lose fine details. Enlarging dots until they touch can close the brightest paper gaps.',
        'Compare dot size near the upper-left highlight and under the pear.',
        'Build halftone value from dot area on a rotated grid. Keep screen pitch fixed and check small highlights at the intended size.','comic screen tone halftoning dots stipple Ben Day'],
      ['screen-frequency','Screen frequency',[0,6,100,30,30,0],
        'Reducing pitch fits more cells into the same space. The dots become less obvious at a fixed viewing distance.',
        'A display can alias fine patterns. A pitch measured in screen pixels does not specify a printer’s line count.',
        'Raise pitch. Compare the number of dots across the sample swatch.',
        'Test two halftone pitches at the same coverage. Inspect the final display and a physical proof separately.','halftone frequency lines per inch resolution'],
      ['moire','Moiré interference',[1,11,100,30,5,0],
        'When two regular grids nearly align, their small relative shift accumulates into larger repeating bands.',
        'The new pattern can overpower the intended value. A screenshot or a scaled browser view may introduce a second pattern.',
        'Sweep the angle difference slowly. Look for large bands in the rectangular swatch.',
        'Compare two ink screens using several angle differences. Change only one angle, inspect at full size and flag interference.','moire rosette halftone overprint aliasing interference']
    ],
    render(k,s,[two,pitch,size,angle,delta,offset]){
      const {head,foot,word,box,ink,c}=k;
      paper(k,s,two?'Two ink screens':'Single screen');
      function dots(x,y,r,turn,tint,dx,uniform=false){
        const radians=turn*Math.PI/180,cs=Math.cos(radians),sn=Math.sin(radians);
        c.save();c.fillStyle=tint;c.globalCompositeOperation='multiply';
        c.beginPath();
        const count=Math.ceil(r/pitch);
        for(let i=-count;i<=count;i++)for(let j=-count;j<=count;j++){
          const X=x+(i*cs-j*sn)*pitch,Y=y+(i*sn+j*cs)*pitch;
          const radius=pitch*.53*size/100*(uniform?.78:Math.sqrt(shade(X,Y)));
          c.moveTo(X+dx+radius,Y);c.arc(X+dx,Y,radius,0,Math.PI*2);
        }
        c.fill();c.restore();
      }
      function layers(x,y,r,uniform){
        dots(x,y,r,angle,two?'#398c9c':ink,0,uniform);
        if(two)dots(x,y,r,angle+delta,'#d25f58',offset,uniform);
      }
      pear(k,()=>layers(345,250,222,false));
      word('Uniform tone',396,108,18,ink,650);
      c.save();c.beginPath();c.rect(397,132,279,202);c.clip();layers(536,233,200,true);c.restore();
      box(397,132,279,202,null,1,ink,1);
      word(two?angle+'° and '+(angle+delta)+'° · shift '+offset+' px':'Single grid at '+angle+'°',397,367,17,ink,600);
      foot('Cell pitch '+pitch+' px   ·   dot scale '+size+'%',two?'Separation '+delta+'°':'One ink');
    }
  });
  for(const s of dotStudies)s.off=v=>v[0]?{}:{4:'Choose Two inks to compare angles.',5:'Choose Two inks for a second plate.'};
  const trap=g.add({
    group:'Color separation',variants:true,
    controls:['Separation/Knockout,Trap,Overprint','Plate offset/-18 18/ px','Trap width/0 14/ px','Top ink/35 100 5/%','View/Proof,Base only,Top only'],
    links:[['Adobe · Overprinting','https://helpx.adobe.com/illustrator/desktop/manage-colors/apply-transparency-and-blending/set-up-and-manage-overprinting.html'],['Adobe · Trapping','https://helpx.adobe.com/illustrator/desktop/manage-colors/apply-transparency-and-blending/trap-colors-between-objects.html'],screen],
    heading:'Separate the two ink shapes before moving a plate',
    evidence:'A pine circle prints over a warm rectangle. Knockout removes the circle from the base. Trapping leaves a narrow overlap. Overprinting keeps the entire base underneath. The top ink shifts right for positive values. In Proof, multiply blending approximates the combined color. The paper gap is measured along the centerline inside the original circle, not a physical press tolerance.',
    experiment:'Choose a six-pixel offset. Set trap width to five, then six, and check the paper gap. Compare Base only across all three rules before returning to Proof.',
    rows:[
      ['knockout','Knockout',[0,6,6,95,0],
        'Removing the base ink under a new shape preserves the top color when the plates align.',
        'A shifted plate can uncover paper along the edge where both inks are missing.',
        'Inspect the light crescent. Choose Base only to see the hole.',
        'Knock out the underlying ink and keep the top shape fixed. Test a small misregistration and measure the exposed edge.','negative space separation knockout white fringe'],
      ['trapping','Trapping',[1,6,6,95,0],
        'Extending one ink slightly beneath its neighbor covers a small registration error. The overlap prevents a paper gap.',
        'A wide overlap can produce a conspicuous darker outline. Required tolerances depend on the printing process.',
        'Set trap width just below and then equal to the absolute offset.',
        'Add a narrow overlap at adjoining inks. Check both directions of plate drift and compare the seam with a knockout.','trap spread choke registration printing bleed'],
      ['overprint','Overprint',[2,6,6,95,0],
        'Printing the top shape across an unbroken base removes the knockout gap and lets the colors combine.',
        'The visible result can differ sharply from either ink alone. A digital blend is an approximation that needs a print proof.',
        'Switch between Top only and Proof. The entire circle changes color.',
        'Keep the base ink beneath the second shape. Inspect separations and proof the resulting mixed area.','overprinting multiply print layers spot inks']
    ],
    render(k,s,[mode,offset,trap,amount,view]){
      const {c,box,oval,line,word,foot,ink}=k;
      const radius=107,cut=mode===2?0:radius-(mode===1?trap:0);
      const gap=mode===2?0:Math.max(0,Math.abs(offset)-(mode===1?trap:0));
      paper(k,s,['Combined proof','Base separation','Top separation'][view]);
      box(40,78,396,297,'#fff9ec',4);
      if(view!==2){
        c.beginPath();c.rect(59,99,358,256);
        if(cut){c.moveTo(238+cut,227);c.arc(238,227,cut,0,Math.PI*2)}
        c.fillStyle='#e49c56';c.fill('evenodd');
      }
      if(view!==1){
        c.save();c.globalAlpha=amount/100;c.globalCompositeOperation='multiply';
        oval(238+offset,227,radius,radius,'#287e80');c.restore();
      }
      for(const x of [70,406]){
        line([[x-9,88],[x+9,88]],ink,1.3);line([[x,79],[x,97]],ink,1.3);
        if(view!==1)line([[x+offset,81],[x+offset,95]],'#177675',2);
      }
      word('Base under circle',465,125,17,ink,650);
      word(['Removed','Narrow overlap','Unbroken'][mode],465,155,19,k.teal,650);
      word('Paper gap in proof',465,213,17,ink,650);
      word(gap+' px',465,261,40,gap?k.rust:k.teal,700);
      word('Top shift  '+offset+' px',465,325,17,ink,600);
      word('Top ink  '+amount+'%',465,357,17,ink,600);
      foot(mode===1?'Overlap '+trap+' px':mode===2?'Full overlap':'No planned overlap','Digital ink preview');
    }
  });
  for(const s of trap)s.off=([mode,offset,width,ink,view])=>{
    const off={};
    if(mode!==1)off[2]='Choose Trap for a narrow overlap.';
    if(view===1)off[1]=off[3]='Select Proof or Top only to adjust this ink.';
    if(view===2&&mode===1)off[2]='Select Base only or Proof to see the overlap.';
    return off;
  };
  g.focusPairs([
    ["contour","lost-edge",[3],"Continuous vs lost contour","Compare the light shoulder with the same line widths on both sides."],
    ["hatching","cross-hatching",[2],"Single vs crossing strokes","Count the slant directions inside the same silhouette."],
    ["stipple","clusters",[3],"Scattered vs clustered dots","The same points move into groups. Compare the empty paper between groups."],
    ["dry-brush","wet-edge",[0],"Broken vs loaded brush","Compare the exposed paper at equal strength, pass count and spread."],
    ["two-color","registration",[2],"Aligned vs shifted impressions","Move the color across the key block. Compare fringes at either edge."],
    ["pressure","smoothing",[4],"Raw vs stabilized drawing","Trace a zigzag. Look at how much of each corner the smoother version retains."],
    ["wet-dry","wet-wet",[0],"Dry vs damp paper","Compare how much of the distant ridgeline remains visible at equal strength."],
    ["halftone","moire",[0],"One vs two screens","Add only the second grid and examine the larger pattern inside the swatch."]
  ]);
  g.keywords([
    ["smoothing","shaky outline wobbly lines jitter"],
    ["contour line-weight lost-edge","line weight thick thin contour drawing emphasis edge outline ink"],
    ["hatching cross-hatching contour-hatching","cross-hatching crosshatching shading pen and ink parallel strokes hatch"],
    ["stipple dot-size clusters","stippling pointillism dotwork tones ink texture"],
    ["dry-brush ink-wash wet-edge wet-wet glazing","brushwork watercolor watercolour ink washes painting techniques texture values"],
    ["woodcut two-color registration screenprint intaglio lithography","printmaking block prints ink color plates layered prints"]
  ],{
    'line-weight':'line weight',
    'cross-hatching':'cross-hatching',
    'stipple':'stippling',
    'dry-brush':'brushwork',
    'ink-wash':'ink washes',
    'woodcut':'printmaking'
  });
  g.questions([
    ["line-weight","How do I make the outline show where the light comes from?"],
    ["cross-hatching","How do I darken a drawing using only lines?"],
    ["stipple","How can I shade a surface using dots?"],
    ["dry-brush","Why does a brush leave broken streaks?"],
    ["registration","Why is a colored edge peeking out of the outline?"],
    ["smoothing","How can I steady a wobbly stroke?"],
    ["wet-wet","How can I soften the far hills without losing the foreground?"],
    ["intaglio","Where does the ink sit before the paper touches it?"],
    ["drypoint","Why do some printed lines have a fuzzy edge?"],
    ["moire","Where did those large ripples in the dots come from?"],
    ["trapping","How do I prevent a white gap between printed colors?"]
  ]);
})();
