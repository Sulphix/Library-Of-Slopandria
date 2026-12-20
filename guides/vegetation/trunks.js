// A branching tree keeps its original axial relationships while being fitted
// to the same drawing frame. Epochs and widths are visual model controls.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {within,stage,tau,pi,rad,step,lance,flower,rand,colors}=B;
  Object.assign(B.refs,{
    axes:['Barthélémy & Caraglio · Plant architecture and branching','https://academic.oup.com/aob/article/99/3/375/2464324'],
    branchReview:['Annals of Botany · Evolution and ecology of plant architecture','https://academic.oup.com/aob/article/120/6/855/4641815'],
    surface:['University of Florida · Bark textures and lenticels','https://ask.ifas.ufl.edu/publication/FR296'],
    skin:['University of Kentucky Arboretum · Bark forms','https://arboretum.mgcafe.uky.edu/curatorschoice/bark'],
    bump:['Physically Based Rendering · Bump mapping','https://www.pbr-book.org/3ed-2018/Materials/Bump_Mapping']
  });
  function axes(mode,epochs,angle,taper){
    const stems=[],ends=[],next=[];
    function grow(start,a,length,i,sign){
      const p=step(start,a,length),joint=B.blend(start,p,.68);
      stems.push({start,p,i,joint,a});
      if(mode!==0)ends.push(p);
      if(i+1===epochs){
        if(!mode)next.push(p);
        return;
      }
      const dl=length*taper;
      if(mode===0){
        const tip=step(joint,sign*angle*rad,dl*1.12);
        stems.push({start:joint,p:tip,i:i+1,a:sign*angle*rad});
        ends.push(tip);
        grow(p,0,dl,i+1,-sign);
      }else if(mode===1){
        grow(joint,sign*angle*rad*.61,dl,i+1,-sign);
      }else for(const d of [-1,1]){
        grow(joint,d*angle*rad+a*.66,dl,i+1,d);
      }
    }
    grow([0,0],0,90,0,-1);
    const points=[...new Set(stems.flatMap(s=>[s.start,s.p,s.joint]).filter(Boolean))];
    const nodes=points.map(p=>({p}));
    B.fit(nodes,39,99,354,270);
    for(const [i,p] of points.entries())p.splice(0,2,...nodes[i].p);
    return {stems,ends,next};
  }
  B.chapter({
    group:'Branch architecture',selector:'Extension',choices:['Persistent tip','Single relay','Paired relay'],
    question:'Why do some flower stems keep growing and others zigzag between blooms?',start:'single-relay',
    controls:['Growth steps/2 5','Lateral angle/18 60 2/°/Side-branch angle in the first example, controls relative turns in the others.','Next length/60 98 2/%/The next segment as a fraction of the parent length.'],defaults:[4,40,82],
    sources:'axes branchReview leader',
    heading:'Identify which bud continued the shoot',
    evidence:'In monopodial growth one apex continues. In sympodial growth the terminal axis ends and a lateral shoot continues the structure. Here a flower marks a stopped axis, and the next shoot begins below it. The diagrams fit each generation to the frame. The number of extensions, lengths and turns illustrate a rule rather than a species.',
    experiment:'Set Growth steps to two and pin Persistent tip. Switch to Single relay. Follow the flowering endpoint before adding steps. Compare the number of stopped axes in Paired relay.',
    render(k,s,[mode,epochs,angle,shrink]){
      const {stems,ends,next}=axes(mode,epochs,angle,shrink*.01);
      function draw(map=false){
        for(const [i,n] of stems.entries()){
          const color=map?['#ffdb85','#a0e3c2','#f6a66f','#e3c1f3','#a0e2e8'][n.i]:B.colors[n.i%3];
          k.line([n.start,n.p],color,map?5.8:Math.max(2.4,8-1.42*n.i));
          if(!map){
            const d=Math.min(46,B.distance(n.start,n.p)*.52);
            lance(k,...B.blend(n.start,n.p,.39),n.a+(i%2?1:-1)*1.072,d,d*.24,colors,1+i%3,true);
          }
        }
        for(const p of ends)if(map)k.oval(...p,6,6,'#eb7959');
        else flower(k,...p,mode===2?Math.max(6,23-epochs*3):15,0,5);
        for(const p of next)lance(k,...p,0,23,6,colors,3);
      }
      stage(k,s,'Shoot development',()=>{
        draw();
        B.lens(k,'Successive steps',()=>within(k,-121,-133,0,()=>draw(true),.56),'Red marks a stopped tip');
      },ends.length+' flowering tips',epochs+' growth steps');
    },
    rows:[
      ['monopodial','Monopodial extension','A persistent growing tip keeps one axis continuous. Side shoots can flower without replacing that main tip.','A straight silhouette alone cannot prove how the shoot developed. Trace the junctions.','Find the green tip continuing beyond the side flowers.','Continue one central apex and attach flowers laterally in this example. Keep the growth steps fixed. Verify that the central path never switches to a side bud.'],
      ['single-relay','Single sympodial relay','A lateral shoot takes over after the current tip stops. Alternating the side of succession produces a zigzag.','Some replacement shoots align closely with their predecessors and hide the zigzag.','Look below each flower for the next shoot.','Stop each module with a flower and continue from one lower side bud. Preserve the length ratio. Check that the renewal originates below every terminal flower.','monochasial growth'],
      ['paired-relay','Paired sympodial relay','Two side shoots replace a stopped apex. Repeating the rule multiplies the number of terminal points.','A true terminal split has no stopped tip between its arms. Dense later generations may obscure this distinction.','Find a red endpoint between each pair of new limbs.','Replace each terminal axis with two side shoots just below its end. Preserve the central flower. Verify that paired renewals repeat one level at a time.','dichasial growth']
    ]
  });
  function scaffold(m,steps,angle,ratio){
    const nodes=[B.makeNode([0,0])];
    const visit=(i,heading,len,depth,main)=>{
      const p=step(nodes[i].p,heading,len);
      nodes.push(B.makeNode(p,i,main));
      const j=nodes.length-1;
      if(depth===steps)return;
      if(!m){
        if(main)visit(j,0,len*.87,depth+1,true);
        else visit(j,heading*.89,len*ratio,depth+1,false);
        visit(j,(depth%2?1:-1)*angle*rad+heading*.5,len*ratio*(main?1.35:.86),depth+1,false);
      }else{
        for(const d of [-1,1])visit(j,d*angle*rad+heading*.62,len*ratio,depth+1,false);
      }
    };
    visit(0,0,97,0,true);
    B.fit(nodes,52,98,330,264);
    return B.measure(nodes);
  }
  B.chapter({
    group:'Tree leaders',selector:'Dominance',choices:['Excurrent','Decurrent'],
    question:'How do I keep a central trunk visible inside a tree crown?',
    controls:['Levels/2 6','Branch angle/20 56 2/°','Lateral length/59 83 2/%/Side-shoot scaling before the first leader multiplier.'],defaults:[5,36,73],
    sources:'leader axes',
    heading:'Trace trunk continuity under the foliage',
    evidence:'An excurrent form keeps a distinct central leader. A decurrent form divides into spreading axes without a single obvious continuation. The model compares a persistent, taller centerline with comparable daughter branches at each split. The trunk can bend in real examples of either habit.',
    experiment:'Pin Excurrent and choose Decurrent. Check the first fork and the line of the main stem in the inset. Increase Levels without changing the branch angle.',
    render(k,s,[mode,n,a,r]){
      const nodes=scaffold(mode,n,a,r*.01);
      stage(k,s,'Tree structure',()=>{
        B.ground(k,363,348,216);
        B.timber(k,nodes,{radius:1.55,highlight:true});
        const rng=rand(7);
        for(const node of nodes)if(!node.children)B.foliage(k,node,rng);
        B.lens(k,'Scaffold',()=>within(k,-117,-127,0,()=>{
          for(const node of nodes.slice(1))k.line([nodes[node.parent].p,node.p],node.side?'#ffc162':'#c6e4c2',node.r*1.49+1);
        },.54),mode?'Several leading axes':'Gold follows one leader');
      },mode?'Dividing trunk':'Visible leader',nodes.length-1+' segments');
    },
    rows:[
      ['excurrent','Excurrent tree','One central leader extends through the crown while shorter side axes fill the space around it.','A narrow envelope does not automatically produce a central leader inside the tree.','Trace the gold line up through each fork.','Retain a dominant central stem. Preserve the number of branch levels. Verify a continuous trunk path through the upper canopy.'],
      ['decurrent','Decurrent tree','Multiple major limbs share the expanding crown. The trunk becomes hard to trace past its first strong divisions.','A perfectly repeated binary split looks diagrammatic. For a final asset vary the length and timing of successive limbs.','Look for the gold trunk ending at the first split.','Divide the trunk into several comparable axes. Retain the same base. Verify that no single continuing stem dominates the crown.']
    ]
  });
  // Small deterministic height fields for bark relief. Distances are sampled
  // on a warped grid rather than painted as fixed dark lines.
  function hash(x,y){
    let h=Math.imul(x,1619)^Math.imul(y,31337);
    h=Math.imul(h^h>>>15,0x45d9f3b);h=Math.imul(h^h>>>16,0x45d9f3b);
    return ((h^h>>>16)>>>0)/4294967296;
  }
  const sq=x=>x*x;
  const smooth=x=>x*x*(3-2*x);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),t=smooth(x-i),u=smooth(y-j);
    return B.mix(B.mix(hash(i,j),hash(i+1,j),t),B.mix(hash(i,j+1),hash(i+1,j+1),t),u);
  }
  function bark(x,y,mode){
    const grain=noise(x*6,y*6),v=noise(x*1.3,y*.81),u=noise(x*3.1,y*2.7);
    x+=(v-.5)*.49+(u-.5)*.14+grain*.035;
    y+=(v-.5)*.15+(u-.5)*.22;
    const fine=grain*.037+u*.06;
    if(mode===0)return fine+noise(x*.65,y*.45)*.26+.26;
    if(mode===1){
      const band=Math.abs(Math.sin(x*pi*2+y*.042));
      return fine+band**.34*.7+v*.17;
    }
    if(mode===5)y*=2.38;
    if(mode===4){x*=2.1;y*=1.53}
    let d1=9,d2=9,shade=0,dist=0;
    for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++){
      for(let j=Math.floor(y)-1;j<=Math.floor(y)+1;j++){
        const dx=x-i-.21-.58*hash(i+12,j),dy=y-j-.16-.66*hash(i,j+23),d=sq(dx)+sq(dy);
        if(d<d1){d2=d1;d1=d;shade=hash(i+72,j-17);dist=sq(dx*2.9)+sq(dy*6.7)}
        else if(d<d2)d2=d;
      }
    }
    const edge=Math.sqrt(d2)-Math.sqrt(d1);
    if(mode===2)return fine+.47*Math.min(1,edge*8)+shade*.29;
    if(mode===3)return fine+shade*.67+.22*Math.max(0,1-edge*16);
    if(mode===4)return fine+.25+.5*Math.exp(-d1*(16+shade*46));
    return fine+.39+.42*Math.max(0,1-dist)**.43-.39*Math.exp(-sq(dist-.22)*88);
  }
  const textures=new WeakMap(),n=324;
  function barkMap(canvas,m,period,relief,sun){
    const signature=[m,period,relief,sun].join('|');
    const entry=textures.get(canvas);
    if(entry?.signature===signature)return entry;
    const load=data=>{
      const c=document.createElement('canvas');c.width=n;c.height=n;
      const ctx=c.getContext('2d');ctx.putImageData(new ImageData(data,n,n),0,0);return c;
    };
    const field=new Float32Array((n+2)*(n+2));
    const col=new Uint8ClampedArray(n*n*4),height=new Uint8ClampedArray(n*n*4);
    for(let j=0;j<n+2;j++)for(let i=0;i<n+2;i++)field[j*(n+2)+i]=bark(i/period,j/period,m);
    const intensity=relief*.095,dx=Math.sin(sun*rad),dz=Math.cos(sun*rad);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=(y+1)*(n+2)+x+1,j=(y*n+x)*4;
      const gx=(field[i-1]-field[i+1])*intensity,gy=(field[i-n-2]-field[i+n+2])*intensity;
      const value=field[i],light=Math.max(0,(gx*dx+dz)/Math.hypot(gx,gy,1));
      const tint=(98+value*94+23*(hash(x,y)-.5))*(.33+.84*light);
      col[j]=tint*1.045;col[j+1]=tint*.788;col[j+2]=tint*.583;col[j+3]=255;
      height[j]=height[j+1]=height[j+2]=value*255;height[j+3]=255;
    }
    const output={signature,lit:load(col),height:load(height)};
    textures.set(canvas,output);return output;
  }
  const barks=['Smooth','Furrowed','Plated','Flaking','Warty','Lenticels'];
  B.chapter({
    group:'Bark relief',selector:'Surface',choices:barks,
    question:'Why do the cracks in my tree texture look painted on?',start:'furrowed-bark',
    controls:['Feature scale/18 68 2/ px','Relief/0 100 5/%','Light direction/-74 74 2/°/Moves the light across the patch from left to right.'],defaults:[42,70,-42],
    sources:'surface skin bump',
    heading:'Separate the height pattern from the light',
    evidence:'Botanical descriptions distinguish cracks, raised nodules, peeling patches and small lenticels. The patch turns those observations into an original height field. We estimate the local slope from neighboring samples and shade the result using a directional light. This bump effect leaves the silhouette and cast shadow unchanged. Bark also varies with age.',
    experiment:'Pin a side light and reverse Light direction. The lit sides of the raised forms should swap. Now set Relief to zero. The height sketch and color variation remain, but the surface lighting flattens.',
    render(k,s,[m,p,relief,sun]){
      const tex=barkMap(k.c.canvas,m,p,relief,sun);
      stage(k,s,'Synthetic height study',()=>{
        k.box(55,64,332,332,'#554135',9);
        k.c.drawImage(tex.lit,59,68);
        B.lens(k,'Height field',()=>k.c.drawImage(tex.height,-162,-162),'Lighter marks stand higher');
      },barks[m]+' surface','Light  '+sun+'°');
    },
    rows:[
      ['smooth-bark','Smooth bark','Broad low ridges and fine grain let light move across a trunk without deep linear shadows.','A clean, uniformly glossy cylinder can look synthetic. Keep subtle variation where the camera can resolve it.','Look for gradual changes instead of sharp cracks.','Build low-amplitude bark grain. Preserve the trunk outline and check the response under two opposite lights.'],
      ['furrowed-bark','Furrowed bark','Long irregular grooves run along the trunk. The raised sides alternate between light and shadow as the light moves.','A fixed stripe texture keeps the shadow on the same side and can flatten the material.','Reverse the light across one vertical groove.','Shape long broken furrows in a height texture. Preserve the trunk silhouette. Verify that local highlights reverse under opposite side lights.'],
      ['plated-bark','Plated bark','Intersecting cracks separate broad irregular plates. A cellular pattern creates shared boundaries between neighbors.','Uniform cell sizes can resemble paving. Break up scale and orientation in the final material.','Trace one dark crack to the next fork.','Separate bark into broad raised plates. Preserve the trunk curvature. Check that boundaries join and the plates respond to side light.'],
      ['flaking-bark','Flaking bark','Uneven patches and raised edges suggest thin layers peeling away to reveal a differently colored surface.','The height field cannot show a curled flap with an underside. Use geometry for close silhouettes.','Find the small bright lip around each mottled patch.','Expose irregular patches under thin flaking edges. Keep the trunk shape. Inspect at a grazing angle and add geometry only for lifted flakes.'],
      ['warty-bark','Warty bark','Rounded nodules stand proud of a quieter surface. Reversing the light reveals their local curvature.','Uniform spacing and size can make the bumps look stamped.','Follow the highlight across one raised nodule.','Scatter small raised nodules on a low-relief base. Preserve broad color. Check variation in spacing and highlight direction.'],
      ['lenticels','Lenticel marks','Small raised patches can stretch into short horizontal marks. Here they interrupt an otherwise quiet bark surface.','Their size and orientation vary between species and with age. A uniform band is too regular.','Find the pale rims around short central marks in the height field.','Break up the bark with spaced, short lenticel marks. Preserve the broad grain. Verify that the marks read as individual interruptions.']
    ]
  });
  Object.assign(B,{axes,scaffold,bark});
})();
