// Match a moving plate and inspect individual frames. Integer frames are
// observations. Ground truth comes from the same analytic paths as the shot.
(() => {
  'use strict';
  const g=window.guide,{result}=g;
  const {w,h,n,rgba,clip,field,move,alpha,over,solid,box,luminance,circle,blend,warp,transform,mix}=window.comp;
  const {floor,round,max,min,abs,sqrt,sin,cos,PI}=Math,tau=2*PI;
  const tracking=['Adobe · Tracking and stabilization workflows','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/track-motion/tracking-stabilizing-motion-cs5.html'];
  const matching=['OpenCV · Template matching','https://docs.opencv.org/4.x/d4/dc6/tutorial_py_template_matching.html'];
  const metrics=['OpenCV · Template match equations','https://docs.opencv.org/4.x/df/dfb/group__imgproc__object.html'];
  const paths=['Adobe · Animate masks and shape paths','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animate-shape-paths-and-masks/animating-shape-paths-masks.html'];
  const interpolation=['Adobe · Interpolating between keys','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animation-keyframes/keyframe-interpolation.html'];
  const retime=['Adobe · Frame Mix and Pixel Motion','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/time-stretching-and-time-remapping/time-stretching-time-remapping.html'];
  const blur=['Adobe · Shutter angle, phase and sampling','https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/assorted-animation-tools/assorted-animation-tools.html'];
  const setting=['Adobe · Composition frame and time settings','https://helpx.adobe.com/after-effects/desktop/work-with-compositions/composition-settings/composition-basics.html'];
  // Compare a square feature to every integer position inside a bounded search.
  function find(a,b,u,v,r,mode,half=5){
    const len=2*r+1,width=(2*half+1)**2,heat=new Float32Array(len*len);
    let top=-Infinity,x=0,y=0;
    for(let i=-r,k=0;i<=r;i++)for(let j=-r;j<=r;j++,k++){
      let A=0,B=0,AA=0,BB=0,AB=0;
      for(let dy=-half;dy<=half;dy++)for(let dx=-half;dx<=half;dx++){
        const w0=(v+dy)*w+u+dx,f=a[w0],q=b[w0+i*w+j];
        A+=f;B+=q;AA+=f*f;BB+=q*q;AB+=q*f;
      }
      const sq=max(0,(AA+BB-2*AB)/width);
      const ncc=(AB-A*B/width)/max(1e-10,sqrt(max(0,(AA-A*A/width)*(BB-B*B/width))));
      const quality=mode?clip((ncc+1)/2):1/(1+50*sq);
      heat[k]=quality;
      if(quality>top){top=quality;x=j;y=i}
    }
    return {x,y,heat,len};
  }
  g.matchPatch=find;
  let template;
  g.study({
    group:'Finding the same feature',question:'Why does a tracking point jump away from a moving detail?',
    selector:'Patch score',moving:true,controls:['Search radius/4 38 2/ px','Brightness lift/0 60 5/%'],
    defaults:[24,50],links:[tracking,matching,metrics],heading:'Choose the patch and the area to search separately',
    evidence:'The template is an 11 × 11 patch on the badge rim. Each frame compares that reference against every integer offset within the white box of candidate centers. The cyan square marks the winning match and holds a copy of the original patch. The gold circle marks the true position. The score map displays better matches as lighter pixels. Absolute brightness changes can fool squared error. Normalized correlation centers and scales the patch values first.',
    experiment:'Pause on frame 32. Raise brightness, compare the scores and look at the measured miss. Shrink the search box until the true point leaves it. Neither method can then select that point.',
    rows:[
      ['squared-difference-track','Squared-difference tracking','A tracker can slide a small image patch around and minimize the sum of squared brightness errors. An exact unchanged patch is a strong match.',
       'A brightness change or repeated pattern can give a better score at the wrong location. A small search region can exclude the answer entirely.',
       'Compare the cyan square with the true gold center. Reduce Brightness lift before growing the box.',
       'Track a distinct feature using summed squared differences in a bounded search. Preserve the reference patch and record the winning offset.',
       'Test a known shift, then an exposure change and a shift outside the search radius. Check the measured displacement error.','sum of squared differences template tracker'],
      ['normalized-correlation','Normalized patch correlation','Matching the pattern around the local mean reduces the effect of uniform brightness shifts and positive gain.',
       'A flat patch has almost no variance to normalize. Clipping, changing shape or occlusion can still break the match.',
       'Increase Brightness lift until highlights clip. Watch the strongest spot in the score map.',
       'Track an image patch by zero-mean normalized cross-correlation. Preserve the search extent and guard nearly constant patches.',
       'Compare residuals under a constant offset, positive gain, clipping and occlusion. Reject an ambiguous or low-variance match.','ZNCC normalized cross correlation tracker']
    ],
    model(p,[m,r,t],f){
      template??=luminance(p.scene);
      const dx=round(21*sin(tau*f/96)),dy=round(-8*cos(tau*f/48));
      const raw=over(move(p.ship,dx,dy),p.sky);
      for(let i=0;i<raw.length;i+=4)for(let k=i;k<i+3;k++)raw[k]=clip(raw[k]+t/100);
      const X=270,Y=110,{x,y,heat,len}=find(template,luminance(raw),X,Y,r,m);
      // Apply the reported track to a small clean patch. A weak score can now
      // move genuine pixels to the wrong place, even with overlays switched off.
      for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
        const s=(X+i+(Y+j)*w)*4,d=s+4*(x+y*w);
        for(let l=0;l<3;l++)raw[d+l]=p.scene[s+l];
      }
      const score=field((u,v)=>heat[min(len-1,floor(v*len/h))*len+min(len-1,floor(u*len/w))]);
      const guides=({box,oval})=>{
        box(X-r,Y-r,2*r,2*r,null,0,'#1d2224',3);
        box(X-r,Y-r,2*r,2*r,null,0,'#fffada',1.25);
        oval(X+dx,Y+dy,4,4,null,'#272139',3);oval(X+dx,Y+dy,4,4,null,'#ffc347',2);
        box(X+x-6,Y+y-6,12,12,null,1,'#153343',3);box(X+x-6,Y+y-6,12,12,null,1,'#25ffea',1.5);
      };
      return result(raw,p.scene,score,'Gold · true    /    Cyan · match',
        'Miss '+Math.hypot(x-dx,y-dy).toFixed(1)+' px','Match score','Reference frame',guides);
    }
  });
  // Fit a similarity transform from two observations on the same rigid plane.
  function similarity(a,b,A,B){
    const [u,v]=[b[0]-a[0],b[1]-a[1]],[U,V]=[B[0]-A[0],B[1]-A[1]];
    const d=u*u+v*v;
    if(d===0)throw Error('Two different markers are required');
    const c=(U*u+V*v)/d,s=(V*u-U*v)/d;
    return {c,s,apply:(x,y)=>[A[0]+c*(x-a[0])-s*(y-a[1]),A[1]+s*(x-a[0])+c*(y-a[1])]};
  }
  g.similarity=similarity;
  let decal;
  g.study({
    group:'Attaching artwork',question:'How can I make a graphic turn and grow with a moving object?',
    selector:'Attachment',moving:true,controls:['Swing/6 34 2/°','Scale change/2 24 2/%'],defaults:[24,18],
    links:[tracking,['OpenCV · Affine transforms','https://docs.opencv.org/4.x/da/d6e/tutorial_py_geometric_transformations.html']],
    heading:'One marker gives a position and two markers give a baseline',
    evidence:'The positions are supplied by the known shot motion. This exercise solves how to apply the observations, independently of feature detection. The first marker is the left attachment. The direction to the second gives rotation, and the length ratio gives uniform scale. The error reads the miss at the opposite corner of the insert. A flat sign cannot conform to a genuinely folding surface.',
    experiment:'Scrub to frame 32 and compare the tracking models. Lower scale change without changing the swing. Inspect whether the far end stays on the gold boundary.',
    rows:[
      ['point-attachment','One-point attachment','A single measured shift keeps one point of an insert attached. The rest of the artwork keeps its original size and angle.',
       'Turning or scale changes let the far end slide. A second observation can expose that error.',
       'Watch the top left corner stay pinned while the lower right drifts out of the gold box.',
       'Attach the graphic by the translation of one tracked feature. Preserve its size and rotation and expose a second reference for checking drift.',
       'Check a second point far from the anchor during straight motion, rotation and a scale change.'],
      ['rotation-attachment','Two-point rotation','A second feature establishes the direction of the attachment. Rotating the artwork to that direction keeps its edges aligned.',
       'Locking size leaves a mismatch if the measured span changes. A short baseline also makes angle noisy.',
       'The label turns with the body. Compare its width with the gold boundary.',
       'Use a pair of well-separated markers to control the graphic angle around its first attachment. Preserve the intended fixed size.',
       'Check the measured direction and verify the scale stays locked. Measure any residual at the far edge.'],
      ['similarity-track','Similarity tracking','Two distinct points determine translation, angle and uniform scale. Their distance ratio allows an insert to grow with its carrier.',
       'A similarity fit cannot reproduce skew, perspective or a changing surface shape.',
       'Follow both upper corners through the swing. The far-corner miss should remain near zero.',
       'Solve a two-point similarity transform for the insert. Keep its proportions fixed and guard collapsed baselines.',
       'Check both attachment points and an independent third point. Inspect the shot for shear or perspective drift.','scale rotation translation motion tracking']
    ],
    model(p,[m,s,z],f){
      const theta=tau*f/96,d=s*sin(theta),a=d*PI/180,scale=1+z/100*sin(theta+.31);
      const x=55*cos(theta),y=8*sin(theta*2);
      const location=(u,v)=>[226+x+scale*((u-226)*cos(a)-(v-137)*sin(a)),137+y+scale*((u-226)*sin(a)+(v-137)*cos(a))];
      const first=[174,120],last=[277,120],a0=location(...first),a1=location(...last);
      const trueCorners=[a0,a1,location(277,162),location(174,162)];
      const fit=similarity(first,last,a0,a1),len=Math.hypot(fit.c,fit.s);
      const c=m===0?1:fit.c/(m===1?len:1),b=m===0?0:fit.s/(m===1?len:1);
      const angle=Math.atan2(b,c),z1=Math.hypot(c,b);
      const point=[a0[0]+103*c-42*b,a0[1]+103*b+42*c];
      const miss=Math.hypot(point[0]-trueCorners[2][0],point[1]-trueCorners[2][1]);
      const plate=over(transform(p.ship,x,y,d,scale),p.sky);
      decal??=box(p.sign,1);
      const tag=warp(decal,(u,v,t)=>{
        const X=u-a0[0],Y=v-a0[1];
        t[0]=(X*cos(angle)+Y*sin(angle))*(w-1)/(103*z1);
        t[1]=(-X*sin(angle)+Y*cos(angle))*(h-1)/(42*z1);
      });
      const guides=({line,oval})=>{
        line([...trueCorners,a0],'#291d31',3.3);
        line([...trueCorners,a0],'#ffda5e',1.8);
        for(const [u,v] of [a0,a1])oval(u,v,4,4,'#ffda5e','#291d31',1.5);
      };
      return result(over(tag,plate),plate,alpha(tag),'Gold · target corners','Corner miss '+miss.toFixed(1)+' px','Applied label','Moving plate',guides);
    }
  });
  function camera(f,shake){
    const s=shake/100,t=f*tau/96;
    return [27*sin(t)+s*(9*sin(13*t)+5*cos(17*t)),7*cos(2*t)+s*9*sin(11*t),s*(5*cos(9*t)+2*sin(17*t))];
  }
  function stabilize(src,m,s,z,f){
    const now=camera(f,s),[dx,dy,rot]=now,raw=transform(src,dx,dy,rot,1,228,152),goal=[0,0,m===0?rot:0];
    if(m===2)for(let j=f-5;j<=f+5;j++){
      const path=camera(j,s);
      for(let i=0;i<3;i++)goal[i]+=path[i]/11;
    }
    const a=PI*(rot-goal[2])/180,c=cos(a),b=sin(a);
    const output=warp(raw,(x,y,p)=>{
      const u=(x-228)/z-goal[0],v=(y-152)/z-goal[1];
      p[0]=228+dx+c*u-b*v;p[1]=152+dy+b*u+c*v;
    });
    return {raw,output,goal};
  }
  g.stabilize=stabilize;
  g.study({
    group:'Stabilizing a shot',question:'Can I remove jitter and keep the original camera drift?',
    moving:true,selector:'Correction',controls:['Shake amount/10 150 10/%','Output scale/100 136 2/%'],defaults:[100,106],
    links:[tracking,setting],heading:'Separate the measured path from the motion you want',
    evidence:'This camera path is known. Each output sample looks back through the desired path into the recorded frame. One correction cancels translation, the next also removes roll, and the last uses an eleven-frame moving average of the known path. The path repeats smoothly outside the loop. The coverage inset shows empty wedges left by the correction.',
    experiment:'Change Output scale to 100%. Pause at the widest gap, compare the three methods and increase scale until the edge is clear. Check what leaves the picture.',
    rows:[
      ['translation-stabilize','Position stabilization','Reversing the measured horizontal and vertical offsets locks the center position. This removes a large part of a simple shake.',
       'Roll still moves the corners. A single foreground track can also stabilize the wrong depth plane.',
       'Watch the center hold while the horizon tilts and the lighthouse sways.',
       'Remove the tracked translation from the plate. Keep rotation and framing explicit and expose empty borders.',
       'Track center drift and corner drift separately. Test the maximum movement before deciding on a crop.'],
      ['rigid-stabilize','Rigid stabilization','Undoing both translation and rotation aligns an entire rigid image plane. The shot appears locked even when the input shakes.',
       'Inverse motion exposes missing borders and can remove intended camera movement. Multiple resamplings can soften detail.',
       'Watch the input move while the tower stays fixed. Look at the changing support mask.',
       'Invert the measured translation and roll to lock the plate. Preserve the intended center and make the required crop visible.',
       'Compare several landmarks throughout the shot. Verify both angular and positional stability and identify uncovered edges.'],
      ['smooth-stabilize','Path smoothing','Averaging a short window of camera positions suppresses rapid jitter while retaining slower movement.',
       'Smoothing can lag at stops or cut corners. A centered window also requires future observations.',
       'The shot keeps its broad drift. Compare movement in the upper inset with the tower in the result.',
       'Separate intentional travel from jitter by smoothing the measured camera path. Warp to the smoothed path and preserve the original framing where possible.',
       'Check a deliberate pan, a stop and the largest shake. Compare the retained displacement and the exposed borders.']
    ],
    model(p,[m,s,z],f){
      const {raw,output,goal}=stabilize(p.scene,m,s,z/100,f);
      return result(output,raw,alpha(output),'Target roll '+goal[2].toFixed(1)+'°','Scale '+z+'%','Available image','Recorded frame');
    }
  });
  function flight(t,travel){
    return [travel*sin(t*tau/96),12*cos(t*tau/48)];
  }
  function between(t,d,m,travel){
    const f=floor(t/d)*d,u=(t-f)/d,start=flight(f,travel),end=flight(f+d,travel);
    if(!m)return start;
    if(m===1)return start.map((v,i)=>mix(v,end[i],u));
    const at=q=>[travel*tau/96*cos(q*tau/96),-12*tau/48*sin(q*tau/48)];
    const a=at(f),b=at(f+d),k=u*u*(3-2*u);
    return start.map((v,i)=>mix(v,end[i],k)+d*(a[i]*u*(u-1)**2+b[i]*u*u*(u-1)));
  }
  g.flight=flight;g.between=between;
  g.study({
    group:'Animating a mask',question:'Why does a mask slide off the patch between two correct keyframes?',
    moving:true,selector:'Interpolation',controls:['Frames between keys/5 28 1/ frames','Travel/20 95 5/ px'],defaults:[21,75],
    links:[paths,interpolation],heading:'A mask must match between its keys',
    evidence:'The gold circle marks a moving badge. A turquoise repair is clipped by a circular mask animated from samples of the known path. Hold repeats the last value. Linear connects positions with a straight segment. A cubic Hermite interpolation here uses exact endpoint velocities, equivalent to setting matched Bézier handles. Real rotoscoping also needs checks for shape change and occlusion.',
    experiment:'Pause halfway between two keys. Compare the circle and the replacement under each interpolation. Add more keys by reducing the spacing and read the measured miss.',
    rows:[
      ['hold-roto','Hold keyframes','Holding the preceding mask position avoids any in-between changes. This suits an instantaneous cut or an intentionally stepped replacement.',
       'A smoothly moving target leaves the held mask behind, then the repair jumps at the next key.',
       'Watch the turquoise patch remain fixed while the original badge slides away.',
       'Use held mask keys across intentional discontinuities. Preserve the existing values exactly between those cuts.',
       'Step across each key and confirm the mask changes only at the intended frame. Check for unwanted drift during continuous motion.'],
      ['linear-roto','Linear mask interpolation','A constant rate between sampled positions works well on straight moves. Exact keyframes set endpoints of each segment.',
       'The chord cuts inside a curved path and misses acceleration. Correct endpoints do not guarantee accurate middle frames.',
       'Look for a sliver of green between the repair and the gold circle halfway through each segment.',
       'Interpolate matching mask positions linearly between keys. Preserve the endpoint frames and add a key at any meaningful direction change.',
       'Inspect intermediate frames around turns. Measure the greatest gap between the mask and the target.'],
      ['tangent-roto','Tangent-matched mask motion','Using direction and speed at both ends bends the path toward the real motion. It can reduce drift with widely spaced keys.',
       'Poor tangent estimates can overshoot or invent movement at a pause. A sharp cut needs its own key.',
       'Compare the patch center and gold circle on a turn. Check the residual at wide spacing.',
       'Adjust incoming and outgoing mask tangents to follow the local motion. Preserve keyed positions and split at hard changes.',
       'Check both intermediate position and velocity at joins. Compare drift against linear interpolation at the same key spacing.']
    ],
    model(p,[m,d,t],f){
      const [x,y]=flight(f,t),[u,v]=between(f,d,m,t);
      const raw=over(transform(p.ship,x,y),p.sky),a=circle(251+u,100+v,21,2);
      const patch=blend(raw,solid(.045,.65,.67),a);
      const guides=({oval})=>oval(251+x,100+y,21,21,null,'#ffc338',1.8);
      return result(patch,raw,a,'Gold · target    /    Teal · patch','Miss '+Math.hypot(x-u,y-v).toFixed(2)+' px','Animated mask','Original badge',guides);
    }
  });
  g.study({
    group:'Missing frames',question:'Why do I see two copies of a moving object in slow motion?',
    moving:true,selector:'Reconstruction',controls:['Source interval/3 17 1/ frames','Travel/25 95 5/ px'],defaults:[13,90],
    links:[retime,tracking],heading:'A dissolve can create a ghost instead of an intermediate pose',
    evidence:'A sparse capture supplies two neighboring positions of a translating layer. The methods repeat the first sample, crossfade both or use their known displacement to move a single layer. The last example models perfect foreground correspondence. It does not estimate optical flow. The lower view shows absolute alpha error against the true continuous path.',
    experiment:'At frame 32 compare the number of badges and flags. Drag through a direction change. Reduce Source interval and inspect the remaining error.',
    rows:[
      ['repeat-frame','Frame repetition','Holding the last available sample avoids invented imagery. At a slower rate the same sharp pose lasts across multiple output frames.',
       'A long hold creates visible jumps, especially across a fast motion.',
       'The badge stays sharp but advances in steps. Compare its coverage with the true intermediate position below.',
       'Reuse the previous source sample for missing frames. Preserve every captured image exactly and document the hold cadence.',
       'Step through one source interval and check the number of repeats. Compare the largest jump with the intended movement.'],
      ['frame-mix','Frame mixing','A weighted crossfade softens jumps by showing both neighboring samples at once.',
       'The blend can create two distinct outlines. A fast-moving subject looks transparent along its path.',
       'Watch for duplicate badges or two sets of ropes between the source frames.',
       'Blend adjacent frames in proportion to output time. Preserve captured endpoints and allow inspection of moving edges.',
       'Check the halfway frame for double contours and test an isolated bright mark. Verify the input samples are reproduced at their exact times.'],
      ['motion-interpolation','Motion-compensated interpolation','Moving one matched layer toward its next position produces a single intermediate contour instead of a pair of ghosts.',
       'The example knows the movement. A real flow estimate can fail at occlusions, reflections and changing shapes.',
       'The balloon has one outline again. Check the lower error or a slight miss on a curved segment.',
       'Use reliable motion correspondences to reconstruct missing positions. Preserve original frames and expose a fallback for unreliable motion.',
       'Test a translating object, a reversal and an occlusion. Inspect for ghosting, tearing and changes to captured endpoints.','optical flow frame interpolation vector retime']
    ],
    model(p,[m,d,t],f){
      const a=floor(f/d)*d,k=(f-a)/d;
      const left=transform(p.ship,...flight(a,t));
      const img=m===0?left:m===1?blend(left,transform(p.ship,...flight(a+d,t)),k):transform(p.ship,...between(f,d,1,t));
      const ideal=alpha(transform(p.ship,...flight(f,t))),res=alpha(img).map((v,i)=>abs(v-ideal[i]));
      return result(over(img,p.sky),left,res,'Source frames '+a+' and '+(a+d),'Between '+round(k*100)+'%','Absolute alpha error','Previous sample');
    }
  });
  // Integrate an image traveling along a straight segment within one shutter.
  // This is a local constant-velocity estimate, including at a change of speed.
  function expose(src,x,dx,d,count,offset){
    const out=rgba();
    for(let s=0;s<count;s++){
      const p=x+dx*(offset+(s+.5)*d/count),index=floor(p),a=(p-index)/count,b=1/count-a;
      for(let y=0;y<h;y++){
        const start=(y*w+max(0,index+1))*4,end=(y*w+min(w,w+index))*4;
        for(let i=start;i<end;i++){
          const j=i-index*4;
          out[i]+=src[j]*b+src[j-4]*a;
        }
      }
    }
    return out;
  }
  g.expose=expose;
  g.study({
    group:'Exposure timing',question:'Why does the blur trail behind an otherwise correct track?',
    moving:true,selector:'Exposure',controls:['Shutter angle/30 360 15/°','Subframe samples/2 18 2/ samples'],defaults:[300,8],
    links:[blur,setting],heading:'Angle sets duration and phase sets its alignment',
    evidence:'At 24 fps a 180° shutter spans half a frame, or 1/48 second. This study samples a uniformly weighted span along the local horizontal velocity. A trailing exposure ends at the tracked time. A centered one straddles it. A leading exposure starts there. The amber line marks the unblurred badge center. Low sample counts intentionally show separated copies.',
    experiment:'Pause near frame 32. Set two samples and the full shutter. Compare the two badge copies relative to the line, then raise the sample count without changing the angle.',
    rows:[
      ['trailing-shutter','Trailing shutter phase','Placing the exposure entirely before the reference time leaves the current position near the leading edge of its motion trail.',
       'A centered camera exposure and a trailing insert disagree by half a shutter span. More samples cannot correct this timing bias.',
       'Find the streak on the earlier side of the gold reference line. Compare it on a return pass.',
       'Place the exposure end at the tracked frame time. Match the plate duration and preserve the motion path.',
       'Check the center of the blur against the expected half-span lag. Compare both movement directions.'],
      ['centered-shutter','Centered shutter phase','Sampling equally before and after the tracked instant keeps a constant-speed blur centered on the measured position.',
       'Rapid acceleration makes the path asymmetric. A real shutter may also have a different weighting profile.',
       'The badge spreads around the gold line. Compare its center with two samples and then with eighteen.',
       'Center the synthetic exposure on the measured frame time. Preserve duration and subframe path while testing sample counts.',
       'At constant speed verify the blur centroid coincides with the measured position. Increase samples until distinct copies disappear.'],
      ['leading-shutter','Leading shutter phase','Starting at the reference time places the blur ahead of the sampled pose and can match footage indexed at exposure start.',
       'It leads centered footage. Retiming the entire object to hide that offset can create other alignment errors.',
       'Watch the trail move ahead of the reference on each sweep.',
       'Align the exposure start with the recorded time when that is how the source was indexed. Keep shutter duration fixed.',
       'Compare the measured centroid offset to half the expected travel and inspect the join at a reversal.']
    ],
    model(p,[m,d,c],f){
      const phase=tau*f/32,x=80*sin(phase),v=80*tau/32*cos(phase),span=d/360;
      const pic=expose(p.ship,x,v,span,c,[-span,-span/2,0][m]);
      const guides=({line})=>line([[251+x,63],[251+x,138]],'#ffcc4a',1.7);
      return result(over(pic,p.sky),transform(p.ship,x),alpha(pic),'Gold · tracked time',
        (span/24*1000).toFixed(1)+' ms exposure','Integrated alpha','Single instant',guides);
    }
  });
})();
