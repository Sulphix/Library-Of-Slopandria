// The same asymmetric fish and waves are transferred from plate to paper.
// A second pull uses only what remains in the first pull's ink model.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,ivory,fish,source}=g.illustrator;
  function inkShare(pull,f){
    return f*(1-f)**(pull-1);
  }
  g.illustrator.inkShare=inkShare;
  function plate(mode,w,turn){
    return source(307,268,c=>{
      const r=random(71),navy='#183946';
      if(mode===1){
        c.fillStyle=navy;c.fillRect(0,0,307,268);
        c.globalCompositeOperation='destination-out';
      }
      c.save();c.translate(154,133);c.rotate(turn*deg);
      c.strokeStyle=navy;c.fillStyle=navy;c.lineCap=c.lineJoin='round';
      for(const [i,d] of fish.entries()){
        const p=new Path2D(d);c.lineWidth=(i===0?1:.46)*w;
        c.stroke(p);
        if(mode!==2&&[1,2,4,5].includes(i))c.fill(p);
      }
      for(let j=0;j<12;j++){
        const x=6-r()*48,y=(r()-.53)*30;
        c.lineWidth=.25*w;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+10,y-4);c.stroke();
      }
      c.restore();
      c.strokeStyle=navy;
      for(let i=0;i<4;i++){
        c.lineWidth=w*(.3+.1*i);
        const y=i<2?25+12*i:233+10*(i-2);
        c.stroke(new Path2D('M26 '+y+'q40 -15 85 0 t85 0 t85 0'));
      }
      if(mode!==2)for(let i=0;i<750;i++){
        c.globalAlpha=r()*.29;c.fillRect(r()*307,r()*268,r()*2,r()*2);
      }
    });
  }
  series({
    group:'Single impressions',question:'Why does a second print from the same painted plate look faint?',start:'ghost-impression',
    controls:['Fraction transferred/50 95 5/%','Mark width/2 10/ units','Fish rotation/-20 20 2/°'],defaults:[70,6,-14],
    links:[
      ['MoMA · Monotypes and ghost impressions','https://www.moma.org/collection/terms/monotype'],
      ['Cleveland Museum of Art · Light and dark fields','https://www.clevelandart.org/articles/unique-prints'],
      ['California Society of Printmakers · Trace monotype','https://www.caprintmakers.org/glossary/']
    ],
    heading:'The image can leave the plate with the first sheet',
    evidence:'In a light-field monotype the artist adds image marks. A dark field starts inked and the artist wipes light marks away. Trace monotype picks up ink where pressure is applied through the back of a sheet. A ghost impression uses residual ink. In this simple model a pull transfers a fixed fraction f of the available ink. A second pull transfers f × (1 − f) of the original. This is a teaching assumption, not measured press behavior.',
    experiment:'Set the fraction to 70%. Compare Light field with Ghost impression. The first takes 70% of the starting ink. The second takes 70% of the remaining 30%, or 21% of the original. Follow the eye across the reversal.',
    rows:[
      ['light-field','Light-field monotype','Brush marks added to an otherwise clean plate become the printed darks. Untouched areas remain the color of the sheet.',
       'Expecting a matching edition overlooks the ink removed by each impression.',
       'Dark fins on the plate become dark fins facing the other way on the paper.',
       'Show an additive monotype and its first impression. Preserve the mark positions and reverse the plate on transfer.',
       'Inspect the untouched ground and one asymmetric detail. The paper should stay bare outside the inked areas.'],
      ['dark-field','Dark-field monotype','Removing marks from a fully inked plate produces light drawing in a dark field. The wiped paths carry less ink.',
       'A shallow wipe can leave a residual tone even where the artist intended a clear light.',
       'Follow the pale outline through the dark rectangle on each side.',
       'Build a dark-field monotype by removing selected highlights from the covered plate. Preserve the design and plate dimensions.',
       'Check that cleaned areas show the support, the surrounding field prints dark and the transfer reverses orientation.'],
      ['trace-monotype','Trace monotype','Pressure from a drawing tool on the back of the sheet picks up ink along its path. Filled areas do not appear unless they also receive pressure.',
       'Incidental hand pressure can leave stray traces. The guide shows only the intended lines.',
       'The pressure map on the left contains outlines even where the other methods fill the fins.',
       'Show a trace monotype by transferring only the pressed paths from an inked plate. Preserve line weights and page size.',
       'Inspect the opposite face of the sheet. Check for reversed direction, open interiors and stray marks outside the pressure paths.'],
      ['ghost-impression','Ghost impression','Without re-inking, a second sheet can collect the ink left after the first. A stronger initial transfer can make that second result fainter.',
       'Residual pigment, paper and pressure vary. A ghost need not be a uniformly dim copy.',
       'Raise the transfer fraction. The residual plate and the next impression both lighten.',
       'Show a ghost print from the same unmoved plate without re-inking. Keep the image registration and document the residual ink assumption.',
       'Compare both pulls and the residual plate. Their combined modeled ink must never exceed the starting amount.']
    ],
    render(k,s,[mode,amount,w,a]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const cv=plate(mode,w,a),f=amount/100,share=inkShare(mode===3?2:1,f);
      head(s.title,'Plate and sheet');
      for(const j of [0,1]){
        const x=33+j*347;
        box(x-8,66,323,284,j?'#fdf7e6':'#b9cec9',6);
        c.save();c.globalAlpha=j?share:mode===3?1-f:1;
        c.translate(x+(j?307:0),74);c.scale(j?-1:1,1);
        c.drawImage(cv,0,0,307,268);c.restore();
        word(j?(mode===3?'Second pull':'First pull'):
          ['Paint on plate','Wiped plate','Pressure on the back','Ink after first pull'][mode],x+153,380,16,ink,660,'center');
      }
      foot('Share of original ink',Math.round(share*1000)/10+'% on this sheet');
    }
  });
})();


