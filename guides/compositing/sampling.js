// Resampling and geometry. All maps run backwards, from an output center
// to the corresponding coordinate in the original plate.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,h,n,rgba,clip,field,alpha,over,luminance,gaussian,warp}=window.comp;
  const {floor,round,max,min,abs,sqrt,sin,cos,PI}=Math;
  const filters=['Getreuer · Linear methods for image interpolation','https://www.ipol.im/pub/art/2011/g_lmii/'];
  const kernels=['Pillow · Resampling filters','https://pillow.readthedocs.io/en/stable/handbook/concepts.html#filters'];
  const resize=['Scikit-image · Rescale, resize and downscale','https://scikit-image.org/docs/stable/auto_examples/transform/plot_rescale.html'];
  const border=['OpenCV · Boundary policies','https://docs.opencv.org/4.x/d2/de8/group__core__array.html'];
  const cv=['OpenCV · Geometric image transformations','https://docs.opencv.org/4.x/da/d54/group__imgproc__transform.html'];
  const pin=['OpenCV · Affine and perspective transforms','https://docs.opencv.org/4.x/da/d6e/tutorial_py_geometric_transformations.html'];
  const radial=['OpenCV · Radial and tangential lens distortion','https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html'];
  const sinc=x=>abs(x)<1e-8?1:sin(x*PI)/(PI*x);
  function weight(mode,t){
    const x=abs(t);
    if(mode===0)return +(x<.5);
    if(mode===1)return max(0,1-x);
    if(mode===2)return x<=1?1+x*x*(1.5*x-2.5):x<2?2+x*(-4+x*(2.5-.5*x)):0;
    return x<3?sinc(x)*sinc(x/3):0;
  }
  g.weight=weight;
  function coeff(mode,x,cap){
    if(mode===0)return [[clip(round(x),0,cap-1),1]];
    const taps=[];
    let sum=0;
    for(let i=floor(x)-mode+1;i<=floor(x)+mode;i++){
      const v=weight(mode,i-x);
      taps.push([clip(i,0,cap-1),v]);
      sum+=v;
    }
    for(const entry of taps)entry[1]/=sum;
    return taps;
  }
  function enlarge(src,mode,zoom,x0){
    // Separate the two dimensions. Negative coefficients are kept through
    // both passes. Only the displayed image clips to the viewable range.
    const temp=rgba(),out=rgba();
    for(let x=0;x<w;x++){
      const weights=coeff(mode,x0+(x-w/2)/zoom,w);
      for(let y=0;y<h;y++)for(const [sx,f] of weights){
        const i=(y*w+x)*4,j=(y*w+sx)*4;
        for(let l=0;l<4;l++)temp[i+l]+=src[j+l]*f;
      }
    }
    for(let y=0;y<h;y++){
      const weights=coeff(mode,149+(y-h/2)/zoom,h);
      for(const [sy,f] of weights){
        const start=y*w*4,k=sy*w*4;
        for(let j=0;j<w*4;j++)out[start+j]+=temp[k+j]*f;
      }
    }
    return out;
  }
  g.enlarge=enlarge;
  g.study({
    group:'Rebuilding pixels',question:'Which enlargement filter keeps a small logo crisp without a halo?',
    selector:'Interpolation',controls:['Magnification/2 12 1/×','Sample column/123 347 4/ px'],defaults:[6,251],
    links:[filters,kernels,cv],heading:'Choose the neighbors that contribute to a new sample',
    evidence:'The enlarged view looks up a crop of the original balloon. The four methods use one, four, sixteen or thirty-six taps before boundary clamping. Cubic here means Catmull–Rom. Lanczos uses a normalized three-lobe windowed sinc. Negative weights can sharpen a boundary but can also push a channel out of range. The lower inset shows eight times the largest absolute RGB change from the nearest sample.',
    experiment:'Set enlargement to 8× and pan along a gold diamond. Compare a hard step, a soft join and ringing. The change map in the lower view stays black when there is no difference.',
    rows:[
      ['point-resample','Nearest neighbor','Each new position takes one existing pixel. Hard edges stay hard, and a magnified diagonal becomes a staircase.',
       'Fractional motion can jump as the chosen neighbor changes. This is most predictable with deliberate pixel grids.',
       'Find the staircase at the lower point of a gold diamond. The difference view is black because this is the reference.',
       'Use nearest-neighbor sampling for an intentionally gridded insert. Keep source texels intact and align the output to the intended grid.',
       'At integer scale check that a flat source pixel produces one constant block. Test slow motion for unwanted stepping.'],
      ['bilinear-resample','Bilinear interpolation','Four neighbors blend in proportion to horizontal and vertical distance. Fractional positions change smoothly.',
       'Linear interpolation softens a sharp boundary and cannot reconstruct missing fine detail.',
       'Compare the softer edges of the cream stripe with the hard steps of nearest sampling.',
       'Use bilinear sampling of associated colors for the scaled plate. Preserve fractional positioning and the original source resolution.',
       'Test halfway between four known pixels. Check the mean and inspect a high-contrast diagonal for excessive softness.'],
      ['bicubic-resample','Bicubic interpolation','A cubic curve across four samples per axis rounds transitions while retaining more local contrast than a linear blend.',
       'The negative lobes of this cubic can create undershoot or overshoot. Different cubic kernels behave differently.',
       'Look for a narrow bright or dark ridge around the gold border and the red diamonds.',
       'Test a Catmull–Rom bicubic resample from the original layer. Keep the transform identical to the linear comparison.',
       'Inspect a step edge before display clipping. Measure overshoot and compare diagonal clarity with bilinear sampling.'],
      ['lanczos-resample','Lanczos resampling','A tapered sinc spreads each estimate over several pixels to retain more high-frequency detail near edges.',
       'A wide kernel costs more and can leave several alternating rings beside a strong edge.',
       'Inspect the edge of a diamond at high magnification. Compare faint bands with the cubic result.',
       'Evaluate a normalized three-lobe Lanczos reconstruction at the same scale. Preserve edge transparency by filtering associated channels together.',
       'Verify constant colors stay constant. Inspect ringing around fine lines and compare the processing cost on the target platform.']
    ],
    model(p,[m,z,x]){
      const pic=enlarge(p.scene,m,z,x),nearest=m?enlarge(p.scene,0,z,x):pic;
      const diff=field((u,v,j)=>{
        const i=j*4;
        return clip(max(abs(pic[i]-nearest[i]),abs(pic[i+1]-nearest[i+1]),abs(pic[i+2]-nearest[i+2]))*8);
      });
      return result(pic,p.scene,diff,'Sampling footprint · '+[1,4,16,36][m]+' taps','Zoom '+z+'×','Change from nearest ×8','Original scale');
    }
  });
  // Each displayed block repeats one reduced sample at the destination scale.
  function reduce(source,mode,d){
    const src=mode===2?gaussian(source,d):source,out=rgba();
    for(let y=0;y<h;y+=d)for(let x=0;x<w;x+=d){
      const x1=min(w,x+d),y1=min(h,y+d),rgb=[0,0,0];
      if(mode===1){
        const k=1/((x1-x)*(y1-y));
        for(let v=y;v<y1;v++)for(let u=x;u<x1;u++){
          const i=4*(u+v*w);
          for(let j=0;j<3;j++)rgb[j]+=src[i+j]*k;
        }
      }else{
        const i=(floor((x+x1)/2)+floor((y+y1)/2)*w)*4;
        for(let j=0;j<3;j++)rgb[j]=src[i+j];
      }
      for(let v=y;v<y1;v++)for(let u=x;u<x1;u++){
        const i=4*(u+v*w);
        for(let j=0;j<3;j++)out[i+j]=rgb[j];
        out[i+3]=1;
      }
    }
    return out;
  }
  g.reduce=reduce;
  g.study({
    group:'Shrinking a plate',question:'Why do fine stripes disappear or reverse when I shrink a picture?',
    selector:'Reduction',controls:['Pixels per block/2 10/ px','Stripe spacing/2 15/ px'],defaults:[5,6],
    links:[resize,cv,filters],heading:'Remove fine patterns before discarding samples',
    evidence:'The source is a poster with an added stripe texture. Each output block repeats one reduced sample for inspection. Point reduction reads one pixel. Area reduction averages the actual covered source block. The third route applies a Gaussian with sigma equal to half the block width before sampling. The proof compares brightness with the area average.',
    experiment:'Set the spacing near the block width, then move it one pixel either way. Compare the broad false bands and the legibility of the word.',
    rows:[
      ['point-decimation','Point decimation','Keeping a single sample from each block is fast. When the source repeats near the sampling rate, a new broad pattern can appear.',
       'The retained sample may land entirely on the dark or light part. A later blur cannot recover what was skipped.',
       'Look for large vertical bands in the poster that do not appear in the small source.',
       'Build a point-decimated reference at the requested size. Keep the sampling origin fixed for comparisons with filtered reductions.',
       'Shift a repeating stripe by one pixel. Check for phase-dependent brightness and false low-frequency patterns.','aliasing moire'],
      ['area-resample','Area resampling','Averaging a source footprint preserves the mean color within each reduced pixel. Fine stripes contribute even when no center lands on them.',
       'The square average can still leave some periodic patterns. A wide reduction can also make small letters unreadable.',
       'Compare the top field with the point sample. The lower inset is black for this reference method.',
       'Reduce the plate using the average of each covered area in linear light. Preserve the crop and account for partial border blocks.',
       'Compare total light with the source after accounting for block areas. Inspect small lettering at delivery size.'],
      ['prefilter-decimation','Prefiltered reduction','Smoothing the input before sampling attenuates fine patterns that would otherwise fold into larger false ones.',
       'Strong filtering can suppress the last readable stroke. A fixed blur is inappropriate when the scale changes.',
       'Notice how the stripes settle. Check the letters and sharp corners for excess softness.',
       'Apply a scale-dependent low-pass filter before reduction. Keep the original framing and position fixed.',
       'Test several stripe spacings near the sampling interval and verify the smallest important mark stays readable.']
    ],
    model(p,[m,d,f]){
      const src=p.sign.slice();
      for(let i=0;i<n;i++)if(i%w%f<f/2)for(let j=i*4;j<i*4+3;j++)src[j]*=.2;
      const out=reduce(src,m,d),ref=m===1?out:reduce(src,1,d);
      const a=luminance(ref),diff=luminance(out).map((v,i)=>clip(abs(v-a[i])*5));
      return result(out,src,diff,'Each block shows one output sample',Math.ceil(w/d)+' × '+Math.ceil(h/d)+' samples','Change from area ×5','Patterned insert');
    }
  });
  function mirror(x,extent){
    const d=(extent-1)*2,a=((x%d)+d)%d;
    return min(d-a,a);
  }
  g.mirror=mirror;
  g.study({
    group:'Missing borders',question:'How do I cover exposed frame edges after a rotation or stabilization?',
    selector:'Boundary',controls:['Image scale/60 95 5/%','Roll/-20 20 1/°'],defaults:[80,9],
    links:[border,cv],heading:'A transform can ask for pixels beyond the plate',
    evidence:'Rotate and shrink the picture, then examine the exposed corners. The lower mask shows actual recorded support in white. All invented pixels are outside that support. This exercise replicates or reflects continuous coordinates, while periodic wrap repeats the opposite side. Some tools reflect the boundary sample twice.',
    experiment:'Set roll to zero to recognize the four policies, then rotate the image and inspect the tower and diagonal edge lines.',
    rows:[
      ['transparent-border','Transparent border','Samples that have no source remain empty. A checkerboard reveals the true support of the transformed layer.',
       'An undetected gap can become a black wedge on export. A full-frame delivery needs a crop or a replacement.',
       'The checkerboard marks missing image at all four corners.',
       'Keep pixels outside the source transparent and show the original coverage. Preserve the valid image without enlarging it.',
       'Inspect the alpha at every frame corner before delivery. Check the worst rotation and any camera shake.'],
      ['replicate-border','Edge replication','Clamping the lookup to the nearest boundary pixel fills an uncovered region with an extension of the last row or column.',
       'Features reaching the edge stretch into streaks. This is most useful for narrow padding or filter support.',
       'Trace the stretched horizon and the repeated color of the sky at the top.',
       'Replicate boundary pixels into a narrow padding region. Keep valid interior samples unchanged.',
       'Test a distinctive edge feature and check that extension does not become visible inside the final crop.'],
      ['reflect-border','Reflected border','Folding the image at its boundary gives a continuous extension of many textures without flattening them into stripes.',
       'Mirrored text and repeated landmarks reveal the trick. Motion can make the reflection obvious.',
       'Follow the slope of a mountain as it reverses across the image edge.',
       'Reflect coordinates into the source for filter padding. Preserve the original feature positions and document the boundary convention.',
       'Check a ramp and an asymmetric boundary feature. Inspect the final frame for duplicated objects.'],
      ['periodic-border','Wrapped border','Repeating coordinates pulls missing pixels from the opposite edge. A periodic texture can continue through the seam.',
       'An ordinary photograph has mismatched borders. Water at the top or sky beneath a cliff exposes the wrap.',
       'Look at the top strip for water and the left edge for the far side of the landscape.',
       'Wrap coordinates for a genuinely tileable source. Keep the original tile period fixed through the transform.',
       'Compare opposite edges and test a moving sample across the join. Reject visible seams or duplicated scene elements.']
    ],
    model(p,[m,z,r]){
      const a=r*PI/180,c=100*cos(a)/z,s=100*sin(a)/z;
      const valid=field(()=>0);
      const img=warp(p.scene,(x,y,q)=>{
        let u=w/2+c*(x-w/2)+s*(y-h/2),v=h/2+c*(y-h/2)-s*(x-w/2);
        valid[y*w+x]=+(u>=0&&u<=w-1&&v>=0&&v<=h-1);
        if(m===1){u=clip(u,0,w-1);v=clip(v,0,h-1)}
        if(m===2){u=mirror(u,w);v=mirror(v,h)}
        if(m===3){u=min(w-1,((u%w)+w)%w);v=min(h-1,((v%h)+h)%h)}
        q[0]=u;q[1]=v;
      });
      return result(img,p.scene,valid,['Leave missing pixels empty','Repeat the boundary','Fold at the boundary','Repeat the opposite side'][m],
        'Scale '+z+'%','Original support','Source plate');
    }
  });
  // Project unit-square coordinates onto a convex quadrilateral in clockwise
  // order. Invert that 3x3 matrix once to sample the insert for each output pixel.
  function matrix(pts){
    const [[a,b],[c,d],[e,f],[u,v]]=pts;
    const A=c-e,B=u-e,C=a-c+e-u,D=d-f,E=v-f,F=b-d+f-v;
    const det=A*E-D*B;
    if(abs(det)<1e-8)throw Error('Degenerate pin target');
    const k=(C*E-F*B)/det,l=(A*F-D*C)/det;
    return [c-a+k*c,u-a+l*u,a,d-b+k*d,v-b+l*v,b,k,l,1];
  }
  function invert([a,b,c,d,e,f,u,v,t]){
    // The common determinant cancels when dividing homogeneous coordinates.
    return [e*t-f*v,c*v-b*t,b*f-c*e,f*u-d*t,a*t-c*u,c*d-a*f,d*v-e*u,b*u-a*v,a*e-b*d];
  }
  function project(M,x,y,q=[0,0]){
    const f=M[6]*x+M[7]*y+M[8];
    q[0]=(M[0]*x+M[1]*y+M[2])/f;q[1]=(M[3]*x+M[4]*y+M[5])/f;
    return q;
  }
  g.pin={matrix,invert,project};
  function quadrilateral(m,t,d){
    const target=[[58+t,32],[400,62],[393-d,272],[48+d*.45,253]],a=target[0],b=target[1],c=target[2],d0=target[3];
    let corners=target;
    if(m===0)corners=[a,[c[0],a[1]],c,[a[0],c[1]]];
    if(m===1)corners=[a,b,[b[0]+d0[0]-a[0],b[1]+d0[1]-a[1]],d0];
    const M=matrix(corners);
    return {M,corners,target};
  }
  g.quadrilateral=quadrilateral;
  g.study({
    group:'Fitting an insert',question:'Why does the fourth corner of my replacement sign keep slipping?',
    selector:'Transform',controls:['Top left inset/0 96 2/ px','Base inset/0 90 2/ px/Bring the base in from both sides, farther on the right.'],defaults:[58,22],
    links:[pin,cv],heading:'Count independent point matches on a flat surface',
    evidence:'The gold corners describe the target panel. The box uses opposite corners, the affine fit uses top left, top right and bottom left, and the projective transform uses all four. An affine transform keeps parallel lines parallel. A homography can also make them converge. The frame reports the largest corner mismatch in this synthetic fit.',
    experiment:'Pin the affine fit. Change only the transform and watch the bottom right corner. Move the top left inward to exaggerate the perspective.',
    rows:[
      ['box-fit','Axis-aligned fit','An opposite pair sets width and height independently. This is enough for a front-facing rectangle with horizontal and vertical edges.',
       'It cannot rotate, shear or reproduce convergence. Opposite corners may fit while the others drift.',
       'Compare the top right of the poster with the gold marker beneath it.',
       'Fit the insert to an axis-aligned rectangle using two opposite corners. Preserve the requested crop and flag skew outside that model.',
       'Check all four corners and the aspect ratio. Escalate to a more flexible fit when front-facing geometry fails.'],
      ['affine-fit','Three-point affine fit','Three non-collinear matches determine translation, scale, rotation and shear. The far corner follows from the first three.',
       'An affine map preserves parallelism. A wall receding in perspective usually needs another degree of freedom.',
       'Three corners touch the markers. Compare the implied fourth corner with the target outline.',
       'Register the insert with three non-collinear point pairs. Keep straight lines straight and use the fourth corner as an independent check.',
       'Measure the fourth corner and an interior landmark. Verify that every original pair of parallel lines remains parallel.'],
      ['corner-pin','Four-corner pin','A projective transform maps four corner pairs and allows parallel edges to converge. A flat sign can follow the perspective of its support.',
       'A curved surface, moving folds or uncorrected lens distortion can invalidate the planar model between the corners.',
       'Check all four gold markers, then follow the straight lines of the poster grid.',
       'Apply a projective corner pin to the replacement graphic. Keep the source artwork intact and use four ordered corners on the same plane.',
       'Verify all four matches and an independent interior feature. Check that the corner order does not fold the image.','homography perspective screen replacement planar insert']
    ],
    model(p,[m,t,d]){
      const {M,target,corners}=quadrilateral(m,t,d),inv=invert(M);
      const pin=warp(p.sign,(x,y,q)=>{
        project(inv,x,y,q);q[0]*=w-1;q[1]*=h-1;
      });
      let err=0;
      corners.forEach(([x,y],i)=>{err=max(err,Math.hypot(x-target[i][0],y-target[i][1]))});
      const guides=({line,oval})=>{
        line([...target,target[0]],'#271e2b',3.3);
        line([...target,target[0]],'#ffde74',1.8);
        for(const [x,y] of target)oval(x,y,5,5,'#ffde74','#271e2b',1.5);
      };
      return result(over(pin,p.sky),p.sign,alpha(pin),'Gold · desired boundary','Largest miss '+err.toFixed(1)+' px',
        'Fitted outline','Source artwork',guides);
    }
  });
  g.study({
    group:'Lens geometry',question:'Why do straight graphics bend away from the lines in my camera plate?',
    selector:'Sample map',controls:['Distortion/1 18 1/%','Principal offset/-50 50 2/ px'],defaults:[12,10],
    links:[radial,cv],heading:'A lens can bend a line that a corner pin must keep straight',
    evidence:'The poster is a calibration target. The two radial maps use opposite signs on a single squared-radius term. The decentered map uses the tangential terms of the camera model. Since this is an inverse sample lookup, the displayed bend is opposite the direction of the lookup shift. The strength scale is illustrative. A production solve needs measured camera intrinsics.',
    experiment:'Compare the long upper border and its corners against the original. Move the principal offset and observe how the pale displacement map changes.',
    rows:[
      ['barrel-lookup','Barrel-shaped warp','Sampling from further out in the source pulls edge detail toward the middle in the result. Long borders bow outward at their centers.',
       'An arbitrary coefficient cannot calibrate a real lens. Unrecorded borders remain empty.',
       'Watch the center of the top border rise relative to its corners. The center grid is less affected.',
       'Match the measured barrel distortion of the camera plate on the insert. Preserve the calibrated center and work with sufficient overscan.',
       'Overlay long straight reference features. Inspect edge position at the middle and corners and check for exposed transparent pixels.'],
      ['pincushion-lookup','Pincushion-shaped warp','Looking up a point closer to the center stretches visible detail toward the corners. The edges bend inward at midspan.',
       'Strong settings can crop details or fold a radial mapping. A one-term model fits only a limited range.',
       'Compare the upper border with the barrel-shaped warp. Inspect the corners of the red field.',
       'Apply a calibrated inverse sample map that produces the required pincushion bend. Retain the source for direct comparison.',
       'Check both edge curvature and crop at several radii. Test the mapping for reversals before rendering the final shot.'],
      ['tangential-lookup','Tangential distortion','A decentered optical path can bend the image asymmetrically. Cross terms move grid intersections differently on opposite sides.',
       'Translating the whole layer cannot remove this varying offset. A measured lens may also have radial distortion.',
       'Compare the left and right sides of the gold border. Look for an asymmetric displacement field.',
       'Include tangential calibration terms where measured residuals are asymmetric. Keep radial parameters and the optical center explicit.',
       'Compare opposite corners against calibration data and verify the residual pattern improves outside the fitted points.']
    ],
    model(p,[m,t,o]){
      const movement=field(()=>0),k=t/100;
      const out=warp(p.sign,(x,y,q)=>{
        const u=(x-228-o)/260,v=(y-152)/260,d=u*u+v*v;
        let dx=u*d*k*(m===0?1:-1),dy=v*d*k*(m===0?1:-1);
        if(m===2){
          const a=k*.28,b=k*.43;
          dx=2*a*u*v+b*(d+2*u*u);dy=a*(d+2*v*v)+2*b*u*v;
        }
        q[0]=x+260*dx;q[1]=y+260*dy;
        movement[x+w*y]=clip(5*sqrt(dx*dx+dy*dy));
      });
      return result(out,p.sign,movement,'Bright · larger sample offset','Center x '+(228+o)+' px','Displacement','Straight target');
    }
  });
})();
