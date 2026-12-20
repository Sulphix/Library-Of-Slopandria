// Educational diagrams of rigid, stationary geometry and steady load changes.
(() => {
  const g=window.guide,rad=Math.PI/180;
  const tire=(k,x,y,a,w,h)=>{
    const {box,gradient,c,ink,line}=k;
    c.save();c.translate(x,y);c.rotate(a*rad);
    box(-w/2,-h/2,w,h,gradient(-w/2,0,w/2,0,ink,'#52656a',ink),w*.22);
    for(let i=1;i<5;i++)line([[(i/5-.5)*w,6-h/2],[(i/5-.5)*w,h/2-6]],'#16292e',2);
    c.restore();
  };
  g.series({
    group:'Wheel alignment',question:'Which view reveals why the wheels lean inward?',
    controls:['Signed angle/-12 12/°','Wheel radius/48 83/ px','Track width/270 450 10/ px'],
    defaults:[6,64,350],
    links:[['Tire Rack · Alignment settings','https://www.tirerack.com/upgrade-garage/what-are-the-different-alignment-settings'],
      ['Mevotech · Reading an alignment report','https://www.mevotech.com/article/how-to-read-and-understand-a-wheel-alignment-report/']],
    heading:'Three different reference planes',
    evidence:'Positive camber tilts the tops outward. This plan view uses positive for toe-in per wheel. Positive caster places the upper steering pivot behind the lower one in side view. Angles are exaggerated for recognition. The sketches show orientation only and provide no vehicle setup recommendations.',
    experiment:'Set the angle to zero. Pick one view, then compare equal positive and negative angles. Identify whether the red line follows a wheel or the steering axis.',
    rows:[
      ['camber','Camber angle','A front view exposes how the wheel leans relative to vertical. Negative camber tucks the tops inward.','A perspective view can make vertical wheels look tilted.','Compare the tops of the tires to their dotted verticals.','Adjust front camber on the model. Hold track width and toe. Verify the tilt against vertical in a straight front view.'],
      ['toe','Toe angle','From above, toe-in places the leading edges closer together than the trailing edges.','A per-wheel angle and total toe across an axle are different quantities.','The front of the vehicle points toward the top of the panel.','Set symmetric toe-in on the same axle. Keep camber fixed. Check the front and rear gaps in plan view.'],
      ['caster','Caster angle','Tilting the steering pivot line in side view changes where it meets the road relative to the contact point.','Steering offset and tire deformation also affect real steering behavior.','Look at the red steering axis through the two gold pivots.','Draw the steering axis in profile with the upper pivot farther rearward. Preserve wheel center. Check the ground intersection against the contact point.']
    ],
    render(k,s,[m,a,r,track]){
      const {head,foot,word,oval,box,line,c,ink,rust,gold,teal}=k;
      head(s.title,['Front elevation','Plan · nose up','Profile · nose right'][m]);
      const y=225;
      if(m===2){
        line([[93,y+r],[627,y+r]],ink,3);
        oval(353,y,r,r,ink);oval(353,y,r*.71,r*.71,'#a9b5b1');
        oval(353,y,r*.46,r*.46,teal);
      }else box(360-track/2,y-9,track,18,teal,4);
      for(const sign of m===2?[0]:[-1,1]){
        const x=sign?360+sign*track/2:353;
        const angle=(sign||1)*(m===1?-a:a);
        if(sign)tire(k,x,y,angle,r*.78,r*2);
        c.setLineDash([6,6]);line([[x,74],[x,365]],teal,2);c.setLineDash([]);
        const off=v=>[x-v*Math.tan(angle*rad),y+v];
        line([off(-133),off(129)],rust,4);
        if(!sign)for(const d of [-r*.69,r*.48])oval(...off(d),8,8,gold,ink,2);
      }
      word(['Vertical reference','Travel direction ↑','Steering axis'][m],360,386,17,ink,650,'center');
      foot(a+'°  ·  '+(a===0?'neutral':[a>0?'outward tops':'inward tops',a>0?'toe-in':'toe-out',a>0?'upper pivot behind':'upper pivot ahead'][m]),'Illustrative angles');
    }
  });
  const inactive=g.inactive;
  g.inactive=(s,v)=>s.group==='Wheel alignment'&&v[0]===2?{3:'Track spans the axle and disappears in side view.'}:inactive(s,v);

  g.models.transfer=(m,gForce,h,span)=>{
    const shift=gForce*h/span;
    return m===0?[.5-shift,.5+shift]:[.5+shift,.5-shift];
  };
  g.series({
    group:'Load transfer',question:'Why do the front tires carry more load under braking?',start:'brake-load',
    controls:['Acceleration/0 0.9 0.05/ g','Mass center height/0.25 0.8 0.05/ m','Support spacing/1.5 3.5 0.1/ m/Wheelbase in profile or track in a turn.'],
    defaults:[.6,.6,2.4],
    links:[['Open Engineering · Vehicle dynamics equations','https://openengineering.ca/race-vehicle-dynamics/reference/formulas.html'],
      ['UT Austin · Lateral load transfer','https://cloud.wikis.utexas.edu/wiki/spaces/LHRSOLAR/pages/89298939/Lateral%2BLoad%2BTransfer%2BCalculations']],
    heading:'Force changes even with the body held level',
    evidence:'On level ground with centered mass, the fraction of total normal load shifted equals acceleration in g times center height divided by support spacing. Front and rear use wheelbase. Inner and outer sides use track. The steady model ignores aero, roll distribution and suspension transients.',
    experiment:'Hold acceleration and height fixed. Double the support spacing from 1.5 to 3 m. The transferred share halves. Read both supports and check that the displayed total stays at 100%.',
    rows:[
      ['drive-load','Acceleration load transfer','Accelerating forward shifts normal load toward the rear because tire forces act below the center of mass.','The result alone cannot predict grip, squat or spin.','Front is at left. Watch the right support gain load.','Show the front and rear normal loads during acceleration. Keep mass and wheelbase fixed. Verify that one support gains what the other loses.'],
      ['brake-load','Braking load transfer','Braking reverses the pitch moment, raising the front share even without a visible nose dive.','The axle load split is not a brake bias recommendation.','Compare front share under the same magnitude of acceleration and braking.','Plot braking load transfer for the same vehicle. Hold deceleration fixed and vary center height. Check both axle shares against the static case.'],
      ['corner-load','Lateral load transfer','Turning shifts load toward the outside tires. A taller mass center gives the lateral force more leverage.','This whole-car estimate cannot split roll load between individual axles.','Read the left bar as the outside pair. The spacing now represents track.','Display inner and outer normal loads through a constant turn. Keep track fixed. Compare two mass heights and verify load conservation.']
    ],
    render(k,s,[m,a,h,span]){
      const {head,foot,box,line,oval,word,teal,ink,rust,gold}=k;
      const loads=g.models.transfer(m,a,h,span),y=254-h*146;
      head(s.title,m===2?'Across track':'Across wheelbase');
      line([[70,254],[650,254]],ink,2);
      const names=m===2?['Outside','Inside']:['Front','Rear'];
      line([[360,y],[360,254]],teal,3);
      box(360-span*75-32,171,span*150+64,37,'#a6c4bb',8);
      for(let j=0;j<2;j++){
        const x=360+(j-.5)*span*150;
        if(m===2)tire(k,x,218,0,42,72);
        else{oval(x,218,36,36,ink);oval(x,218,19,19,'#9babae')}
        const end=374-loads[j]*112;
        box(x-35,end,70,374-end,teal,4);
        word(names[j]+'  '+(loads[j]*100).toFixed(1)+'%',x,391,16,ink,650,'center');
      }
      oval(360,y,12,12,gold,ink,2);
      const dir=m===0?-1:1,tip=360+dir*a*170;
      if(a){line([[360,y],[tip,y]],rust,4);line([[tip-dir*8,y-7],[tip,y],[tip-dir*8,y+7]],rust,4)}
      word('Acceleration  '+a.toFixed(2)+' g',360,98,18,rust,650,'center');
      foot('Load shifted  '+(100*Math.abs(loads[0]-.5)).toFixed(1)+'% of total','Height  '+h.toFixed(2)+' m');
    }
  });

  g.models.ramp=(m,clearance,span)=>Math.atan(clearance/(m===1?span/2:span))*(m===1?2:1)/rad;
  g.series({
    group:'Terrain clearance',question:'How can a vehicle clear the ramp but scrape over the crest?',start:'breakover',
    controls:['Clearance/14 36/ cm','Wheelbase/200 340 10/ cm','End overhang/50 110 5/ cm'],
    defaults:[24,260,80],
    links:[['Jeep · Clearance angle definitions','https://www.jeep.com/jeep-101/beginners-guide-to-offroading.html'],
      ['Jeep Wrangler · Ramp and clearance angles (PDF)','https://aftersales.fiat.com/eLumData/EN/57/685_WRANGLERJL/57_685_WRANGLERJL_18A.JL.926_EN_01_09.18_L_LG/57_685_WRANGLERJL_18A.JL.926_EN_01_09.18_L_LG.pdf#page=251']],
    heading:'Identify the first low point',
    evidence:'The sketch uses ideal point contacts, equal front and rear overhangs and a flat underside. End angles are the arctangent of clearance over overhang. Symmetric breakover doubles the angle from a tire contact to the midpoint. Real profiles, tires and suspension change these limits.',
    experiment:'Compare the three contact lines. Lengthen only the wheelbase and see which angle changes. Repeat with the overhang and trace the low point that moved.',
    rows:[
      ['approach-angle','Approach angle','A short nose lets the front wheel meet a steeper ramp before the bumper touches.','A lower lip or projecting detail may touch first.','Front is on the left. Trace the incline from the tire to the nose.','Shorten the front overhang of the same model. Keep ride height and wheelbase. Check the ramp line against the lowest front detail.'],
      ['breakover','Breakover angle','The crest fits between the tire contacts until it reaches the belly. A longer wheelbase flattens the limiting crest.','A low crossmember away from the midpoint changes the limiting angle.','Trace both slopes under the center of the vehicle.','Overlay a symmetric crest on the same side view. Keep clearance fixed and lengthen the wheelbase. Verify the first contact under the body.'],
      ['departure-angle','Departure angle','A shorter tail increases the angle between the rear tire contact and the lowest point behind it.','A tow hook or rear step can become the limiting feature.','Follow the incline behind the rear tire at right.','Adjust the tail overhang while preserving axle positions. Check the departure line against the bumper and any attached equipment.']
    ],
    render(k,s,[m,h,span,o]){
      const {head,foot,line,path,oval,box,word,ink,gold,rust,teal}=k;
      const l=360-span/2,r=360+span/2,y=304-h;
      const angle=g.models.ramp(m,h,m===1?span:o);
      head(s.title,'Ideal point contacts');
      line([[34,304],[686,304]],ink,2);
      path(`M${l-o} ${y}v-56 l${o+18} -16 54 -63 H${r-24} L${r+o} ${y-75} V${y}Z`,teal,ink,2);
      path(`M${l+43} ${y-77}l39 -46H${r-42}l25 46Z`,'#badfd7');
      for(const x of [l,r]){oval(x,267,37,37,ink);oval(x,267,20,20,'#b4bab6')}
      const points=[[[l,304],[l-o,y],[l-o-40,y-h*40/o]],[[l,304],[360,y],[r,304]],[[r,304],[r+o,y],[r+o+40,y-h*40/o]]][m];
      line(points,rust,5);oval(...points[1],7,7,gold,ink,2);
      word('Front',l,338,17,ink,650,'center');word('Rear',r,338,17,ink,650,'center');
      word('Wheelbase  '+span+' cm',360,375,18,teal,700,'center');
      foot('Limiting angle  '+angle.toFixed(1)+'°','Clearance  '+h+' cm');
    }
  });
})();