// This sunbird poster uses three disjoint areas. A reduction state includes
// every region that must survive for a later color. Separate plates do not.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,ivory,fish,source}=g.illustrator;
  function sunbird(){
    const a=source(300,256,c=>{
      const color=n=>'rgb('+Array(3).fill(85*n).join(',')+')';
      const draw=(d,n)=>{c.fillStyle=color(n);c.fill(new Path2D(d))};
      const circle=(x,y,r,n)=>{
        c.fillStyle=color(n);c.beginPath();c.arc(x,y,r,0,tau);c.fill();
      };
      c.fillStyle=color(0);c.fillRect(0,0,300,256);
      circle(132,127,112,1);
      draw('M12 194 Q59 142 122 165 T280 170 L254 221 Q173 243 108 213 Q62 195 12 211Z',2);
      draw('M48 186Q115 92 152 94Q195 24 249 88 L292 97 L247 110Q209 207 98 179L16 231Z',3);
      draw('M227 88 Q172 49 151 132Q148 172 123 177Q211 196 240 109Z',2);
      draw('M54 174 Q107 98 167 105Q173 155 54 174Z',0);
      draw('M68 163Q125 103 154 119Q127 145 68 163Z',1);
      draw('M159 122 L109 166Q147 166 171 122Z',3);
      draw('M124 169L123 215H149L132 208L135 169Z M174 170 L174 211H199L183 205V170Z',3);
      circle(213,85,11,0);circle(217,85,6,3);
      draw('M12 214H281L270 224H22Z',3);
      draw('M52 97Q33 40 77 30Q83 68 52 97Z',2);
    });
    const data=a.getContext('2d').getImageData(0,0,600,512).data;
    const map=new Uint8Array(600*512);
    for(let i=0;i<map.length;i++)map[i]=Math.round(data[i*4]/85);
    return map;
  }
  let levels;
  const survives=(mode,pass,region)=>mode===0?region>=pass:region===pass;
  g.illustrator.survives=survives;
  function block(mode,pass){
    levels??=sunbird();
    const [r,g,b]=[[237,175,65],[195,72,48],[17,69,76]][pass-1];
    return source(300,256,c=>{
      const img=c.createImageData(600,512),d=img.data;
      for(let i=0;i<levels.length;i++){
        if(survives(mode,pass,levels[i])){
          d[i*4]=r;d[i*4+1]=g;d[i*4+2]=b;d[i*4+3]=255;
        }
      }
      c.putImageData(img,0,0);
    });
  }
  series({
    group:'Color printing plans',question:'How can one block print several colors when the image keeps changing?',
    controls:['Pass/Yellow,Rust,Teal','Ink opacity/35 100 5/%','This pass shift/-12 12/ units'],defaults:[1,90,0],
    links:[
      ['MoMA · Reduction block state proofs and cumulative impressions (PDF)','https://assets.moma.org/documents/moma_catalogue_400_300063095.pdf#page=3'],
      ['Printmakers’ Network · Multiple blocks','https://www.printmakersnetwork.org/woodcut/'],
      ['National Galleries of Scotland · Relief reversal','https://www.nationalgalleries.org/art-and-artists/glossary-terms/relief-printmaking'],
      ['Cornell University Library · Pochoir','https://exhibits.library.cornell.edu/vintage-vision/about/the-pochoir-process']
    ],
    heading:'Separate the printing surface from the cumulative proof',
    evidence:'In a reduction print, each new cut permanently removes part of the one relief block. An edition needs every sheet printed before cutting again. A separate block can be revisited. Pochoir places color through stencils from the front. Here each separate surface covers a single color region, while the reduction block preserves areas required for darker passes. Ordinary screen opacity approximates ink layers. Stencil bridges and physical registration tools are omitted.',
    experiment:'At full opacity and zero shift, step from yellow to teal. Compare which parts of the bird appear in the first two passes. Lower opacity to reveal earlier impressions, then shift the current pass. Which method can expose the bare support?',
    rows:[
      ['reduction-print','Reduction print','The same block loses printing area between passes. Earlier colors survive where later cuts prevent new ink from reaching the sheet.',
       'Once removed, an earlier state cannot be reprinted from this block. A ruined sheet may be impossible to replace.',
       'Step through all passes. The area on the left can only shrink.',
       'Plan a three-stage reduction print. Preserve the final color separations and show which material remains at each stage.',
       'Check that every later printing area is contained in the preceding one. Show the separate states and their cumulative proof.'],
      ['separate-blocks','Separate color blocks','Each color has its own printing surface. Correcting one block need not change another.',
       'Adjacent disjoint blocks leave bare gaps if their registration drifts. Other workflows deliberately overlap the color areas.',
       'Compare the isolated yellow areas with the larger first reduction state.',
       'Separate the artwork into independently reusable relief blocks. Keep the final layout and a shared registration reference.',
       'Print the separations together and in isolation. Introduce a small offset to inspect exposed gaps and overprinting.'],
      ['pochoir','Pochoir','Separate stencils guide color onto the front of the sheet. The applied mark keeps the orientation of the opening.',
       'A floating interior island needs a bridge, an extra stencil or another way to hold it. The simplified color masks leave that planning to the maker.',
       'Compare which way the beak faces in the last stencil and print.',
       'Prepare a pochoir color study with a stencil for each tone. Preserve the design orientation and show a plan for unsupported islands.',
       'Align the masks with the finished sheet. Verify that every cutout stays supported and that the image was not accidentally reversed.']
    ],
    render(k,s,[mode,stage,opacity,dx]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      const n=stage+1;
      head(s.title,'Original sunbird poster');
      box(21,62,326,282,mode===2?'#aab4ae':'#d8b27f',5);
      box(373,62,326,282,ivory,5);
      for(let i=1;i<=n;i++){
        const cv=block(mode,i);
        if(i===n){
          c.save();
          if(mode===2){
            const mask=source(300,256,ctx=>{
              ctx.drawImage(cv,0,0,300,256);
              ctx.globalCompositeOperation='source-in';ctx.fillStyle=ivory;
              ctx.fillRect(0,0,300,256);
            });
            c.drawImage(mask,34,75,300,256);
          }else{
            c.translate(334,75);c.scale(-1,1);c.drawImage(cv,0,0,300,256);
          }
          c.restore();
        }
        c.save();c.globalAlpha=opacity/100;
        c.drawImage(cv,386+(i===n?dx:0),75,300,256);c.restore();
      }
      word(['Remaining relief','Current block','Stencil openings'][mode],184,374,16,ink,650,'center');
      word('Cumulative proof',536,374,16,ink,650,'center');
      foot('Pass   '+n+' of 3',mode===2?'Front application':'Reversed in printing');
    }
  });
})();


