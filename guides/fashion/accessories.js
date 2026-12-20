// Read shape, join and support independently. These drawings simplify shoe patterns
// and keep the last fixed when changing the order of the upper pieces.
(() => {
  'use strict';
  const {tools,series}=window.guide.atelier;
  const cj=(label,slug)=>['Crockett & Jones · '+label,'https://us.crockettandjones.com/blogs/the-article/'+slug];
  const brown=['#572f2c','#a45236','#bd7351','#95412e','#572f2c'];
  function shoeShape(r){
    return 'M0 -151C'+(-r*.8)+' -151 '+(-r)+' -102 '+(-r)+' -55C'+(-r)+' -4 -43 34 -43 87Q-43 146 0 146Q43 146 43 87C43 34 '+r+' -4 '+r+' -55C'+r+' -102 '+(r*.8)+' -151 0 -151Z';
  }
  series({
    group:'Shoe uppers',question:'How can two leather lace-ups look different at the base of the laces?',
    selector:'Upper',controls:['Forefoot width/114 158 2/ px','Vamp reach/96 126 2/ px','Throat width/24 44 2/ px'],defaults:[136,112,32],
    links:[
      cj('Oxford and Derby seam order','definitive-guide-the-english-oxford'),
      cj('Laced and slip-on shoes','crockett-jones-style-guide-part-one'),
      cj('Single and double buckles','top-5-crockett-and-jones-monk-styles'),
      ['Crockett & Jones · Loafer straps and cutouts','https://www.crockettandjones.com/en-eu/pages/style-guide-loafer']
    ],
    heading:'See which piece crosses the instep',
    evidence:'In these English shoemaking examples, the vamp covers the forefoot. The quarters wrap the sides and heel. Where these pieces overlap distinguishes the Oxford and Derby. A monk shoe fastens a working strap. The cutout strap on a penny loafer sits on a slip-on shoe. Colors separate pattern pieces. The throat control changes the width of the fastening area, independent of toe shape.',
    experiment:'Match the three dimensions. Change only the upper and follow the seam near the toe end of the laces. Compare a working buckle with a stitched-on loafer strap at the same scale.',
    check:'Verify the order of the overlapping upper pieces from above. Follow a lace, buckle or fixed strap through a close-up and check continuity at the attachment points.',
    pair:['oxford-shoe','derby-shoe','Closed vs open lacing','Find the lower ends of the lace panels. Check which piece conceals the ends.'],
    rows:[
      ['oxford-shoe','Oxford shoe','The front ends of the lace-bearing quarters run under the vamp. This closes the lower end of the lacing into a narrow seam.','Decoration and color cannot identify this joint. A nearly closed Derby can look similar from a distance.','Follow the copper edge across both blue lace panels at their toe end.','Draw an Oxford with closed lacing. Keep the sole and toe fixed. Check that the vamp crosses over the quarters at the foot of the laces.','formal closed lacing oxford upper'],
      ['derby-shoe','Derby shoe','The quarters sit on top of the vamp. The open lace panels leave their lower corners visible and allow the sides to spread apart.','A small lace gap does not prove a closed construction. Inspect which layer is on top.','Find the blue corners extending over the copper vamp near the toe.','Change this Oxford to a Derby on the same last. Keep the toe and eyelet count. Verify the lace panels lie over the vamp with visible lower corners.','open laced blucher quarters'],
      ['monk-strap','Monk strap','A working strap bridges the instep and feeds through a side buckle. Changing its hole changes how tightly the upper closes.','A painted buckle with no returning strap cannot explain how the shoe opens. Single and double straps both occur.','Trace the copper strap through the offset gold frame.','Fit a single monk strap over the same instep. Keep the shoe outline. Verify the tongue sits below the strap and the pin reaches a real hole in it.'],
      ['penny-loafer','Penny loafer','The instep opens directly into the foot opening. A short strap with a cutout is stitched across the vamp and stays in place when the shoe slips on.','A loafer can use other trims. A moving buckle would imply a different fastening.','Inspect the central slot and the stitched ends of the short band.','Use a penny loafer upper on this sole. Preserve the toe and color. Confirm the spanning band has a central slot, two fixed ends and no laces.']
    ],
    render(k,s,[mode,width,reach,throat]){
      const {head,foot,c,ink,line,path,box,oval,gold,paper,gradient}=k;
      const {at,each,stitch,clip,panel,cap,textile,rivet}=tools(k);
      const R=width/2,V=-151+reach,D=throat/2,shape=shoeShape(R);
      head(s.title,'Plan view · toe toward top');
      panel(23,60,296,331,'#e5dbc6');panel(337,60,360,331,'#e6decb');
      const upper=()=>{
        at(2,3,()=>path(shape,'#152c32',ink,3),1.08,1.036);
        path(shape,textile(-61,122,2),ink,2);
        clip(shape,()=>{
          path('M-34 75C-31 38 -34 4 0 -12C34 4 31 38 34 75Q40 133 0 134Q-40 133 -34 75Z','#301f23','#e2b477',3);
          oval(0,93,26,34,'#c38b55',ink);
          path('M-31 -76H31V39Q0 58 -31 39Z','#783c2b',ink,1.6);
          const vamp=()=>{
            const front=mode===3?'M-95 '+V+'Q-46 '+V+' '+(-D-18)+' 32Q0 59 '+(D+18)+' 32Q46 '+V+' 95 '+V:'M-95 '+V+'Q0 '+(V+9)+' 95 '+V;
            path(front+'V-164H-95Z',gradient(-R,0,R,0,...brown),ink,1.8);
            at(0,-4,()=>{c.setLineDash([2.5,2]);path(front,null,'#fac891',1)});
            path('M-30 -131Q0 -144 29 -129',null,'#f3c7a46d',3);
          };
          const panels=()=>each(()=>{
            const a=mode===0?2:mode===2?D+6:D;
            const y=V-9,b=D+5;
            const edge='M81 '+(y+12)+'Q'+(a+12)+' '+(y-10)+' '+a+' '+y+'L'+b+' 38Q35 53 34 93';
            path(edge+'H88Z',textile(-10,90,2),ink,1.8);
            at(3,-2,()=>{c.setLineDash([3,2]);path(edge,null,'#e1ba7d',1.2)});
          });
          if(mode===0){panels();vamp()}else{vamp();if(mode!==3)panels()}
          if(mode<2){
            for(let i=0;i<5;i++){
              const y=V+13+i*(24-V)/4, a=mode===0?2:D, x=a+(D+5-a)*(y-V+9)/(47-V)+7;
              each(()=>{oval(x,y,3.8,3.8,gold,ink,1);oval(x,y,2,2,ink)});
              const lace=[[-x,y],[x,y]];
              line(lace,ink,4.4);line(lace,'#fcdfa7',2);
            }
          }else if(mode===2){
            const y=V/2+8,b=D+7;
            box(-59,y-10,111,21,'#713727',2,ink,1.7);
            stitch([[-56,y-7],[44,y-7]],'#ffc88a',1,3);
            box(b-9,y-14,18,28,null,2,ink,5);
            box(b-9,y-14,18,28,null,2,'#dca455',3);
            for(let i=-1;i<=1;i++)oval(b+i*9,y,1.7,1.7,ink);
            line([[b-9,y],[b+1,y]],'#dca455',2.4);
          }else{
            const y=V/2+7;
            box(-44,y-12,88,24,'#674238',4,ink,1.6);
            box(-D,y-3,2*D,6,'#dfa574',2,ink,1);
            each(()=>{stitch([[39,y-9],[39,y+9]],paper,1.5,2)});
          }
        });
      };
      at(171,225,upper);
      c.save();box(349,72,336,244,'#dfd2b9',6);c.clip();at(517,194-V,upper,2.1);c.restore();
      cap(['Vamp over quarters','Quarters over vamp','Working buckle','Fixed cutout strap'][mode],517,356,295,ink,18);
      foot('Forefoot  '+width+' px','Vamp reach  '+reach+' px');
    }
  });
})();
