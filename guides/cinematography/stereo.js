// Two independent 16:9 projections. The viewer can inspect the correspondence
// marks and signed differences directly on a flat display. No glasses needed.
(() => {
  'use strict';
  const g=window.guide;
  const {action,addReel,set:{camera,clips,clamp,ease,mix,rad}}=g.film;
  const {tan,atan,max,min,hypot,round,abs}=Math;
  const rig=['Autodesk Maya · Stereo camera geometry','https://help.autodesk.com/cloudhelp/2026/ENU/Maya-Basics/files/GUID-C3EBB008-7DBE-4B9D-B9AC-1DA974CEFE15.htm'];
  const grade=['Giant Screen Cinema Association · Stereo depth grade','https://www.giantscreencinema.com/26-stereo-depth-grade/'];
  const errors=['Allison, Wilcox and Kazimi · Stereoscopic film artifacts (PDF)','https://www.eecs.yorku.ca/~rallison/papers/Public%20journal.pdf#page=9'];
  const geometric=['MSU · Measuring geometric mismatches','https://videoprocessing.ai/stereo_quality/geometric-distortions-correction-s3d.html'];
  const baseline='Camera spacing/4 32 2/ cm/Set the interaxial distance. Large values exaggerate differences for inspection.';
  const angle='Vertical view/26 42 1/°/Change the field of view of both cameras.';
  const aspect=16/9,front=.536,sky='#ffce78',water='#84ebe2',ink='#153443';
  const signed=x=>(x>.00005?'+':'')+(abs(x)<.00005?'0.00':(x*100).toFixed(2))+'%';
  const fy=fov=>.5/tan(fov*rad/2);
  const marker=(m)=>[m.x,1.13,front];
  // Cameras stay level, so a yaw basis suffices for both views. The readouts
  // use the actual shifts and view angles sent to the WebGL and paper cameras.
  function project(shot,[x,y,z]){
    const [ex,ey,ez]=shot.eye,[tx,,tz]=shot.target;
    const d=hypot(tx-ex,ez-tz),u=(tx-ex)/d,v=(ez-tz)/d;
    const k=fy(shot.fov)/(u*(x-ex)+v*(ez-z));
    return [.5+shot.x+k*(v*(x-ex)-u*(ez-z))/aspect,.5+shot.y-k*(y-ey)];
  }
  function views(base,fov,zero,type=2,z=3.736,x=0){
    return [-1,1].map(side=>{
      const offset=side*base/200;
      const shot=camera([x+offset,1.13,z],[x+(type===1?0:offset),1.13,z-zero],1,side<0?'Left':'Right');
      shot.fov=fov;
      if(type===2)shot.x=offset*fy(fov)/aspect/zero;
      return shot;
    });
  }
  function sample(name,left,right,a,b=a){
    const l=project(left,a),r=project(right,b);
    return {name,l,r,dx:r[0]-l[0],dy:r[1]-l[1]};
  }
  function monitor(kit,s,w,h,draw){
    const {box,oval,line,word,c}=kit;
    const W=(w-18)/2,H=W/aspect,Y=27;
    box(0,0,w,h,ink);
    for(const i of [0,1]){
      const x=6+i*(W+6),view=i?s.extra:s.shot,m=i?s.other:s.motion;
      word(i?'RIGHT':'LEFT',x+3,18,14,'#e1fff7',750);
      word((view.label==='Left'?'A':'B')+'   ·   Frame '+round(m.t*24),x+W-4,18,14,'#e1fff7',620,'right');
      draw({...s,shot:view,motion:m},x,Y,W,H);
      const mask=i?0:(s.mask||0)*W;
      if(mask)box(x,Y,mask,H,'#05080b');
      c.save();c.beginPath();c.rect(x+mask,Y,W-mask,H);c.clip();
      for(const [j,test] of s.samples.entries()){
        const [u,v]=i?test.r:test.l,X=x+u*W,V=Y+v*H;
        oval(X,V,7,7,null,'#102632',4);
        oval(X,V,7,7,null,j?water:sky,2);
        oval(X,V,1.6,1.6,'#102632');
      }
      c.restore();
    }
    const caption=(q,y,color)=>{
      oval(20,y-5,5,5,color);
      word(q.name,33,y,15,'#fefffa',680,'left',140);
      // The needle is scaled within the row. Numbers give the exact signed
      // offsets even when a large demonstration exceeds the gauge.
      const mid=274,a=mid+max(-89,min(89,q.dx*620));
      line([[mid-90,y-5],[mid+90,y-5]],'#749798',1);
      line([[mid,y-12],[mid,y+2]],'#f6f7fb',1.8);
      line([[mid,y-5],[a,y-5]],color,4);
      oval(a,y-5,4,4,color);
      word('X   '+signed(q.dx),490,y,15,color,680,'right',119);
      word('Y   '+signed(q.dy),w-14,y,15,color,680,'right',119);
    };
    caption(s.samples[0],Y+H+25,sky);
    if(s.samples.length>1)caption(s.samples[1],Y+H+54,water);
    else word(s.note,16,Y+H+54,15,'#d7eae9',650,'left',w-32);
    word('Right minus left    ·    X across the frame    ·    Y down the frame',15,h-12,14,'#a8cbd0',500,'left',w-30);
  }
  function pair(cameras,motion,other=motion,probe=true){
    const [shot,extra]=cameras;
    const samples=[sample('Parcel',shot,extra,marker(motion),marker(other))];
    if(probe)samples.push(sample('Mira’s mark',shot,extra,[-1.12,1.78,0]));
    const detail='Parcel   '+signed(samples[0].dx)+' across';
    const readback=samples.map(q=>q.name+' · Across '+signed(q.dx)+' · Down '+signed(q.dy)).join('  /  ');
    return {stereo:true,shot,extra,motion,other,samples,detail,readback,compose:monitor};
  }
  addReel({
    group:'Stereoscopic camera pairs',selector:'Rig',question:'How can two cameras put an object in front of the screen?',
    controls:[baseline,angle,'Convergence distance/2.2 5.2 0.1/ m/Choose the shared aim point or the plane of zero horizontal disparity.'],
    defaults:[24,30,3.2],links:[rig,geometric,grade],
    heading:'The relative position of the same point carries depth',
    evidence:'The two monitors show the views separately. Compare the colored marks without trying to combine the images. X is the right coordinate minus the left as a share of image width. Y uses height. With aligned off-axis cameras, negative X places the point in front of the screen, zero places it on the screen and positive X puts it behind. The gold mark is 3.2 m away. The blue one is a reference point by Mira’s hat. The spacing is deliberately exaggerated.',
    experiment:'Set convergence to 3.2 m and compare the two colored marks. Switch from toe-in to off-axis. The blue mark’s vertical offset vanishes. Change the spacing and watch what happens to the gold one.',
    verify:'Measure the left and right projections of foreground, background and off-center features. Confirm the intended screen plane and check for vertical mismatch at the corners.',
    rows:[
      ['parallel-stereo','Parallel stereo cameras','Two separated cameras aimed straight ahead see a nearby point in different horizontal positions. With unshifted images, distant points approach alignment.',
       'Aligning only the distant background can leave a nearby subject with a large separation between views.',
       'Increase camera spacing. Compare X for the parcel and the more distant mark.','Set up parallel stereo cameras with no image shift. Preserve a shared lens and frame time. Measure the foreground and background disparities separately.','parallel axes unshifted stereo interaxial baseline camera separation'],
      ['toe-in','Toe-in convergence','Turning both cameras toward one point aligns it horizontally. Away from the center each camera sees the scene at a different angle.',
       'The two images can have different trapezoidal distortion. A point to one side can land higher in one image than the other.',
       'Look for a nonzero Y beside Mira’s mark. Compare it with the parcel.','Aim a stereo pair inward at one central mark. Keep both camera positions and lenses fixed. Test vertical disparity on either side before choosing this rig.','toe in converged stereo keystone distortion'],
      ['off-axis-stereo','Off-axis stereo','Shifting the two image windows sideways aligns a chosen depth while both cameras remain parallel. Level corresponding points keep equal heights.',
       'A shift changes where zero falls. It cannot narrow the disparity difference between a nearby hand and a distant building.',
       'Move convergence through 3.2 m. The parcel’s X changes sign while Y stays zero.','Use parallel camera axes with opposing projection shifts. Keep the shot size fixed. Verify alignment across the chosen screen plane and compare nearer and farther points.','off axis stereo asymmetric frustum convergence plane zero parallax negative positive disparity']
    ],
    inactive:([mode])=>mode===0?{3:'Parallel unshifted views align at infinity.'}:{},
    focus:()=>72,draw([mode,b,a,d],f,n,motion){
      return pair(views(b,a,d,mode),motion);
    }
  });
})();
