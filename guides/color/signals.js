// Numeric charts deliberately avoid using SDR swatches to claim HDR output.
(() => {
  'use strict';
  const s=window.spectrum;
  const {min,max,round,floor,log,log2,sqrt}=Math;
  const {hex,mul,display,gray,mix,inside,srgb,p3,rec,toRGB,hsv,
    luma,toYcc,fromYcc,ops,views}=s;
  Object.assign(s.sources,{
    xy:['CIE · Chromaticity diagram','https://cie.co.at/eilv/147'],
    hdr:['ITU · BT.2100 reference transfer functions (PDF)','https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.2100-3-202502-I%21%21PDF-E.pdf#page=6'],
    pq:['Colour · Inverse ST 2084 and absolute luminance','https://colour.readthedocs.io/en/latest/generated/colour.models.eotf_inverse_ST2084.html'],
    cc:['Academy Color Encoding System · ACEScc','https://docs.acescentral.com/encodings/acescc/'],
    cct:['Academy Color Encoding System · ACEScct','https://docs.acescentral.com/encodings/acescct/']
  });
  const pq=nits=>{
    const f=(nits/1e4)**(2610/16384);
    return ((3424/4096+2413/128*f)/(1+2392/128*f))**(2523/32);
  };
  const hlg=x=>{
    const a=.17883277,b=1-4*a,c=.5-a*log(4*a);
    return x<=1/12?sqrt(3*x):a*log(12*x-b)+c;
  };
  const bt709=x=>x<.018?4.5*x:1.099*x**.45-.099;
  const cc=x=>(log2(x<=0?2**-16:x<2**-15?2**-16+x/2:x)+9.72)/17.52;
  const cct=x=>x<=.0078125?10.5402377416545*x+.0729055341958355:cc(x);
  const xy=t=>[t[0]/(t[0]+t[1]+t[2]),t[1]/(t[0]+t[1]+t[2])];
  Object.assign(s,{pq,hlg,bt709,cc,cct,xy});
  function transfer(k,fn,at,guide,top,left,right,levels=0,low=0){
    const x=t=>60+610*t,y=v=>335-236*(v-low)/(1-low);
    k.word(guide,60,78,16,k.teal,650);
    k.word(top,670,78,16,k.ink,650,'right');
    for(let i=0;i<5;i++){
      const r=i/4,n=low+(1-low)*r;
      k.line([[60,y(n)],[670,y(n)]],'#bdc9bc');
      k.line([[x(r),99],[x(r),335]],'#bdc9bc');
      k.word(n.toFixed(2),50,y(n)+5,14,k.ink,550,'right');
    }
    const coords=fn=>Array.from({length:611},(_,i)=>[60+i,y(min(1,max(low,fn(i/610))))]);
    if(low<0)k.line([[60,y(0)],[670,y(0)]],k.ink,1.7);
    k.line(coords(fn),k.teal,3.8);
    if(levels)k.line(coords(t=>round(fn(t)*levels)/levels),k.rust,1.8);
    if(at>=0&&at<=1){
      k.line([[x(at),335],[x(at),99]],k.ink,1.5);
      k.oval(x(at),y(min(1,max(low,fn(at)))),7,7,k.rust,'#fff',1.8);
    }
    k.word(left,60,374,16,k.ink,600);
    k.word(right,670,374,16,k.ink,600,'right');
  }
  views.hdr=(k,item,[mode,pos,depth])=>{
    k.head(item.title,'Signal graph · SDR screen');
    const fn=[bt709,hlg,x=>pq(x*1e4)][mode],n=2**depth-1;
    const t=pos/1000,level=fn(t);
    const input=mode===2?round(t*1e4)+' cd/m²':t.toFixed(3)+' relative scene light';
    transfer(k,fn,t,'Code value ↑',depth+' bits · '+(n+1)+' possible levels',
      '0',mode===2?'Display luminance → 10,000 cd/m²':'Relative scene light → 1',n);
    return [input+' → '+level.toFixed(4),'Full code '+round(n*level)+' of '+n];
  };
  views.aces=(k,item,[mode,stops,zoom])=>{
    const reference=zoom===0?[-12,6]:[-12,-3];
    const fn=[x=>x,cc,cct][mode],x=.18*2**stops;
    const [a,b]=reference,t=(stops-a)/(b-a);
    const val=fn(x);
    k.head(item.title,'AP1 gray · encoding only');
    const graph=u=>fn(.18*2**(a+u*(b-a)));
    transfer(k,graph,t,t>1?'Selected stop beyond plot →':val>1?'Value above plot ↑':'Encoded value ↑',
      '0 stops = 0.18 linear',a+' stops',b+' stops',0,-.4);
    return [stops+' stops · linear '+x.toPrecision(4),'Value '+val.toFixed(5)];
  };
  views.triangle=(k,item,[m,hue,sat])=>{
    k.head(item.title,'CIE xy · linear RGB ratios');
    const grid=[srgb,p3,rec],names=['sRGB','Display P3','BT.2020'];
    const M=grid[m],channels=hsv(hue,sat/100,1);
    const target=mul(M,channels),p=xy(target),comparison=mul(toRGB,target);
    const pos=([x,y])=>[38+x*440,383-y*440];
    for(let i=0;i<=7;i++){
      const label=(i/10).toFixed(1);
      k.line([pos([i/10,0]),pos([i/10,.75])],'#c5cfc4');
      k.line([pos([0,i/10]),pos([.75,i/10])],'#c5cfc4');
      if(i%2===0){
        k.word(label,38+i*44,400,12,k.ink,550,'center');
        k.word(label,29,387-i*44,12,k.ink,550,'right');
      }
    }
    const triangle=m=>[0,1,2,0].map(i=>pos(xy(m.map(row=>row[i]))));
    grid.forEach(matrix=>k.line(triangle(matrix),'#97aaa5',1.8));
    const active=triangle(M);
    k.line(active,k.teal,3,'#126b6615');
    for(let i=0;i<3;i++)k.oval(...active[i],5,5,['#c44429','#108156','#274ca2'][i]);
    k.oval(...pos(xy(s.d65)),5,5,'#fff',k.ink);
    k.oval(...pos(p),8,8,hex(display(comparison)),k.ink,2.4);
    k.word(names[m]+' primaries',413,100,21,k.ink,700);
    k.word('x = '+p[0].toFixed(4)+'    y = '+p[1].toFixed(4),413,143,18,k.teal,600);
    k.word('sRGB preview',413,196,16,k.ink,600);
    k.box(413,213,280,86,hex(display(comparison)),7,'#19373852');
    k.word(inside(comparison)?'Fits in sRGB':'Outside sRGB · preview clipped',413,329,15,k.ink,600,'left',277);
    k.word('White point ○ D65',413,369,15,k.teal,600);
    return ['RGB weights '+channels.map(x=>x.toFixed(2)).join('  '),'Displayed '+hex(display(comparison))];
  };
  ops.components=(m,contrast)=>{
    const get=c=>[luma(c),.5+toYcc(c)[1],.5+toYcc(c)[2]][m];
    return {chart:'hist',label:m===0?'Luma':'Mid-gray = zero difference',pixel:c=>gray(.5+(get(c)-.5)*contrast/100)};
  };
  const coefficients=[[.2126,.0722],[.299,.114]];
  function convert(input,output,c){
    const [r,g,b]=c,[kr,kb]=coefficients[input],[R,B]=coefficients[output];
    const y=kr*r+(1-kr-kb)*g+kb*b,u=(b-y)/(1-kb),v=(r-y)/(1-kr);
    const red=y+(1-R)*v,blue=y+(1-B)*u;
    return [red,(y-R*red-B*blue)/(1-R-B),blue];
  }
  s.convert=convert;
  ops.coefficients=(m,sat)=>{
    const pair=[[0,0],[0,1],[1,0]][m];
    return {chart:'vector',label:'Matrix mismatch test',pixel:c=>convert(...pair,mix(gray(luma(c)),c,sat/100)),note:s.excess};
  };
  // Full-resolution luma is retained in every mode. A box average and
  // nearest reconstruction expose exactly which cells share a chroma pair.
  function subsample(w,h,mode,source){
    const [dx,dy]=[[1,1],[2,1],[2,2],[4,1]][mode];
    const dst=[];
    for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
      const samples=[];
      let cb=0,cr=0;
      for(let j=0;j<dy;j++)for(let i=0;i<dx;i++){
        const idx=(y+j)*w+x+i,v=toYcc(source[idx]);
        samples.push([idx,v[0]]);cb+=v[1];cr+=v[2];
      }
      for(const [idx,l] of samples)dst[idx]=fromYcc([l,cb/samples.length,cr/samples.length]);
    }
    return dst;
  }
  s.subsample=subsample;
  const glyphs=['111101101111100100100','111101101101101101111','110101101110101101101','111010010010010010010'];
  views.chroma=(k,item,[m,h,offset,sat])=>{
    const w=56,height=20;
    const a=hsv(h,sat/100,.91),b=hsv(h+178,sat/100,.58);
    const source=Array.from({length:w*height},(_,i)=>{
      const x=i%w-offset,y=floor(i/w);
      if(y<3)return x%2?a:b;
      if(y>16)return y%2?a:b;
      const col=x-11,row=y-6;
      if(col>=0&&col<32&&row>=0&&row<7){
        const glyph=glyphs[floor(col/8)],bit=floor(col%8/2);
        return bit<3&&glyph[row*3+bit]==='1'?a:b;
      }
      return b;
    });
    const output=subsample(w,height,m,source);
    k.head(item.title,'One square per luma sample');
    let err=0;
    for(let y=0;y<height;y++)for(let x=0;x<w;x++){
      const i=x+y*w,v=output[i];
      k.box(24+x*12,65+y*12,12,12,hex(v));
      err+=s.dist(source[i],s.clip(v));
    }
    const [dx,dy]=[[1,1],[2,1],[2,2],[4,1]][m];
    for(let x=0;x<8;x+=dx)for(let y=0;y<2;y+=dy){
      k.box(24+x*25,329+y*25,dx*25-2,dy*25-2,k.teal,3);
      for(let i=0;i<dx;i++)for(let j=0;j<dy;j++)k.oval(35.5+(x+i)*25,340.5+(y+j)*25,3,3,k.paper);
    }
    k.word('Each block shares one chroma pair',245,349,17,k.ink,660);
    k.word('Each dot keeps its own luma',245,376,16,k.teal,530);
    return [dx+' × '+dy+' block · '+(w*height/(dx*dy))+' chroma pairs','Mean RGB error '+(err/source.length).toFixed(3)];
  };
})();

