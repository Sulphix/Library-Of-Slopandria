// Original vector letter models in specimen units. Their geometry (including
// spacing boxes, control points and anchors) is the subject of these proofs.
(() => {
  'use strict';
  const {chapter,sources,pick,guides,ink,teal,rust,red,tint,gold,paper,white,
    label,line,path,rect,dot,group,box,sheet}=window.guide.sheets;
  const ms='https://learn.microsoft.com/en-us/typography/opentype/spec/';
  const glyphs='https://glyphsapp.com/learn/';
  sources({
    metrics:['Microsoft · Horizontal metrics and bearings',ms+'hmtx'],
    spacingProof:['Glyphs · Spacing a typeface',glyphs+'spacing'],
    opticalGuide:['Adobe · Designing Multiple Master Typefaces, Appendix A (PDF)','https://adobe-type-tools.github.io/font-tech-notes/pdfs/5091.Design_MM_Fonts.pdf#page=67'],
    opticalShapes:['MyFonts · Optical adjustments in geometric type','https://www.myfonts.com/a/font/content/optical-illusions-and-eye-trickery-in-geometric-font-design'],
    shapeTerms:['Monotype · Axis, bracket, stem and other anatomy','https://www.monotype.com/resources/studio/typography-terms'],
    inkHistory:['MoMA · Matthew Carter’s Bell Centennial','https://www.moma.org/collection/works/139307/'],
    inkTechnique:['CBA · Ink traps in print and display design','https://cba-design.com/italy/en/insights/ink-traps/'],
    bridges:['Hammerspace · Designing for stencils (PDF)','https://hammerspacehobby.com/forge/files/Hammerspace_Forge_Design_Guide_Stencils.pdf#page=2'],
    stencilExample:['Swiss Typefaces · Euclid Stencil','https://www.swisstypefaces.com/fonts/euclid-stencil/'],
    contourTypes:['Microsoft · OpenType outline formats',ms+'glyphformatcomparison'],
    trueTypePoints:['FreeType · Outline points and control points','https://freetype.org/freetype2/docs/glyphs/glyphs-6.html'],
    drawingPaths:['Glyphs · Drawing good paths',glyphs+'drawing-good-paths'],
    svgDefinition:['W3C · SVG curve commands','https://www.w3.org/TR/SVG2/paths.html'],
    svgFill:['W3C · Interior fill rules','https://www.w3.org/TR/SVG2/painting.html#FillRuleProperty'],
    masters:['Glyphs · Compatible outlines',glyphs+'multiple-masters-part-2-keeping-your-outlines-compatible'],
    markBase:['Glyphs · Mark attachment',glyphs+'mark-attachment'],
    anchoring:['Microsoft · Glyph positioning and anchors',ms+'gpos']
  });
  const point=(x,y,c=rust)=>dot(x,y,7,white,c,3);
  const marker=(x,y,c=rust)=>rect(x-6,y-6,12,12,white,'stroke="'+c+'" stroke-width="3"');
  function ruler(x,y,end,n,c=teal){
    return line(x,y,end,y,c)+line(x,y-9,x,y+9,c)+line(end,y-9,end,y+9,c)+
      label((x+end)/2,y-14,21,n,c,650,'middle');
  }
  function H(x,y,w,h,t,c=ink,bar=t){
    return rect(x,y,t,h,c)+rect(x+w-t,y,t,h,c)+rect(x,y+(h-bar)/2,w,bar,c);
  }
  const ellipse=(rx,ry,dir=1)=>'M'+(-rx)+' 0a'+rx+' '+ry+' 0 1 '+dir+' '+(2*rx)+' 0a'+rx+' '+ry+' 0 1 '+dir+' '+(-2*rx)+' 0Z';
  function O(x,y,w,h,t,c=ink){
    return group(path(ellipse(w/2,h/2)+ellipse(w/2-t,h/2-t,0),c),x+w/2,y+h/2);
  }

  function metrics(item,[a,b,d]){
    const overhang=item.id==='overhang';
    const adv=item.id==='advance-width'?a:overhang?205:214;
    const left=overhang?b:item.id==='advance-width'?d:a;
    const width=overhang?162:b;
    const skew=overhang?a:0,dx=235*Math.tan(skew*Math.PI/180);
    const start=285,y=188,h=235,right=adv-width-left-dx;
    const next=start+adv+(overhang?d:0);
    const top=left+width+dx;
    let art=rect(start,y,adv,h,white)+rect(start,y,left,h,tint);
    art+=rect(start+adv-Math.max(0,right),y,Math.abs(right),h,right<0?'#fac4a9':tint);
    art+=H(start-175,y,147,h,32,teal)+H(next+20,y,147,h,32,teal);
    art+=group('<g transform="skewX('+(-skew)+')">'+H(0,-h,width,h,33)+'</g>',start+left,y+h);
    const bounds=overhang?top:left+width,remaining=Math.round((adv-bounds)*10)/10;
    art+=ruler(start,y-35,start+adv,adv+' advance');
    for(const x of [start,start+adv])art+=line(x,y-14,x,y+h+23,rust,2,'6 4');
    art+=line(52,y+h,748,y+h,rust);
    if(overhang)art+=line(start+top,y-9,start+top,y+h,rust,2,'4 5')+
      label(400,470,22,remaining<0?'Top crosses boundary by '+(-remaining):'Top clears boundary by '+remaining,rust,650,'middle');
    else if(d===1||item.id==='advance-width')art+=ruler(start+left,485,start+left+width,width+' ink',ink);
    return sheet(item,art,'Left  '+left+'   ·   Ink box  '+(overhang?+((width+dx).toFixed(1)):width),
      'Right bearing  '+remaining,
      'The center H advances '+adv+' units. Its ink starts '+left+' units in and leaves '+remaining+' on the right.');
  }
  chapter({
    group:'Glyph spacing',question:'Does the next letter start at the ink’s edge?',
    refs:'metrics spacingProof',
    note:'The horizontal advance moves the next origin. Subtract the left bearing and ink width from that advance to obtain the right bearing in this outline. Negative values are allowed. A real pair can then receive a separate kerning adjustment. Here every origin is marked in red and the reference neighbors stay upright.',
    experiment:'Set advance to 210, width to 160 and left bearing to 20. The remaining bearing is 30. Change the advance to 170 and find the overrun. Repeat with the slanted outline to see the part of the shape that crosses first.',
    lessons:[
      ['sidebearings','Left and right sidebearings',[['Left bearing',0,72,48],['Ink width',116,187,144],pick('Width ruler',['Hide','Show'],1)],
       'Each glyph carries space on both sides. Moving its outline inside a fixed advance opens one side and closes the other.',
       'Track the gap on either side of the dark H. The outer H letters and both red boundaries remain fixed.',
       'Equal distances seldom make round, straight and diagonal neighbors look equally spaced. This proof isolates a straight stem.',
       'Balance the sidebearings of the base letters before tuning exceptional pairs. Preserve advance widths where the layout requires them.',
       'Compare repeated letters and mixed runs. Verify the total advance stays fixed when moving only the central outline.',metrics],
      ['advance-width','Glyph advance width',[['Advance',170,260,210],['Ink width',112,190,160],['Left bearing',0,48,20]],
       'The advance controls the start of the next glyph. It can change without altering a single stroke of the current glyph.',
       'The right bearing equals advance minus left bearing minus ink width. Watch the red boundary approach the final stem.',
       'Tight advances can put the next glyph inside the current outline. A negative bearing alone does not guarantee a collision.',
       'Change the glyph advance while retaining the outline and left bearing. Keep any pair adjustments separate.',
       'Confirm that the next origin moves by the requested amount. Repeated and mixed runs should expose any collisions.',metrics],
      ['overhang','Overhang and negative bearings',[['Lean',0,20,13,1,'°'],['Left bearing',5,33,19],['Following shift',-18,55,0]],
       'A slanted stroke can extend beyond its advance. A following upright stroke may then need extra clearance at the top even when the baseline gap looks fine.',
       'Find the rightmost dotted edge above the H. Increase the following shift until the dark and green letters separate.',
       'Uniformly adding space for one overhang can create holes beside shorter neighbors. Inspect the specific pair and line end.',
       'Retain the slanted overhang and correct collisions with the following shape. Keep baseline positions and unrelated pairs unchanged.',
       'Check a tall neighbor, a lowercase neighbor and a line ending. Inspect the ink bounds as well as the advance.',metrics]
    ],
    pairs:[['sidebearings','advance-width','Move ink or move the next origin?','Read the ink and advance rulers independently.']]
  });

  function optical(item,[a,b,c]){
    let art,left,right,alt;
    if(item.id==='optical-overshoot'){
      const y=178,h=229,w=193;
      const apex=400,base=y+h;
      art=H(66,y,168,h,c,teal)+H(566,y,168,h,c,teal);
      art+=b===0?O(303.5,y-a,w,h+2*a,c):
        path('M299 '+base+' L400 '+(y-a)+' L501 '+base+' H'+(501-c)+' L400 '+(y-a+2.55*c)+' L'+(299+c)+' '+base+'Z')+
        rect(348,base-70,104,c*.8,ink);
      art+=line(45,y,755,y,rust,2,'7 5')+line(45,base,755,base,rust,2,'7 5')+
        line(apex-25,y-a,apex+25,y-a,rust,3)+label(apex,134,22,'Extension  '+a,rust,650,'middle')+
        label(400,466,22,'Flat reference height  '+h,teal,650,'middle');
      left=b?'Point against flat':'Round against flat';right='Ink height  '+(h+a*(b?1:2));
      alt='The middle '+(b?'A':'O')+' extends '+a+' units past the flat cap height.';
    }else if(item.id==='bar-correction'){
      const w=218,h=252,y=160;
      const arm=Math.round(b*a/100);
      art=H(111,y,w,h,b,teal)+H(471,y,w,h,b,ink,arm);
      if(c)art+=box(111,y+(h-b)/2,w,b,rust)+box(471,y+(h-arm)/2,w,arm,rust);
      for(const [x,n] of [[220,b],[580,arm]])art+=label(x,467,24,'Bar  '+n,n===b?teal:rust,620,'middle');
      left='Stem  '+b;right='Live bar  '+a+'% of stem';alt='The green H has equal bars and stems. The dark H has a '+arm+' unit bar.';
    }else{
      const R=148;
      art=group(path(ellipse(R,R),ink)+
        '<g transform="rotate('+a+')">'+path(ellipse(R-b,R-c),paper)+line(0,-R-30,0,R+30,rust,3,'7 4')+
        point(0,-R+c/2)+point(0,R-c/2)+'</g>',398,292)+
        line(398,104,398,480,teal,2,'5 7')+
        label(60,144,21,'Fixed vertical',teal,640)+label(60,173,23,'0°',teal,680)+
        label(740,421,21,'Rotated axis',rust,640,'end')+label(740,450,23,a+'°',rust,680,'end');
      left='Thick stroke  '+b;right='Thin stroke  '+c;
      alt='The outer circle is fixed. The thin sections of the O rotate '+a+' degrees from vertical.';
    }
    return sheet(item,art,left,right,alt);
  }
  chapter({
    group:'Optical corrections',question:'Why does exact geometry look uneven?',
    refs:'opticalGuide opticalShapes shapeTerms',
    note:'Adobe’s type design notes discuss extending round and pointed forms beyond flat alignment zones. The MyFonts example separately compensates horizontal stroke thickness. The hollow O here rotates only its elliptical counter within a circle to isolate the axis of contrast. These dimensions are illustrative design choices.',
    experiment:'At zero extension compare O with H, then add a small extension. Swap in the pointed A. Next thin only the crossbar of H. Judge at an intended reading size before inspecting at full magnification.',
    lessons:[
      ['optical-overshoot','Optical overshoot',[['Extension',0,25,9],pick('Center letter',['Round O','Pointed A']),['Stroke',19,43,33]],
       'A curve or point touches the cap line in a small area. Extending it slightly can help it appear as tall as a flat neighboring letter.',
       'Compare the O or the tip of A against the dotted cap line between the two H letters.',
       'A correction that looks right at one size can feel too tall at another. The example uses its own units, with no universal percentage.',
       'Compensate round and pointed letters against the flat cap line. Preserve the baseline system, stroke style and target reading size.',
       'Inspect H–O–H and H–A–H at display and final sizes. Compare perceived height before measuring the overshoot.',optical],
      ['bar-correction','Crossbar weight correction',[['Bar proportion',45,115,78,1,'%'],['Stem',20,57,40],guides()],
       'A horizontal stroke can look heavier than an equally thick vertical. Thinning only the bar allows a more even perceived weight.',
       'Compare the two H letters, first with equal bars at 100%, then at 78%. Hide the boxes to judge by eye.',
       'This is an optical judgment. Some styles deliberately emphasize the horizontal instead.',
       'Balance the horizontal bars against the stems. Keep overall letter height, width and vertical stroke weight.',
       'Inspect the same pair at equal thickness and after correction. Verify the stroke hierarchy holds across H, E and F.',optical],
      ['contrast-axis','Axis of contrast',[['Axis angle',-55,55,-23,1,'°'],['Side stroke',41,76,53],['Thin stroke',11,38,19]],
       'The thinnest points of a round form can sit on a diagonal. Rotating that contrast changes the direction of the letter’s stress without leaning its outside edge.',
       'Follow the two red circles. Compare their axis with the vertical teal line as the angle changes.',
       'Real letters rarely use a perfectly round outside and elliptical inside. A slant axis would also move the external silhouette.',
       'Give the round letters an oblique axis of contrast. Preserve the upright stems and outer proportions.',
       'Compare the thin sections at top and bottom against a vertical guide. Confirm the whole word has not been sheared.',optical]
    ],
    pairs:[['optical-overshoot','bar-correction','Correct apparent height or weight?','Compare the height references and stroke boxes before judging the silhouettes.']]
  });

  function production(item,[a,b,c]){
    if(item.id==='stencil-bridges'){
      let body='';
      for(const x of [214,586]){
        let ring=path(ellipse(143,143)+ellipse(143-c,143-c,0),ink);
        if(x>400){
          for(let i=0;i<b;i++)ring+='<g transform="rotate('+(360*i/b-90)+')">'+rect(0,-a/2,152,a,paper)+'</g>';
        }
        body+=group(ring,x,284)+label(x,474,22,x<400?'Loose island':a?'Connected island':'Loose island',x<400||!a?rust:teal,650,'middle');
      }
      return sheet(item,body,'Bridge width  '+a,a?b+' across the O':'No connection',
        'The uncut paper is cream. The left center is detached. The right has '+(a?b:0)+' connections to the sheet.');
    }
    if(item.id==='ink-traps'){
      function shape(x,depth){
        const edge=139,w=c;
        // The small inner wedge is separate from the angle of the main arms.
        const d='M-'+edge+' 0H-'+(edge-w)+'L-14 186L0 '+(220+depth)+'L14 186L'+(edge-w)+' 0H'+edge+'L30 300H-30Z';
        return group(path(d,ink,ink,2*b,'stroke-linejoin="round"')+
          path(d,'none',red,2,'stroke-dasharray="6 4"')+line(-49,220,49,220,teal,2,'6 4'),x,128);
      }
      return sheet(item,shape(213,0)+shape(587,a)+
        label(213,482,22,'Ordinary join',teal,630,'middle')+
        label(587,482,22,'Cut  '+a+' deeper',rust,630,'middle'),
        'Dashes  ·  drawn edge','Edge growth  '+b,
        'Two V shapes with the same simulated edge growth. The right inner notch has '+a+' extra units of depth.');
    }
    const serif=(x,bracket)=>{
      const stem=58,s=bracket;
      const shape=path('M-'+(29+b)+' 0H'+(29+b)+'V'+c+'h-'+(b-s)+'q-'+s+' 0 -'+s+' '+s+'V135h-'+stem+'V'+(c+s)+'q0 -'+s+' -'+s+' -'+s+'H-'+(29+b)+'Z');
      return '<g transform="translate('+x+' 157)">'+shape+
        '<g transform="translate(0 270) scale(1 -1)">'+shape+'</g></g>';
    };
    return sheet(item,serif(220,0)+serif(580,a)+
      label(220,475,22,'Square join',teal,650,'middle')+label(580,475,22,'Bracket  '+a,rust,650,'middle'),
      'Foot extends  '+b,'Serif thickness  '+c,
      'The two capital I shapes have the same feet. A curve of '+a+' units joins each foot to the right stem.');
  }

  chapter({
    group:'Letter construction',question:'Which edge is needed to make the letter work?',
    refs:'shapeTerms inkHistory inkTechnique bridges stencilExample',
    note:'A serif bracket eases the turn between a foot and its stem. An ink trap cuts into a join to leave space for spreading ink, as in Matthew Carter’s Bell Centennial. This proof grows each edge uniformly as an illustration. In a cut stencil, a bridge is material deliberately left in place to hold an enclosed island.',
    experiment:'Set growth to zero and inspect the V outlines. Increase growth and find where the pocket fills. Compare a stencil O at zero and nonzero bridge width. The first problem involves ink and the second involves the sheet itself.',
    lessons:[
      ['serif-brackets','Serif brackets',[['Bracket reach',0,42,29],['Foot extension',43,96,63],['Serif thickness',8,44,21]],
       'A bracket curves into the stem instead of leaving a sharp right-angled corner. It changes the dark shape where the two strokes meet.',
       'Compare the inner corners of the feet on the two I letters while holding their width and thickness fixed.',
       'Thick brackets can close the space between adjacent letters. A large foot does not require a large bracket.',
       'Draw restrained curves where the serifs meet their stems. Keep stem weight, foot length and baseline fixed.',
       'Compare straight and curved joins at normal size. Inspect adjacent stems for dark patches or collisions.',production],
      ['ink-traps','Ink traps inside letters',[['Extra depth',0,62,47],['Edge growth',0,15,7],['Arm width',52,80,61]],
       'A deeper notch at a dark join gives spreading ink room to fill in. The two V forms receive the same simulated growth.',
       'Watch the cream opening at the point. Red dashes show the original outlines, including the deeper pocket on the right.',
       'Uniform edge growth is a teaching model. Printed gain depends on the press and paper. This letter adjustment differs from overlapping separate ink plates.',
       'Cut modest relief into tight letter joins while keeping the outer contour. Adapt it to a proof on the intended stock.',
       'Compare the original and modified joins with and without simulated gain, then inspect an actual print for open joins and broken strokes.',production],
      ['stencil-bridges','Stencil bridges',[['Bridge width',0,56,22],['Bridge count',1,5,2],['Ring stroke',28,79,56]],
       'A closed O leaves its middle loose when the dark area is cut away. Cream bridges keep the inner island attached to the rest of the sheet.',
       'Trace an unbroken cream path from the center to the outside. Set bridge width to zero to see what detaches.',
       'A visible gap can be too weak to survive cutting. Material, tool and final scale determine the minimum useful bridge.',
       'Connect every enclosed island to the stencil sheet. Preserve the recognizable silhouette and choose widths for the material.',
       'Check every counter for a continuous bridge. Make a scale proof and inspect it after removal of the cutout.',production]
    ],
    pairs:[['ink-traps','stencil-bridges','Where must the opening remain?','Compare the notch that can fill with ink with the bridge that has to hold material.']]
  });

  function accents(item,[a,b,c]){
    const stack=item.id==='stacked-marks';
    function specimen(x,delta){
      const ringX=stack?a:delta,ringY=stack?0:-b;
      const top=stack?234:235;
      const w=stack?121:c/2;
      const shape='M-'+w+' 209L-15 0H15L'+w+' 209H'+(w-44)+'L0 55L-'+(w-44)+' 209Z';
      let marks=path(shape)+rect(-w*.5,134,w,25,ink);
      const ox=ringX,oy=-34+ringY;
      marks+=line(0,0,ox,oy+28,rust,2,'5 4')+point(0,0)+
        group(path(ellipse(27,27)+ellipse(14,14,0),ink),ox,oy)+point(ox,oy+28);
      if(stack){
        const nextX=ox+delta,nextY=oy-27-c;
        marks+=line(ox,oy-27,nextX,nextY,teal,2,'4 3')+
          group(path('M-16 0L7 -35H43L4 0Z'),nextX,nextY)+point(ox,oy-27,teal)+point(nextX,nextY,teal);
      }
      return group(marks,x,top);
    }
    return sheet(item,specimen(215,0)+specimen(578,stack?b:a)+
      label(215,484,22,stack?'Acute follows ring':'Centered ring',teal,650,'middle')+
      label(578,484,22,stack?'Local acute offset':'Local ring offset',rust,650,'middle'),
      stack?'Ring offset  '+a:'Base width  '+c,stack?'Acute offset  '+b:'Ring offset  '+a,
      stack?'Two stacked accents. The ring shifts on both A letters. The acute can move independently on the second.':
        'A ring sits over each A. The right ring shifts '+a+' units away from the stem center.');
  }
  chapter({
    group:'Accent placement',question:'Which shape carries the next accent?',
    refs:'markBase anchoring',
    note:'OpenType mark attachment uses anchors. A mark-to-base lookup can position a ring on an A. A mark-to-mark lookup can attach a second mark to that ring. These drawn anchors show the offsets before attachment. The markers are enlarged and the examples assume the font has both lookups.',
    experiment:'In the stacked example move the ring. Both acute accents should follow their rings. Change the acute offset instead and find the one accent that moves independently.',
    lessons:[
      ['mark-anchors','Mark-to-base anchors',[['Ring offset',-54,54,24],['Extra clearance',-15,37,8],['Base width',180,276,234]],
       'Matching anchors let an accent follow a base letter. Changing the attachment point moves the mark without changing the letter’s advance.',
       'Compare each ring to the red mark at the tip of A. Reduce clearance to see how quickly the opening closes.',
       'A geometric center can be misleading on a slanted or asymmetric letter. The circles illustrate positions and are absent from actual type.',
       'Position above-base accents with anchors. Preserve the base advance, shape and text encoding.',
       'Check a wide and narrow base at small size. Inspect accent clearance and confirm the following letter remains in position.',accents],
      ['stacked-marks','Mark-to-mark attachment',[['Ring offset',-50,50,12],['Acute offset',-55,55,33],['Stack clearance',-12,27,12]],
       'An accent can carry the next accent. Moving the first then moves the whole stack while a local offset affects only the upper mark.',
       'Use the green markers to follow the acute on the ring. Compare a change in ring offset with the same change in acute offset.',
       'Tall stacks can collide with the line above. Fallback fonts can also lack the anchors needed to attach across marks.',
       'Attach successive marks to the appropriate preceding mark. Preserve the base position and the order of the stored characters.',
       'Move the lower mark and verify the upper mark follows. Check the stack in multiline text for collisions and unexpected clipping.',accents]
    ],
    pairs:[['mark-anchors','stacked-marks','Base attachment or stacked attachment?','Find the red base anchor, then follow the green stack.']]
  });

  const lerp=(a,b,t)=>a.map((p,i)=>p+t*(b[i]-p));
  const qAt=(p,q,r,t)=>lerp(lerp(p,q,t),lerp(q,r,t),t);
  const cAt=(p,q,r,s,t)=>lerp(qAt(p,q,r,t),qAt(q,r,s,t),t);
  const mid=(p,q)=>lerp(p,q,.5);
  function curves(item,[a,b,c]){
    let start=[105,440],end=[695,440],d,handles,through=[],spot;
    let left,right,alt;
    const id=item.id;
    if(id==='quadratic-curve'){
      const h=[a,b];
      d='M'+start+' Q'+h+' '+end;
      handles=[[start,h],[end,h]];
      spot=qAt(start,h,end,c/100);
      left='One quadratic segment';
      right='Position  '+c+'%';
      alt='Both tangents aim at one handle. The orange point is evaluated at t = '+c/100+'.';
    }else if(id==='cubic-curve'){
      const h=[105,440-a],k=[695,440-b];
      d='M'+start+' C'+h+' '+k+' '+end;
      handles=[[start,h],[end,k]];
      spot=cAt(start,h,k,end,c/100);
      left='One cubic segment';right='Position  '+c+'%';
      alt='Each end has its own vertical handle. The orange point is evaluated at t = '+c/100+'.';
    }else if(id==='implied-points'){
      const h=[205,a],k=[b,c],m=mid(h,k);
      d='M'+start+' Q'+h+' '+m+' Q'+k+' '+end;
      handles=[[start,h],[m,h],[m,k],[end,k]];
      through=[m];
      left='Two quadratic segments';
      right='Join  ('+m.join(', ')+')';
      alt='The join between the two square controls is exactly halfway from one to the other.';
    }else if(id==='tangent-continuity'){
      const m=[400,222],h=[115,258],k=[400-b,222],u=[400+c,222+a],v=[685,258];
      d='M'+start+' C'+h+' '+k+' '+m+' C'+u+' '+v+' '+end;
      handles=[[start,h],[m,k],[m,u],[end,v]];
      through=[m];
      left='Two cubic segments';right=a?'Corner at join':'Shared tangent';
      alt='Handles either side of the join are '+(a?'out of alignment.':'collinear.');
    }else{
      start=[105,b];end=[695,c];
      const h=[a,118],t=(b-118)/(b-236+c);
      spot=qAt(start,h,end,t);
      d='M'+start+' Q'+h+' '+end;
      handles=[[start,h],[end,h]];
      through=[qAt(start,h,end,.5)];
      left='Extreme at '+(t*100).toFixed(1)+'%';right='Halfway in white';
      alt='The horizontal tangent meets the orange point at '+(100*t).toFixed(1)+' percent along the parameter.';
    }
    let body=path(d,'none',ink,24,'stroke-linecap="round"')+path(d,'none',white,1.5);
    for(const [a,b] of handles)body+=line(...a,...b,rust,2.4,'6 4')+marker(...b);
    for(const p of [start,...through,end])body+=point(...p);
    if(id==='curve-extremum')body+=line(58,spot[1],742,spot[1],teal,2.3,'8 5');
    if(spot)body+=dot(...spot,9,gold,rust,3);
    return sheet(item,body,left,right,alt);
  }
  chapter({
    group:'Drawing curves',question:'Which points are really on the curve?',
    refs:'contourTypes trueTypePoints svgDefinition drawingPaths',
    note:'TrueType outlines in the glyf table use quadratic Béziers. CFF and CFF2 use cubic curves. A quadratic segment has a single control shared by both ends, while a cubic uses two. Two consecutive off-curve controls in a TrueType quadratic contour imply a midpoint on the curve. The markers use the actual parameter t, which need not cover equal distances in equal steps.',
    experiment:'Set the point position to 50%. Move one square handle and follow the orange point. In the two-segment proof, move the right control by 40 and check that the white join moves by 20 in the same direction.',
    lessons:[
      ['quadratic-curve','Quadratic Bézier',[['Control x',160,640,302],['Control y',115,342,132],['Point position',5,95,50,5,'%']],
       'One off-curve point pulls both ends of a quadratic segment. Each end’s tangent aims toward the same square.',
       'Move the square side to side. The orange sample usually stays inside the control triangle, away from the handle.',
       'A single quadratic segment cannot choose both end tangents and an arbitrary amount of fullness independently.',
       'Draw the shoulder as a quadratic outline, fixing both endpoints. Move the control to balance the entry and exit.',
       'Inspect the endpoint tangents. Evaluate the curve at t = 0.5 and compare it with the midpoint construction.',curves],
      ['cubic-curve','Cubic Bézier handles',[['Left handle',65,325,290],['Right handle',65,325,229],['Point position',5,95,50,5,'%']],
       'Two controls give a cubic curve a separate handle at each end. Lengthening one changes fullness while its direction stays vertical here.',
       'Hold the right handle fixed. Move the left one and follow the shift in the arch.',
       'Long handles can create unwanted bulges. Equal handle lengths alone cannot guarantee a good curve.',
       'Refine the letter shoulder with cubic handles. Keep both endpoints and tangent directions fixed while tuning fullness.',
       'Check the curve at both ends and at quarter intervals. Confirm the inner and outer contours retain their intended separation.',curves],
      ['implied-points','Implied on-curve points',[['Left control y',121,313,152],['Right control x',405,666,604],['Right control y',121,313,230]],
       'Two adjacent quadratic controls can share an implied point exactly halfway between them. The shaper can draw two curves without storing a separate node there.',
       'The white join follows the two square controls. Compare the readout before and after a 40-unit shift on the right.',
       'Only this quadratic outline convention implies the midpoint. Two cubic handles describe a single segment instead.',
       'Use the implied midpoint between successive quadratic controls where it matches the intended contour. Preserve the outer nodes.',
       'Compute the coordinate average and compare it with the actual join. Check that the two tangents align there.',curves]
    ],
    pairs:[['quadratic-curve','cubic-curve','One handle or two?','Follow each dashed tangent from its round endpoint to a square control.']]
  });
  chapter({
    group:'Drawing curves',question:'Where does a smooth outline actually turn?',
    refs:'drawingPaths opticalGuide svgDefinition',
    note:'A shared tangent removes a visible corner but does not guarantee a smooth change of curvature. Designers often place nodes at major horizontal and vertical extremes. A quadratic curve reaches its top where the vertical derivative is zero. The top coincides with the midpoint parameter only when the endpoint heights match in this example.',
    experiment:'Set the outgoing handle offset to zero. Change the two handle lengths separately while keeping them aligned. In the extremum proof, match both endpoint heights and then move one.',
    lessons:[
      ['tangent-continuity','Tangent continuity',[['Outgoing vertical offset',-99,99,68],['Incoming handle',50,200,143],['Outgoing handle',50,200,153]],
       'Two tangents pointing along one line can make the join look continuous. Moving the outgoing handle off that line creates a corner.',
       'Set the vertical offset to zero and follow the dashed line through the central node. Compare short and long handles.',
       'A shared tangent removes the corner but a tight bend on one side can still cause a visible bump.',
       'Remove the accidental corner at a smooth join by aligning the handles. Keep the node position and intentional sharp corners.',
       'Check tangent direction on both sides, then inspect curvature at normal size and high magnification.',curves],
      ['curve-extremum','Curve extrema',[['Control x',180,620,308],['Left endpoint y',230,455,428],['Right endpoint y',230,455,270]],
       'The top of a curve is where the tangent becomes horizontal. The halfway point of a Bézier parameter can sit elsewhere.',
       'Compare the gold point on the dashed line with the white point at 50%. Give the two ends the same height.',
       'An extremum can be geometrically useful without needing an extra stored node. Redundant points can make editing harder.',
       'Find the true top of the arch before placing a guide or splitting a curve. Preserve the silhouette and neighboring tangents.',
       'Check that the derivative changes vertical sign around the chosen point. Compare the rendered path before and after a split.',curves]
    ]
  });

  function outlines(item,[a,b,c]){
    if(item.id==='contour-winding'){
      function shape(x,reverse){
        const d=ellipse(145,145)+ellipse(145-c,145-c,reverse?0:1);
        const arrow=y=>group(path('M-16 -7L0 0L-16 7Z',red)+line(-33,0,-13,0,red,4),0,y);
        const arc=arrow(-145)+'<g transform="scale('+(reverse?-1:1)+' 1)">'+arrow(-145+c)+'</g>';
        return group(path(d,ink,'none',1,'fill-rule="'+(b?'evenodd':'nonzero')+'"')+
          path(d,'none',red,1.8,'stroke-dasharray="6 6"')+arc,x,286);
      }
      const clear=a||b;
      return sheet(item,shape(219,1)+shape(581,a)+
        label(219,477,22,'Opposite',teal,650,'middle')+label(581,477,22,a?'Opposite':'Same direction',rust,650,'middle'),
        b?'Even-odd fill':'Nonzero fill',clear?'Counter visible':'Counter filled',
        'The left O uses two opposed contours. The right counter is '+(clear?'open.':'filled.'));
    }
    const original=[[-47,-93],[-16,-93],[-16,62],[47,62],[47,93],[-47,93]];
    const last=[[-b,-93],[-b+62,-93],[-b+62,42],[b,42],[b,93],[-b,93]];
    const target=last.map((_,i)=>last[c===0?i:c===1?(i+2)%6:(6-i)%6]);
    const blend=original.map((p,i)=>lerp(p,target[i],a/100));
    const show=(points,x,tag)=>{
      let layer=path('M'+points.join('L')+'Z',ink);
      points.forEach(([u,v],i)=>{layer+=dot(u,v,i?5:10,i?white:gold,rust,2)});
      return group(layer,x,273)+label(x,449,22,tag,teal,650,'middle');
    };
    return sheet(item,show(original,146,'First master')+show(blend,400,'Between')+show(target,654,'Second master'),
      'Blend  '+a+'%',item.fields[2][7][c],
      'Gold points show the first point in each outline. Corresponding points move linearly between the two letter shapes.');
  }
  chapter({
    group:'Outline structure',question:'Why does a counter fill in or a blended letter twist?',
    refs:'svgFill masters drawingPaths',
    note:'Nonzero fill counts signed crossings. Oppositely wound inner and outer loops can cancel inside a counter. Even-odd fill counts parity instead. Interpolation also needs correspondence. The L proof connects points by index between two shapes. Changing a start point or reversing order can deform the intermediate letter while both endpoints look unchanged.',
    experiment:'Try both directions under nonzero and even-odd fill. In the L, keep the blend at 50% and change only point order. Compare the ends again at 0% and 100%.',
    lessons:[
      ['contour-winding','Contour winding and fill',[pick('Inner direction',['Same as outside','Opposite']),pick('Fill rule',['Nonzero','Even-odd']),['Stroke',23,93,42]],
       'A counter depends on both the contour directions and the fill rule. With nonzero fill, reversing the inner loop can reopen a missing hole.',
       'Compare the red arrows along the top of each loop. Try the same direction with the two different fill rules.',
       'An even-odd preview can hide a direction problem in a pipeline that uses nonzero fill. Check the target export.',
       'Correct the inner contour direction while preserving the curves and chosen fill rule. Retain all intended counters.',
       'Check an O, B and nested shapes after export. Confirm the target renderer detects the same holes as the editor.',outlines],
      ['master-compatibility','Compatible font masters',[['Blend',0,100,50,1,'%'],['Second half-width',60,97,84],pick('Point order',['Matched','Shifted start','Reversed'],1)],
       'A blend moves points toward their counterparts. Matching point counts are insufficient when corresponding indices refer to different corners.',
       'The gold dot marks the first node. Compare the middle L at 50% with matched, shifted and reversed order.',
       'The demo uses linear polygon interpolation. Real variable fonts may use multiple axes and additional intermediate sources.',
       'Align contour order, direction and start points across the masters. Preserve the approved endpoint shapes.',
       'Inspect interpolated outlines at several intermediate weights. Check for collapsed strokes, reversed counters and unexpected twists.',outlines]
    ]
  });

  sources({
    emSquare:['FreeType · Scaling the em square','https://freetype.org/freetype2/docs/glyphs/glyphs-2.html'],
    gridFit:['FreeType · Grid fitting and metrics','https://freetype.org/freetype2/docs/glyphs/glyphs-3.html'],
    rasterizer:['FreeType · Pixel coverage bitmaps','https://freetype.org/freetype2/docs/reference/ft2-raster.html']
  });
  function emScale(item,[design,height,size]){
    const upm=[1000,2048][design],em=size*4.5;
    const panel=(x,u)=>{
      const h=em*height/u;
      return group(rect(-em/2,-em,em,em,white)+box(-em/2,-em,em,em,teal)+
        H(-h*.33,-h,h*.66,h,.145*h)+line(-em/2,-h,em/2,-h,rust,2,'5 4')+
        label(0,40,21,u+' units per em',teal,650,'middle'),x,440);
    };
    return sheet(item,panel(215,1000)+panel(585,upm),'Size  '+size+' px','Live cap  '+ +(height*size/upm).toFixed(2)+' px',
      'At '+size+' pixels per em, the outline is '+height+' of '+upm+' units tall in the second font. Both em boxes are the same size.');
  }
  // Integrate three nonoverlapping rectangles against each pixel square.
  // This is a geometric coverage comparison, independent of browser text AA.
  function bitmap(thickness,origin,fit,coverage){
    const t=thickness/100,phase=origin/100;
    const snap=n=>fit?Math.round(n):n;
    const span=n=>fit?Math.max(1,Math.round(n)):n;
    const l=snap(2.15+phase),r=snap(11.45+phase),top=snap(2.3),end=snap(13.7);
    const stem=span(t),bar=span(t*.89),join=snap(8-bar/2);
    const parts=[[l,top,l+stem,end],[r,top,r+stem,end],[l+stem,join,r,join+bar]];
    const overlap=(n,min,max)=>Math.max(0,Math.min(n+1,max)-Math.max(n,min));
    return Array.from({length:256},(_,i)=>{
      const x=i%16,y=Math.floor(i/16);
      return parts.reduce((sum,[a,b,c,d])=>sum+(coverage?
        overlap(x,a,c)*overlap(y,b,d):
        Number(a<=x+.5&&x+.5<c&&b<=y+.5&&y+.5<d)),0);
    });
  }
  window.guide.sheets.bitmap=bitmap;
  function glyphPixels(item,[mode,thickness,origin]){
    const fit=item.id==='grid-fitting';
    const render=(x,on)=>{
      const pixels=bitmap(thickness,origin,fit&&on,fit||on);
      let body=rect(0,0,320,320,white);
      pixels.forEach((value,i)=>{
        if(value)body+=rect(i%16*20,Math.floor(i/16)*20,20,20,ink,'opacity="'+value+'"');
      });
      for(let i=0;i<=320;i+=20)body+=line(i,0,i,320,'#54777366',1)+line(0,i,320,i,'#54777366',1);
      return group(body,x,122)+label(x+160,478,22,item.fields[0][7][on],teal,630,'middle');
    };
    return sheet(item,render(54,0)+render(426,mode),'Stem  '+thickness/100+' px','Offset  '+origin/100+' px',
      'Two magnified 16 by 16 pixel images of the same capital H. The right view uses '+item.fields[0][7][mode].toLowerCase()+'.');
  }
  chapter({
    group:'Small-size type',question:'How much ink reaches a pixel?',
    refs:'emSquare gridFit rasterizer',
    note:'The nominal size scales the font’s em square. Multiply a design distance by pixels per em and divide by units per em. The magnified H is an original 16 by 16 model. It compares a center sample with exact area coverage for rectangular strokes. The optional grid fit rounds stem positions and widths before coverage, with a one-pixel minimum. Real hinting and display transfer functions vary.',
    experiment:'At 50 px, a 700-unit capital in 1000 units per em reaches 35 px. In the pixel proof, move a thin stem through one pixel. Compare a center sample, continuous coverage and the snapped outline.',
    lessons:[
      ['units-per-em','Units per em',[pick('Live em grid',['1000','2048'],1),['Cap units',400,920,700,10],['Nominal size',40,74,50,1,' px']],
       'A font size scales the em square. The same 700 design units occupy different fractions of a 1000-unit and a 2048-unit square.',
       'Compare the two green boxes and the red cap lines. At 50 px read the calculated height below the live letter.',
       'A larger units-per-em value does not inherently produce smaller text. This proof deliberately keeps raw outline coordinates fixed.',
       'Scale font coordinates from their own em grid before comparing displayed cap heights. Preserve the requested physical or CSS size.',
       'Calculate the expected pixel height from the units and compare the unhinted outline. Test two fonts with different grid sizes.',emScale],
      ['glyph-coverage','Glyph pixel coverage',[pick('Raster mode',['Center sample','Area coverage'],1),['Stem hundredths',55,245,114],['Offset hundredths',0,95,34]],
       'A single center sample can miss a thin stem. Partial coverage shares the shape between adjacent pixels as it moves.',
       'Use a stem below 100 hundredths of a pixel. Slide the letter sideways and compare dark and intermediate squares.',
       'The squares show area fractions in a simplified model. Screen compositing and font rasterizers can produce different edge tones.',
       'Compare binary and coverage-based text rendering at the intended small size. Keep the outline and pixel grid unchanged.',
       'Sweep a thin stroke across fractional positions and compare visibility. Inspect the result at real size on the target display.',glyphPixels],
      ['grid-fitting','Hinting and grid fitting',[pick('Outline',['Unsnapped','Grid fitted'],1),['Stem hundredths',55,245,114],['Offset hundredths',0,95,34]],
       'Moving stem edges onto the pixel grid can make small text look firmer, but the drawn geometry changes in steps.',
       'Move the offset slowly. Watch the right H jump while the gray coverage shifts gradually on the left.',
       'This example rounds rectangles. It does not interpret font hinting instructions or model every platform’s rasterizer.',
       'Compare hinted and unhinted rendering of small labels while preserving content and intended type size.',
       'Inspect stems, counters and spacing at several sizes and scale factors. Check for sudden changes in width or clipping.',glyphPixels]
    ],
    pairs:[['glyph-coverage','grid-fitting','Sample coverage or move the outline?','Check the gray pixels at the stem edges, then move the origin.']]
  });
})();
