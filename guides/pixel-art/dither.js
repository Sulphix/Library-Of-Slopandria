(() => {
  'use strict';
  const p=window.guide.pixel;
  const {Raster,study,pal,clamp,swatches,noise,cove,sail,channels}=p;
  const {ink,cream,water,foam,slate,gold,plum,pink}=pal;
  const {round,min,max,floor,sqrt,sin}=Math;
  const dither=['Pixel Parmesan · Dithering for pixel artists','https://pixelparmesan.com/blog/dithering-for-pixel-artists'];
  const magick=['ImageMagick · Color quantization and dithering','https://usage.imagemagick.org/quantize/'];
  const maps=['ImageMagick · Threshold maps','https://github.com/ImageMagick/ImageMagick/blob/main/config/thresholds.xml'];
  const floyd=['Floyd and Steinberg · An adaptive algorithm for spatial grey scale (PDF)','https://web.cecs.pdx.edu/~fliu/courses/cs447/readings/floyd-steinberg1.pdf#page=1'];
  const atkinson=['Beyond Loom · Floyd–Steinberg and Atkinson kernels','https://beyondloom.com/blog/dither.html'];
  const pairs=[[ink,cream],[water,foam],[plum,pink]];
  const swatch='Ink pair/Night and paper,Sea and foam,Plum and rose';
  const bayer4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const diagonal=[[0,4,8,12],[13,1,5,9],[10,14,2,6],[7,11,15,3]];
  const cluster=[[12,6,9,14],[7,0,3,8],[10,2,1,5],[15,11,4,13]];
  study({
    group:'Hand dithering',question:'Can I suggest an extra shade without adding a palette color?',start:'checkerboard',
    controls:['Light coverage/25 75 25/%','Cell scale/1 4/ px',swatch],defaults:[50,1,0],
    heading:'Give the same area of ink a different texture',links:[dither,maps],
    evidence:'Dithering arranges existing colors to imply another tone or create texture. In each repeating four-by-four cell, four, eight or twelve positions hold the lighter color. At equal coverage these arrangements share an arithmetic average. Contrast, scale and viewing distance affect whether you see a blended patch or individual marks.',
    experiment:'Set coverage to 50% and compare all three patterns in the small preview. Increase Cell scale. Check how a surface that appeared smooth becomes visibly striped or dotted.',
    rows:[
      ['checkerboard','Checkerboard dither','Staggering equal numbers of dark and light cells creates a regular half-tone with just two colors.','The diagonal texture can be more conspicuous than the intended intermediate tone.','At 50%, follow a diagonal of matching cells.','Use a checkerboard to imply a middle value. Keep the two source colors fixed. Count equal light and dark coverage in each repeat and judge the result at play size.'],
      ['diagonal-dither','Diagonal dither','Grouping the same light cells into slanting stripes creates a directional grain.','The grain can suggest a tilt on a surface that should read as flat.','Compare the stripes with the equally dense checker.','Use slanted bands of dither to show the direction of a surface. Preserve the ink pair and covered area. Check that the repeat meets at every tile edge.'],
      ['cluster-dither','Clustered dither','Collecting light cells into nearby patches makes the individual marks larger at the same coverage.','Large patches can read as a spotted material or a regular grid of dots.','Compare connected light islands between the two zoom levels.','Group the lighter dither cells into repeating patches. Preserve total coverage. Compare the texture against dispersed marks at the same zoom.']
    ],
    build(mode,density,step,b){
      const matrix=[bayer4,diagonal,cluster][mode];
      const image=new Raster(48,36).map((x,y)=>pairs[b][+(matrix[floor(y/step)%4][floor(x/step)%4]<density*16/100)]);
      return {image,measure:density+'% light per complete repeat',readout:4*step+' × '+4*step+' px repeat',ramp:pairs[b]};
    }
  });
  const scene='Gradient/Harbor,Globe,Tone strip';
  const bias='Light bias/-25 25 1/%/Move the input toward the light or dark ink.';
  function intensity(scene,bias){
    const w=104,h=48,light=new Float64Array(w*h);
    const source=scene===0?cove(w,h,{waves:true}).paste(sail(),64,23):null;
    const cache=new Map();
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let v;
      if(scene===0){
        const c=source.get(x,y);
        if(!cache.has(c)){
          const [r,g,b]=channels(c);cache.set(c,(.3*r+.6*g+.1*b)/255);
        }
        v=cache.get(c);
        if(c===pal.sky)v=.28+.64*y/35;
      }else if(scene===1){
        const a=(x-52)/22,b=(y-24)/22,r=a*a+b*b;
        v=r>1?.22:.18-.43*a-.44*b+.54*sqrt(1-r);
      }else v=x/(w-1);
      light[x+y*w]=clamp(v+bias/100);
    }
    return {w,h,light};
  }
  function quantize(m,fields,b,diffuse=false){
    const {w,h,light}=fields;const image=new Raster(w,h);
    const errors=light.slice();
    const kernels=[
      [[1,0,1]],
      [[1,0,7/16],[-1,1,3/16],[0,1,5/16],[1,1,1/16]],
      [[1,0,1/8],[2,0,1/8],[-1,1,1/8],[0,1,1/8],[1,1,1/8],[0,2,1/8]]
    ];
    let count=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=x+y*w;
      const threshold=diffuse||m===0?.5:m===1?noise(x,y,8):(bayer4[y%4][x%4]+.5)/16;
      const bit=+(errors[n]>threshold);
      count+=bit;
      image.put(x,y,pairs[b][bit]);
      if(diffuse){
        for(const [dx,dy,f] of kernels[m])if(x+dx>=0&&x+dx<w&&y+dy<h)
          errors[n+dx+dy*w]+=(errors[n]-bit)*f;
      }
    }
    return {image,wide:true,tag:'Two inks · 104 × 48',measure:count+' light cells of '+w*h,readout:round(100*count/(w*h))+'% light'};
  }
  Object.assign(p,{intensity,quantize,bayer4});
  study({
    group:'One-bit gradients',question:'How do I stop a one-bit sky from splitting into two flat stripes?',start:'bayer-dither',
    controls:[scene,bias,swatch],defaults:[0,0,0],links:[magick,maps,dither],
    heading:'Change the threshold at each cell',
    evidence:'These studies turn the same scalar field into two inks. For the harbor the scalar is an illustrative weighted RGB intensity, with a continuous sky added. A fixed cutoff yields two regions. Pseudorandom thresholds break up the boundary. Ordered dithering repeats a four-by-four Bayer rank pattern using centered thresholds. This model does not simulate perceived brightness.',
    experiment:'Start with Tone strip. Adjust Light bias and compare the patchiness of random thresholds with the repeat of the ordered version. Return to Harbor and check the lighthouse windows.',
    rows:[
      ['fixed-threshold','Fixed threshold','One cutoff makes strong shapes by sending every value above it to the light ink and the rest to the dark ink.','Small tonal differences disappear entirely if they fall on the same side of the cutoff.','Find the abrupt split in the sky.','Apply a single two-color cutoff. Preserve the original boundaries and size. Check readability of the most important small silhouette.'],
      ['random-threshold','Random threshold','A different cutoff in each cell spreads a gradient into irregular specks whose expected density changes with intensity.','A small patch can depart far from the desired average. Regenerating the seed every frame can cause shimmer.','Find uneven gaps in the middle of the tone strip.','Dither using a stable seeded threshold field. Keep the source and two inks unchanged. Verify that stationary pixels do not crawl during playback.'],
      ['bayer-dither','Ordered Bayer dither','Each repeated cell has a distinct threshold rank. As intensity rises, extra light marks appear in a predictable order.','The repeated matrix can compete with fine stripes or a second regular grid.','Look for the checker texture near the middle of the tone strip.','Apply a four-by-four Bayer threshold map. Preserve source resolution and ink choices. Verify continuity at adjacent repeats and inspect the result at play size.','ordered threshold matrix']
    ],
    build(m,a,b,c){return quantize(m,intensity(a,b),c)}
  });
  study({
    group:'Error diffusion',question:'What happens to the brightness lost when I round a pixel to black or white?',start:'floyd-steinberg',
    controls:[scene,bias,swatch],defaults:[1,0,0],links:[floyd,atkinson,magick],
    heading:'Carry rounding differences into unvisited cells',
    evidence:'Each pixel chooses one of two inks. Its signed intensity error can influence later choices. In the Floyd–Steinberg scan the right, lower-left, lower and lower-right cells receive 7, 3, 5 and 1 parts of 16. Atkinson sends one eighth to each of six neighbors, so it only propagates three quarters. The demo discards contributions outside the image and never wraps them across rows.',
    experiment:'Compare the three kernels on Tone strip and then on Globe. Look for directional lines, then inspect the lightest and darkest ends. Does the smaller propagated fraction preserve the same details?',
    rows:[
      ['row-diffusion','Row-only diffusion','Passing the entire rounding difference to the cell on the right makes a simple one-dimensional feedback loop.','Identical input rows yield identical choices, so vertical streaks can dominate.','Switch to Tone strip and look down a column.','Carry each quantization error to the next pixel in its row. Preserve both inks. Verify that each new row starts without error from the last row.'],
      ['floyd-steinberg','Floyd–Steinberg dither','Splitting each error among four unvisited neighbors allows both rows and columns to respond.','Directional artifacts can remain. A local edit can change the pattern far down the scan.','Follow the small trails in the globe’s half-tone.','Diffuse error to the right and next row using Floyd–Steinberg weights. Keep the source dimensions. Verify the four interior weights sum to one and never wrap between rows.'],
      ['atkinson','Atkinson dither','Sending a smaller fraction of the rounding difference farther away creates a different texture and can deepen large light and dark areas.','The discarded quarter can erase faint detail. It is not a brightness-preserving rule.','Compare the sparsely dotted edges of the globe with the preceding method.','Spread one eighth of each error to the six Atkinson neighbors. Preserve the two inks. Check the three-quarter total and inspect faint highlights and deep shadows.']
    ],
    build(m,a,b,c){return quantize(m,intensity(a,b),c,true)}
  });
})();