// Texture as a source of marks. A mathematical ridge field stands in for
// raised string and card, never a downloaded photograph.
(() => {
  const g=window.guide;
  const {deg,tau,mix,random,within,pane,series,ivory,source}=g.illustrator;
  function ground(x,y){
    // Raised spiral cord, diagonal strips and an asymmetric ring.
    const d=Math.hypot(x+42,y-16),a=Math.atan2(y-16,x+42);
    const cord=d<86?Math.max(0,Math.cos(d*.52-a))**2:0;
    const ring=Math.max(0,1-Math.abs(Math.hypot(x-70,y+40)-38)/6);
    const bars=x-y>25&&x+y>50?Math.max(0,Math.cos((x+.48*y)*.43))*Math.min(1,(x+y-50)/12):0;
    return Math.max(cord,ring,bars);
  }
  function textures(mode,turn,q,p){
    const W=600,H=552,r=random(654);
    return source(300,276,c=>{
      const img=c.createImageData(W,H),v=img.data;
      const bottom=[[182,135,90],[246,234,203],[52,92,98],[248,236,205]][mode];
      const top=[[246,222,174],[39,44,42],[240,164,92],[50,64,78]][mode];
      for(let j=0;j<H;j++)for(let i=0;i<W;i++){
        const a=i/2-150,b=j/2-138,x=(a*Math.cos(turn)+b*Math.sin(turn))/q;
        const y=(-a*Math.sin(turn)+b*Math.cos(turn))/q;
        const h=ground(x,y);
        const grit=(r()-.5)*.24;
        const brush=.82+.17*Math.cos(j*.81+i*.34);
        let shade;
        if(!mode){
          const nx=ground(x-1,y)-ground(x+1,y),ny=ground(x,y-1)-ground(x,y+1);
          shade=.24+h*.43+(nx+ny)*.38;
        }else if(mode===1)shade=brush*Math.max(0,(h+.12)*p+grit*.9);
        else if(mode===2)shade=Math.max(0,(h+.08)*p*1.35+grit*.38);
        else shade=h>.75-.51*p+grit?p*.95+grit*.2:0;
        const at=(j*W+i)*4;
        for(let l=0;l<3;l++)v[at+l]=mix(bottom[l],top[l],Math.min(1,shade))+grit*32;
        v[at+3]=255;
      }
      c.putImageData(img,0,0);
    });
  }
  series({
    group:'Borrowed textures',question:'How can the same ridges produce a dark rubbing or a pale scraped pattern?',
    controls:['Surface rotation/-45 45 5/°','Texture scale/70 125 5/%','Contact/25 100 5/%'],defaults:[10,100,80],
    links:[
      ['MoMA · Frottage','https://www.moma.org/collection/terms/frottage'],
      ['National Galleries of Scotland · Grattage','https://www.nationalgalleries.org/art-and-artists/glossary-terms/grattage'],
      ['California Society of Printmakers · Collagraph plates','https://www.caprintmakers.org/glossary/']
    ],
    heading:'Track one raised loop across three processes',
    evidence:'In frottage a rubbing deposits a drawing medium above raised features. Grattage scrapes wet paint from a surface with texture underneath. A collagraph builds the plate from attached materials. The one shown here is inked as relief and reversed on transfer. Collagraphs can also be wiped as intaglio. Contact, scraping and ink pickup use different simplified responses to the same simulated ridges.',
    experiment:'Find the ring at the upper right of the relief sample. Compare its orientation and lightness in the other panel. Rotate the source and increase contact. Which process reverses its position?',
    rows:[
      ['frottage','Frottage','A sheet laid over a textured object catches more rubbing material on its raised parts. The drawing keeps the original orientation.',
       'Strong pressure or a very soft tool can also reach the valleys, lowering the contrast.',
       'Follow the dark spiral on the right and compare it with the raised cord.',
       'Create a graphite rubbing from an original embossed pattern. Keep its orientation and vary deposits over the raised features.',
       'Check that the dominant marks coincide with the ridges and that the rubbing direction remains visible across them.'],
      ['grattage','Grattage','Scraping a wet top layer laid over texture removes more paint along the ridges. A different color shows through.',
       'A single scrape cannot reproduce every small recess. The result depends on paint thickness and the supporting surface.',
       'The high spiral reveals orange beneath teal instead of adding a dark line.',
       'Scrape a contrasting top layer to expose the underpaint over raised features. Preserve the underlying pattern orientation.',
       'Compare the exposed areas with the relief. Check that the reveal follows high spots and leaves surrounding paint intact.'],
      ['relief-collagraph','Relief collagraph','Raised material attached to a plate can carry ink. Pressing a sheet against the plate reverses the arrangement on the print.',
       'Materials of unequal height may print unevenly. An intaglio treatment would collect ink differently.',
       'Locate the ring. It switches sides compared with the textured plate.',
       'Design a collagraph plate from raised strips and cord. Keep the materials legible and show the reversed relief impression.',
       'Mirror the print back over the source. Check the ring, spiral and stripe directions and inspect gaps between the ridges.']
    ],
    render(k,s,[mode,rotation,scale,p]){
      const {head,foot,c,box,word,line,oval,teal,ink}=k;
      head(s.title,'Simulated cord and card');
      for(const j of [0,1]){
        const x=34+j*352;
        const sample=textures(j?mode+1:0,rotation*deg,scale/100,p/100);
        c.save();c.translate(x,65);
        if(mode===2&&j){c.translate(300,0);c.scale(-1,1)}
        c.drawImage(sample,0,0,300,276);c.restore();
        word(j?['Rubbing','Exposed underpaint','Relief impression'][mode]:'Raised pattern',x+150,375,17,ink,660,'center');
      }
      foot('Contact   '+p+'%',mode===2?'Reversed':'Same orientation');
    }
  });
})();