(() => {
  'use strict';
  const {image,family}=window.spectrum;
  family('triangle','RGB primaries','Why do the same RGB numbers describe different colors?','Primary set',
    ['Weight hue/0 350 5/°/Generate channel proportions from a six-sector hue wheel.','Color weight/5 100 5/%/Reduce the two weaker channels as saturation rises.'],[140,95],
    'xy srgb p3 spaces',
    'Read the triangle as a mixture',
    'An xy plot divides X and Y by the sum of X, Y and Z. It discards overall magnitude. A positive mix of three RGB primaries falls inside their triangle. These three triangles share daylight white D65. The sliders create proportional linear RGB weights. The right swatch clips the target to sRGB if needed. Equal plot distances do not mean equal visible differences.',
    'Set Color weight to 100 and Weight hue to 120°. Compare the green vertex across the three systems. Then reduce the weight toward neutral and watch the dot approach white.',
    'Verify the three primary chromaticities and the neutral white. Multiply every linear channel by the same positive factor and confirm xy stays fixed before clipping.',
    [
      ['srgb-triangle','sRGB primaries','A color space defines where its red, green and blue point in a shared diagram. Combining sRGB primaries can only reach the area of its own triangle.','An xy point hides brightness. One point can correspond to many light levels.','Follow the green corner of the smallest triangle.','Plot the linear sRGB primaries and D65 on an xy chart. Preserve the reference white. Verify red, green and blue coordinates and a neutral mix.'],
      ['p3-triangle','Display P3 primaries','Display P3 moves the red and green corners outward relative to sRGB while keeping the blue primary and D65. That allows stronger reds and greens.','A display or image stuck in sRGB can only approximate the extra colors. The diagram can show a difference even when the preview cannot.','Compare the red then the blue corner. Check which one stays put.','Express the intended linear mixture in Display P3. Keep the white point. Compare chromaticity and mark colors beyond the fallback display.'],
      ['bt2020-triangle','BT.2020 primaries','The wide triangle covers colors outside the smaller working spaces. A small contribution from one of its primaries can have a large visible effect.','A BT.2020 container can hold ordinary sRGB colors too. The tag alone does not tell how much of the triangle the picture uses.','Set a pure green or blue weight and compare the marker to the smaller triangles.','Map the subject colors to the BT.2020 primary basis. Preserve the white point and report the required chromaticities separately from the display preview.']
    ],{choices:['sRGB','Display P3','BT.2020']});
  image('components','Luma and chroma','Why do the color channels in a video look like gray pictures?','Component',
    ['Display gain/20 180 5/%/Increase departures from middle gray to inspect the signal.'],[100],
    'video yuv',
    'One bright signal and two color differences',
    'The demonstration forms Y′ using BT.709 coefficients on the encoded source. Cb is scaled blue minus Y′ and Cr is scaled red minus Y′. Both differences are signed, so the preview places zero at half gray. It uses full-range normalized values to isolate the matrix from range packing and subsampling.',
    'At 100%, compare the vase, orange peel and cup. Locate the bright vase in the blue difference view and the bright peel in the red difference view.',
    'Test a neutral ramp. Both difference signals should remain zero across it. Reconstruct RGB from all three unrounded components and check the original values.',
    [
      ['y-prime','Y′ luma plane','Summing weighted encoded channels keeps much of the scene’s visible structure in one plane. Green contributes the largest share here.','Luma is based on nonlinear codes. Do not use it as relative luminance in a linear-light calculation.','The wall and kettle remain recognizable even without either color-difference channel.','Inspect Y′ at the chosen matrix coefficients. Preserve the input transfer function. Check the luma of gray, red, green and blue test patches.'],
      ['cb-plane','Cb blue difference','A pixel with much more blue than luma appears bright in the Cb preview. A deficit of blue appears dark.','The displayed gray midpoint represents zero color difference. Black in this view does not mean an absence of light.','Compare the cobalt vase with the yellow kettle and nearly neutral cup.','Extract signed Cb from the encoded RGB picture. Keep full resolution. Verify neutral gray maps to zero and a pure blue patch reaches the positive end.'],
      ['cr-plane','Cr red difference','Cr records how much the red channel departs from luma after scaling. Red and cyan surfaces often separate clearly on it.','This is a color difference, so a nearly white pixel can be close to the middle of the scale.','Compare the red table against the teal wall.','Extract signed Cr using the same matrix. Keep luma unchanged. Check red and cyan test patches and verify a neutral has no Cr.']
    ],{probe:6});
  image('coefficients','Signal coefficients','Why are colors wrong even when black and white look correct?','Decode matrix',
    ['Source saturation/20 150 5/%/Scale saturation about the original encoded luma.'],[100],
    'video yuv',
    'A range match can still hide a matrix mismatch',
    'The two luma formulas use different red and blue weights. The BT.709 pair is 0.2126 and 0.0722. The BT.601 pair is 0.299 and 0.114. The example changes only the coefficient matrix. It deliberately omits changes of primaries, bit depth, range and sampling so you can see a mismatch on its own.',
    'Start with the matched conversion. Pin it, then use each mismatch. Compare the cup with the tangerines and reduce input saturation. Which error shrinks first?',
    'Test a neutral ramp alongside saturated primary and secondary patches. Verify matched coefficients reconstruct the source. Save the matrix metadata independently of range and transfer.',
    [
      ['matrix-roundtrip','Matched video coefficients','Encoding and decoding with the same weights reconstructs the original channels before rounding.','A real transcode can still lose detail from quantization, filtering or subsampling. This preview isolates the matrix.','At source saturation 100, search for a probe that changes. The rounded codes should agree.','Perform an unquantized BT.709 matrix round trip. Keep range and primaries stable and verify the source is restored.'],
      ['matrix-709-601','BT.709 decoded as BT.601','Reading a BT.709 signal with BT.601 weights puts the wrong amount of red and blue back into each channel. Color changes can be visible even when neutral gray passes.','A neutral reference alone cannot diagnose the mismatch. Check several saturated colors too.','Probe the orange peel and then the cup. Compare the code changes.','Reproduce 709 content interpreted with 601 coefficients. Preserve the source. Correct the decoder metadata and compare the saturated patches.'],
      ['matrix-601-709','BT.601 decoded as BT.709','The reverse mismatch shifts colored samples along a different path and can push full primaries outside the valid range.','Clamping the result hides how far the intermediate channels moved. Inspect unclipped values before exporting.','Observe the chroma cluster and out-of-range fraction as you raise saturation.','Test a BT.601 source against a mistaken 709 decode. Keep the range conversion fixed. Restore matching coefficients and verify color and neutral patches.']
    ],{probe:4});
  family('chroma','Color resolution','Why does small colored type get fuzzy in the recorded video?','Sampling',
    ['Foreground hue/0 350 5/°/Compare a bright foreground with a near-opposite background.','Pattern shift/0 3 1/ px/Move the original edges against a fixed sampling grid.','Saturation/10 100 5/%/Push the two colors farther apart.'],[5,1,90],
    'yuv video',
    'Edges can survive in one channel and blur in another',
    'This synthetic sign keeps a luma sample at every pixel. Cb and Cr use the shared blocks shown below. The simulation averages each color-difference block and copies that pair back throughout it. Actual codecs can use more elaborate filters and sample locations. The readout is mean Euclidean error in clipped normalized RGB codes.',
    'Inspect the vertical stripes above the word and horizontal stripes below it. Compare 4:2:2 with 4:2:0 and shift by one pixel. Look for an edge whose color changes despite identical source letters.',
    'Feed single-pixel vertical and horizontal patterns, then repeat with gray. Confirm the intended chroma grid and compare output text at final resolution.',
    [
      ['chroma-444','4:4:4 sampling','Every sample carries its own luma and both color differences. Fine colored lines keep the original boundaries through this conversion.','Full chroma resolution does not prevent other compression artifacts or fix a source already recorded at lower resolution.','Both stripe orientations retain their color. Compare the two bars around the word.','Keep full-resolution luma and chroma. Preserve the source edges. Verify a saturated one-pixel stripe pattern survives a lossless matrix round trip.'],
      ['chroma-422','4:2:2 sampling','One pair of color differences serves two neighboring pixels on a row. The sharing softens boundaries that change across the row.','Alternating vertical colors can average away. Horizontal bands fare better because each row still has its own chroma.','Compare the vertical bars at the top with the horizontal bars below the word.','Apply half horizontal chroma resolution and retain every row. Preserve luma. Verify vertical colored lines suffer more than horizontal bars.'],
      ['chroma-420','4:2:0 sampling','In this progressive example two columns and two rows share a single pair of chroma samples. Color detail can blur in both directions.','Thin colored text may lose edge contrast even with full luma detail. Real siting and reconstruction filters vary.','Watch the crossbar of the T and change Pattern shift by one.','Test four-to-one chroma sharing over two-by-two blocks. Preserve full luma and verify small colored text with several grid alignments.'],
      ['chroma-411','4:1:1 sampling','Sharing a pair across four columns uses the same number of chroma samples as this 4:2:0 example but keeps every row independent.','Horizontal resolution suffers more severely. Equal sample counts do not guarantee the same visible result.','Look at the horizontal pattern below the letters and the number of chroma pairs.','Test a four-column chroma block. Keep sample count equal to the two-by-two case. Compare color loss by edge direction.']
    ],{choices:['4∶4∶4','4∶2∶2','4∶2∶0','4∶1∶1']});
  family('hdr','Signal transfer functions','Why does the same code mean different brightness in HDR?','Function',
    ['Input × 1000/1 1000 1//A fraction of scene light for 709 and HLG. For PQ multiply this control by 10 cd/m².','Illustrated precision/4 12 1/ bits/Quantize a normalized signal over its full range for comparison.'],[10,10],
    'hdr pq video',
    'Start by asking what the input represents',
    'The first two curves map relative scene values to signals. The third encodes an absolute display luminance from 0 to 10,000 cd/m² with the inverse PQ EOTF. Their horizontal axes mean different things. The teal curve is continuous and the orange staircase rounds to full-range codes. The chart demonstrates signal math on an ordinary SDR canvas. It is not an HDR output test.',
    'Choose PQ and set the input to 10. This represents 100 cd/m² and gives a signal near 0.508. Switch to HLG, where 10 means 0.01 relative scene light. Reduce precision until individual steps are visible.',
    'Document whether the quantity is relative scene light or absolute display luminance. Test known reference points before rounding and verify the intended range and output metadata.',
    [
      ['bt709-oetf','BT.709 camera curve','The BT.709 opto-electronic transfer function uses a linear segment near black and a power curve above it. Dark input differences get more code space.','The camera curve alone does not predict light emitted by the display. The complete viewing pipeline matters.','Inspect the low end and compare the slope with the other relative-light curve.','Plot the BT.709 OETF over normalized scene values. Keep the signal range explicit. Verify the low-light segment and peak mapping.'],
      ['hlg-oetf','Hybrid Log-Gamma','HLG uses a square root at low scene levels and a logarithmic branch above one twelfth. It places that join at signal 0.5.','Displayed luminance depends on more than this curve. The display mapping and viewing environment also matter.','Move the input close to 83 or 84 on the thousandths scale and read the output.','Compute the HLG reference OETF on relative scene values. Avoid treating the source as absolute nits. Check continuity at the branch and the top endpoint.'],
      ['pq-inverse','Perceptual quantizer','The inverse PQ display curve maps absolute luminance into a normalized signal. Many steps are reserved for differences at lower light levels.','A code near 0.5 does not mean half the peak display luminance. A target screen may also tone-map what it receives.','Probe input 10, 100 and 1000. These correspond to 100, 1,000 and 10,000 cd/m².','Encode the requested absolute display luminance with inverse PQ. Preserve the mastering intent. Verify 100 cd/m² maps near 0.508 before quantization.']
    ]);
  family('aces','Scene values and logarithms','Why do two log grades agree in the middle and split in deep shadow?','Encoding',
    ['Stops from middle gray/-12 6 0.5/ stops/Multiply scene value 0.18 by two for each stop.','Horizontal view/Full span,Shadow detail'],[-8,0],
    'cc cct',
    'A different toe under the same logarithm',
    'These charts encode a neutral AP1 input. The straight scene value can exceed one. ACEScc and ACEScct share an upper log formula but take different paths below 0.0078125. ACEScct extends with a linear toe while ACEScc continues logarithmically and uses another branch for very small input. The chart limits its vertical range and the readout preserves larger numbers. This study ends before any display transform.',
    'At zero stops, compare ACEScc and ACEScct. Set the probe to −8 and choose Shadow detail. Check whether each code is positive or negative.',
    'Check 0.18 in AP1 and values on both sides of 0.0078125. Test values below zero with the specified low branch. Confirm a scene value above one survives the working pipeline.',
    [
      ['ap1-linear','Linear AP1 gray','Each stop doubles the scene sample. Values above one can carry bright details before a display transform.','Clamping the working values to a display interval erases information. The upper trace is cropped at one here.','Set the probe to +3 stops. The actual value is 1.44 even though the graph ends at one.','Retain scene-linear AP1 gray values in floating point. Keep the view transform separate and verify each stop doubles the value.'],
      ['acescc','ACEScc log encoding','Over most of its range, a one-stop exposure change adds the same code increment. Deep shadows can have negative log values.','A stage that rejects negative codes loses part of the range. The lowest branch also has a different formula.','Look for the crossing of the zero line under Shadow detail.','Use the specified ACEScc function on AP1 values. Preserve negative codes. Verify the middle gray code and the very low branch.'],
      ['acescct','ACEScct linear toe','A straight lower segment changes how deep shadows respond to grading operations while keeping the same log behavior in brighter tones.','Interchanging ACEScc and ACEScct can leave the middle looking correct while altering the toe.','At −8 stops compare the graph with ACEScc, then return to zero stops.','Use ACEScct with its linear toe. Preserve the input AP1 basis. Verify the join and compare the response of shadow controls to ACEScc.']
    ]);
})();
