// Thread paths drawn at two scales. These show recognizable surface
// structures. A complete stitch sequence is available in the linked records.
(() => {
  'use strict';
  const {tools,series}=window.guide.atelier;
  const {PI}=Math;
  const rsn=(name,id)=>['Royal School of Needlework · '+name,'https://rsnstitchbank.org/stitch/'+id];
  const running=rsn('Running stitch','running-stitch');
  function loom(k,x,y,w,h,fill='#154858'){
    const {box,line,c}=k;
    box(x,y,w,h,fill,8);
    c.save();c.clip();
    for(let i=0;i<w;i+=6)line([[x+i,y],[x+i,y+h]],'#01172433',1.8);
    for(let i=0;i<h;i+=6)line([[x,y+i],[x+w,y+i]],'#d3efe616',1.8);
    c.restore();
  }
  function cord(k,d,w,col='#f4bf72'){
    const {path,c}=k;
    path(d,null,'#10252fc4',w+2);
    path(d,null,col,w);
    c.save();c.translate(-w*.1,-w*.16);
    path(d,null,'#fff4d263',w*.22);c.restore();
  }
  series({
    group:'Embroidered outlines',question:'How do I make a stitched line look like rope instead of little dashes?',start:'stem-stitch',
    selector:'Line stitch',controls:['Stitches per line/8 24','Thread width/3 8/ px','Curve depth/0 60 2/ px'],defaults:[16,6,40],
    links:[running,rsn('Back stitch','back-stitch'),rsn('Stem stitch','stem-stitch'),rsn('Split stitch','split-stitch'),rsn('Chain stitch','chain-stitch'),rsn('Couching','couching-stitch')],
    heading:'Follow the visible thread from one unit to the next',
    evidence:'The Royal School of Needlework distinguishes a line made of separated surface stitches, a solid line worked backward, and overlapping stitches. A stem stitch comes up beside the last length. A split stitch emerges through it. Couching uses another thread across a laid strand. The enlarged lower row shows the surface, with thread thickness exaggerated.',
    experiment:'Set the curve to zero. Switch between stem and split, then inspect the join in the lower row. Restore a deep curve and see which long stitches bridge it.',
    check:'Inspect two adjacent stitches at high magnification. Trace their ends through the curve. Verify the selected join still reads at the final distance.',
    rows:[
      ['running-stitch','Running stitch','The thread alternates above and below the cloth. Regular gaps divide the surface line into dashes.','Long surface spans bridge tight curves. A dashed print lacks the small shadows at each entry.','Look at the gap between each pair of visible lengths.','Draw a curved line in running stitch. Keep the curve and thread weight. Check repeated surface lengths and the gap between them.'],
      ['back-stitch','Backstitch','Each visible length runs back toward the preceding one, closing the gaps into a nearly continuous line.','Overly long stitches flatten curved details into facets. A solid brush stroke hides the joins.','Find where one surface length meets the next end to end.','Use backstitch for a continuous embroidered outline. Preserve the curve. Check the end-to-end joins and shorten stitches at sharp turns.'],
      ['stem-stitch','Stem stitch','New stitches begin beside earlier ones and overlap them. The slight offset makes a twisted, rope-like line.','Changing sides midway can reverse the twist. Too much offset separates the strands.','Watch how one strand lies beside the last one.','Make a rope-like stem stitch outline. Keep the line width and direction. Inspect consistent overlap and the same working side along the curve.'],
      ['split-stitch','Split stitch','The needle comes up through the previous stitch. The split in that length creates a tiny fork around the next strand.','A very fine or tightly twisted thread can make the fork hard to read. A full chain loop is a different structure.','Follow the pale strand entering the middle of its predecessor.','Use split stitch for the detail outline. Retain the stroke route. Check the central entry through the preceding strand at a close view.'],
      ['chain-stitch','Chain stitch','Each loop catches the next. The succession of small open centers makes the line resemble linked chain.','Tight loops can lose their centers. A row of unconnected ovals does not show the catch.','Trace a loop around the neck of the next one.','Make a chain-stitch border on the same curve. Keep thread width fixed. Verify each loop catches the next and the openings remain visible.'],
      ['couching','Couching','A thick laid strand stays on the surface while a thinner thread crosses it at intervals to secure it.','Widely spaced ties can let the laid thread lift or drift around a bend.','Find the thin pale crossings over the continuous gold strand.','Couch a thick decorative cord onto the existing curve. Preserve its route. Check each fastening crosses the cord and spacing tightens around sharp bends.']
    ],
    render(k,s,[mode,count,t,amp]){
      const {head,foot,line,path,c,paper,ink}=k;
      const {at,cap,panel}=tools(k);
      head(s.title,'Full line and enlarged surface');
      loom(k,21,62,678,193);
      panel(21,270,678,121,'#e8dfcb');
      const span=590/count;
      const sample=(n,L,width,Y,wave)=>{
        const point=x=>[65+x*L,Y+wave*Math.sin(2*PI*x/n)];
        const strand=(i,end,draw)=>{
          const a=point(i),b=point(end),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
          at(...a,()=>{c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));draw(l)});
        };
        if(mode===5){
          const pts=Array.from({length:121},(_,i)=>point(n*i/120));line(pts,ink,width+3);line(pts,'#e9ad52',width+1);
        }
        for(let i=0;i<n;i++){
          const end=mode===0?i+.59:(mode===2||mode===3)?Math.min(i+1.85,n):i+1;
          strand(i,end,l=>{
            const w=width;
            if(mode<=1)cord(k,`M0 0H${mode?l:l*.99}`,w);
            else if(mode===2)cord(k,`M0 ${w*.62}L${l} ${-w*.62}`,w);
            else if(mode===3){
              for(const sign of [-1,1])cord(k,`M0 0Q${l*.52} ${sign*w*1.65} ${l} 0`,w*.54);
            }else if(mode===4){
              const d=Math.min(l*.32,2.1*w);
              cord(k,`M0 0C${l*.35} ${-d*1.55} ${l+w} ${-d} ${l+w*.4} 0S${l*.34} ${d*1.5} 0 0`,w*.8);
            }else cord(k,`M${l*.44} ${-w}l${w*.27} ${w*2}`,w*.43,'#9ccca9');
          });
        }
      };
      sample(count,span,t,156,amp);sample(6,98,t*2.35,330,0);
      foot(['Separated lengths','Joined ends','Overlapping strands','Through the thread','Interlocking loops','Cord and securing ties'][mode],count+' units above');
    }
  });

  // Independent seeded sampling allows a stable comparison across densities.
  const roll=i=>{const x=Math.sin(i*978.217+6.41)*78495;return x-Math.floor(x)};
  series({
    group:'Embroidered fillings',question:'How can embroidered petals look smooth, speckled or raised?',selector:'Fill',
    controls:['Motif width/110 230 4/ px','Density/10 36','Thread weight/3 8/ px'],defaults:[186,26,6],
    links:[rsn('Satin stitch','satin-stitch'),rsn('Laid work','laid-work'),rsn('Seeding stitch','seeding-stitch'),rsn('French knot','french-knot'),rsn('Detached chain stitch','detached-chain-stitch')],
    heading:'Keep the shape fixed and change its surface',
    evidence:'Satin stitch repeatedly crosses a shape with close parallel lengths. Laid work can cover the face while leaving short connections on the reverse. Seeding and knots leave discrete marks. A detached chain can form a small petal on its own. Density controls the number of lengths, marks or loops in this sample. Surface shadows are exaggerated for readability.',
    experiment:'Match the shape and weight. Compare satin with laid work. Inspect their return paths on the right, then reduce density and see which fills leave the background visible.',
    check:'Compare a close crop with the intended viewing distance. Verify the selected thread route, the amount of ground visible and whether relief matches the stitch.',
    rows:[
      ['satin-stitch','Satin stitch','Parallel threads lie closely together in one direction. The repeated long faces create a smooth block with a directional sheen.','Long loose spans can snag. This stitched fill is distinct from a satin weave in the ground fabric.','Find the long lengths on both the surface and the reverse.','Fill the same leaf with close satin stitches. Preserve its perimeter. Check that the lengths are parallel and the reverse also crosses the shape.'],
      ['laid-work','Laid work','Alternating long surface stitches shorten the return on the back. Small anchors can hold those long lengths down.','An unanchored span can lift. A polished surface alone cannot distinguish the thread path from satin.','Compare the small returns near the edges on the right with the long lengths on the left.','Use laid work with short return stitches and surface anchors. Keep the leaf outline. Inspect the reverse to verify that decorative thread stays mostly on the face.'],
      ['seeding','Seeding stitch','Scattered small straight stitches tint a region while letting the ground show through. Increasing density changes the apparent value.','Evenly spaced marks can turn into an unintended grid. A large gap may break up a small shape.','Compare a sparse area with a denser setting at the same outline.','Shade the leaf with scattered short seeding stitches. Preserve the background. Adjust density and verify the field stays visibly broken at close range.'],
      ['french-knot','French knot','Individual raised knots make bright dots with small shadows. Groups of them form a textured filling.','Oversized dots merge at high density. A flat painted circle loses the raised center and thread texture.','Look at the curved thread marks and shadow on each raised spot.','Scatter French knots inside the existing leaf. Retain the contour. Check that each knot has a raised surface and that neighboring marks stay distinct.'],
      ['detached-chain','Detached chain','One teardrop loop held by a short anchoring stitch forms a small independent petal. Groups can fill a larger motif.','Connecting every loop to the next would produce a continuous chain. Crowding can conceal the open centers.','Locate the tiny straight tie at the outer tip of each loop.','Use detached chain petals within the same leaf shape. Preserve size. Check for an open center and an independent anchor at the outer end of each loop.','lazy daisy embroidery petals']
    ],
    render(k,s,[mode,width,n,t]){
      const {head,foot,oval,line,c,ink,gold,paper,box,path}=k;
      const {at,cap,panel}=tools(k);
      head(s.title,'One motif · illustrative thread');
      loom(k,20,61,340,330);panel(376,61,324,330,'#e7deca');
      const W=width/2,H=104;
      const point=(i)=>{const a=roll(i*2)*2*PI,r=Math.sqrt(roll(i*2+1))*.93;const y=r*Math.sin(a);return [W*r*Math.cos(a)*Math.sqrt(1-y*y),H*y]};
      const shape=`M0 ${-H}Q${W*2} 0 0 ${H}Q${-W*2} 0 0 ${-H}Z`;
      at(190,221,()=>{
        if(mode<=1){
          const rows=Array.from({length:n},(_,i)=>{const y=-H+2*H*(i+.5)/n;return [W*(1-y*y/H**2),y]});
          rows.forEach(([w,y],i)=>{
            cord(k,`M${-w} ${y}H${w}`,t);
            if(mode===1&&i%3===0)cord(k,`M0 ${y-t*.7}v${1.4*t}`,2.5,'#abd4b8');
          });
          at(348,15,()=>{
            rows.slice(1).forEach(([w,y],i)=>{
              const [last,prev]=rows[i],sign=mode===1&&i%2?-1:1;
              cord(k,`M${sign*last} ${prev}L${mode===1?sign*w:-w} ${y}`,t*.82);
            });
          });
        }else{
          path(shape,null,'#7ca49c',1.5);
          for(let i=0;i<n*(mode===4?1:3);i++){
            const [x,y]=point(i);
            at(x,y,()=>{
              c.rotate(roll(i+101)*PI);
              if(mode===2)cord(k,'M-5 0H6',t*.75);
              if(mode===3){
                oval(2,2,t,t,ink);oval(0,0,t,t,gold,ink);
                path(`M${-t*.65} 0Q0 ${-t} ${t*.45} 0Q0 ${t*.35} 0 0`,null,'#f9dfad',1.7);
              }
              if(mode===4){
                cord(k,`M0 10C-18 -14 18 -14 0 10`,t*.68);cord(k,'M0 -7V-11',t*.62);
              }
            });
          }
          at(348,13,()=>{
            if(mode===2)for(let i=0;i<5;i++)cord(k,`M${-82+i*36} ${i%2?7:-18}l20 17`,t*1.6);
            if(mode===3){
              oval(7,7,t*6,t*6,'#a59274');oval(0,0,t*6,t*6,gold,ink,2.5);
              cord(k,`M${-t*3.6} 0Q0 ${-t*6} ${t*3} 0Q0 ${t*3.5} 0 0`,t*1.65,'#fbdf9c');
            }
            if(mode===4){cord(k,'M0 71C-100 -102 100 -102 0 71',t*2);cord(k,'M0 -56V-80',t*2)}
          });
        }
        if(mode<=1)path(shape,null,'#ffdea4',1.4);
      });
      cap(mode<=1?'Reverse':'Enlarged detail',538,100,277);
      cap(['Long returns','Short edge returns','Scattered dashes','Raised center','Separate loop'][mode],538,366,273);
      foot('Motif width  '+width+' px',mode<=1?n+' surface rows':(n*(mode===4?1:3))+' marks');
    }
  });

  series({
    group:'Looped edges',question:'Why does one embroidered edge look like a comb and another like a solid rim?',
    selector:'Edge stitch',controls:['Long leg/22 74 2/ px','Thread width/3 8/ px','Hem curve/0 60 2/ px'],defaults:[56,6,36],
    links:[rsn('Blanket stitch','blanket-stitch'),rsn('Buttonhole stitch','buttonhole-stitch'),rsn('Long and short blanket stitch','long-and-short-blanket-stitch'),rsn('Single feather stitch','single-feather-stitch')],
    heading:'Follow the loops along the cut edge',
    evidence:'The Royal School of Needlework distinguishes blanket and buttonhole embroidery by the spacing between successive loops. Its variants change the reach or the angle of the long leg. The illustration uses a shared lower edge and enlarged stitches. The hem curve alters the local direction of a leg. It is an appearance study, with simplified turns between loops.',
    experiment:'Set the curve to zero. Switch between the spaced and packed legs. Then increase the curve and watch how neighboring legs follow the edge. Compare two reaches with the thread width held fixed.',
    check:'Trace a short section of the rim. Verify the spacing, direction and length of adjacent legs at the intended viewing scale, including around curves.',
    rows:[
      ['blanket-stitch','Blanket stitch','Each loop catches the next at the edge. Space between legs leaves a row of open L shapes above the continuous rim.','At a narrow viewing scale the open intervals may disappear. The angle needs to turn as the edge curves.','Follow the low line from one upright leg to the next.','Work a blanket stitch along the existing hem. Keep the cloth edge. Check for evenly spaced upright legs connected by an unbroken rim.'],
      ['buttonhole-stitch','Buttonhole stitch','Bringing adjacent looped stitches together covers the edge with closely packed thread. This gives a button opening a distinct raised rim.','The embroidery term describes a stitch. A complete garment buttonhole also requires a shaped and finished opening.','Look at the narrow spaces between the gold lengths.','Draw the cut edge with close buttonhole stitches. Preserve the edge shape. Verify that adjacent legs cover the ground and the rim remains continuous.'],
      ['long-short-blanket','Long and short blanket','Varying the reach of successive legs puts a second rhythm above an even chain of edge loops.','A small difference reads as irregular sewing. Unequal spacing changes a separate part of the rhythm.','Compare the tops of neighboring legs with their even spacing below.','Alternate long and short blanket stitches on the same border. Keep the base spacing. Check the two distinct reaches and even rim.'],
      ['single-feather','Single feather stitch','Slanting the loops to one side produces a one-sided, sweeping border. The diagonal repeats point along the edge.','Alternating sides changes the structure. A vertical leg removes the directional cue.','Check that every long strand leans the same way.','Embroider a single feather line on this border. Preserve thread weight. Verify the loops angle to the same side and the leaning strands follow the curve.']
    ],
    render(k,s,[mode,h,t,curve]){
      const {head,foot,c,ink,line,paper}=k;
      const {at,cap,panel}=tools(k);
      head(s.title,'Hem and enlarged section');
      const width=536,edge=u=>194+curve*(1-(2*u-1)**2);
      const points=Array.from({length:81},(_,i)=>[92+width*i/80,edge(i/80)]);
      const profile=[[30,60],[690,60],[690,194],...points.slice().reverse(),[30,194]];
      c.save();line([...profile,profile[0]],ink,2,'#345467');c.clip();loom(k,28,58,664,203,'#345467');c.restore();
      panel(28,281,664,109,'#eae2cd');
      const count=mode===1?Math.floor(width/t):18;
      function row(count,base,depth,thick){
        for(let i=0;i<count;i++){
          const [x,y]=base(i/count),[ex,ey]=base((i+1)/count);
          const length=(mode===2&&i%2?.54:1)*depth;
          at(x,y,()=>{
            c.rotate(Math.atan2(ey-y,ex-x));
            const delta=Math.hypot(ex-x,ey-y),lean=mode===3?length*.53:0;
            cord(k,'M'+lean+' '+(-length)+'L0 -2Q-1 1 4 0H'+delta,thick);
          });
        }
      }
      row(count,u=>[92+width*u,edge(u)],h,t);
      const m=mode===1?Math.floor(290/(t*2)):6;
      row(m,u=>[65+290*u,374],h*1.03,t*1.9);
      cap(['Spaced legs','Packed legs','Alternating reach','One-sided slant'][mode],544,330,210,ink,18);
      cap('Along the same rim',544,357,210,'#6a5046',14);
      foot('Long leg  '+h+' px',count+' loops above');
    }
  });

  series({
    group:'Layered cloth',question:'Is the colored shape sewn on top or showing through a hole?',
    selector:'Layer method',controls:['Motif width/110 196 2/ px','Stitch length/3 10/ px','Layer separation/0 78 2/ px'],defaults:[162,6,72],
    links:[
      ['Cooper Hewitt · A Guna blouse with two appliqué techniques','https://www.cooperhewitt.org/2019/09/04/35187/'],
      ['V&A · Boro and the reuse of old cloth','https://www.vam.ac.uk/articles/make-your-own-japanese-boro-bag'],
      ['Minneapolis Institute of Art · Japanese patchwork coat','https://collections.artsmia.org/art/131695'],
      ['V&A · Kantha and a rippled coverlet from Bangladesh','https://www.vam.ac.uk/articles/kantha-a-south-asian-quilting-tradition'],
      running
    ],
    heading:'Identify what each stitched line holds together',
    evidence:'Cooper Hewitt documents both surface and reverse appliqué on Guna mola panels. The V&A describes Japanese boro as the reuse and repair of cloth. A separate account describes layers of worn cloth and dense running stitch in traditional kantha from Bengal. These invented samples isolate different ways to join layers. The motifs and number of layers are illustrative. No single stitch defines a whole textile tradition.',
    experiment:'Set layer separation to zero. Compare ordinary and reverse appliqué, then spread the layers on the right. Try the repair and find the wear under the patch. Compare that with stitches through several full layers.',
    check:'Show the face and an exploded view. Match their contours, visible cut edges, stitch locations and stacking order. Verify historical context against a relevant object.',
    rows:[
      ['applique','Appliqué','An extra piece of colored cloth is cut into a shape and sewn over a continuous ground. The added shape carries the cut edge.','A printed motif can share the same colors. The separate layer, edge and fastening reveal how this one was made.','Lift the copper leaf away from the uncut dark ground on the right.','Add the leaf as a separate appliqué. Keep the ground intact. Check a close crop for its raised edge and the stitching through both fabrics.'],
      ['reverse-applique','Reverse appliqué','An opening in the top cloth reveals a different layer underneath. Turning and stitching the edge outlines the opening.','A cutout without backing would show whatever lies behind the garment. The face alone may resemble ordinary appliqué.','Track the cut opening in the dark fabric as the layers separate.','Use reverse appliqué with a copper underlayer. Preserve the leaf outline and two colors. Verify the opening is in the top layer and its turned edge is secured.'],
      ['boro-repair','Boro patch repair','Overlapping scraps cover worn areas and give the stitches sound neighboring cloth to catch. Successive repairs can leave several generations of fabric visible.','Random rectangles convey little about wear. This simplified repair cannot identify the date, maker or use of a particular garment.','Notice the worn center below the upper patch. Trace where each patch overlaps sound ground.','Develop a Japanese boro repair study from the referenced coat. Preserve the garment cut. Align overlapping patches with wear and verify the stitches reach intact cloth.','mending patches patched indigo sashiko'],
      ['kantha-quilting','Kantha quilting','Closely spaced running stitches can join layers of soft cloth into an unwadded quilt and gather the surface into fine ripples.','Kantha encompasses varied subjects, textures and contemporary practices. Dense rippling is one documented treatment.','Look at the parallel dashes passing across the full ground around the stitched leaf.','Study the rippled kantha coverlet in the V&A article. Keep the fabric layers flat and unpadded. Verify close running stitches across the ground and shallow surface ripples around the motif.','Bengal recycled sari fabric flat quilting fine ripples']
    ],
    render(k,s,[mode,width,len,gap]){
      const {head,foot,box,c,path,line,paper,ink}=k;
      const {at,cap,panel,stitch}=tools(k);
      head(s.title,'Face and separated layers');
      panel(19,60,326,327,'#e7dfd0');panel(359,60,342,327,'#e2dac6');
      const W=width/2,leaf='M'+(-W)+' 0Q0 -112 '+W+' 0Q0 112 '+(-W)+' 0Z';
      const profile='M-121 -104H121V104H-121Z';
      const plate=(d,fill,hole='')=>{
        const outline=new Path2D(d+' '+hole);
        c.save();c.translate(2,5);c.fillStyle='#19283250';c.fill(outline,'evenodd');c.restore();
        c.save();c.clip(outline,'evenodd');
        loom(k,-133,-119,266,238,fill);
        c.restore();c.lineWidth=2;c.strokeStyle=ink;c.stroke(outline);
      };
      const running=(d,col)=>{c.save();c.setLineDash([len,.66*len]);path(d,null,col,2);c.restore()};
      const edge=scale=>at(0,0,()=>running(leaf,'#f8dfae'),scale);
      const patch=(x,y,w,h,fill)=>{
        box(x+3,y+4,w,h,'#142d4566',2);
        loom(k,x,y,w,h,fill);
        for(let i=8;i<h-4;i+=12)stitch([[x+5,y+i],[x+w-5,y+i]],'#fbe5be',1.8,len);
      };
      const one=i=>{
        if(mode===0){
          if(!i)plate(profile,'#15526a');
          else{plate(leaf,'#bf5a33');edge(.92)}
        }else if(mode===1){
          if(!i)plate(profile,'#bf5a33');
          else{plate(profile,'#15526a',leaf);edge(1.08)}
        }else if(mode===2){
          if(!i)plate(profile,'#203f5b','M-40 -24L-7 -35L7 -18L31 -20L39 20L14 17L-8 30L-25 20L-41 24Z');
          if(i===1)patch(-W-7,-39,W,110,'#336c79');
          if(i===2)patch(-W*.67,-60,W*1.6,108,'#435f82');
        }else{
          plate(profile,['#ac7373','#3c7576','#f3d9aa'][i]);
          if(i===2){
            for(let y=-96;y<=96;y+=8){
              const points=Array.from({length:47},(_,j)=>{const x=-115+j*5;
                return [x,y+Math.sign(y||1)*Math.pow(1-Math.abs(y)/100,2)*Math.max(0,1-(x/W)**2)*57]});
              line(points,'#98745452',3.3);stitch(points,'#875555',1.6,len);
            }
            running(leaf,'#633139');
            for(let j=1;j<=6;j++)at(0,0,()=>running(leaf,j%2?'#0c5d62':'#98412e'),1-j*.133);
          }
        }
      };
      const count=mode<2?2:3;
      for(let i=0;i<count;i++){
        at(182,210,()=>one(i));
        at(534,214+((count-1)/2-i)*gap,()=>{c.transform(1,.085,-.3,.49,0,0);one(i)});
      }
      cap(['Added shape','Cut window','Overlapping patches','Stitched ground'][mode],182,359,280);
      cap(['Intact base','Continuous backing','Wear beneath repair','Full layers'][mode],534,370,292);
      foot('Illustrative cloth study',count+' layers · '+gap+' px separation');
    }
  });
})();
