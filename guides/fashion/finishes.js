// Inside and outside views separate hardware, stitching and shaping.
(() => {
  'use strict';
  const {tools,series}=window.guide.atelier;
  const standards=['NMSU · Construction standards','https://pubs.nmsu.edu/_c/C214/index.html'];
  const fasteners=['NMSU · Fasteners made easy','https://pubs.nmsu.edu/_c/C232/index.html'];
  const shirt=['Oklahoma State Extension · Button samples (PDF)','https://4h.okstate.edu/projects/design-and-construction/site-files/files/curriculum-and-patterns/2023-sample-technique-cards-a.pdf#page=3'];
  series({
    group:'Fastener anatomy',question:'Which jacket closures can disappear when the front is shut?',selector:'Fastener',
    controls:['Number of stations/2 5','Hardware scale/65 125 5/%','Opening/Closed,Open'],defaults:[4,100,1],
    links:[fasteners,shirt,standards],heading:'Look under the overlapping edge',
    evidence:'Sew-through and shank buttons attach differently to the underlap. Both still need an opening on the outer flap. A press stud joins a ball and socket. A hook catches a loop. A gripping strip works over an area. The drawing turns the inside fittings toward you when open and enlarges one fastening on the right.',
    experiment:'Close the same row of fasteners. Look for holes in the button face, a thread loop below the disk or a completely hidden fastening. Open the flaps and match both parts.',
    check:'Inspect closed and open views from both sides. Match the two halves at every station and check the clearance for the actual fabric layers.',
    rows:[
      ['sew-through','Sew-through button','Thread crosses visible holes in the disk. Its exposed path can add a small graphic detail to a row of buttons.','Pulling the button tight against thick cloth can leave too little room for the second layer.','Look at the thread bridge on the front and beneath the disk.','Use sew-through buttons on the same jacket front. Preserve overlap. Check the visible thread holes and clearance for the buttonhole layer.'],
      ['shank-button','Shank button','An eye on the back holds the thread, leaving the face unpierced. It also raises the button above the cloth.','The wrong shank depth can leave a button hanging loose or pinch the overlap.','Find the eye below the unbroken disk.','Replace the front buttons with a smooth-faced shank type. Preserve the row spacing. Show the concealed eye and check the overlap fits underneath.'],
      ['press-stud','Press stud','A small projecting stud seats in a matching socket. Both can hide between the flaps of a placket.','The two parts must align. A strained opening can pull apart or pucker around the fasteners.','Follow the rounded projection into its socket on the right.','Hide matching sew-on snaps beneath the existing flap. Keep station positions. Check stud-to-socket alignment and a clean closed exterior.','snap fastener popper'],
      ['hook-eye','Hook and eye','A bent hook catches an eye. The two shapes resist pulling apart in the direction across the opening.','A visible gap can appear when the hook sits too far back. The orientation matters when the edges slide.','Check which way the open tip faces the eye.','Fasten the same concealed flap with small hooks and eyes. Preserve spacing. Check the bend catches the receiving loop without hardware showing outside.'],
      ['hook-loop','Hook-and-loop tape','Small hooks catch a fuzzy mating surface over a patch. The engagement area can tolerate a slight shift in placement.','An exposed patch can catch other textiles. Debris and wear change how well the surfaces grip.','Open the flaps and compare hooked rows with soft loops.','Use paired concealed patches of hook-and-loop tape. Keep the outside silhouette. Verify the patch overlap and the two different open surfaces.','self gripping fastener']
    ],
    render(k,s,[mode,count,size,open]){
      const {head,foot,ink,gold,rust,paper,box,oval,line,path,gradient}=k;
      const {at,panel,textile,metal,stitch,cap}=tools(k);
      head(s.title,'Center front · enlarged fastening');
      panel(20,65,363,321);panel(400,65,300,321,ink);
      const left=open?171:236,right=open?232:177;
      box(right,79,369-right,293,textile(right,369-right,2),3,ink);
      box(36,79,left-36,293,textile(36,left-36),3,ink);
      stitch([[left-9,82],[left-9,369]],'#8ed0b7');
      if(open)stitch([[right+9,82],[right+9,369]],'#80a2b9');
      const button=(m)=>{
        oval(0,0,13,13,gradient(-9,-12,9,12,'#ffd989','#ad6737','#f2c469'),ink,1.8);
        oval(0,0,9,9,null,'#7c5527',1.2);
        if(m===0){
          for(const y of [-3,3]){
            for(const x of [-3,3])oval(x,y,1.8,1.8,ink);
            line([[-3,y],[3,y]],paper,1.8);
          }
        }
      };
      for(let i=0;i<count;i++){
        const y=114+(223*i)/(count-1);
        if(mode<2){
          at(left-29,y,()=>{
            line([[-16,0],[16,0]],ink,4);line([[-16,-3],[16,-3]],'#94cdc5',1.2);
          },size/100);
          at(open?right+29:left-29,y,()=>button(mode),size/100);
        }else if(open)for(const half of [0,1]){
          at(half?right+29:left-29,y,()=>{
            if(mode===2){
              oval(0,0,13,13,metal(-13,26),ink,1.8);
              oval(0,0,7,7,half?metal(-6,13):ink,ink);
              for(const x of [-9,9])line([[x,-4],[x,4]],'#a56836',2);
            }else if(mode===3){
              path(half?'M10 -9H-10Q-26 0 -10 9H10':'M-11 -7H4Q29 0 4 7H-11',null,paper,3);
              for(const y of [-9,9])oval(half?10:-11,y,3.8,3.8,null,gold,2);
            }else{
              box(-15,-16,30,32,half?'#b7d3c7':'#436876',2);
              for(let j=0;j<20;j++){
                const x=j%4*7-11,z=Math.floor(j/4)*6-12;
                path(`M${x} ${z+2}q0 -8 3 -4${half?'q1 7 -3 4':''}`,null,half?ink:paper,1.1);
              }
            }
          },size/100);
        }
      }
      cap(['Thread bridge','Molded eye','Stud and socket','Receiving eye','Two surfaces'][mode],550,111,270,paper,18);
      at(550,227,()=>{
        if(mode<2){
          box(-95,25,190,17,'#6eb6a4',2);
          box(-58,-43,116,22,gold,9,rust,2);
          if(mode===0){
            for(const x of [-14,14])box(x-4,-44,8,24,ink);
            path('M-16 46L-14 -46H14L16 46Z',null,paper,3);
            for(let y=-13;y<18;y+=5)line([[-15,y],[15,y+2]],'#efbd8a',3);
          }else{
            path('M-17 -21V-8Q0 23 17 -8V-21',null,gold,8);
            for(const d of [-3,3])line([[d-6,43],[d,-7],[d+6,43]],paper,2.5);
          }
        }else if(mode===2){
          box(-95,-74,190,16,'#6eb6a4',2);
          box(-95,58,190,16,'#557b9b',2);
          path('M-64 -58H64V-44H26V-29H14Q48 -43 26 -49H-26Q-48 -43 -14 -29H-26V-44H-64Z',metal(-64,128),paper,1.6);
          box(-62,44,124,14,metal(-62,124),2);box(-12,23,24,27,metal(-12,24),2);
          oval(0,20,20,12,metal(-20,40),paper);
        }else if(mode===3){
          path('M70 -29H23Q-32 0 23 29H70',null,'#94bfcb',8);
          path('M-82 24H30Q54 0 30 -9L-8 -14',null,gold,9);
          for(const [x,y] of [[-80,24],[69,-29],[69,29]])oval(x,y,10,10,null,paper,4);
        }else{
          box(-90,-59,180,15,'#6eb6a4');box(-90,44,180,15,'#557b9b');
          for(let x=-78;x<80;x+=24){
            path(`M${x} -44v28q0 19 13 14q9 -5 1 -13`,null,gold,4);
            path(`M${x} 44c-20 -51 28 -58 12 0`,null,paper,4);
          }
        }
      },.75+size/350);
      cap(mode===3?'Plan detail':'Section detail',550,347,250,'#a5e0d1');
      foot(open?'Unfastened · fittings shown':'Fastened · outside view',count+' stations');
    }
  });

  series({
    group:'Zipper installation',question:'How can the same seam show two rows of stitching or hide the zip entirely?',
    selector:'Installation',controls:['Opening/0 90 2/%','Stitch length/3 11/ px','Cutaway/Outer face,Under the fabric'],defaults:[26,6,0],
    links:[['Oregon State · Centered and lapped zippers (PDF)','https://extension.oregonstate.edu/sites/extd8/files/documents/4-h320-35.pdf#page=1'],
      ['University of Kentucky · Zipper applications (PDF)','https://publications.mgcafe.uky.edu/sites/publications.ca.uky.edu/files/fcs2842.pdf#page=5'],
      ['Seamwork · Invisible zippers','https://www.seamwork.com/sewing-tutorials/sewing-an-invisible-zipper']],
    heading:'Identify the attachment from the outside',
    evidence:'Centered and lapped applications cover an ordinary zipper with two balanced folds or one overlapping fold. An invisible zipper turns its coils to the inside. In the front view, the cutaway reveals concealed tape. The detail on the right always shows attachment stitches, including the hidden ones. The slider follows a schematic opening.',
    experiment:'Close the zipper. Compare the number of visible stitch rows to the right of the opening. Then reveal the tape and compare where the edges meet.',
    check:'Inspect both sides with the slider open and closed. Follow the tape to its seam allowances, verify the intended visible rows and check slider clearance.',
    rows:[
      ['center-zip','Centered zipper','Two matching folded edges meet over the teeth. Parallel stitch rows can frame the join symmetrically.','Unequal fold depths can show the tape or move the meeting line away from center.','Close the zip and compare the distances from the middle to both topstitch rows.','Center a zipper beneath equal folds. Keep the opening length. Check the mirrored outer stitch rows and the hidden teeth when closed.'],
      ['lapped-zip','Lapped zipper','One flap extends over the teeth. A dominant topstitch row to one side shows which panel forms the cover.','A short lap can expose teeth. A thick folded layer may obstruct the slider.','Find the flap reaching across the gold teeth in the section.','Cover the same zip with a single overlapping flap. Preserve the opening. Verify coverage, offset topstitching and slider clearance.'],
      ['invisible-zip','Invisible zipper','Inward-facing coils let the edges meet with no outside topstitching. A small pull remains visible.','Stitching into the coil can jam the zipper. A mismatched seam still reveals the opening.','Set opening to zero. Switch to the cutaway to find the hidden rows.','Use an invisible zipper in the existing seam. Match the surface across it and check that only the pull can be seen when closed.']
    ],
    render(k,s,[mode,open,pitch,cut]){
      const {c,head,foot,path,box,line,oval,ink,gold,paper,teal}=k;
      const {at,stitch,cap,textile,metal,panel}=tools(k);
      head(s.title,'Opening and closed section');
      const stop=93+open*2.7;
      panel(24,62,379,323,ink);panel(424,62,273,323,'#e1ece6');
      at(216,0,()=>{
        c.save();c.beginPath();c.rect(-172,87,344,273);c.clip();
        for(const side of [-1,1]){
          at(0,0,()=>{
            const W=(stop-93)*.4,edge=(mode===1?-16*side:0)+(cut?35:0);
            const course=(w)=>[[W+w,87],[w,stop],[w,360]];
            line(course(20),'#c69755',35);
            const teeth=course(5);line(teeth,ink,12);
            stitch(teeth,gold,9,4);
            const d=`M${W+edge} 87L${edge} ${stop}V360H169V87Z`;
            path(d,textile(0,170,mode===2?2:0),ink,1.4);
            if(!cut&&mode!==2&&(mode!==1||side===1))stitch(course(mode===1?34:27),paper,2,pitch);
          },side,1);
        }
        c.restore();
        box(-11,stop-7,22,25,metal(-11,22),4,ink);box(-6,stop,12,28,gold,3,ink);
        oval(0,stop+6,3,3,ink);
      });
      cap('Closed section',560,98,237);
      for(const sign of [-1,1])at(560,221,()=>{
        line([[10,0],[90,0]],'#9a6834',8);
        oval(10,mode===2?6:-5,8,8,gold,ink,1.6);
        const fold=mode===1?-sign*25:mode===2?3:2;
        line([[114,-28],[fold,-28],[fold,-15],[76,-15]],teal,7);
        const x=mode===1?(sign===1?48:31):mode===2?19:45;
        stitch([[x,13],[x,mode===2||mode===1&&sign===-1?-18:-37]],ink,3,pitch);
      },sign,1);
      const rows=2-mode;
      cap('Outside topstitch rows',560,312,236);
      cap(String(rows),560,350,236,teal,26);
      foot(cut?'Cutaway · tape revealed':'Closed portion below slider',open+'% open');
    }
  });

  series({
    group:'Finishing an opening',question:'Is the strip inside a neckline part of the garment or a separate piece?',
    selector:'Facing',controls:['Depth/16 42/ px','Front width/102 145/ px','Layer/Outside,Turned inside'],defaults:[30,122,1],
    links:[['NMSU · Shaped, extended and bias facings','https://pubs.nmsu.edu/_c/C233/index.html'],
      ['Sewing.org · Cutting bias strips (PDF)','https://www.sewing.org/files/guidelines/9_230_making_bias_and_bias_binding.pdf'],standards],
    heading:'Finish the raw edge on the inside',
    evidence:'A shaped facing is cut to follow an edge. An extended facing folds back from the garment itself. A bias strip can bend around a curve. This study compares a neckline with a straight front opening, where a simple folded extension works. Amber shows the facing on the inside. Dashed lines indicate where two layers meet.',
    experiment:'Switch between outside and inside. Look for an extra pattern piece on the left before checking how far the gold facing extends into the body on the right.',
    check:'Trace the raw edge and the inner edge. Check that the selected facing follows the opening smoothly and stays inside without pulling.',
    rows:[
      ['shaped-facing','Shaped facing','A separate piece follows the neckline curve from the start. Turning it inside hides the seam and the cut edge.','A mismatched curve can buckle. Interfacing and trimming affect how the seam turns.','Compare the amber curve above the pattern with the inner neckline.','Finish the curved neck with a shaped facing. Retain the neck opening. Compare the two stitch lines and check for rolling at the edge.'],
      ['extended-facing','Extended facing','A straight opening can use extra width cut in one with the front panel. Folding the extension back avoids a joining seam along that fold.','An extension that folds cleanly on a straight line cannot simply turn a deep curved neckline the same way.','Look at the dashed vertical fold separating the extension from the panel.','Add an integral facing at the straight front opening. Preserve the center-front line. Check that the fold encloses the extension on the inside.'],
      ['bias-facing','Bias facing','A narrow strip cut diagonally can turn around a curve. Rolling it fully inside leaves a clean edge.','Pulling the strip too much can distort the opening. A wide strip may struggle on a tight curve.','Notice the diagonal grain marks on the straight strip and the curved path after turning.','Turn a narrow bias facing completely inside the neckline. Maintain the opening shape. Check the outside for any visible band or pulling.']
    ],
    render(k,s,[mode,depth,w,inside]){
      const {head,foot,ink,box,path,line,teal,paper,gold,c,rust}=k;
      const {at,panel,titles,cap,stitch,textile,clip}=tools(k);
      head(s.title,'Facing shown in amber');
      titles('Before turning',inside?'Inside of the garment':'Outside of the garment');
      panel(20,94,330,286);panel(367,94,333,286,'#e1ece6');
      const n=w*.45,d=depth;
      const band=`M${-n} 0 Q0 105 ${n} 0 L${n+d*.65} ${d*.65} Q0 ${106+d*1.52} ${-n-d*.65} ${d*.65} Z`;
      const body=`M${-n} 0 Q0 105 ${n} 0 L${w} 33 V162 H${-w} V33 Z`;
      const hatch=(x,y,W,H)=>{
        for(let i=0;i<W+H;i+=10)line([[x+i,y],[x+i-H,y+H]],'#966427',1.8);
      };
      if(mode===1){
        at(117,134,()=>{
          box(0,0,w,190,textile(0,w),2,ink);
          box(-d,0,d,190,gold,1,ink);stitch([[0,0],[0,190]],paper,2);
        });
        at(476,134,()=>{
          box(0,0,w,190,textile(0,w),2,ink);
          if(inside){box(0,0,d,190,gold,1,ink);stitch([[d-6,5],[d-6,185]],rust)}
        });
      }else{
        at(185,112,()=>{
          if(mode===0)path(band,gold,ink,1.6);
          else{
            c.save();box(-w,21,w*2,d,gold,2,ink);c.clip();hatch(-w,21,w*2,d);c.restore();
          }
          at(0,97,()=>path(body.replace('V162','V123'),textile(-w,2*w),ink,1.7));
        });
        at(534,150,()=>{
          path(body,textile(-w,2*w),ink,1.7);
          if(inside){
            clip(body,()=>{
              path(band,gold,ink,1.6);
              if(mode===2)clip(band,()=>hatch(-w,0,w*2,110));
              c.setLineDash([5,4]);
              path(`M${-n} 7 Q0 112 ${n} 7`,null,rust,2);
              c.setLineDash([]);
            });
          }
        });
      }
      cap(['Cut to shape','One piece with fold','Strip cut on bias'][mode],185,362,297);
      cap(inside?'Facing lies inside':'Facing hidden',534,362,301);
      foot('Facing depth  '+depth+' px',mode===1?'Straight opening':'Curved opening');
    }
  });

  series({
    group:'Hand hemming',question:'How can the stitches holding a hem almost disappear?',start:'blind-hem',
    selector:'Stitch',controls:['Stitch spacing/22 48/ px','Length of bite/2 10/ px/Exaggerated length caught on the outer cloth.','View/As sewn,Reveal thread'],defaults:[34,5,1],
    links:[['NMSU · Hand stitches for hemming','https://pubs.nmsu.edu/_c/C314/'],standards],
    heading:'Catch only a little of the outer layer',
    evidence:'New Mexico State Extension distinguishes visible flat hemming on the inside from concealed work between layers. Catch stitches can bridge the edge with crossed threads. A blind stitch alternates between small bites in the two layers. The detail here exaggerates those bites to show why they can mark the face. The narrow stitch line below shows what might print through.',
    experiment:'Switch to the sewn view and compare the thread crossing the edge. Increase the bite. Follow the corresponding marks on the face below.',
    check:'Compare inside thread paths and outside visibility under grazing light. Check that the hem stays in position with no pulling or puckering.',
    rows:[
      ['slant-hem','Slanted hemming','Diagonal spans cross a bound hem edge on the inside. Each small bite in the body holds one end of a span.','A long loose span can snag. Pulling it tight can create a visible diagonal mark outside.','Trace each short diagonal from the garment to the binding.','Hold a bound hem with slanted hand stitches. Keep the hem depth. Check that only small, evenly spaced bites reach the garment face.'],
      ['vertical-hem','Vertical hemming','The bridging stitches run straight across the bound edge. The thread travels to the next position within the layers.','A straight row on the inside can still leave dots on the outside if each stitch catches too much cloth.','Compare the vertical spans with the hidden diagonal travel.','Secure the bound edge with vertical stitches. Keep the same pitch. Check that the thread advances inside the layers.'],
      ['catch-stitch','Catch stitch','Small backward bites linked by angled spans make a crossing pattern. The spans can accommodate some movement.','Pulling the crossings tight removes give. Loose crossings over the edge can catch on other items.','Find the short bites running back under the crossed threads.','Use a catch stitch across the inside hem edge. Preserve the hem depth. Check the crossed spans, short backward bites and freedom to move.'],
      ['blind-hem','Blind hand hem','Most of the thread travels between layers. Short alternating bites leave little of the securing thread exposed.','A thick bite or excessive tension can still produce a line of dimples on the face.','Switch to As sewn to hide the thread under the fold.','Conceal the hand stitches between the hem and garment. Keep the depth. Compare both sides for visible thread and small dimples.']
    ],
    render(k,s,[mode,pitch,bite,reveal]){
      const {head,foot,word,box,ink,paper,teal,gold,c,line}=k;
      const {at,stitch,textile}=tools(k);
      head(s.title,'Enlarged thread path');
      word('Inside',42,82,17,ink,650);
      word('Outer face',42,301,17,ink,650);
      c.save();box(40,100,640,162,textile(40,640,2),7);c.clip();
      box(40,175,640,90,'#25746d');box(40,175,640,19,'#317c79');
      line([[40,175],[680,175]],paper,2);
      const N=Math.ceil(650/pitch);
      for(let j=0;j<N;j++)at(53+j*pitch,0,()=>{
        const x=mode===0?pitch*.6:mode===2?pitch*.5:mode===3?pitch*.5:0;
        const y=mode===3?190:155,bot=mode===3?225:205;
        const p=[0,y],q=[x,bot],r=[pitch,y];
        if(mode===2){
          line([p,q],gold,2.4);line([[x-bite,bot],[pitch+bite,y]],gold,2.4);
          line([[x-bite,bot],q],reveal?paper:ink,2.3);
        }else{
          if(mode!==3)line([p,q],gold,2.5);
          else if(reveal)stitch([p,q],paper,2.2);
          if(reveal)stitch([q,r],paper,2.1);
        }
        if(mode!==3||reveal)line([[0,y],[bite,y]],reveal?'#fbe5b9':'#203d49',3.3);
      });
      c.restore();
      c.save();box(40,313,640,63,textile(40,640,2),7);c.clip();
      for(let j=0;j<N;j++){
        const x=53+j*pitch;line([[x,345],[x+bite,345]],'#ecc680',2);
      }
      c.restore();
      foot(reveal?'Concealed thread highlighted':'Stitches visible on the inside','Outer bite  '+bite+' px');
    }
  });

  const tailoring=['Norton & Townsend · Suit anatomy','https://www.nortonandtownsend.co.uk/the-language-of-tailoring-guide-to-suit-terminology/'];
  const lapels=['Savile Row Company · Notch, peak and shawl','https://savilerowcustom.com/blogs/news/the-tailor-s-guide-to-suit-lapels-styles-history-how-to-choose-the-right-one'];
  const buttons=['Enzo Custom · Reading a double-breasted button layout','https://info.enzocustom.com/double-breasted-suit'];
  const jacket=(k,mode,width,roll,highlight=false,fasten=null)=>{
    const {at,each,textile,rivet,stitch}=tools(k),{ink,path,line,paper,gold,box,oval}=k;
    const silk=mode===2?'#223747':'#356282';
    path('M-34 25Q0 -8 34 25L63 69L35 208H-35L-63 69Z','#f9f6e8',ink,2);
    path('M-13 34H13L8 51L17 159L0 175L-17 159L-8 51Z','#bb5e3d',ink,1.8);
    each(()=>{
      path('M24 13L99 41Q121 60 128 147L141 272L100 281L79 134L11 56Z',textile(0,141,2),ink,1.8);
      path('M28 17L96 42Q75 134 87 189L100 278Q32 295 8 268L0 253V181Z',textile(0,96,2),ink,1.4);
      path('M0 43L30 15L37 33L16 62Z','#f9f6e8',ink,1);
    });
    const overlap=fasten?.overlap||0;
    if(overlap){
      // A broad straight lower front with the outer edge offset toward the right.
      path(`M-71 140L${overlap} ${roll-18}V280H-78Z`,textile(-76,166,2));
      line([[overlap,roll-18],[overlap,280]],ink,1.8);
    }
    const focus=highlight?gold:silk;
    each(()=>{
      const x=35+width;
      const d=[
        `M0 ${roll} L${x} 76 L${x-23} 62 L${x-4} 52 L26 8 L16 36Z`,
        `M0 ${roll} L${x+7} 39 L${x-18} 57 L${x-9} 43 L26 8 L16 36Z`,
        `M0 ${roll} C${x+7} ${roll*.62} ${x+2} 38 26 8 L16 36Z`
      ][mode];
      path(d,focus,ink,1.8);
      if(mode!==2)line([[x-(mode?18:23),mode?57:62],[21,47]],ink,1.7);
      if(highlight)line([[16,36],[0,roll]],'#a74729',2.4);
      path('M45 218L92 211V223L44 231Z','#456d85',ink,1.6);
    });
    if(!fasten){
      rivet(0,roll+10,5);rivet(0,roll+54,5);
    }else{
      const {rows,both,positions,show}=fasten;
      rows.forEach((y,i)=>{
        const x=both?overlap-12:0;
        if(both)rivet(-x,y,6);
        rivet(x,y,6);
        if(show&&positions.includes(i)){
          oval(x,y,10,10,null,gold,2.5);
          line([[x+7,y],[x+17,y]],gold,2.5);
        }
      });
    }
  };
  series({
    group:'Lapel profiles',question:'How do I give a suit a sharp point or a smooth dinner-jacket collar?',selector:'Profile',
    controls:['Lapel reach/22 54/ px','Roll endpoint/137 210/ px/Position below the back neck.'],defaults:[37,165],
    links:[tailoring,lapels],heading:'Check the junction of collar and lapel',
    evidence:'The gorge is the seam where a lapel joins the collar. A notch opens an angle there. A peak extends above it. A shawl outline carries a continuous curve around the neck. These drawings use one single-breasted coat to separate the collar shape from the fastening arrangement.',
    experiment:'Match reach and height, then compare the three outer edges at the collar. Move the endpoint down to see the shirt opening change without moving the shoulder.',
    check:'Inspect the shape at the collar junction and the roll toward the fastening. Keep the requested shoulder width, overlap and fabric behavior.',
    rows:[
      ['notch-lapel','Notch lapel','A small inward V interrupts the jacket edge where collar and lapel approach each other.','If the indent is too shallow, it can disappear at the intended viewing size.','Find the inward cut between the two amber points.','Add notched lapels to the same coat. Retain the closure height. Verify the small V on either side at final size.'],
      ['peak-lapel','Peak lapel','The lapel tip points up and out beyond the collar junction, carrying the eye toward the shoulder.','A wide peak can crowd the breast pocket. A double-breasted closure is a separate choice.','Compare the height of the tip with the end of the collar seam.','Use upward peak lapels on the same single-breasted coat. Keep the shoulder line. Check that the lapel tips rise beyond the collar junction.'],
      ['shawl-lapel','Shawl lapel','A sweeping unbroken curve links the neck and the front roll, removing the angular step in the outline.','A contrasting fabric can make the edge read like trim. Preserve the folded surface in profile.','Follow the amber curve without lifting your eye at the collar.','Shape a continuous shawl lapel. Keep the fastening and neckline. Check that no pointed tip or notch interrupts the outer curve.']
    ],
    render(k,s,[mode,width,roll]){
      const {head,foot,ink,gold,line,box,c,word}=k;
      const {at,panel,cap}=tools(k);
      head(s.title,'Same single-breasted jacket');
      panel(20,62,338,326,'#e1ece6');panel(373,62,326,326);
      at(188,82,()=>jacket(k,mode,width,roll));
      c.save();box(385,75,302,270,'#d7cdb5',7);c.clip();at(398,84,()=>jacket(k,mode,width,roll,true),2.8);c.restore();
      cap('Collar detail',535,373);
      foot('Lapel reach  '+width+' px','Roll ends at  '+roll+' px');
    }
  });
  series({
    group:'Jacket closures',question:'Why does a jacket with six buttons fasten in only one or two places?',selector:'Button layout',
    controls:['Bottom row/214 249/ px','Row interval/33 49/ px','View/Exterior,Show openings'],defaults:[230,42,1],
    links:[buttons,tailoring,['Matt Spaiser · Buttons, overlap and lapels','https://www.bondsuits.com/variations-double-breasted-jacket-buttons-wrap-lapels-width/']],
    heading:'Count buttons separately from working positions',
    evidence:'A single-breasted front carries one visible column. A double-breasted front overlaps farther and can carry decorative buttons. In the 6 × 2 notation used here, six are visible and two are working front positions. This describes the layout. It does not say how many a wearer must button. Inner anchoring buttons are omitted.',
    experiment:'Compare the two six-button coats with the same row spacing. Turn on Show openings. Look for the active row and where the lapels meet.',
    check:'Count exterior buttons, functional openings and mirrored decorations separately. Check that the chosen front overlap can reach the working positions.',
    rows:[
      ['single-breasted','Single-breasted jacket','A narrow overlap puts the outer button row close to the center line. This sketch uses two working openings in one column.','One column alone does not determine the lapel shape or how many buttons a wearer closes.','Look at the row running down the middle.','Give the jacket a single-breasted front with two working positions. Retain shoulder width. Check the center line and spacing.'],
      ['six-two','Double-breasted 6 × 2','Six visible buttons frame an overlapping front. The two lower rows supply working positions in one column.','Mirrored buttons can look functional from the outside. Show which panel passes over the other.','Check the two amber rings on the right, then count the six faces.','Use a six-button double-breasted front with two working positions. Keep the bottom row fixed. Verify the overlap and decorative mirror column.'],
      ['six-one','Double-breasted 6 × 1','Keeping six buttons but moving the only working position low allows a longer lapel roll and more exposed shirt.','The low fastening can change how the front hangs in motion. Recheck the inside anchor on a constructed garment.','Compare the marked bottom row with the longer opening above it.','Roll the lapels toward a single low working row on a six-button overlapping coat. Keep the row spacing. Check the active opening and longer V.']
    ],
    render(k,s,[mode,last,pitch,show]){
      const {head,foot,ink,word,oval,line,gold,paper,box}=k;
      const {at,panel,rivet,cap}=tools(k);
      const both=mode>0,rows=both?[last-2*pitch,last-pitch,last]:[last-pitch,last];
      const positions=mode===2?[2]:both?[1,2]:[0,1];
      head(s.title,'Exterior and attachment map');
      panel(21,62,339,326,'#e1ece6');panel(376,62,323,326,ink);
      at(188,82,()=>jacket(k,0,38,rows[positions[0]]-16,false,{overlap:both?49:0,both,rows,positions,show}));
      cap(both?'Wide overlap':'Center front',538,107,280,paper,18);
      const left=both?537-58:537;
      box(left-23,128,both?162:46,194,'#3b6272',3);
      rows.forEach((y,i)=>{
        const x=both?595:537,b=315-(249-y)*1.3;
        if(both)rivet(left,b,10);
        rivet(x,b,10);
        if(show&&positions.includes(i)){oval(x,b,17,17,null,gold,3);line([[x+17,b],[x+41,b]],gold,3)}
      });
      cap(show?'Rings show working holes':'Exterior buttons',537,361,292,'#aae5d5');
      foot((both?6:2)+' visible buttons',positions.length+' working '+(mode===2?'position':'positions'));
    }
  });
  series({
    group:'Jacket vents',question:'Where should a jacket open at the back when the wearer sits?',selector:'Rear opening',
    controls:['Skirt depth/76 139/ px/Distance from waist to jacket hem.','Side pull/0 36/ px/Illustrative sideways displacement at the hem.'],defaults:[112,22],
    links:[['Alexandra Wood · Jacket details and vent positions','https://alexandrawoodbespoke.co.uk/blogs/bespoke-made-to-measure-tailoring/11-top-tips-for-a-great-savile-row-suit/'],
      ['Hockerty · Back vents and suit styles','https://www.hockerty.com/en-us/blog/types-of-suits']],
    heading:'Follow a single edge from waist to hem',
    evidence:'A vent is a planned opening in a jacket skirt. One center vent splits the rear hem. Two side vents free a central panel. The diagram shows one possible response to a sideways pull, with overlap simplified so you can locate the slits. Fabric stretch and actual sitting clearance need a fitting.',
    experiment:'Set side pull to zero and trace the seams. Increase it in equal steps for all three cuts. Count the gaps and see what stays over the seat.',
    check:'Inspect the jacket from behind at rest, walking and sitting. Follow both sides of each opening and check that they overlap again when released.',
    rows:[
      ['ventless','Ventless back','An uninterrupted hem links the two sides. With no slit to open, motion has to come from ease, deformation or a lifting hem.','A smooth standing line says little about reaching into a pocket or sitting down.','Look for the unbroken edge over the seat when the sides move.','Use a continuous jacket back without vents. Keep the waist fixed. Check hem lift and clearance in a seated pose.'],
      ['center-vent','Center vent','A single slit extends up the middle of the jacket skirt. Its two sides can separate below the fixed end.','If the vent gaps at rest, the wearer may need more room or a different balance.','Find where the back seam separates into two edges.','Add one overlapping center-back vent. Keep waist and hem level. Verify the two edges open under movement and settle closed at rest.'],
      ['side-vents','Side vents','An opening on either side leaves a center panel over the seat while the side panels move independently.','A flat illustration cannot guarantee both overlaps stay closed. Check the garment from an oblique angle.','Watch the panel between the two gaps as the outer edges move.','Free the side panels with paired vents. Retain the center-back length. Compare coverage of the seat during a step and at rest.']
    ],
    render(k,s,[mode,depth,pull]){
      const {head,foot,ink,box,path,line,teal}=k;
      const {at,each,panel,cap,textile,stitch}=tools(k);
      head(s.title,'Back elevation · illustrated pull');
      for(const [x,p,label] of [[184,0,'At rest'],[536,pull,'Under movement']]){
        panel(x-164,59,327,334,x<300?'#e1ece6':'#eee6d4');
        cap(label,x,87);
        at(x,99,()=>{
          path('M-82 256V161H82V256Z','#b97c58');
          const y=128+depth;
          each(()=>{
            path('M0 1L83 23Q103 32 118 92L137 194L109 205L76 109L74 129H0Z',textile(-4,122,2),ink,1.5);
            path('M0 4L29 3L48 17L0 23Z','#375775',ink,1.5);
            const lower=[
              `M0 54 H67 Q70 105 74 128L${89+p} ${y-p*.6} Q60 ${y+5} 0 ${y}Z`,
              `M0 54H67Q70 105 74 128L${89+p} ${y-3}L${p*.8} ${y}L0 148Z`,
              `M0 54H67Q70 105 74 128L${89+p} ${y-3}L${47+p} ${y}L44 148L47 ${y}H0Z`
            ][mode];
            path(lower,textile(-4,90+p,2),ink,1.6);
            const d=mode===1?0:44;
            if(mode)line([[d,148],[d+8,148]],'#f7ce79',2.5);
            if(mode===2)line([[44,148],[47,y-2]],'#f7ce79',1.8);
            if(mode===1)line([[0,148],[p*.8,y]],'#f7ce79',1.8);
          });
          line([[0,20],[0,mode===1?148:y]],ink,1.5);
        });
      }
      foot(['Continuous hem','Center split','Free center panel'][mode],'Side pull  '+pull+' px');
    }
  });
})();
