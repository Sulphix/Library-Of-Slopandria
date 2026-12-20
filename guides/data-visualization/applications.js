(() => {
  'use strict';
  const {study,sum,seq,fmt,pct,signed,scale,nice,ticks,range,colors,dim,grid,warm,mint,random,sample}=window.guide.chart;
  study({
    group:'Rating scales',question:'Did people become more positive or just less neutral?',
    selector:'Summary',choices:['Centered Likert','Top two boxes','Top box'],
    controls:['Neutral on timing/0 60/%','Positive among decided/5 95/%','Strong among positive/10 90/%'],defaults:[30,80,40],
    links:[
      ['Heiberger & Robbins · Diverging bars for rating scales','https://www.jstatsoft.org/article/view/v057i05'],
      ['Vega-Lite · Comparative Likert ratings','https://vega.github.io/vega-lite/examples/concat_layer_voyager_result.html'],
      ['Displayr · Calculating a top two box score','https://www.displayr.com/what-is-a-top-2-box-score/']
    ],
    heading:'One item can have both passionate supporters and strong critics',
    evidence:'Heiberger and Robbins describe ways to center ordered response shares. This example splits the neutral segment evenly around zero for display. It counts every neutral response once in the denominator. The positive summaries take one or both agreement categories over all 100 answers to each item. Only timing changes. Rounding is to whole answers at each split.',
    experiment:'Set timing to 40% neutral and 90% positive among decided. Check why favorable responses reach 54%. Raise the strong share and compare the two summaries.',
    rows:[
      ['likert','Diverging Likert chart','Centering the neutral band puts disagreement to the left and agreement to the right. All five response levels stay visible.','The right edge includes half the neutral band. Reading its distance from zero as the favorable share overstates support.','Follow the dashed line through the middle category. Read the positive total at right.','Center five ordered survey categories on the neutral midpoint. Preserve every response and show the favorable total separately.','Verify each row sums to its response count. Increase the neutral fraction and check that half of it appears on either side of the axis.'],
      ['top-two-box','Top two box score','Adding agree and strongly agree gives a simple favorable share for each service question. A shared zero makes the lengths comparable.','A gain in strong agreement can disappear if the same number move out of ordinary agreement. Different cutoffs make scores hard to compare.','The seam moves when the strong share changes. The end of the bar stays fixed.','Plot the share in the two most favorable categories from a common zero. Keep the two contributions visible and name the denominator.','Transfer a response from agree to strongly agree. Verify the total stays fixed and both contributions change.'],
      ['top-box','Top box score','Counting only the strongest endorsement distinguishes enthusiasm from mild agreement. The lighter track shows where other favorable replies went.','A tiny change in wording or response style can move people across the cutoff. The same strong score can coexist with different disagreement.','Compare the dark segment with the pale remainder. The number at right counts strong agreement alone.','Show the strongest positive share on a fixed scale. Keep a faint context mark for ordinary agreement and disclose the response scale.','Check strongly agree divided by all valid responses. Move one answer into ordinary agreement and confirm a one-point drop out of 100.']
    ],
    compute([m,neutral,favorable,strong]){
      const pos=Math.round((100-neutral)*favorable/100),top=Math.round(pos*strong/100),neg=100-neutral-pos;
      const a=Math.round(neg*.3);
      const scores=[[a,neg-a,neutral,pos-top,top],[10,14,12,43,21],[4,9,38,12,37],[16,8,7,24,45],[8,16,19,31,26]];
      const items=['Timing','Signs','Boarding','Staff','Seating'];
      const value=scores.map(s=>m===2?s[4]:s[4]+s[3]);
      return {scores,value,items,units:'100 answers per item',cols:['Item','Strongly disagree','Disagree','Neutral','Agree','Strongly agree','Score (%)'],rows:scores.map((s,i)=>[items[i],...s,value[i]]),
        take:'Timing · '+value[0]+'% '+(m===2?'strongly agree':'agree or strongly agree'),reading:neutral+'% neutral',
        description:'For timing, '+neg+' disagree, '+neutral+' are neutral and '+pos+' agree. Of those in agreement, '+top+' strongly agree. The displayed score is '+value[0]+'%.'};
    },
    draw({text,label,line,key,bars,ink,teal},f,[m]){
      const colors=['#a04631','#df9478','#d0d4cb',m===2?'#c9e6d9':'#71bdb0',teal];
      if(!m)key(['Strong no','Disagree','Neutral','Agree','Strong yes'],47,82,130,colors);
      else key(['Strongly agree','Agree'],142,82,186,[teal,colors[3]]);
      const X=m?scale(0,100,140,600):scale(-100,100,140,600);
      const ticks=m?[0,25,50,75,100]:[-100,-50,0,50,100];
      for(const v of ticks){
        line([[X(v),100],[X(v),354]],grid);
        label(Math.abs(v)+'%',X(v),377,'center');
      }
      f.scores.forEach((s,i)=>{
        const y=126+i*50;
        text(f.items[i],120,y+6,'right',17,ink,i?550:750);
        text(f.value[i]+'%',671,y+6,'right',17,teal,700);
        let x=m?0:-(s[0]+s[1]+s[2]/2);
        for(const j of (m?[4,3]:[0,1,2,3,4])){
          bars(X(x),X(x+s[j]),y,31,colors[j]);x+=s[j];
        }
      });
      if(!m)for(let y=100;y<351;y+=9)line([[X(0),y],[X(0),y+4]],ink,1.4);
    }
  });
  study({
    group:'Changes in a rate',question:'How can a two-point increase also mean fifty percent more?',
    selector:'Measure',choices:['Event count','Percentage points','Relative rate change'],
    controls:['Previous late trips/1 30//100 trips in total','Current late trips/0 30','Current trips/50 200 10'],defaults:[4,6,100],
    links:[
      ['Eurostat · Percentage point','https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Percentage_point'],
      ['Eurostat · Percentage change','https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Percentage_change']
    ],
    heading:'Name what sits under the numerator',
    evidence:'The event count measures total service failures. Each late-trip rate divides that count by trips offered that month. Subtracting rates gives a gap in percentage points when both are percentages. Dividing the gap by the old rate gives relative change. A zero old rate makes the last calculation impossible, so the first control starts at one.',
    experiment:'Start at four late trips in 100 and six in 100. Raise the current total to 150 while leaving six late. Read each headline. Which change affects a dispatcher and which affects an individual passenger?',
    rows:[
      ['event-count','Event count','Counting late departures gives a dispatcher the total number of incidents to investigate. The trip count alongside each bar gives context.','A busier month creates more opportunities for delays. More late trips can coincide with a lower share late.','Leave the late count fixed. Only the denominator and rate change when the schedule grows.','Show incident counts from zero for both months. Keep the number of eligible trips and corresponding rates alongside each count.','Double both events and eligible trips. Confirm the incident bar doubles and the rate stays fixed.'],
      ['percentage-points','Percentage-point difference','When the late share rises from 4% to 6%, two more departures per hundred are late. The distance between rate endpoints measures that gap.','The same two-point gap has very different importance at 2% and 80%. Rates from small samples can also fluctuate widely.','Read the line between the two dots on a common percentage scale. Each point is one trip per hundred.','Subtract prior from current late percentages. Keep each numerator and denominator visible, use a shared scale and label percentage points in full.','Test 4 of 100 followed by 6 of 100. Expect a positive two-point gap. Then use 6 of 150 and check zero.'],
      ['relative-rate-change','Relative change in a rate','Setting the old rate to 100% of itself expresses a new rate as a multiple of that baseline. A move from four to six adds half the original rate.','A tiny initial rate can produce a dramatic headline from a few events. A zero initial rate has no finite relative change.','Follow the second bar past or short of the dashed 100% reference. The amount beyond it gives the signed change.','Compare the new event rate to the old one as a relative change. Retain the underlying counts and mark the baseline explicitly.','Recompute the rate ratio minus one. Confirm a fall from six to four is about 33% while a rise from four to six is 50%.']
    ],
    compute([m,old,now,total]){
      const a=old/100,b=now/total,pp=100*(b-a),rel=(b-a)/a;
      const labels=['Previous','Current'],values=[[old,now],[old,b*100],[100,100*b/a]][m];
      const unit=['late trips','percentage points','relative to old rate'][m];
      const change=[signed(now-old),signed(pp,2),signed(rel*100,2)+'%'][m];
      const rows=[[labels[0],old,100,old,values[0]],[labels[1],now,total,b*100,values[1]]];
      return {a,b,pp,rel,labels,values,rows,units:['Late departures','Late trips per 100','Share of previous rate'][m],cols:['Period','Late','Trips','Late (%)',['Count','Rate (%)','Index (%)'][m]],
        take:change+' '+unit,reading:pct(a,2)+' → '+pct(b,2),description:'Late departures went from '+old+' of 100 to '+now+' of '+total+'. Rates moved from '+pct(a,2)+' to '+pct(b,2)+'. The change is '+change+' '+unit+'.'};
    },
    draw({text,label,line,dash,dot,bars,ink,teal,rust},f,[m]){
      const hi=m===0?30:m===1?60:nice(Math.max(...f.values)*1.06,50);
      const X=scale(0,hi,155,660);
      label(['Number late','Rate of late departures','Late rate as a percentage of the previous rate'][m],155,87);
      for(const t of ticks(hi)){
        line([[X(t),106],[X(t),335]],grid);
        label(fmt(t,1)+(m?'%':''),X(t),366,'center');
      }
      const y=[156,275];
      if(m===1)line(y.map((v,i)=>[X(f.values[i]),v]),dim,3);
      if(m===2)dash([[X(100),102],[X(100),335]],ink,2);
      f.rows.forEach(([s,n,N,r,v],i)=>{
        text(s,130,y[i]-2,'right',18,ink,670);
        label(n+' of '+N,130,y[i]+20,'right',116);
        if(m===1)dot(X(v),y[i],9,i?rust:teal);
        else bars(X(0),X(v),y[i],34,i?rust:teal);
        const left=X(v)>553;
        const x=X(v)+(left?-12:12);
        text(fmt(v,2)+(m?'%':''),x,y[i]-(m===1?11:27),left?'right':'left',17,ink,680);
      });
    }
  });
  study({
    group:'Buying a ticket',question:'Where do the most customers leave the booking flow?',
    selector:'Funnel measure',choices:['Reached step','Step conversion','Step drop-off'],
    controls:['Select a trip/40 100/%','Enter details/25 100/%','Pay successfully/35 100/%'],defaults:[72,65,84],
    links:[['Google Analytics · Open and closed funnels, step order and completion','https://support.google.com/analytics/answer/9327974?hl=en']],
    heading:'The denominator changes at each stage',
    evidence:'In this closed funnel 240 different people start once. A rider must complete the previous step in order to count at the next one. Each control applies to the remaining riders. Integer counts are rounded before calculating achieved rates. Leaving the flow has no assigned cause. Other tools can allow entry midway or a fixed time window.',
    experiment:'Set the first two rates to 70% each. Compare the number lost at each stage. The same conditional rate can mean very different numbers of people.',
    rows:[
      ['closed-funnel','Closed funnel','A common starting group keeps every bar comparable. Each step retains only people who completed the preceding sequence.','People entering via a later page are absent. A drop shows where someone stopped meeting the rule and gives no reason for leaving.','Read counted people on the right. The share compares with the original 240 visitors.','Build a closed booking funnel from distinct ordered journeys. Keep one qualifying sequence per person and show counts with the starting share.','Check the counts never increase, a skipped step cannot count downstream and the last rate divides paid by started.'],
      ['step-conversion','Step conversion rate','Each step resets the comparison to those who reached the previous step. The shortest bar locates the smallest chance of proceeding.','A small group can make one step volatile. A high payment rate can coexist with a low fraction of visitors buying tickets.','Compare the denominators at right. Multiplying the three achieved rates recovers overall completion.','Show achieved conversion between adjacent steps on a common zero-to-one scale. Keep the eligible population and completed count visible.','Use two consecutive 50% steps and verify one quarter of starters advance through both when counts divide evenly.'],
      ['drop-off','Funnel drop-off counts','Subtracting adjacent counts identifies where the greatest number of customers leave. Counts across steps sum to all lost starters.','Large initial groups may lose the most people despite a good conversion rate. Losses alone cannot predict the benefit of a redesign.','Find the longest orange bar. Compare its share of eligible riders with the smallest conversion rate.','Plot lost riders per transition on a common count scale. Keep eligibility fixed for each rate and report losses alongside the share leaving.','Sum all stage losses and final purchasers. Compare with the starting cohort and test a step where everyone advances.']
    ],
    compute([m,...rates]){
      const names=['Start','Select trip','Details','Payment'];
      const n=[240];for(const rate of rates)n.push(Math.round(n.at(-1)*rate/100));
      const rows=n.map((x,i)=>[names[i],x,100*x/n[0],i?100*x/n[i-1]:'—',i?n[i-1]-x:'—',i?100*(1-x/n[i-1]):'—']);
      const values=rows.slice(m?1:0).map(r=>r[[1,3,4][m]]);
      const focus=values.indexOf((m===1?Math.min:Math.max)(...values));
      const summary=m===0?n[3]+' of '+n[0]+' paid':m===1?'Lowest conversion · '+fmt(values[focus],1)+'%':'Largest loss · '+values[focus];
      return {rows,values,n,focus,units:['Riders completing each step','Share of previous step','Riders lost at each step'][m],cols:['Step','Reached','From start (%)','From previous (%)','Lost','Lost (%)'],
        take:summary,reading:'Overall · '+pct(n[3]/n[0]),
        description:summary+'. '+rows.slice(1).map(r=>r[0]+' retained '+r[1]+' and lost '+r[4]).join('. ')+'. Overall conversion is '+pct(n[3]/n[0])+'.'};
    },
    draw({text,label,bars,line,ink,teal,rust},f,[m]){
      const max=m===1?100:240,X=scale(0,max,145,539);
      label(['Riders from start','Share of previous step','Lost from previous step'][m],145,84);
      for(const t of ticks(max)){
        line([[X(t),98],[X(t),355]],grid);
        label(fmt(t)+(m===1?'%':''),X(t),381,'center');
      }
      f.values.forEach((v,i)=>{
        const j=i+(m?1:0),r=f.rows[j],y=m?137+i*85:129+i*64;
        text(r[0],127,y+6,'right',17,ink,620);
        bars(145,X(v),y,31,m===2?rust:teal);
        text(fmt(v)+(m===1?'%':''),558,y+1,'left',18,ink,700);
        label(m===1?r[1]+' of '+f.n[j-1]:fmt(r[m===2?5:2])+'% '+(m===2?'lost':'of start'),558,y+20);
      });
    }
  });
  study({
    group:'Returning passengers',question:'Did riders come back this week, every week or at least once?',
    selector:'Return rule',choices:['In that week','Every week so far','At least once so far'],
    controls:['Week 1 chance/15 90/%','Later weekly chance/15 90/%','Report ends after week/5 8'],defaults:[72,56,8],
    links:[['Google Analytics · Standard, rolling and cumulative cohort calculations','https://support.google.com/analytics/answer/9670133?hl=en']],
    heading:'A blank future cell has a different meaning from an observed zero',
    evidence:'Each row groups riders by the calendar week of their first trip. The next columns count passenger identities by weeks since that trip. Google Analytics calls the three return rules standard, rolling and cumulative. Here the rolling rule requires every intervening week, and cumulative excludes the initial trip. Each synthetic rider gets a fixed random draw per week. The chances are model inputs, so realized rates can differ.',
    experiment:'Set the report to week 5. Follow the first cohort across the row, switch return rules and check which counts can increase. Restore week 8. The cells already observed should keep their values.',
    rows:[
      ['cohort-retention','Weekly cohort retention','Aligning different starting weeks by time since the first trip makes early returns comparable. A rider can miss a week and appear again later.','A common holiday crosses rows diagonally. New cohorts have had fewer opportunities to return, and pooling future cells as zeros understates their rate.','Compare the same column down the table. A dash means that week has yet to happen.','Group riders by first week and show who returned in each exact week after joining. Preserve cohort sizes, real zeros and unavailable weeks.','Test a rider who returns only in weeks one and three. Expect a gap at week two and a return at week three.'],
      ['continuous-retention','Consecutive-week retention','Requiring a trip in every intervening week reveals the group with an unbroken streak. Each later set is contained in the earlier one.','This strict rule excludes riders who skip a single week. Some products use rolling retention for a different test, such as a return on or after a date.','Trace a row across observed weeks. A streak can shrink or stay level, even when weekly riders rebound.','Compute the intersection of returning rider IDs through each week, divided by the original cohort. Name the continuous rule and keep later weeks blank.','Confirm that no row rises over time and that a person missing week two remains outside the streak thereafter.'],
      ['cumulative-return','Cumulative return rate','Taking the union of returning riders counts everyone who has tried the service again. A frequent rider contributes once.','A strong cumulative rate can mask a recent collapse in activity. Older cohorts have had longer to accumulate returns.','Follow the increase or plateau within one row. Compare week one with the two other definitions.','Count distinct people who returned at least once after entry by each observed week. Preserve original cohort sizes and omit future windows.','Verify the first trip alone never counts as a return. A second return by the same rider must leave the cumulative count unchanged.']
    ],
    compute([m,first,later,stop]){
      const cohorts=seq(6,i=>{
        const size=48+11*i,r=random(742+i*467);
        const histories=seq(size,()=>seq(7,j=>r()*100<(j?later:first)));
        const counts=seq(7,j=>{
          if(i+j+2>stop||i+1>stop)return null;
          return histories.filter(v=>m===0?v[j]:m===1?v.slice(0,j+1).every(Boolean):v.slice(0,j+1).some(Boolean)).length;
        });
        return {size,counts};
      }).slice(0,stop);
      const rows=cohorts.map(({size,counts},i)=>['Week '+(i+1),size,...counts.map(n=>n==null?'—':n+' ('+pct(n/size)+')')]);
      const old=cohorts[0],end=old.counts[stop-2];
      return {cohorts,rows,units:['Returned that week','Unbroken streak','Any return by then'][m],cols:['First trip','Riders',...seq(7,i=>'+'+(i+1)+' wk')],
        take:'First cohort after '+(stop-1)+' weeks · '+end+' of '+old.size,reading:'Report through week '+stop,
        description:'For the earliest cohort of '+old.size+', '+[ 'riders active in each week','riders with no missed week','riders who have returned by each week'][m]+' number '+old.counts.slice(0,stop-1).join(', ')+'. Dashes mark weeks beyond the report.'};
    },
    draw({box,text,label,heat,heatText,ink},f){
      label('First trip',36,87);label('Size',157,87,'right');
      label('Weeks since first trip',189,87);
      label('—   future week',665,87,'right');
      for(let j=0;j<7;j++)text('+'+(j+1),218+j*70,118,'center',16,ink,620);
      f.cohorts.forEach(({size,counts},i)=>{
        const y=147+i*41;
        text('Week '+(i+1),36,y+6,'left',16,ink,650);
        label(size,157,y+6,'right');
        counts.forEach((v,j)=>{
          const x=218+70*j;
          box(x-33,y-18,66,37,v==null?'#eceee9':heat(v/size),4);
          text(v==null?'—':pct(v/size,0),x,y+6,'center',16,v==null?dim:heatText(v/size),650);
        });
      });
      label('Cell = qualifying riders ÷ original cohort size',36,392);
      label('Counts in Inspect data',668,392,'right');
    }
  });
  study({
    group:'Detecting a process shift',question:'Are small repeated delays easier to spot than one large spike?',
    selector:'Monitor',choices:['Shewhart','EWMA','Upper CUSUM'],
    controls:['Extra unloading time/0 4 0.1/ σ/Baseline σ is one minute','Shift begins at trip/8 35','Duration/1 14/ trips','Noise draw/1 20'],defaults:[1.4,19,12,6],
    links:[
      ['NIST · What a control chart signals','https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc31.htm'],
      ['NIST · Exponentially weighted moving average limits','https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc324.htm'],
      ['NIST · Tabular cumulative sum procedure','https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm']
    ],
    heading:'A statistical signal invites investigation',
    evidence:'The simulated process has independent normal deviations with known mean zero and standard deviation one minute before a shift. Shewhart uses ±3 standard deviations. The exponentially weighted moving average starts at zero and takes 20% of the latest observation. Its long-run limits are ±3 × √(0.2 / 1.8). Our one-sided cumulative sum subtracts 0.5 from each deviation, floors at zero and signals above 5. These illustrative settings need calibration before operational use. The drawing continues after a signal without resetting.',
    experiment:'Change duration to one trip and increase the delay to four standard deviations. Compare detectors. Then hold a one-standard-deviation shift for fourteen trips. Check the first crossing on several noise draws.',
    rows:[
      ['shewhart','Shewhart control chart','A fixed baseline sets a band for ordinary variation. A single extreme unloading time can cross the limit immediately.','A small persistent shift may stay inside both limits. Repeated looks can also generate a signal by chance. These limits say nothing about customer tolerances.','The pale interval marks the injected shift. Orange dots cross a dashed control limit.','Plot standardized departures from a stable historical mean against fixed control limits. Keep the time order, raw observations and first signal visible.','Place one reading just beyond three standard deviations and check its alert. Move the point back inside and verify the original limits remain fixed.'],
      ['ewma-control','EWMA control chart','A weighted average carries part of the previous reading forward. Repeated delays accumulate while isolated fluctuations lose influence.','A sharp change is damped. Correlated observations and unstable baseline estimates invalidate these simple limits. Long-run limits start wider than exact startup limits.','Compare the weighted line with the raw deviations in Inspect data. Watch the gradual recovery after the shift.','Track an exponentially weighted average relative to the historical target. State the initial value and weight. Scale the limits for the weighted statistic.','Check the first two updates by hand, then verify decay back toward baseline under zero inputs and the long-run limit formula.'],
      ['cusum','Upper CUSUM chart','Adding the amount above a reference allowance builds evidence for a sustained slowdown. A run of faster observations drains the total back toward zero.','This upper sum misses speedups. A different target shift or false alarm budget calls for a new allowance and decision boundary.','Follow each rising run. Only an accumulated value above five triggers the orange markers here.','Track a one-sided positive cumulative sum of standardized deviations. Keep time order and specify allowance, threshold and reset behavior.','Feed repeated values of one with a half-unit allowance. Check the sum reaches five after ten readings and first exceeds five at eleven.']
    ],
    compute([m,shift,start,duration,seed]){
      const baseline=sample(48,seed+90);
      let score=0;
      const limit=[3,3*Math.sqrt(.2/1.8),5][m],low=m===2?null:-limit;
      const values=baseline.map((noise,i)=>{
        const active=i+1>=start&&i+1<start+duration;
        const z=noise+(active?shift:0);
        score=m===0?z:m===1?.2*z+.8*score:Math.max(0,score+z-.5);
        const flag=score>limit||(low!=null&&score<low);
        return {z,score,flag,active};
      });
      const first=values.findIndex(v=>v.flag)+1;
      const rows=values.map((v,i)=>[i+1,v.active?shift:0,v.z,v.score,low??'—',limit,v.flag?'Yes':'No']);
      const result=first?'First crossing at trip '+first:'No crossing in 48 trips';
      return {values,rows,limit,low,first,units:['Deviation in baseline σ','Smoothed deviation in σ','Accumulated excess in σ'][m],cols:['Trip','Shift','Observed σ','Statistic','Lower','Upper','Alert'],
        take:result,reading:'Injected shift · '+fmt(shift)+' σ',
        description:'A '+fmt(shift)+' standard deviation shift runs from trip '+start+' through '+(start+duration-1)+'. '+result+'. '+values.filter(v=>v.flag).length+' points exceed the illustrated limits.'};
    },
    draw({axes,box,line,dash,dot,key,teal,rust},f,[m,,start,duration]){
      const vs=f.values.map(v=>v.score);
      const step=m===2?4:m===1?.5:1;
      const hi=nice(Math.max(...vs,f.limit)+step*.4,step),lo=m===2?0:-nice(-Math.min(...vs,f.low)+step*.4,step);
      const X=scale(.5,48.5,70,676);
      box(X(start-.5),100,X(start+duration-.5)-X(start-.5),252,'#eee4c5');
      key(['Injected shift','Statistic','Beyond limit'],73,81,186,['#dec780',teal,rust]);
      const {Y}=axes({left:70,right:676,top:100,bottom:352,xt:[1,8,16,24,32,40,48],xlim:[.5,48.5],yt:range(lo,hi,4),yf:v=>fmt(v,2)});
      for(const v of f.low==null?[f.limit]:[f.low,f.limit])dash([[70,Y(v)],[676,Y(v)]],rust,1.8);
      line([[70,Y(0)],[676,Y(0)]],dim,1.4);
      line(vs.map((v,i)=>[X(i+1),Y(v)]),teal,2.4);
      f.values.forEach(({score,flag},i)=>dot(X(i+1),Y(score),flag?5.3:3.3,flag?rust:teal,flag?'white':null));
    }
  });
})();
