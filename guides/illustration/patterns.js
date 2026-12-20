// Asymmetric fish used to distinguish translation, reflection and rotation.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,muted,ivory,blue,orange,fish}=g.illustrator;
  function paint(k,x,y,angle,m,reflected=false){
    const {c,path,oval,ink,gold,rust,teal}=k;
    within(c,x,y,()=>{
      path(fish[1],orange,ink,3);path(fish[2],orange,ink,3);
      path(fish[0],'#65b4ae',ink,3.8);
      c.save();c.clip(new Path2D(fish[0]));
      path('M60 -33Q27 0 62 32H120V-40Z','#ffcf80');
      path('M-54 9L-101 53V-62L-54 -12Z','#f3ae5e');
      c.restore();
      for(const [i,d] of fish.entries()){
        if(i<3)continue;
        path(d,i===4?ivory:i===5?ink:null,i>9?ivory:ink,i>9?2.8:3);
      }
    },angle,m,reflected?-m:m);
  }
  g.illustrator.coloredFish=paint;
  function center(mode,i,j,p){
    return [360+p*(i+(mode===1&&(j%2)!==0?.5:0)),226+p*.76*(j+(mode===2&&(i%2)!==0?.5:0))];
  }
  g.illustrator.tileCenter=center;
  const tile=['Adobe · Tile types and offsets','https://helpx.adobe.com/illustrator/desktop/paint-and-fill/create-and-edit-patterns/edit-patterns.html'];
  const repeat=['Adobe · Repeat patterns','https://helpx.adobe.com/illustrator/desktop/paint-and-fill/create-and-edit-patterns/repeat-patterns-overview.html'];
  series({
    group:'Pattern layout',question:'How can I hide the straight columns in my repeating pattern?',
    controls:['Tile width/84 195 3/ units','Motif size/48 95/%','Motif angle/-36 36 2/°','Tile borders/Off,On'],defaults:[141,81,-6,0],
    links:[tile,repeat],
    heading:'Watch where the neighboring tile starts',
    evidence:'The same fish is translated on a rectangular grid. Half offsets shift alternate rows by half a tile width or alternate columns by half a tile height. The borders show tile bounds, not clipping masks. A mark may cross a boundary and overlap a neighbor. For a self-contained rectangular repeat, include both phases of the offset.',
    experiment:'Enable Tile borders and track the center of the top fin. Switch between row and column offsets. Increase the motif size and tilt the fish until adjacent tiles compete.',
    rows:[
      ['grid-repeat','Grid repeat','Moving the same motif by one tile along either axis creates straight rows and columns. A watery scatter can quickly look orderly.',
       'One prominent gap can become a visible stripe across the entire pattern.',
       'Follow the fish eyes along a single straight vertical.',
       'Build a seamless rectangular repeat from the existing motif. Preserve its orientation and set equal spacing within each row.',
       'Repeat a tile at least three times in each direction. Check both seam crossings and long channels of empty space.'],
      ['offset-rows','Half-offset rows','Shifting every other row sideways moves the eyes out of alignment in neighboring rows. The columns return two rows later.',
       'The offset can replace vertical channels with overly strong diagonals.',
       'Start at the central fish. Its nearest neighbors above sit half a column to either side.',
       'Stagger neighboring rows by half a tile width. Preserve the motif size and vertical spacing.',
       'Verify the rectangular repeat includes two row phases. Compare the diagonal gaps after tiling several copies.'],
      ['offset-columns','Half-drop columns','Dropping alternate columns by half a tile height breaks the horizontal alignment without rotating the motif.',
       'Exporting just one column loses the second phase and breaks the intended repeat.',
       'Compare the eyes in three consecutive columns.',
       'Create a half-drop repeat using alternating columns. Keep the motif, width and vertical pitch fixed.',
       'Check that two column advances restore the original row alignment. Tile the export and inspect its left and right seams.']
    ],
    render(k,s,[mode,p,size,a,borders]){
      const {head,foot,c,box,ink}=k;
      head(s.title,'One tile motif');
      pane(k,20,56,680,338,'#f3e5c9',()=>{
        for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
          const [x,y]=center(mode,i,j,p);
          if(x<20-p||x>700+p||y<56-p||y>394+p)continue;
          paint(k,x,y,a*deg,size*p/20500);
          if(borders)box(x-p/2,y-.38*p,p,p*.76,null,0,'#506c7080');
        }
      });
      foot(['Straight alignment','Shift alternate rows','Drop alternate columns'][mode],'Tile   '+p+' × '+(p*.76).toFixed(1));
    }
  });
  const sym=['University of Washington · Wallpaper symmetries (PDF)','https://sites.math.washington.edu/~mathcircle/circle/archive/2024-25/files/25sp-week24.pdf#page=6'];
  series({
    group:'Transforming a motif',question:'How do I mirror a design without accidentally turning it upside down?',
    controls:['Repeat distance/120 205 5/ units','Motif tilt/-32 32 2/°','Row separation/106 208 2/ units','Axis guides/Off,On'],defaults:[165,-8,158,1],
    links:[sym,repeat,['Krita · Mirror axes','https://docs.krita.org/en/user_manual/mirror_tools.html']],
    heading:'Follow a single detail through the transformation',
    evidence:'A translation preserves orientation. Reflection reverses handedness. A half-turn rotates the motif around a point and preserves handedness. A glide reflection combines a reflection with a shift parallel to its axis. In this example the glide is half the distance between neighbors. The offset is measured after reflection.',
    experiment:'Use the eye and the top fin to identify each operation. Compare their positions on the two sides of the dotted guide. Apply the same glide twice on paper and look for the full repeat distance.',
    rows:[
      ['motif-translation','Translation','Sliding the motif to a second position preserves every direction inside it.',
       'A copied directional feature can create an unintended uniform flow.',
       'Compare the direction of both the nose and the large fin across rows.',
       'Repeat the motif by translation only. Keep its silhouette, size, angle and handedness.',
       'Overlay corresponding copies after undoing the displacement. All landmarks should coincide.'],
      ['motif-reflection','Mirror reflection','A reflection reverses the side of each point relative to the axis. Here the large fin flips across the horizontal guide.',
       'Letters and other asymmetric details reverse as well.',
       'The noses still point right while the eyes move to the opposite side.',
       'Reflect the motif across a horizontal axis while preserving its scale and distance from the axis.',
       'Check that the line between corresponding points crosses the mirror at its midpoint and at a right angle.'],
      ['motif-half-turn','Half-turn symmetry','A rotation of 180 degrees around a point swaps both horizontal and vertical directions. The original handedness survives.',
       'A half-turn can resemble a mirror when the motif is nearly symmetrical.',
       'The nose changes direction as well as the fin.',
       'Rotate each copy through a half-turn about its marked center. Preserve the original scale and curve shapes.',
       'Apply the same half-turn once more. Check that the marks return to their starting positions.'],
      ['glide-reflection','Glide reflection','Mirroring and shifting along the mirror line places the reversed copy between two originals. Paired footprints can repeat this way.',
       'A simple row offset misses the reversal in an asymmetric motif.',
       'The lower eye has flipped and moved sideways by half a repeat.',
       'Make a repeating border by reflecting the motif and sliding it half a repeat along the axis. Preserve motif proportions.',
       'Verify that applying the operation twice moves the motif one full repeat and restores its orientation.']
    ],
    render(k,s,[mode,p,a,h,guide]){
      const {head,foot,c,box,line,oval,ink,teal}=k;
      head(s.title,'Top row is the original');
      pane(k,20,56,680,338,'#f3e5c9',()=>{
        const x=360,y=225,u=.004*Math.min(p,150);
        if(guide){c.setLineDash([6,5]);line([[20,y],[700,y]],teal,1.8);c.setLineDash([])}
        for(let i=-4;i<=4;i++){
          const X=x+i*p,dx=mode===3?p*.5:0;
          paint(k,X,y-h/2,deg*a,u);
          const mirrored=mode===1||mode===3;
          paint(k,X+dx,y+h/2,mode===2?Math.PI+deg*a:deg*(mirrored?-a:a),u,mirrored);
          if(guide){
            if(mode===2)oval(X,y,4.7,4.7,orange,ink,1.6);
            else line([[X,y-5],[X,y+5]],ink,1.6);
            if(mode===3)line([[X,y+11],[X+dx,y+11],[X+dx-7,y+6]],orange,2.1);
          }
        }
      });
      foot(['Slide down','Mirror across the row','Rotate around each dot','Mirror and move right'][mode],'Pitch   '+p);
    }
  });
})();
