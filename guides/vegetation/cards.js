// Original grass cutout, cached at one size. The same texels feed a software
// orthographic card rasterizer and a separate alpha-test mipmap study.
(() => {
  'use strict';
  const g=window.guide,B=g.botany;
  const {arc,blade,grass,rand,stage,rad,pi,tau}=B;
  const N=512;
  let cache;
  function bitmap(n){
    const c=document.createElement('canvas');
    c.width=c.height=n;return c;
  }
  function sprite(blades){
    if(cache?.blades===blades)return cache;
    const random=rand(4442),target=bitmap(N);
    const c=target.getContext('2d',{willReadFrequently:true});
    const k={c,gradient(x,y,u,v,...colors){
      const gr=c.createLinearGradient(x,y,u,v);
      colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));
      return gr;
    }};
    for(let i=0;i<blades;i++){
      const side=random()-.5;
      const x=N*(.5+side*.74),a=(random()-.5)*.8+side*.24;
      const h=N*(.44+random()*.53),bend=a*.33;
      const width=N*(.009+.013*random());
      blade(k,arc([x,N+6],a,h,bend),width,grass,i%2,i%3?3:4);
    }
    const pixels=c.getImageData(0,0,N,N);
    const levels=[pixels];
    for(let i=1;i<=6;i++)levels.push(downsample(levels.at(-1)));
    cache={blades,target,levels};
    return cache;
  }
  function downsample(image){
    const size=image.width,w=size/2,pixels=image.data;
    const out=new ImageData(w,w);
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){
      const a=4*(y*w+x),b=8*(y*size+x);
      let r=0,g=0,bv=0,z=0;
      for(const i of [b,b+4,b+4*size,b+4*size+4]){
        const w=pixels[i+3];z+=w;
        r+=pixels[i]*w;g+=pixels[i+1]*w;bv+=pixels[i+2]*w;
      }
      if(z){
        out.data[a]=r/z;out.data[a+1]=g/z;out.data[a+2]=bv/z;out.data[a+3]=z*.25;
      }
    }
    return out;
  }
  function planes(mode){
    return (mode===0?[0]:mode===1?[0,pi/2]:[0,pi/3,2*pi/3]).map((a,i)=>{
      const x=Math.cos(a),z=Math.sin(a);
      return {x,z,i};
    });
  }
  // With no perspective, screen x along an upright plane is linear in U.
  // Solve the other coordinate from camera elevation, then depth-test each hit.
  function raster(mode,yaw,pitch,blades){
    const n=392,pix=bitmap(n),c=pix.getContext('2d'),out=c.createImageData(n,n);
    const depth=new Float32Array(n*n).fill(-Infinity);
    const texture=sprite(blades).levels[0].data;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),ce=Math.cos(pitch),se=Math.sin(pitch);
    const cards=planes(mode);
    const width=259;
    let tested=0,passed=0,kept=0;
    for(const card of cards){
      const {x,z,i}=card;
      const dx=x*cy-z*sy,dz=x*sy+z*cy;
      if(Math.abs(dx)<1e-8)continue;
      for(let j=0;j<n;j++){
        const s=(j+.5-n*.5)/(dx*width);
        if(s<-.5||s>=.5)continue;
        const u=Math.floor((s+.5)*N);
        for(let l=0;l<n;l++){
          const h=.5+(s*dz*se-(l+.5-n*.5)/width)/ce;
          if(h<=0||h>1)continue;
          const v=Math.floor((1-h)*N),it=4*(v*N+u);
          tested++;
          if(texture[it+3]<128)continue;
          passed++;
          const d=s*dz*ce+h*se,index=l*n+j;
          if(depth[index]>=d)continue;
          if(depth[index]===-Infinity)kept++;
          depth[index]=d;
          for(let ch=0;ch<3;ch++)out.data[4*index+ch]=texture[it+ch]*(1-.103*i);
          out.data[4*index+3]=255;
        }
      }
    }
    c.putImageData(out,0,0);
    return {pix,tests:tested,passed,kept,cards,base:n*.5+width*.5*ce};
  }
  B.chapter({
    group:'Grass cards',selector:'Geometry',choices:['Single card','Cross','Star'],
    question:'Why do patches of game grass disappear when I walk sideways?',start:'grass-cross',
    controls:['View azimuth/0 165 5/°/Rotate around the same fixed card group.','Elevation/0 84 2/°','Blades per texture/8 56 2'],
    defaults:[65,26,34],sources:'grassWave',
    heading:'Orbit a cluster of upright cutouts',
    evidence:'GPU Gems describes packing blades into textures and crossing double-sided polygons to cover more views. This orthographic software renderer uses a shared original cutout and resolves overlapping surfaces with a depth test. The sample count sums all projected card pixels before the alpha test. It illustrates the cost of overlap without estimating frame time.',
    experiment:'Pin Single card and turn azimuth to 90 degrees. Switch to Cross and Star without moving the camera. Then raise elevation toward 84 degrees. Compare which angles still expose the planes.',
    render(k,s,[mode,az,el,blades]){
      const yaw=az*rad,pitch=el*rad,stats=raster(mode,yaw,pitch,blades);
      const {pix,cards,base}=stats;
      stage(k,s,'Orthographic • double sided',()=>{
        const y=43+base*.916;
        k.oval(221,y+2,126,Math.max(4,119*Math.sin(pitch)),'#d7d9ad','#adc18f',1.25);
        k.oval(221,y,109,Math.max(3,102*Math.sin(pitch)),'#7f964258');
        k.c.drawImage(pix,41,43,359,359);
        if(!stats.kept)k.word('Edge-on • no area',221,203,18,k.rust,650,'center');
        B.lens(k,'Plan • arrow is camera',()=>{
          for(const {x,z,i} of cards){
            k.line([[-71*x,-71*z],[71*x,71*z]],['#c1dba0','#f8c460','#eda089'][i],5);
          }
          k.oval(0,0,4,4,'#fff7dd');
          const a=Math.sin(yaw),b=Math.cos(yaw);
          B.arrow(k,96*a,96*b,48*a,48*b,'#fbfff4');
        },cards.length+' upright '+(cards.length===1?'plane':'planes'));
      },stats.tests.toLocaleString('en-US')+' projected samples',stats.kept.toLocaleString('en-US')+' visible pixels');
    },
    rows:[
      ['grass-single-card','Single grass card','A group of blades on one transparent rectangle gives a detailed edge with two triangles. It fills the view from the front.','Seen along its edge, the rectangle projects almost no area. A fixed camera can hide this weakness until a player circles behind it.','Turn the camera arrow parallel to the pale green line in plan.','Draw the grass tuft on one fixed double-sided card. Preserve the cutout and ground contact. Orbit to the edge and verify the tuft disappears only where that tradeoff is acceptable.','alpha cutout vegetation quad plane billboard'],
      ['grass-cross','Crossed grass cards','Two upright cards crossing at right angles cover one another’s narrow views. At the side of one card the other presents a broad face.','Both planes look thin from above. Their overlap can also reveal a cross pattern on a bare patch of soil.','At 90 degrees one plan line points at you while the other spans the view.','Cross two double-sided cutout cards through the same rooted tuft. Preserve blade scale. Verify coverage on a horizontal orbit and inspect the overhead cross before approving the shot.','x shaped foliage planes thickets'],
      ['grass-star','Star grass cluster','Three intersecting cards spread blade faces around the plant. Oblique views show more layers and more filled gaps.','The extra plane asks the renderer to test more pixels, even where an opaque blade wins. No set of upright planes fills a perfectly vertical view.','Watch the projected sample count alongside the filled silhouette.','Build a three-plane grass star with even angular spacing. Keep the shared texture and patch width. Orbit at player height, verify the contour holds and measure overlap before using it across the field.','star crossed quads foliage overdraw']
    ]
  });
  const distribution=image=>{
    const hist=new Uint32Array(256),n=image.data.length/4;
    for(let i=3;i<image.data.length;i+=4)hist[image.data[i]]++;
    let count=0;
    const survive=Array(256);
    for(let i=255;i>=0;i--){count+=hist[i];survive[i]=count/n}
    return survive;
  };
  function closest(values,target,standard){
    let threshold=standard;
    for(let i=1;i<values.length;i++)if(Math.abs(values[i]-target)<Math.abs(values[threshold]-target))threshold=i;
    return threshold;
  }
  function cutout(image,min){
    const w=image.width,out=bitmap(w),c=out.getContext('2d'),im=c.createImageData(w,w);
    for(let i=0;i<image.data.length;i+=4){
      if(image.data[i+3]<min)continue;
      im.data[i]=image.data[i];im.data[i+1]=image.data[i+1];
      im.data[i+2]=image.data[i+2];im.data[i+3]=255;
    }
    c.putImageData(im,0,0);
    return out;
  }
  B.refs.alphaCoverage=['Ignacio Castaño · Computing alpha mipmaps','https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/'];
  const pct=a=>(a*100).toFixed(1)+'%';
  B.chapter({
    group:'Grass at a distance',selector:'Alpha test',choices:['Fixed cutoff','Match coverage'],
    question:'Why does thin foliage vanish at a distance even before its mesh changes?',start:'mip-coverage',
    controls:['Mip level/1 6//Each level halves the width and height in texels.','Base cutoff/10 90 5/%/Keep texels at or above this opacity in the source texture.','Blades per texture/8 56 2'],
    defaults:[4,70,34],sources:'alphaCoverage grassWave',
    heading:'Follow the fraction of surviving texels',
    evidence:'Castaño explains why averaging an alpha channel into smaller mipmaps can change coverage after a fixed cutoff. This example box-filters the texture, weighting RGB by opacity. Match coverage searches positive 8-bit cutoffs for the closest fraction passing the test. It adjusts the threshold directly instead of rescaling stored alpha. The enlarged view uses nearest samples so every texel remains visible.',
    experiment:'Pin Fixed cutoff on level four. Record the surviving percentage and switch to Match coverage. Then try the smallest mip and inspect how a close percentage can hide large changes in blade shape.',
    render(k,s,[mode,level,base,blades]){
      const {levels}=sprite(blades),image=levels[level],min=Math.round(255*base/100);
      const source=distribution(levels[0])[min],dist=distribution(image);
      const current=mode?closest(dist,source,min):min;
      const mask=cutout(image,current),original=cutout(levels[0],min);
      stage(k,s,'Enlarged nearest texels',()=>{
        k.box(63,66,314,314,'#e1e4c6',5,'#bac19b');
        k.c.save();k.c.imageSmoothingEnabled=false;k.c.drawImage(mask,63,66,314,314);k.c.restore();
        if(!dist[current])k.word('No texels passed',220,224,18,k.rust,650,'center');
        B.lens(k,'Source • 512 × 512',()=>k.c.drawImage(original,-76,-76,152,152),pct(source)+' passed at source');
        k.word('Cutoff '+current+' of 255',220,395,14,k.ink,650,'center');
      },image.width+' × '+image.width+' texels • '+pct(dist[current])+' passed','Shift '+((dist[current]-source)*100).toFixed(1)+' points');
    },
    rows:[
      ['mip-cutoff','Fixed alpha cutoff','A cutout keeps texels above a chosen opacity. When several narrow blades and gaps are averaged together, a single cutoff can discard most of the new texel.','Low cutoffs may make the clump look thicker instead. A sharp magnified mask also exaggerates the blockiness seen at game distance.','Compare the filled area of the enlarged mip with the source in the circle.','Apply one fixed alpha cutoff across the grass mip chain. Preserve the mesh. Verify the percentage of surviving texels at each level and inspect the resulting thinning or thickening in motion.','foliage disappears alpha clipping transparency mipmaps'],
      ['mip-coverage','Coverage preservation','A level-specific threshold keeps roughly the original proportion of visible grass. It can recover the visual weight lost through filtering.','Equal percentages cannot restore missing strands. At tiny resolutions many texels share an opacity, so matching the target exactly may be impossible.','Watch the cutoff and coverage shift as the mip level changes.','Generate coverage-aware alpha mips for the foliage cutout. Keep the base texture and intended base cutoff. Check the surviving area at each level, then inspect silhouettes and shimmer during a camera retreat.','alpha tested foliage level of detail clip threshold disappearing leaves']
    ]
  });
  Object.assign(B,{planes,raster,distributionAlpha:distribution,closest,downsample});
})();
