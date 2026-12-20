// A row of hand-drawn boats isolates one pictorial cue at a time.
(() => {
  const g=window.guide;
  const {mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  function sail(k,x,y,scale,fade,flag){
    const {c,box,path,oval,line,ink,teal}=k;
    within(c,x,y,()=>{
      const dye=[orange,'#478e89','#c59342','#d5755a','#596488'][flag%5];
      // Mix the surfaces toward a light sky without making the hull transparent.
      function haze(hex){
        return 'rgb('+[0,1,2].map((i)=>Math.round(mix(parseInt(hex.slice(1+i*2,3+i*2),16),[230,230,210][i],fade))).join(',')+')';
      }
      const edge=haze(ink);
      oval(0,7,69,6,haze('#659595'));
      line([[-10,-14],[-10,-119]],edge,3.8);
      path('M-10 -119 l32 5 -32 10 Z',haze(dye),edge,1);
      path('M-4 -99 Q29 -66 57 -28 L-4 -26Z',haze(ivory),edge,1.9);
      path('M-4 -78 Q18 -56 32 -39 L-4 -39Z',haze(dye));
      path('M-17 -88 L-59 -24 L-17 -30Z',haze('#ffdb98'),edge,2);
      box(-37,-28,50,16,haze(dye),3,edge,2);
      for(const x of [-27,-14,-1])oval(x,-20,3.5,3.5,edge);
      path('M-64 -16 Q-9 -10 67 -21 L47 0 L-45 0Z',edge,edge,2);
      line([[-49,-10],[50,-11]],haze(dye),3.7);
    },0,scale);
  }
  g.illustrator.sail=sail;
  series({
    group:'Pictorial depth',question:'How can I suggest distance without drawing a vanishing point?',
    selector:'Depth cue',
    controls:['Strength/0 100 5/%','Boats/3 5','Horizon guides/Off,On'],defaults:[80,4,0],
    links:[
      ['Hanover College · Examples of monocular cues','https://psych.hanover.edu/presentations/ati/depth/monocexamples.html'],
      ['University of Illinois · Texture gradients','https://msl.cs.uiuc.edu/vr/node159.html'],
      ['BYU–Idaho · Atmospheric perspective','https://courses.byui.edu/art110_new/art110/week01/basic.html'],
      ['Getty · Reading landscape depth','https://www.getty.edu/education/for_teachers/curricula/landscapes/lesson04.html']
    ],
    heading:'Try one spatial clue without reinforcing the others',
    evidence:'Similar objects can suggest distance through mutual obstruction, relative size or contact height on a common plane. Aerial perspective can reduce contrast, while repeated marks can become smaller and closer together toward the horizon. Here only one cue varies at a time. The resulting contradictions help diagnose a flat picture. This is a set of drawing exercises rather than a camera simulation.',
    experiment:'Set Strength to zero and pin the scene. Increase it and compare the sails, the contact marks and the water. Enable the guides. Which versions establish only an order, and which might also suggest distance?',
    rows:[
      ['interposition','Interposition','When one boat hides a piece of another, the continuous edge usually reads in front. You can show a depth order with no size change.',
       'Overlap gives little information about the distance between boats. A near-tangent can make the order unclear.',
       'Watch the hull on the left cut across the next boat.',
       'Overlap adjacent silhouettes to clarify which is in front. Preserve their individual sizes and the ground line.',
       'Look for uninterrupted foreground contours at each crossing. Confirm that reversing the order changes the reading.'],
      ['relative-size','Relative size','Repeated objects that seem equal in real life can recede when their drawn sizes decrease.',
       'A smaller vessel may look like a model if its waterline contradicts the scale cue.',
       'Compare the mast heights while checking that all hulls still touch the same row.',
       'Reduce the image size of repeated distant objects. Preserve each object’s proportions and distinct markings.',
       'Compare matching features across near and far copies. Check that the ground-plane positions support the intended depth in the finished scene.'],
      ['relative-height','Height in the picture','For objects on a level surface below eye level, contact points nearer the horizon can imply more distance.',
       'The rule reverses for a surface above the eye. A rising shore also changes the relationship.',
       'Turn on the guides and track the space between each keel and the horizon.',
       'Place repeated objects on a shared horizontal plane. Move distant contacts toward eye level without moving the horizon.',
       'Check that contacts approach the same horizon and that the resulting scale supports the intended distances.'],
      ['aerial-perspective','Aerial perspective','A veil of daylight reduces the contrast between a distant silhouette and its surroundings. Details in the last boat become harder to distinguish.',
       'Dark surroundings, haze color and local lighting can change which way the values shift.',
       'Compare the dark mast against the pale sky from left to right.',
       'Reduce contrast in the distance by mixing local colors toward the atmospheric tone. Keep the foreground accents and object boundaries fixed.',
       'Measure a matched light and dark pair on each depth plane. Check that their separation decreases without making the form transparent.'],
      ['texture-gradient','Texture gradient','Repeated ripples become smaller and closer together toward the horizon. The changing density describes the surface between objects.',
       'A sudden change of mark size can look like a change of material or sea state.',
       'Follow the rows of pale dashes upward. The boats stay the same size.',
       'Compress repeated ground marks smoothly toward the horizon. Keep the material, object layout and lighting fixed.',
       'Compare mark length and spacing in near, middle and far bands. Inspect the smallest version for aliasing.']
    ],
    render(k,s,[mode,strength,count,guides]){
      const {head,foot,c,box,word,line,oval,ink,rust,gradient}=k;
      const t=strength/100, h=172;
      head(s.title,'One spatial cue');
      pane(k,20,56,680,338,gradient(0,60,0,h,'#b5d4ce','#f7e7c6'),()=>{
        oval(596,109,33,33,'#fff6d8');
        box(20,h,680,227,gradient(0,h,0,395,'#b4cebe','#54878c'));
        const r=random(),w=mode===4?t:0;
        for(let j=0;j<15;j++){
          const a=(j+.5)/15, y=h+220*mix(a,a*a,w),u=mix(1,.17+1.24*a,w);
          for(let x=14-17*r();x<704;x+=u*(19+21*r())){
            const length=u*(5+14*r());
            line([[x,y],[x+length,y]],r()>.3?'#fff5dcaa':'#49767d77',1.8*u);
          }
        }
        const gap=mix(533/(count-1),57,mode===0?t:0);
        const first=360-gap*(count-1)*.5;
        for(let i=count-1;i>=0;i--){
          const far=i/(count-1)*t;
          const x=first+i*gap,y=304-(mode===2?106*far:0),scale=mode===1?1-.69*far:1;
          sail(k,x,y,scale,mode===3?.89*far:0,i);
          if(guides){
            c.setLineDash([6,5]);line([[x,y],[x,h]],rust,1.6);c.setLineDash([]);
            oval(x,y,4.7,4.7,rust,ivory,1.5);
          }
        }
        if(guides){
          line([[20,h],[700,h]],rust,1.4);word('Horizon',37,h-11,16,rust,660);
        }
      });
      foot(['Overlapping edges','Changing mast heights','Waterline approaches horizon','Less contrast to the right','Rows tighten toward horizon'][mode],
        strength?'Strength   '+strength+'%':'Shared starting view');
    }
  });
})();


// A small grayscale original allows the demonstrations to remap the same marks
// and report measured area shares. Values are 8-bit channels, not luminance.
(() => {
  const g=window.guide;
  const {mix,random,within,pane,series,muted,ivory,blue,orange}=g.illustrator;
  function harbor(){
    const a=document.createElement('canvas');
    a.width=960;a.height=600;
    const c=a.getContext('2d',{willReadFrequently:true});c.scale(2,2);
    const gray=v=>'rgb('+v+','+v+','+v+')';
    const fade=(a,b,y,h)=>{
      const p=c.createLinearGradient(0,y,0,y+h);
      p.addColorStop(0,gray(a));p.addColorStop(1,gray(b));return p;
    };
    const rect=(x,y,w,h,t)=>{c.fillStyle=typeof t==='number'?gray(t):t;c.fillRect(x,y,w,h)};
    const path=(p,t)=>{c.fillStyle=typeof t==='number'?gray(t):t;c.fill(new Path2D(p))};
    const dot=(x,y,a,b,t)=>{c.fillStyle=gray(t);c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
    const {tau}=g.illustrator;
    rect(0,0,480,300,fade(96,248,0,171));
    dot(342,104,50,50,246);
    for(const [x,y] of [[37,45],[166,75],[390,58]]){
      for(const [i,n] of [1,3,2,1.3].entries())dot(x+i*21,y-n*4,17+n*5,n*6,211);
      rect(x-20,y,110,5,199);
    }
    path('M0 139L85 118 186 149 238 122 355 167 440 124 480 143V197H0Z',174);
    path('M0 141Q69 155 206 168L289 144 385 168 480 150V197H0Z',126);
    rect(0,177,480,123,fade(168,72,177,123));
    const r=random(204);
    for(let i=0;i<270;i++){
      const y=179+r()*118,t=(y-177)/123,x=r()*480;
      rect(x,y,(6+34*r())*(.3+t),.6+1.6*t,Math.abs(x-340)<r()*33+23?224:Math.round(114+r()*85));
    }
    path('M0 184Q91 142 175 159L238 178 280 202 298 228 154 235 39 252 0 263Z',84);
    path('M0 227L39 186 124 164 160 185 190 185 222 205 255 245 116 238 85 298 0 284Z',58);
    path('M100 173L119 79H154L177 178Z',232);
    path('M100 173L119 79H137L131 176Z',108);
    path('M110 125L113 110H162L166 125Z',69);
    rect(128,149,14,25,48);rect(141,90,7,10,75);
    rect(109,74,55,6,9);rect(116,51,41,23,39);rect(121,54,30,15,243);
    for(let i=0;i<3;i++)rect(128+i*10,54,2,17,75);
    path('M104 52L136 32 169 52Z',43);rect(135,17,3,20,20);
    rect(45,133,56,40,204);path('M28 140L63 112 115 140Z',21);
    rect(52,151,12,22,44);rect(77,148,11,11,86);
    within(c,371,225,()=>{
      path('M-25 -5L22 -8 17 0 -18 0Z',30);rect(-4,-39,2,33,50);
      path('M0 -39L16 -11 0 -9Z',248);path('M-6 -30L-22 -8 -6 -10Z',63);
    });
    path('M0 283L55 267 105 283 130 271 209 285 261 272 317 293 389 253 435 260 480 227V300H0Z',19);
    for(const [x,y,h] of [[432,273,180],[478,255,194],[392,291,127],[24,291,116],[63,302,71]]){
      within(c,x,y,()=>{
        rect(-3,-h,5,h,30);
        for(let i=0;i<5;i++){
          const level=-h+i*h*.13,b=h*(.08+i*.026);
          path('M0 '+level+' L'+b+' '+(level+.24*h)+' h'+(-b*2)+'Z',38);
        }
      });
    }
    return c.getImageData(0,0,a.width,a.height);
  }
  let original;
  function tone(mode,v,cut,range){
    if(mode===0)return v<cut?20:240;
    if(mode===1)return v<cut-34?20:v<cut+34?128:240;
    if(mode===2)return 20+55*Math.max(0,Math.min(4,Math.floor((v+128-cut)*5/256)));
    const lo=mode===3?255-range:mode===4?0:(255-range)/2;
    return Math.round(lo+v*range/255);
  }
  g.illustrator.tone=tone;
  function picture(k,s,mode,cut,range,width){
    original??=harbor();
    const out=document.createElement('canvas');
    out.width=original.width;out.height=original.height;
    const c=out.getContext('2d'),img=c.createImageData(out.width,out.height),d=img.data;
    const {head,foot,word,box,ink,line,teal}=k;
    const histogram=new Uint32Array(16),mapping=Array.from({length:256},(_,i)=>tone(mode,i,cut,range));
    let brightest=0,darkest=255;
    for(let i=0;i<d.length;i+=4){
      const v=mapping[original.data[i]];
      brightest=Math.max(brightest,v);darkest=Math.min(darkest,v);
      d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
      histogram[v>>4]++;
    }
    c.putImageData(img,0,0);
    head(s.title,'One harbor thumbnail');
    box(16,54,515,337,ivory,7);
    k.c.drawImage(out,273-width/2,222-width*.3125,width,width*.625);
    const max=Math.max(...histogram);
    word('Image area',623,91,16,ink,640,'center');
    for(let i=0;i<16;i++){
      const height=153*histogram[i]/max;
      box(552+9*i,272-height,8,height,teal);
      box(552+9*i,282,9,24,'rgb('+(i*17)+' '+(i*17)+' '+(i*17)+')');
    }
    line([[551,273],[696,273]],ink,1.2);
    word('0',552,328,14,ink,600);word('255',696,328,14,ink,600,'right');
    word('16 bins',623,366,16,muted,550,'center');
    foot('Darkest  '+darkest+'     Lightest  '+brightest,'Preview width   '+width);
  }
  const value=['Palomar College · Value patterns','https://pressbooks.palomar.edu/art102/chapter/value/'];
  const keys=['Grand Valley State · Grouping similar values','https://faculty.gvsu.edu/KEISTERD/design_principles_art/value_structure.html'];
  series({
    group:'Thumbnail values',question:'Which shapes will survive when I shrink a drawing for a card?',
    controls:['Tonal center/80 178 2','Preview width/150 500 10/ units'],defaults:[132,420],
    links:[value,keys,['Palomar College · Thumbnail studies','https://pressbooks.palomar.edu/art102/chapter/drawing-concepts/']],
    heading:'Make the pattern visible before rendering detail',
    evidence:'Similar tones can group across disconnected surfaces. This example sorts the grayscale original into two, three or five values using an adjustable center. The bars count pixels within 16 equal ranges from black to white before display resizing. Antialiasing can introduce intermediate screen shades.',
    experiment:'Set preview width to 150. Count the shapes still separable around the tower. Change the tonal center and spot the moment the sail or distant ridge disappears. Repeat with another value budget.',
    rows:[
      ['two-value','Two-value study','A single cutoff merges light and dark shapes into broad masses. Interruptions in a silhouette stand out quickly.',
       'Two adjacent surfaces on the same side of the cutoff become indistinguishable.',
       'Move the cutoff past the background ridge and watch its boundary vanish.',
       'Reduce the image to a light and a dark mass before rendering. Keep the essential silhouettes and overall composition.',
       'Check a small preview in two flat tones. Confirm that the intended focal shape is still recognizable.'],
      ['three-value','Three-value grouping','A middle tone separates planes that a binary cutoff would merge. It can hold the supporting scenery while highlights stay scarce.',
       'Too broad a midtone band removes useful contrast at the subject.',
       'Compare the water and hills behind the small sail.',
       'Group the scene into dark, middle and light shapes. Preserve the subject’s edge contrast and depth order.',
       'Inspect the three groups separately and together. Verify that the middle group separates the background from the subject.'],
      ['stepped-values','Stepped value study','Breaking a gradient into several flat bands makes changes in value easier to count. The image retains more modeling than a two-tone sketch.',
       'The artificial bands can look like ridges on a surface that should turn smoothly.',
       'Find the bands in the sky and count the occupied bars in the chart.',
       'Use a small stepped value scale for the same scene. Retain the composition and choose the smallest useful number of levels.',
       'Count the levels before resizing. Check that the added steps clarify the form without unwanted bands at final size.']
    ],
    render(k,s,[mode,cut,width]){picture(k,s,mode,cut,255,width)}
  });
  series({
    group:'Value key',question:'How do I keep my whole drawing pale without making the forms disappear?',
    controls:['Tonal span/65 210 5','Preview width/150 500 10/ units'],defaults:[115,440],
    links:[value,keys],
    heading:'Separate the placement of values from their range',
    evidence:'High, middle and low key describe where values cluster. Here an affine remap fits an identical grayscale harbor into a chosen portion of an 8-bit channel. All three arrangements use the same span. A painting can also keep accents outside its predominant range. The chart measures pixels before resizing and normalizes its tallest bar to the chart height.',
    experiment:'Set the same tonal span and pin one key. Compare the three graphs. The occupied region shifts across the scale. Narrow the span and inspect the tower at thumbnail size.',
    rows:[
      ['high-key','High-key drawing','Keeping most values near white lets a darker accent carry weight even without absolute black.',
       'Pale details on pale backgrounds can disappear on a washed-out display.',
       'Look for empty bins near black and examine the foreground trees.',
       'Move the tonal structure toward the light end while retaining relative order and recognizable silhouettes.',
       'Check that most values are light and that the focal edge remains visible on a small, bright preview.'],
      ['low-key','Low-key drawing','A predominantly dark range isolates limited lighter shapes, such as a pale tower in a night scene.',
       'Dark distinctions can merge when shadows print or display too densely.',
       'Watch the empty white end of the graph and the sun behind the ridge.',
       'Build the same composition from predominantly dark values. Preserve the direction of light and reserve a readable focal accent.',
       'Check that most values cluster near black and that near-dark landmarks stay distinct on the target display.'],
      ['middle-key','Middle-key drawing','Centering the range around middle gray leaves space above and below for later accents.',
       'Avoiding both extremes can weaken the separation between a figure and the background.',
       'Compare empty space at both ends of the graph while varying the span.',
       'Place the main masses around middle gray. Keep their brightness order and leave room for light and dark accents.',
       'Check the distribution at both ends of the scale. Verify that the silhouette reads before adding the accents.']
    ],
    render(k,s,[mode,span,width]){picture(k,s,mode+3,128,span,width)}
  });
})();
