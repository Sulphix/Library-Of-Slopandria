'use strict';
// Deliberate signal changes. The time studies render two or three distinct
// views of the island, independently of the current playback rate.
(() => {
  const sources={
    "sort": [
      "Kim Asendorf · ASDF Pixel Sort",
      "https://github.com/kimasendorf/ASDFPixelSort/blob/master/ASDFPixelSort.pde"
    ],
    "wolfram": [
      "Wolfram · Pixel sorting by row or column",
      "https://resources.wolframcloud.com/FunctionRepository/resources/PixelSort/"
    ],
    "glitch": [
      "Adobe · Channel layers and wave distortion",
      "https://www.adobe.com/products/photoshop/glitch-effect.html"
    ],
    "tear": [
      "Microsoft · Swap chains and tearing",
      "https://learn.microsoft.com/en-us/windows/uwp/graphics-concepts/swap-chains"
    ],
    "fields": [
      "Adobe · Fields and progressive frames",
      "https://helpx.adobe.com/after-effects/desktop/import-files/interlaced-video-and-separating-fields/importing-interpreting-video-audio.html"
    ],
    "bob": [
      "FFmpeg · Weaving and line repetition",
      "https://ffmpeg.org/ffmpeg-filters.html"
    ],
    "mosh": [
      "Yağız Aksoy · Datamoshing with optical flow",
      "https://yaksoy.github.io/datamosh/"
    ],
    "mv": [
      "NVIDIA · Motion estimation and optical flow",
      "https://developer.nvidia.com/blog/?p=13301"
    ],
    "loc": [
      "Library of Congress · The three-filter method",
      "https://loc.gov/exhibits/empire/making.html"
    ],
    "motion": [
      "Library of Congress · Reconstructing the moving subject",
      "https://www.loc.gov/pictures/collection/prok/method.html"
    ],
    "seq": [
      "MoMA · Eadweard Muybridge’s motion studies",
      "https://www.moma.org/artists/4192-eadweard-j-muybridge"
    ],
    "echo": [
      "Adobe · Echo and time displacement",
      "https://helpx.adobe.com/in/after-effects/desktop/apply-effects-and-animation-presets/list-of-effects/time-effects.html"
    ],
    "dct": [
      "Stanford · Image blocks, cosine patterns and reconstruction",
      "https://web.stanford.edu/~wandell/data/isetcam/ip/t_ipJPEGMonochrome.html"
    ],
    "jpeg": [
      "Gregory Wallace · The JPEG compression standard",
      "https://web.stanford.edu/class/ee398a/handouts/papers/Wallace%20-%20JPEG%20-%201992.pdf#page=3"
    ],
    "codec": [
      "ITU archive · TIFF 6.0 on JPEG and coefficient quantization",
      "https://www.itu.int/itudoc/itu-t/com16/tiff-fx/docs/tiff6.pdf#page=97"
    ],
    "block": [
      "US NTIA · Visible compression artifacts",
      "https://www.its.ntia.gov/publications/download/90-264.pdf#page=17"
    ]
  };
  addArtStudies('Glitch art',sources,[
    ['pixel-sort','Pixel sorting','sort wolfram',
      'A broken edge turns into a streak when neighboring colors change places in order of brightness. A dark barrier can protect a silhouette and stop the streak.',
      'Trace the pale side of the tower. Change the sorting direction and then raise the brightness gate until the dark shore stays intact.',
      'The longest streak here covers twelve samples. A longer run can erase the shapes needed to read the subject. A slowly moving edge can change which colors belong to the run.',
      'Sort eligible runs by brightness, retaining each original color once. Keep dark barriers and the composition fixed. Verify where a sorted streak stops and inspect moving boundaries for popping.',
      [['Brightness gate',21,'Darker samples stay fixed and separate the sorted runs.'],['Stride',52,'Increase spacing from one to eight pixels. Each offset sorts independently.'],['Direction',6,'Each quarter selects right, left, up or down for the bright end.']],
      `vec2 axis=k.z<.5?vec2(1.,0.):vec2(0.,1.);
       float signA=(k.z<.25||(k.z>=.5&&k.z<.75))?1.:-1.;
       float stride=1.+floor(7.*k.y+.5);
       int index=int(mod(floor(dot(floor(q),axis)/stride),12.));
       vec3 list[12];int begin=0,end=12;
       for(int i=0;i<12;i++){
         vec2 p=q+axis*stride*float(i-index);
         list[i]=src(p*px);
         if(lum(list[i])<k.x||any(greaterThanEqual(p,res))){
           if(i==index)return c;
           if(i<index)begin=i+1;
           else end=min(end,i);
         }
       }
       for(int i=1;i<12;i++){
         if(i<=begin||i>=end)continue;
         vec3 a=list[i];int j=i;
         for(int n=0;n<11;n++){
           if(j<=begin||signA*(lum(list[j-1])-lum(a))<=0.)break;
           list[j]=list[j-1];j--;
         }
         list[j]=a;
       }
       return list[index];`,
      'Kim Asendorf’s Processing sketch sorts selected stretches of rows and columns. This variant uses a stable brightness sort within bounded runs. At a stride above one it interleaves separate runs, so it can produce stripes without replacing the source colors.',
      'Pause at a high-contrast frame. Set Stride to zero and move Direction through its four quarters. Then increase Stride and inspect a single roofline.',
      'Compare input and output color counts in one complete run. Check monotone brightness along the selected direction and exact preservation of barrier pixels.'],
    ['rgb-slip','Displaced color channels','glitch',
      'Pulling red and blue in opposite directions leaves green in place. A single high-contrast edge splits into saturated neighboring marks.',
      'Follow the rail against the sky. Turn the shift through a right angle and see which edges gain the widest rim.',
      'A constant channel shift gives distant and near edges the same displacement. It cannot describe the depth of the subject. Large offsets at the frame edge need a crop or a border rule.',
      'Separate red and blue around a fixed green channel. Keep the scene motion unchanged and verify zero distance restores the original colors on both sides of the frame.',
      [['Distance',35,'Push the outer two channels apart by up to 28 pixels each.'],['Direction',4,'Rotate the displacement from horizontal through a half turn.'],['Breakup',25,'Vary displacement between horizontal bands.']],
      `float z=noise(vec2(artTime,uv.y*32.));
       vec2 d=axisA(k.y*.5*tauA)*28.*px*k.x*mix(1.,2.*z-1.,k.z);
       return vec3(src(uv-d).r,c.g,src(uv+d).b);`,
      'Adobe’s glitch workflow offsets selected color channels. Here the offsets are uniform across the frame at zero Breakup. A stereo anaglyph instead samples two camera centers, so the separation varies with the actual depth of each object.',
      'Set Breakup to zero and compare the width of the color rim at the near rocks and the far tower. Then compare Red–cyan anaglyph.',
      'Compare channel planes. Green must remain identical, red and blue must move by opposite offsets, and zero Distance must recover the full image.'],
    ['line-slip','Scanline displacement','glitch',
      'Rows with a shared sideways jump still fit together inside each band. Their boundaries give a hard horizontal break across vertical lines.',
      'Look for a missing piece of the lighthouse that reappears farther to one side. Change band height without changing how far that piece travels.',
      'This stylized wave wraps rows at the edge. A real signal interruption can lose data and behave differently across displays. Large breaks can hide the focal point.',
      'Offset groups of horizontal lines as a unit. Preserve color alignment and the intact rows between breaks. Pause once and verify the same offset applies across each damaged band.',
      [['Jump',62,'Move the broken bands horizontally.'],['Band height',31,'Group more neighboring lines into one displacement.'],['Coverage',48,'Increase the share of bands affected.']],
      `float row=floor(q.y/(1.+round(k.y*49.)));
       float activeA=1.-step(k.z,hash(vec2(row,7.)));
       float wave=noise(vec2(row*3.1,artTime*.83))*2.-1.;
       return src(vec2(fract(uv.x+.31*k.x*activeA*wave),uv.y));`,
      'Adobe describes waves and channel separation as distinct glitch controls. This example locks the color channels together and gives each selected band its own slowly changing offset. The row selection stays deterministic while the picture moves.',
      'Compare the three color channels at the same broken edge. Reduce Coverage to zero, then restore it and increase Band height alone.',
      'Pick an affected band and track two distant features. Both should move by the same amount, with all three color components still aligned.']
  ],[
    ['pixel-art','pixel-sort','Bigger cells or reordered colors?','Inspect where the bright side of the tower goes. Does the shape stay inside a coarse grid or run into the neighboring colors?'],
    ['anaglyph','rgb-slip','Stereo fringe or graphic split?','Compare the width of the colored edges on the near trees and distant sail.'],
    ['rgb-slip','line-slip','Separate channels or move rows?','Follow the green channel of the same high-contrast rail in each image.']
  ]);
  const temporal=`
    uniform sampler2D artOther,artThird;
    vec3 srgbTime(vec3 a){
      return mix(12.92*a,1.055*pow(max(a,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),a));
    }
    vec3 laterA(vec2 u){return srgbTime(textureLod(artOther,u,0.).rgb);}
    vec3 lastA(vec2 u){return srgbTime(textureLod(artThird,u,0.).rgb);}
  `;
  const start=styles.length;
  const timeFields=(last,step=68)=>[
    ['Time gap',46,'Choose up to three seconds between rendered views in the twelve-second loop.'],
    ['Camera step',step,'Move around the island by an equal angle per capture. Center keeps the camera still.'],last
  ];
  const lines=()=>timeFields(['Line height',28,'Enlarge each scanline from one to fourteen screen pixels to inspect the fields.']);
  addArtStudies('Broken motion',sources,[
    ['screen-tear','Screen tearing','tear',
      'If the displayed frame changes during a screen refresh, one part can show the previous pose while the rest shows the next. A single seam cuts across moving shapes.',
      'Move the seam up into the tower and down across the shore. Center Camera step and see which breaks are left when the camera stands still.',
      'The gap and camera step are exaggerated for a teaching view. The cut is drawn into the image and says nothing about your display’s actual synchronization.',
      'Place one visible refresh cut between two distinct captures. Preserve both frames and their colors. Check that the seam disappears where the images match.',
      timeFields(['Refresh cut',57,'Move the switch from the top of the picture toward the bottom.']),
      `return uv.y>1.-k.z?c:laterA(uv);`,
      'Microsoft illustrates tearing with an image changing partway through a refresh. This demonstration takes the upper portion from one real render and the lower portion from a later one. Only the boundary moves when the cut slider changes.',
      'Pause. Set Time gap to zero, then move Camera step away from the center. Adjust Refresh cut and follow the same vertical line across the seam.',
      'Compare the top area with the first source and the bottom area with the second. Both areas must match their respective source exactly. Check identical inputs remove the seam.'],
    ['field-weave','Interlaced field weave','fields bob',
      'Two instants alternate line by line across one picture. Motion splits the edge into comb teeth while a still background can look perfectly continuous.',
      'Look at the vertical rail. Raise Line height until you can distinguish alternating poses, then center Camera step and inspect the sail.',
      'The enlarged rows and wide time gap expose the effect. Film split from a single instant can weave cleanly. Interlaced video captured at two instants behaves differently.',
      'Weave alternating lines from two captures, preserving each field’s timing. Verify a stationary area stays aligned and a moving edge reveals comb teeth.',
      lines(),
      `float height=1.+round(13.*k.z);
       float field=mod(floor((res.y-q.y)/height),2.);
       return field==0.?c:laterA(uv);`,
      'Adobe describes fields as alternating sets of horizontal lines. FFmpeg calls their combination a weave. At the smallest setting this shader alternates individual rows. Enlarging the rows shows each time sample as a wider band.',
      'Compare with Screen tearing. Keep both captures fixed and change only Line height. Count how often the picture changes from one capture to the other.',
      'Inspect the first two rows at minimum Line height. Check that alternating rows belong to different sources and zero time and camera offsets yield the unmodified picture.'],
    ['field-bob','Bob deinterlacing','bob fields',
      'A simple bob stretches one field to fill the missing rows. A moving edge keeps a single pose. Fine horizontal detail can soften or jump between fields.',
      'Study a horizontal shelf on the tower, then play the scene and follow the vertical rails. Compare the repeating rows with Field weave.',
      'This example duplicates rows. Interpolation and motion-aware deinterlacers can restore more detail. The slowed field switch is an inspection aid.',
      'Expand each video field to full height with line repetition, alternating the selected field over time. Preserve its timestamp. Verify a single instant per output and inspect fine horizontal features.',
      lines(),
      `float h=1.+round(13.*k.z),y=res.y-q.y;
       float field=1.-mod(floor(artTime*2.),2.);
       vec2 p=vec2(uv.x,1.-(floor(y/(2.*h))*2.*h+field*h+mod(y,h))*px.y);
       return field==0.?src(p):laterA(p);`,
      'FFmpeg documents a simple bob that repeats every field line. At minimum Line height each source row fills two rows. Wider settings duplicate bands. The illustration switches between the two field choices twice a second while the scene clock runs.',
      'Pause at the beginning. Compare the repeated pairs of rows with Field weave at the same Line height. Play for a moment and watch which capture supplies the picture.',
      'At minimum height compare adjacent rows in each output pair. Check successive field choices use different source times and the opposite row parity.'],
    ['motion-transfer','Datamoshing by block motion','mosh mv',
      'A patch of color can hitch a ride on the movement of another image. Reusing an estimated movement after the matching object has changed makes pieces slip or stretch.',
      'Compare the rigid edge of the tower with the textured water. Increase Carry distance to expose the square patches following different directions.',
      'A short block search can mistake repeated patterns for motion. This is a one-step motion-transfer effect. It does not damage video files or reproduce a particular codec.',
      'Estimate motion in small blocks from two renders and push the old image along that field. Keep the clean sources. Compare low and exaggerated carry distances and inspect mismatches on repeated textures.',
      [['Block size',44,'Give one motion estimate to a square of eight to forty-eight pixels.'],['Search step',40,'Spread the nine candidate positions farther apart.'],['Carry distance',57,'Extend the best displacement up to seven times before sampling the old picture.']],
      `float size=8.+round(40.*k.x),stride=1.+round(19.*k.y);
       vec2 center=(floor(q/size)+.5)*size*px;
       vec2 a=vec2(.23,.23)*size*px,b=vec2(-a.x,a.y);
       vec4 goal=vec4(lum(laterA(center-a)),lum(laterA(center+a)),lum(laterA(center-b)),lum(laterA(center+b)));
       float cost=10.;vec2 flow=vec2(0.);
       for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
         vec2 shift=vec2(float(i),float(j))*stride*px,p=center+shift;
         vec4 old=vec4(lum(src(p-a)),lum(src(p+a)),lum(src(p-b)),lum(src(p+b)));
         float delta=dot(abs(goal-old),vec4(.25))+.002*float(i*i+j*j);
         if(delta<cost){flow=shift;cost=delta;}
       }
       return src(uv+7.*k.z*flow);`,
      'Yağız Aksoy describes transferring motion between pictures with optical flow. This version estimates a coarse backwards displacement by comparing four brightness samples for nine candidate offsets per block. A small preference for short moves holds uniform regions steady. The view and time step are fixed in this study.',
      'Reduce Carry distance to zero. Bring it up slowly and change Search step while watching one tower edge. Notice when a neighboring tile chooses an entirely different patch.',
      'Inspect the candidate with the lowest average absolute difference. Confirm each block shares a displacement, zero carry restores the first image and ambiguous textures do not imply reliable motion.']
  ],[
    ['line-slip','screen-tear','Band jumps or a frame swap?','Change the cut height and see whether the second area reveals a genuinely different angle.'],
    ['screen-tear','field-weave','One seam or many teeth?','Trace the same moving edge across a single refresh cut and across alternating fields.'],
    ['field-weave','field-bob','Comb teeth or repeated rows?','Keep the line height matched. Compare the number of distinct poses inside a single paused picture.'],
    ['pixel-sort','motion-transfer','Brightness order or movement?','Compare the shape and direction of the displaced colors on the shadowed side of the tower.']
  ],temporal);
  const moment=(n,v,t,view)=>({
    eye:0,plane:1,time:(t+n*v[0]*.03)%12,
    view:[view[0]+n*(v[1]-50)*.004,...view.slice(1)]
  });
  for(const s of styles.slice(start))s.secondView=(v,t,view)=>moment(1,s.id==='motion-transfer'?[42,62]:v,t,view);
  const triple=styles.length;
  addArtStudies('Pictures across time',sources,[
    ['trichrome','Sequential trichrome','loc motion',
      'Each color channel captures a different instant. A still tower can keep its normal colors while moving sails split into red, green and blue silhouettes.',
      'Start with Camera step centered and look at the water and birds. Nudge the camera and watch even the stationary coast acquire colored outlines.',
      'The colors are channels of digital renders. Historical filtered negatives have their own sensitivity and alignment issues. Three poses can overlap in misleading colors.',
      'Take three evenly spaced captures for red, green and blue. Preserve the framing unless testing misregistration. Check stationary objects recover their color and isolate the moving edges.',
      [['Time gap',63,'Increase the interval between consecutive color captures to three seconds.'],['Camera step',50,'Keep the camera centered at 50 or offset each capture by a small angle.'],['Filter leakage',19,'Mix some of the middle capture into the outer channels.']],
      `vec3 middle=laterA(uv);
       return mix(vec3(c.r,middle.g,lastA(uv).b),middle,k.z);`,
      'The Library of Congress explains how Prokudin-Gorskii recorded a scene through three color filters and how movement complicates reconstruction. The order here is a teaching choice. Each channel comes from a distinct moment. Leakage is a digital mix toward the middle capture.',
      'Pause at the default camera. Lower Filter leakage and vary Time gap. Compare with Displaced color channels, where the edge separation can appear even on a still subject.',
      'Compare the three output channels to their respective source instants at zero leakage. Set both offsets to zero and verify the full RGB picture is recovered.'],
    ['motion-sequence','Motion study triptych','seq',
      'Three separate pictures preserve where a moving object was at three times. A repeated background gives you a ruler for judging what moved and by how much.',
      'Read left to right, using the tower as a reference. Pick one moving detail and compare its distance from the same fixed landmark in every frame.',
      'A few instants can miss events between them. A moving camera makes displacement harder to interpret. Closer crops remove reference points.',
      'Place three equal-interval captures side by side. Keep the horizon, scale and crop matched. Verify the movement against a fixed background landmark and inspect what the sampling interval conceals.',
      timeFields(['Crop',15,'Enlarge the same view in all three windows.'],50),
      `int i=int(min(2.,floor(3.*uv.x)));
       vec2 p=vec2(uv.x-(float(i)+.5)/3.,uv.y-.5);
       vec2 u=p*(2.37-1.08*k.z)+vec2(.625,.5);
       vec3 face=i==0?src(u):(i==1?laterA(u):lastA(u));
       float cut=max(abs(p.x)-.158,abs(p.y)-.211);
       return mix(face,#ece6d8+fiberA(q)*.061,smoothstep(-.001,.001,cut));`,
      'Muybridge’s motion studies separated actions into successive images. These three frames sample the same animated scene at fixed intervals around its loop. Camera step can deliberately break the fixed background reference. The frame and paper treatment are illustrative.',
      'Set Camera step to 50. Increase Time gap until a moving detail changes position clearly. Add a camera step, then try to measure that same movement again.',
      'Check all three views use the same crop and scale. With both offsets neutral, inspect three identical frames. Then restore the time step and verify chronological order through a loop wrap.'],
    ['echo-decay','Fading time echoes','echo',
      'Successively fainter copies give a moving detail a direction. The spacing between them describes the time interval and the speed of the motion.',
      'Count the copies of a bright rail and find the strongest one. Lower Trail length until only the last capture remains.',
      'Three discrete samples can turn fast motion into separate ghosts. The apparent direction becomes ambiguous when all copies have the same weight.',
      'Composite three timed captures with decreasing weights for older samples. Keep still areas at their original brightness and verify the newest pose dominates until the weights match.',
      timeFields(['Trail length',77,'Fade older samples more slowly. At the top all three contribute equally.']),
      `vec3 old=textureLod(frame,uv,0.).rgb,middle=textureLod(artOther,uv,0.).rgb,newest=textureLod(artThird,uv,0.).rgb;
       return srgbTime((newest+k.z*middle+k.z*k.z*old)/(1.+k.z+k.z*k.z));`,
      'Adobe’s Echo effect combines images from different times with an adjustable decay. This study normalizes a three-term geometric sequence in linear light. A stationary region therefore keeps its brightness, even as the earlier poses grow stronger.',
      'Center Camera step to isolate the moving water. Compare equal weights with a shorter trail, then add a small camera step to let the entire scene leave an echo.',
      'Measure the successive weight ratios and confirm all weights sum to one. Verify a stationary patch remains unchanged and zero trail displays the latest capture alone.'],
    ['time-map','Time displacement map','echo',
      'A gray map can choose a different moment for every point in the picture. Neighboring bands can belong to different poses even when the image stays aligned with the frame.',
      'Follow the tower up through the horizontal waves. Change the number of cycles and inspect how many times the tower returns to its first pose.',
      'Time is sampled only three times. Intermediate moments blend nearby captures and can leave ghosts where the motion is large. An actual sequence permits many more source times.',
      'Remap local time with a grayscale wave over three equally spaced frames. Keep the original framing and verify black selects the first sample, middle gray the second and white the third.',
      timeFields(['Cycles',40,'Fit more complete waves across the height of the picture.']),
      `float t=1.-cos(uv.y*tauA*(1.+round(11.*k.z))+.5*tauA*artTime/6.);
       vec3 b=textureLod(artOther,uv,0.).rgb;
       vec3 a=t<1.?textureLod(frame,uv,0.).rgb:textureLod(artThird,uv,0.).rgb;
       return srgbTime(mix(b,a,abs(t-1.)));`,
      'Time Displacement in After Effects uses brightness to index time. Here a moving cosine generates a continuous map from the first to the third render. Linear-light interpolation makes intermediate values visible without inventing motion vectors.',
      'Pause to hold the map fixed. Set Time gap to zero, leave a small Camera step, then increase Cycles. Compare with Scanline displacement and inspect where the changing view reveals new edges.',
      'Probe the minimum, midpoint and maximum of the wave against the three captures. Confirm intermediate values blend the adjacent pair and identical inputs remain unchanged.']
  ],[
    ['rgb-slip','trichrome','Color offset or time offset?','With a fixed camera, inspect stationary objects first and the moving water second.'],
    ['motion-sequence','echo-decay','Separate moments or faded copies?','Compare the positions of the same three poses in the panel sequence and in the overlay.'],
    ['echo-decay','time-map','Do the times mix everywhere?','Look at the same vertical line. Compare a constant blend across the picture with a blend that depends on the height.']
  ],temporal);
  for(const s of styles.slice(triple)){
    s.secondView=(v,t,view)=>moment(1,v,t,view);
    s.thirdView=(v,t,view)=>moment(2,v,t,view);
  }
  // A true 8 × 8 orthonormal transform. Split each matrix into four mat4
  // quadrants so the compiler can use vector operations throughout.
  const basis=(row,col)=>'mat4('+Array.from({length:16},(_,i)=>{
    const y=row+i%4,x=col+Math.floor(i/4);
    return (x===0?1/Math.sqrt(8):.5*Math.cos(Math.PI*(2*y+1)*x/16)).toFixed(9);
  }).join(',')+')';
  const dct=`
    const mat4 B00=${basis(0,0)},B01=${basis(0,4)},B10=${basis(4,0)},B11=${basis(4,4)};
    vec4 adaptA(vec4 z,float x,float y,vec3 k,int mode){
      vec4 fy=y+vec4(0.,1.,2.,3.);
      vec2 f=round(7.*k.xy);
      if(mode==0)return x==f.x?z*(1.-step(.5,abs(fy-f.y))):vec4(0.);
      if(mode==1)return x<=f.x?z*step(fy,vec4(f.y)):vec4(0.);
      if(k.x==0.)return z;
      vec4 interval=.24*k.x*k.x*(1.+8.*k.y*(x+fy)/14.);
      return round(z/interval)*interval;
    }
    vec3 cosineA(vec2 q,vec3 k,int mode){
      float size=mode==3?3.:1.+round(k.z*5.);
      vec2 center=(floor(q/size)+.5)*size*px;
      vec2 origin=(floor(q/(8.*size))*8.+.5)*size*px;
      mat4 A,C,D,E;
      for(int i=0;i<4;i++)for(int j=0;j<4;j++){
        vec2 p=origin+vec2(float(i),float(j))*size*px;
        A[i][j]=lum(src(p))-.5;
        C[i][j]=lum(src(p+vec2(4.,0.)*size*px))-.5;
        D[i][j]=lum(src(p+vec2(0.,4.)*size*px))-.5;
        E[i][j]=lum(src(p+4.*size*px))-.5;
      }
      mat4 a=A*B00+C*B10,b=A*B01+C*B11,d=D*B00+E*B10,e=D*B01+E*B11;
      A=transpose(B00)*a+transpose(B10)*d; C=transpose(B00)*b+transpose(B10)*e;
      D=transpose(B01)*a+transpose(B11)*d; E=transpose(B01)*b+transpose(B11)*e;
      for(int i=0;i<4;i++){
        A[i]=adaptA(A[i],float(i),0.,k,mode);C[i]=adaptA(C[i],float(i+4),0.,k,mode);
        D[i]=adaptA(D[i],float(i),4.,k,mode);E[i]=adaptA(E[i],float(i+4),4.,k,mode);
      }
      ivec2 at=ivec2(mod(floor(q/size),8.));
      vec4 x=at.x<4?transpose(B00)[at.x]:transpose(B10)[at.x-4];
      vec4 y=at.y<4?transpose(B00)[at.y]:transpose(B10)[at.y-4];
      vec4 x2=at.x<4?transpose(B01)[at.x]:transpose(B11)[at.x-4];
      vec4 y2=at.y<4?transpose(B01)[at.y]:transpose(B11)[at.y-4];
      float value=dot(y,A*x+C*x2)+dot(y2,D*x+E*x2);
      if(mode==0)return vec3(.5+value*(all(equal(round(7.*k.xy),vec2(0.)))?1.:2.6));
      vec3 original=src(center);
      float delta=.5+value-lum(original);
      if(mode==3)return mix(#e6e2d9,delta>0.?#bf3017:#143e9c,min(1.,abs(delta)*(1.+16.*k.z)));
      return original+delta;
    }
  `;
  const pitch=()=>['Sample pitch',51,'Enlarge each sample from one to six pixels to inspect a whole eight-by-eight block.'];
  const roundFields=last=>[['Rounding step',66,'Increase the interval between possible coefficient values. Zero keeps all coefficients.'],['Fine-detail penalty',72,'Round faster patterns more aggressively than slow ones.'],last];
  addArtStudies('Compression patterns',sources,[
    ['dct-basis','One cosine pattern','dct jpeg',
      'A block of brightness can be rebuilt from stripes and checker patterns. Selecting one pattern shows where the picture needs it and whether its bright half points left or right.',
      'Start with both pattern sliders at zero for the average brightness in each block. Move Horizontal to 14 to see the first sideways variation along the tower.',
      'Most blocks need many patterns together. The display amplifies non-constant terms around neutral gray. A gray patch means that particular pattern contributes very little.',
      'Show one weighted cosine basis per eight-by-eight brightness block. Keep the source samples fixed. Verify the constant term gives block means and a uniform block has no other terms.',
      [['Horizontal',14,'Choose zero to seven half cycles across each block.'],['Vertical',0,'Choose zero to seven half cycles up each block.'],pitch()],
      'return cosineA(q,k,0);',
      'The discrete cosine transform, or DCT, measures the contribution of each of 64 patterns. The constant term is called DC. The other terms describe variations around it. This shader computes all coefficients of each block, retains the selected pair of frequencies and reconstructs its signed contribution.',
      'Pause and increase Sample pitch. Compare Horizontal 14 and Vertical 0 with Horizontal 0 and Vertical 14. Look for opposite edge orientations. Then try the two together.',
      'Compare the DC reconstruction with each block’s arithmetic mean. A constant test block should stay neutral for all 63 varying patterns.'],
    ['dct-cutoff','Frequency cutoff','dct jpeg',
      'Dropping fine patterns smooths the image within each block. A sharp line can pick up thin bands around it because a small set of waves cannot follow an abrupt jump.',
      'Lower only Horizontal detail. Look at vertical edges on the tower, then lower only Vertical detail and study the horizon.',
      'A hard cutoff treats a strong edge and faint texture at the same frequency alike. The illustration filters brightness and retains the sampled color differences. A JPEG encoder handles color and quantization separately.',
      'Reconstruct brightness from a rectangular selection of cosine frequencies. Preserve the sample grid and color differences. Test each axis alone and confirm full coverage restores the sampled input.',
      [['Horizontal detail',28,'Keep progressively faster variations across each block.'],['Vertical detail',58,'Keep progressively faster variations up each block.'],pitch()],
      'return cosineA(q,k,1);',
      'Each eight-by-eight transform is computed on weighted display RGB. Retaining a rectangle of coefficients is a teaching experiment. The two sliders choose independent cutoffs, including a DC-only limit and a full inverse transform. At a larger pitch the source itself has fewer samples.',
      'Set Sample pitch to zero and both detail sliders to full. Inspect the clean image. Then reduce one slider at a time while watching the rail and the roofline.',
      'With pitch at minimum and both detail controls full, check reconstruction to within a single display code. At zero detail, compare brightness within a block before channel clipping.'],
    ['dct-quantize','JPEG-style quantization','jpeg dct codec block',
      'Rounding the strengths of repeated patterns makes many weak details disappear. Different blocks can then disagree at their edges, leaving square seams and ripples around a fine line.',
      'Watch the pale sky and railing together. Change the rounding interval first, then increase the extra cost of fine detail and compare which edges survive.',
      'This is a live transform and reconstruction with an illustrative weighting curve. It omits color subsampling, entropy coding and file output. The settings cannot predict a JPEG file size or quality number.',
      'Round the brightness coefficients in eight-by-eight blocks. Keep source colors, sample grid and camera fixed. Compare seams in the sky and ripples near the railing with the unrounded reconstruction.',
      roundFields(pitch()),
      'return cosineA(q,k,2);',
      'Baseline JPEG uses a quantization table to divide and round coefficients. Here each interval grows with the sum of its horizontal and vertical frequency indices. The coarsening is performed before the inverse transform, which can retain a strong pattern even when weaker patterns disappear.',
      'Set Sample pitch to zero, then reduce Rounding step to zero. Increase it slowly and compare against Frequency cutoff. Look for isolated surviving texture where a hard cutoff removed everything.',
      'Verify zero rounding recovers the sampled image. Inspect one retained coefficient against the chosen step and check the reconstruction along shared block boundaries.'],
    ['dct-error','Signed compression error','dct block',
      'Small errors become easy to locate when you separate areas that became brighter from those that became darker. A row of alternating signs can reveal a faint ripple near a strong edge.',
      'Blue means the reconstructed brightness is lower and red means it is higher. Pale areas changed little. Follow both sides of the dark rail and the blocks in the smooth sky.',
      'A large display gain makes tiny errors look dramatic. This diagnostic compares brightness before final RGB clipping. Its false colors alone cannot predict whether a viewer will notice a defect.',
      'Visualize reconstructed brightness minus the sampled reference on a centered diverging scale. Preserve both inputs. Confirm zero rounding gives a neutral field and label the sign of each error.',
      roundFields(['Error gain',49,'Amplify differences in the display while leaving the transform untouched.']),
      'return cosineA(q,k,3);',
      'The reference and reconstruction use the same three-pixel sample pitch. Subtracting them cancels the shared sampling loss and isolates the effect of rounding. Opposite signs on either side of an edge can be hard to see in an unsigned magnitude image.',
      'Set Rounding step to zero to find the neutral color. Restore it and compare with JPEG-style quantization at a Sample pitch of 40. Change only Error gain.',
      'Confirm equal brightness maps to the midpoint and equal positive and negative errors get opposite colors. Verify the error gain has no effect on reconstructed coefficients.']
  ],[
    ['dct-basis','dct-cutoff','One pattern or many?','Compare the isolated variation across a block with its reconstruction from a range of frequencies.'],
    ['dct-cutoff','dct-quantize','Omit patterns or round them?','Inspect roof and railing details at a matching pitch. Which strong high-frequency marks are still present?'],
    ['dct-quantize','dct-error','Where did the brightness change?','Match Sample pitch to 40 for the three-pixel grid. Compare the bright and dark sides of the same block edge.'],
    ['chroma-420','dct-quantize','Color loss or brightness loss?','Compare the color boundaries at the red stripe with the fine dark railing against the sky.']
  ],dct);
})();
