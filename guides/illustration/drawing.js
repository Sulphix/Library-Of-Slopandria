// Projection, light and compositing are recalculated from the live controls.
(() => {
  const g=window.guide;
  const rad=Math.PI/180;
  g.projectBox=(mode,distance,eye)=>{
    const yaw=mode?36*rad:0,p=mode===2?18*rad:0,f=305;
    const project=([x,y,z])=>{
      const side=x*Math.cos(yaw)-z*Math.sin(yaw);
      const deep=x*Math.sin(yaw)+z*Math.cos(yaw);
      const rise=y-eye;
      const depth=distance+deep*Math.cos(p)-rise*Math.sin(p);
      return [332+f*(side+.56)/depth,220-f*eye/distance-f*(rise*Math.cos(p)+deep*Math.sin(p))/depth,depth];
    };
    return {project,horizon:220-f*Math.tan(p)-f*eye/distance};
  };
  g.series({
    group:'Linear perspective',question:'Which edges should converge when I draw a building?',
    controls:['Distance/5 10 0.25','Eye offset/-0.55 0.55 0.05','Guide lines/Off,On'],defaults:[6,.45,1],
    links:[['Columbia GSAPP · Projection','https://smorgasbord.cdp.arch.columbia.edu/modules/13-arch-drawing/13-2_projection/'],
      ['Art in Context · Perspective drawing','https://artincontext.org/perspective-drawing/']],
    heading:'Follow parallel edges in each direction',
    evidence:'The same box is projected through a single viewpoint. An edge family parallel to the picture plane has no finite vanishing point. Rotating the box makes both horizontal families recede. Pitching the view adds convergence to verticals. Colored extensions can meet beyond the picture border. The horizon marks eye level.',
    experiment:'Pin the straight-on box. Compare the rotated version, then the tilted view. Follow pairs of like-colored guides and note which remain parallel. Move farther away to reduce near-to-far scale differences.',
    rows:[
      ['one-point','One-point perspective','When a face is parallel to the picture plane, its edges stay parallel. Only depth lines aim at a finite point.','A turned building needs a different construction even if the viewer stays level.','Trace the rust edges toward the single point on the horizon.','Construct a one-point street view with frontal façades. Preserve eye level. Extend the receding edges and verify they meet at one point.'],
      ['two-point','Two-point perspective','In a corner view of a building, one wall recedes to the left and the other to the right. Their horizontal edges converge on two different vanishing points along the horizon.','Tilting the view up or down changes the verticals too.','Follow teal and rust extensions while watching the upright edges.','Turn the same building to a corner view. Keep the camera level. Verify two horizon points and parallel verticals.'],
      ['three-point','Three-point perspective','Looking down from a pitched viewpoint makes verticals converge below the frame as well.','Placing a vanishing point too close can exaggerate the taper.','Compare the amber side edges at the top and bottom.','Draw the same corner from above with a pitched camera. Preserve the plan proportions. Extend the upright edges to check their shared third point.']
    ],
    render(k,s,[mode,d,eye,show]){
      const {head,foot,box,c,word,line,oval,ink,rust,teal}=k;
      const {project,horizon}=g.projectBox(mode,d,eye);
      head(s.title,'Construction drawing');
      const pts=Array.from({length:8},(_,i)=>project([i&1?1:-1,i&2?1:-1,i&4?1:-1]));
      const faces=[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[2,3,7,6],[0,1,5,4]];
      const avg=face=>face.reduce((v,i)=>v+pts[i][2],0)/4;
      c.save();box(18,57,684,336,'#f1e7d5',7);c.clip();
      for(const {a,i} of faces.map((a,i)=>({a,i})).sort((a,b)=>avg(b.a)-avg(a.a))){
        line([...a,a[0]].map(j=>pts[j]),ink,2,['#7db1ae','#417773','#b96744','#d88762','#f1c782','#b06539'][i]);
      }
      if(show){
        c.setLineDash([6,5]);
        line([[18,horizon],[704,horizon]],ink,1.3);
        for(let i=0;i<8;i++)for(const [axis,color] of [[1,teal],[2,'#946200'],[4,rust]]){
          if(i&axis)continue;
          const [x,y]=pts[i],[X,Y]=pts[i+axis];
          const at=t=>[x+(X-x)*t,y+(Y-y)*t];
          line([at(-24),at(25)],color,1.25);
        }
        c.setLineDash([]);
        if(!mode)oval(332,horizon,5,5,ink);
        word('Eye level',38,horizon-8,15,ink,650);
      }
      c.restore();foot(['Frontal face','Corner view','Pitched view'][mode],'Distance  '+d);
    }
  });

  // Shade an orthographic sphere with a directional light. Warm bounce is illustrative.
  g.series({
    group:'Light on a form',question:'How do I make a shaded circle read as a solid ball?',
    controls:['Light from left/15 75/°','Bounce/0 60 5/%','Radius/68 111/ px'],defaults:[44,30,99],
    links:[['University of Evansville · Chiaroscuro','https://drawinglab.evansville.edu/chiaroscuro.html'],
      ['Colorado Mesa University · 2D Design Handbook','https://www.coloradomesa.edu/oer/documents/2d_design_handbook_v1.8small_fall-2021-accessibilityupdate-for-website.pdf#page=38']],
    heading:'Distinguish a turning surface from a blocked light',
    evidence:'A sphere turns gradually away from a directional light. The terminator separates the directly lit and unlit regions. A neighboring surface can return some light into the shadow. The ground shadow is drawn as a simplified ellipse, and the warm bounce is an illustrative gradient without a physical light solver.',
    experiment:'Match the radius and angle. Turn bounce down to zero, then restore it. Compare the dark band on the object with the shadow extending across the ground.',
    rows:[
      ['form-shadow','Form shadow','The surface curves away from the light. On the far side the direct contribution drops to zero.','A hard ink outline along the turning edge can make a smooth surface look faceted.','Follow the rust dot at the light boundary across the surface.','Shade a matte sphere under one key. Preserve its outline. Check that the terminator follows the curved surface as the light moves.'],
      ['bounce-value','Reflected light in shadow','A lighter underside suggests that the ground sends some light back into the shadow.','Brightening the whole dark side can erase the distinction between light and shadow.','Turn Bounce up and watch the warm lower rim beside the dot.','Add restrained reflected light to the lower shadow. Keep the key and silhouette. Verify the bounce stays subordinate to the directly lit area.'],
      ['cast-shadow','Cast shadow','The ball blocks the light reaching the ground. A lower key stretches the shadow away from the source.','Its outline depends on the receiver, light size and geometry. This ellipse is a drawing aid.','Watch the dot on the ground move away from the contact.','Draw the cast shadow on a level plane under the same ball. Hold its radius fixed. Check grounding at contact and direction against the key.']
    ],
    render(k,s,[m,angle,bounce,r]){
      const {head,foot,c,box,oval,line,word,ink,rust,teal}=k;
      head(s.title,'Illustrative light study');
      const x=296,y=216,co=Math.cos(angle*rad),si=Math.sin(angle*rad);
      box(22,61,676,326,'#e1ddcb',8);
      box(22,y+35,676,352-y,'#cfbca3',8);
      const tail=Math.min(342,r*(.5+co/si*.95));
      oval(x+tail*.42,y+r-2,tail*.58,23,'#67564f');
      oval(x+4,y+r-3,r*.6,10,'#3f3633');
      const patch=document.createElement('canvas'),n=4*r;
      patch.width=patch.height=n;
      const ctx=patch.getContext('2d'),img=ctx.createImageData(n,n);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const a=(i+.5)/(2*r)-1,b=(j+.5)/(2*r)-1,z2=1-a*a-b*b;
        if(z2<0)continue;
        const light=Math.max(0,(-co*a-si*b)*.92+Math.sqrt(z2)*.392);
        const fill=Math.max(0,b)*bounce/100*(1-light);
        const idx=(j*n+i)*4;
        img.data[idx]=45+196*light+160*fill;
        img.data[idx+1]=52+166*light+92*fill;
        img.data[idx+2]=58+112*light+54*fill;
        img.data[idx+3]=255;
      }
      ctx.putImageData(img,0,0);c.drawImage(patch,x-r,y-r,2*r,2*r);
      const dot=[[x+r*.392*co,y+r*.392*si],[x+r*.24,y+r*.88],[x+tail*.77,y+r]][m];
      const labelY=[135,227,155][m];
      line([dot,[539,labelY+16],[648,labelY+16]],rust,2);
      oval(...dot,6,6,rust,'white',2);
      word(['Terminator','Bounce','Cast shadow'][m],648,labelY,18,ink,650,'right');
      line([[77,86],[77+65*co,86+65*si]],teal,3);
      word('Key',58,74,15,teal,700);
      foot('Elevation  '+angle+'°','Bounce  '+bounce+'%');
    }
  });
  const operators=['multiply','screen','overlay'];
  g.mixChannel=(m,b,t)=>[b*t,1-(1-b)*(1-t),b<.5?2*b*t:1-2*(1-b)*(1-t)][m];
  g.series({
    group:'Digital blending',question:'How can I color a drawing without hiding its values?',
    controls:['Layer gray/12 244','Opacity/10 100 5/%','Layer center/120 600 10/ px'],defaults:[96,85,350],
    links:[['W3C · Blending formulas','https://www.w3.org/TR/compositing-1/#blending'],
      ['Krita · Blending modes','https://docs.krita.org/en/reference_manual/blending_modes.html']],
    heading:'Use the same swatch on dark and light shapes',
    evidence:'The browser blends an opaque gray circle into the illustration and then applies layer opacity. For normalized channel values, Multiply uses the product. Screen inverts both inputs, multiplies and inverts again. Overlay changes formula at half the backdrop value. The strip below shows these operations over five neutral swatches at the same opacity.',
    experiment:'Center the disk over the mountains. Pin Multiply, then choose Screen and Overlay. Match opacity and gray value. Inspect both halves of each split swatch.',
    rows:[
      ['multiply','Multiply layer','Multiplying channel values darkens the lower image unless the upper channel is white.','Repeated passes can close up dark details.','Compare the pale sky and dark foreground inside the circle.','Use Multiply for a shadow layer. Preserve the underlying drawing. Verify the light and dark swatches remain distinguishable.'],
      ['screen','Screen layer','Screen lightens the image by combining the remaining distance to white.','Bright regions near white can lose contrast quickly.','Slide the circle between the mountain and sky.','Add a Screen layer for light. Keep the base pixels intact. Verify that black contributes no light and check the brightest area.'],
      ['overlay','Overlay layer','Overlay treats dark and light backdrop channels differently, retaining deep blacks and bright whites.','Different channels can cross the midpoint separately and change hue.','Set Layer gray near 128. Most of the effect disappears.','Apply Overlay to a copy of the value study. Preserve the base. Compare a middle gray and a lighter gray across the full tonal range.']
    ],
    render(k,s,[m,gray,alpha,x]){
      const {c,box,oval,path,head,foot,word,ink}=k;
      head(s.title,'Composite over a drawing');
      box(26,60,668,219,'#eed0a6',8);c.save();c.clip();
      oval(473,128,45,45,'#fff6dc');
      path('M17 240L129 138L218 189L345 88L502 205L596 147L709 209V293H17Z','#7d9a95');
      path('M20 169Q225 192 430 247L707 155V294H20Z','#254950');
      c.globalCompositeOperation=operators[m];c.globalAlpha=alpha/100;
      oval(x,168,103,103,`rgb(${gray},${gray},${gray})`);c.restore();
      oval(x,168,103,103,null,'#fff9ee',2);
      [27,77,128,178,228].forEach((b,i)=>{
        const X=30+i*133,l=Math.round(b+(255*g.mixChannel(m,b/255,gray/255)-b)*alpha/100);
        for(const [j,n] of [b,l].entries())box(X+61*j,304,61,47,`rgb(${n},${n},${n})`);
        word(b+' → '+l,X+61,378,16,ink,650,'center');
      });
      foot('Base → blended channel','Opacity  '+alpha+'%');
    }
  });
})();
