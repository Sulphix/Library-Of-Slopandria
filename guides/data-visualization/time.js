(() => {
  'use strict';
  const {study,sum,mean,median,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,normal,random,sample}=window.guide.chart;
  const lines=['ONS · Line charts','https://service-manual.ons.gov.uk/data-visualisation/chart-types/line-chart'];
  const times=['Wilke · Time series and connected paths','https://clauswilke.com/dataviz/time-series.html'];
  const graphics=['Hyndman & Athanasopoulos · Time series graphics','https://otexts.com/fpp3/graphics.html'];
  const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  function trace(k,pts,color,width=3,markers=0){
    let segment=[];
    for(const p of [...pts,null]){
      if(p)segment.push(p);
      else {
        if(segment.length>1)k.line(segment,color,width);
        if(markers)for(const [x,y] of segment)k.dot(x,y,markers,color);
        segment=[];
      }
    }
  }
  study({
    group:'Missing observations',question:'What should the line do when the counter goes offline?',
    selector:'Treatment',choices:['Leave a gap','Estimate a line','Hold last value','Remove dates'],
    controls:['Missing days/1 6/ days','Reading after outage/12 56/ people'],defaults:[4,39],
    links:[['Datawrapper · Missing observations and gaps','https://www.datawrapper.de/docs/missing-data-in-line-charts'],['D3 · Defined segments of a line','https://d3js.org/d3-shape/line'],['pandas · Interpolating a series','https://pandas.pydata.org/docs/reference/api/pandas.Series.interpolate.html'],lines],
    heading:'Missing time still took place',
    evidence:'Only the teal observations came from the fictional counter. Missing values carry no evidence of an empty queue. The orange dashes show explicit assumptions. The final example removes missing dates from the horizontal scale, making elapsed time harder to judge. A step assumes that the latest observed reading persists.',
    experiment:'Set the outage to six days. Match the first and last observed readings to their day numbers. Check how many days the orange segments assert a value for, then remove the empty dates and inspect the new spacing.',
    rows:[
      ['line-gap','Interrupted time series','Breaking the path keeps the calendar intact and avoids inventing observations. Shading the outage distinguishes it from a quiet period.','Many small gaps can leave only isolated points. Give those observations visible marks.','Count the daily positions between the two solid pieces.','Keep the date axis proportional. Break the line at missing readings and mark the unavailable interval.','Test a one-day gap, consecutive missing days, an isolated reading and a real zero. Only the zero belongs on the baseline.'],
      ['linear-interpolation','Linear interpolation','A straight bridge changes the estimate by a constant amount per day between known readings. Dashed styling identifies the assumption.','An unrecorded peak or reversal disappears. Interpolation also needs the later reading, which may be unavailable in real time.','Count the open circles along the dashed bridge.','Interpolate only between known observations using elapsed time. Keep a distinct mark for every estimated point.','Check both endpoints remain observed and each internal estimate divides the value gap in the same proportion as the date gap.'],
      ['carry-forward','Last observation carried forward','Keeping the last known value produces a flat estimate through the outage. This can describe a status that persists until a recorded change.','A queue can change during an outage. Holding its old length invents a plateau.','Compare the height of every missing day with the day before the outage.','Fill missing status readings with the last observed value when persistence is justified. Preserve missing-data flags.','Check a leading gap stays unresolved and a later observed value replaces the carried estimate immediately.'],
      ['compressed-dates','Observation spacing trap','Placing readings in equal-width slots compares successive observations. Removing missed dates shortens the apparent outage.','A steep segment may simply span more days. A calendar axis is needed to read a daily rate of change.','Look at the jump in the printed day numbers between adjacent dots.','Audit the date spacing. Retain the observation order but compare row spacing with true elapsed time.','Compare x distances for one day and a week. In the calendar view the latter must be seven times as large.']
    ],
    compute([m,gap,next]){
      const raw=seq(14,i=>i<4?[9,17,14,21][i]:i<4+gap?null:next+[0,-7,-3,1,-1,3,-4,-1,0][i-4-gap]);
      const fill=raw.map((v,i)=>v??(m===1?21+(next-21)*(i-3)/(gap+1):m===2?21:null));
      const ids=seq(14).filter(i=>raw[i]!==null||m!==3);
      return {raw,fill,ids,units:m===3?'Day labels · equal slots':'Queue length · day number',
        cols:['Day','Observed riders','Displayed','Status'],rows:raw.map((v,i)=>[i+1,v??'—',fill[i]??'—',v!==null?'Observed':['Missing','Interpolated','Carried','Omitted'][m]]),
        take:gap+' missing · '+(14-gap)+' observed',reading:'Return on day '+(5+gap),description:'The counter stops after day 4 at 21 people and returns on day '+(5+gap)+' at '+next+'. '+['The gap is left empty.','Dashed points estimate a steady change.','Dashed points hold 21 until the next reading.','The chart skips the missing dates.'][m]};
    },
    draw(k,f,[m,gap]){
      const {axes,box,line,text,dot,dash,ink,rust,teal}=k;
      const {X,Y}=axes({left:57,right:681,top:100,xt:seq(f.ids.length),xf:n=>f.ids[n]+1,yt:ticks(60)});
      if(m!==3)box(X(3.5),100,X(3.5+gap)-X(3.5),254,'#c5953824');
      const mid=m===3?X(3.5):X(3.5+gap/2);
      text(m===3?'Calendar gap compressed':'Missing observations',mid,83,'center',16,rust,650);
      const points=f.raw.map((n,i)=>n===null?null:[X(f.ids.indexOf(i)),Y(n)]);
      if(m===1||m===2){
        const pts=seq(gap,i=>[X(i+4),Y(f.fill[i+4])]);
        const end=points[4+gap];
        dash([points[3],...pts,...(m===2?[[end[0],Y(21)]]:[]),end],rust,3);
        pts.forEach(([x,y])=>dot(x,y,5,'white',rust,2));
      }
      if(m===3)dash([points[3],points[gap+4]],rust,3);
      trace(k,points,teal,3.5,5);
    }
  });
  study({
    group:'Changing frequency',question:'Should a weekly dot represent all tickets or the last day?',
    selector:'Reduce a week to',choices:['Sum','Mean','Last day','Peak'],
    controls:['Saturday lift/5 80/ tickets','Sunday tickets/10 95/ tickets','Week begins/Monday,Thursday,Sunday'],defaults:[44,26,0],
    links:[['FRED · Frequency aggregation','https://fred.stlouisfed.org/help/data/understanding-the-data/what-is-frequency-aggregation/'],['pandas · Time resampling and summaries','https://pandas.pydata.org/docs/reference/resampling.html']],
    heading:'The unit changes with the aggregation',
    evidence:'Adding seven days of ticket sales measures volume. A mean describes an average day. An end-of-period sample keeps the final reading, useful for a snapshot such as stock on hand. A maximum retains a peak. These are complete synthetic seven-day windows. Shifting the boundary changes which actual days enter each window.',
    experiment:'Raise Saturday demand and compare the seven-day total with the last-day reading. Change the start of the week, then inspect the dates represented in each group.',
    rows:[
      ['period-sum','Period sum','Adding all daily counts preserves the total number of transactions. Each sale belongs to one weekly bar.','A running stock counted every day would count the same items repeatedly. Partial weeks can also look deceptively quiet.','Add the seven daily marks under the first bar using the table.','Aggregate non-overlapping transaction counts by full week. Preserve original timestamps and state the week boundary.','Reconcile weekly totals to the included days and flag incomplete periods instead of silently treating gaps as zero.'],
      ['period-mean','Period mean','Dividing a complete week by seven gives tickets per day. That keeps the unit comparable with an individual daily reading.','Missing or unequal observation spans change the denominator. A mean can hide a one-day surge.','Compare the weekly number with the tall Saturday and low Sunday readings.','Show the average daily value in each period. Keep the contributing days visible and state denominator rules.','Multiply an unrounded seven-day mean by seven and compare with its weekly total. Test a missing reading.'],
      ['last-snapshot','End-of-period snapshot','Keeping only the closing reading answers what the value was at the end of the window. An earlier peak cannot change it.','This loses the volume that passed through the period. A missing last observation needs a stated policy.','Find the orange last-day bar in each group. Shift the week start.','Take the final observation per defined period and retain its timestamp. Keep original values available.','Verify each reported value matches the intended closing day. Check the behavior when that day has no observation.'],
      ['period-peak','Peak by period','Taking the maximum preserves the most demanding day from each week. That is useful when one overload matters.','Only the largest reading survives. It says nothing about how long a high level lasted.','Move Saturday and Sunday until the highlighted peak changes day.','Extract the maximum daily value for every full week. Preserve the peak date and units alongside the weekly summary.','Trace each maximum to a source row, verify no higher reading exists in that week and document ties.']
    ],
    compute([m,lift,sun,start]){
      const offset=[0,3,6][start];
      const groups=seq(5,i=>seq(7,j=>{
        const day=i*7+j+offset,d=day%7;
        return {day,n:[24,38,31,45,36,37+lift,sun][d]+(day*11%13)-5+Math.floor(day/7)*2};
      }));
      const summary=groups.map(g=>{const a=g.map(d=>d.n);return [sum(a),mean(a),a[6],Math.max(...a)][m]});
      return {groups,summary,units:['Tickets per week','Tickets per day','Closing day · tickets','Peak day · tickets'][m],
        cols:['Week','Day number','Day','Tickets','Week result'],rows:groups.flatMap((g,i)=>g.map((d,j)=>[i+1,d.day+1,weekdays[d.day%7],d.n,j===6?fmt(summary[i],2):'—'])),
        take:'Week 1 · '+fmt(summary[0],2),reading:weekdays[offset]+' to '+weekdays[(offset+6)%7],
        description:['Weekly sums','Daily means','Closing readings','Weekly maxima'][m]+' for the five weeks are '+summary.map(n=>fmt(n)).join(', ')+'.'};
    },
    draw({axes,box,text,label,line,ink,teal,rust},f,[m]){
      const top=nice(Math.max(...f.summary)*1.22,40);
      const {Y}=axes({left:59,right:677,top:85,bottom:242,yt:ticks(top,2)});
      label('Individual days below',676,77,'right');
      f.groups.forEach((g,i)=>{
        const x=120+123*i,v=f.summary[i];
        box(x-41,Y(v),82,242-Y(v),teal);
        text(fmt(v),x,Y(v)-7,'center',16,ink,650);
        g.forEach((d,j)=>{
          const hi=m===3?d.n===v:m===2?j===6:false;
          box(x-51+j*15,349-d.n*.65,12,d.n*.65,hi?rust:'#668d99');
        });
        text('Week '+(i+1),x,376,'center',16,ink,600);
      });
    }
  });
  study({
    group:'Smoothing a trend',question:'Why does the smoothed line peak after the busy day?',
    selector:'Filter',choices:['Trailing mean','Centered mean','Rolling median','Exponential'],
    controls:['Window/3 11 2/ days/Exponential weighting uses alpha = 2 divided by window plus one.','Surge on day 16/5 65/ tickets'],defaults:[7,48],
    links:[['Hyndman & Athanasopoulos · Moving averages','https://otexts.com/fpp3/decomposition.html'],['Hyndman & Athanasopoulos · Exponential smoothing','https://otexts.com/fpp3/exponential-smoothing.html'],['pandas · Rolling window alignment','https://pandas.pydata.org/docs/reference/api/pandas.Series.rolling.html'],['pandas · Exponential weighting by span','https://pandas.pydata.org/docs/reference/api/pandas.Series.ewm.html']],
    heading:'Different ways to let neighboring days vote',
    evidence:'A trailing window ends today. A centered odd window uses an equal number of days on either side. Both the trailing mean and median require a full window here. Exponential smoothing starts at the first observation and gives today a weight of 2 ÷ (window + 1), retaining the rest of the prior estimate. This span convention is a choice. The orange line is a smoothed level.',
    experiment:'Choose seven days. Follow the input surge on day 16 and the last day it changes the trailing mean. Switch to centered averaging and inspect where the orange trace ends.',
    rows:[
      ['trailing-mean','Trailing moving average','The most recent window shares the weight equally. Today’s summary can be drawn using only data already observed.','A sharp change enters one day at a time, delaying the apparent turning point. Early windows may be incomplete.','Follow the orange trace as the surge enters and leaves the window.','Plot a trailing mean beside the raw series. Keep a fixed window length and label each estimate at the last included day.','Manually average one complete window. Change a later day and verify earlier estimates stay fixed.'],
      ['centered-mean','Centered moving average','Placing a symmetric average at the middle date balances earlier and later readings. A sudden surge influences both sides of that date.','This needs future observations. The most recent dates cannot have a full centered estimate yet.','Compare the blank ends of the orange line with half the window length.','Center an odd moving window over the same daily readings. Keep raw points and leave incomplete edge windows unfilled.','Check the day at the center of a single surge and count the unavailable outputs at each edge.'],
      ['rolling-median','Rolling median','Taking the middle value of each sorted window limits the effect of one extreme reading. Genuine steps can remain visible.','A short real surge may vanish from the summary. A trailing median also needs a majority of new values to move far.','Increase the day 16 peak. Check how little the orange level moves.','Use a trailing median for a series with isolated spikes. Keep raw observations visible and preserve their dates.','Sort one window and read its middle observation. Compare an isolated peak with a sustained shift.'],
      ['exponential-smoothing','Exponential smoothing','Combining today with the last smoothed level gives recent readings more weight. A surge fades gradually instead of leaving all at once.','The initial estimate matters early on. A single level cannot represent a changing seasonal pattern by itself.','Follow the orange tail after day 16 and change the span.','Draw a recursive exponentially smoothed level. State the span conversion and initial value and keep the original curve.','Reproduce the second and third values by hand. Verify weights sum to one and a larger span slows the response.']
    ],
    compute([m,w,h]){
      const raw=seq(31,i=>Math.round(28+i*.86+9*Math.sin(i*.49)+4*Math.cos(2.2*i))+(i===15?h:0));
      const alpha=2/(w+1),half=(w-1)/2;
      let level=raw[0];
      const smooth=raw.map((v,i)=>{
        if(m===3)return level=alpha*v+(1-alpha)*level;
        const end=i+(m===1?half:0);
        if(end<w-1||end>=raw.length)return null;
        return (m===2?median:mean)(raw.slice(end-w+1,end+1));
      });
      return {raw,smooth,alpha,units:'Daily tickets',cols:['Day','Observed','Smoothed'],rows:raw.map((n,i)=>[i+1,n,smooth[i]??'—']),
        take:'Day 16 · '+raw[15]+' → '+fmt(smooth[15]),reading:m===3?'Today’s weight '+pct(alpha):w+' days',
        description:'On day 16, '+raw[15]+' observed tickets become '+fmt(smooth[15])+' after smoothing. '+smooth.filter(n=>n==null).length+' days have no full window.'};
    },
    draw(k,f){
      const {axes,key,dash,dot,teal,rust}=k;
      key(['Daily readings','Smoothed'],188,80,200,['#699592',rust]);
      const {X,Y}=axes({left:60,right:682,top:105,bottom:350,xt:[1,6,11,16,21,26,31],yt:ticks(120)});
      dash([[X(16),105],[X(16),350]],dim);
      trace(k,f.raw.map((n,i)=>[X(i+1),Y(n)]),'#699592',2,3.3);
      trace(k,f.smooth.map((n,i)=>n===null?null:[X(i+1),Y(n)]),rust,4);
      dot(X(16),Y(f.smooth[15]),6,rust);
    }
  });
  study({
    group:'Weekly patterns',question:'Is the weekend bump repeating or did it only happen once?',
    selector:'Time layout',choices:['Continuous','Week overlay','Weekday panels','Calendar grid'],
    controls:['Weekend lift/0 60/ riders','Weekly change/-3 6/ riders','Special Saturday/0 50/ extra riders'],defaults:[31,2,27],
    links:[graphics,['D3 examples · Calendar view','https://observablehq.com/@d3/calendar']],
    heading:'Align by calendar position or by date',
    evidence:'These eight synthetic weeks share a weekend effect plus one festival on Saturday of week five. A seasonal plot overlays weeks on the same seven positions. A subseries plot gathers successive Mondays, Tuesdays and so on into separate sequences with their own mean lines. Calendar tiles preserve the week and weekday as separate coordinates.',
    experiment:'Set the weekend lift to zero and inspect week five. Restore the regular lift, then vary weekly change. Look for an upward drift within each weekday panel.',
    rows:[
      ['time-plot','Chronological line','Joining successive days preserves the order of every rise and fall. Repeated peaks appear as a regular cadence along the timeline.','Seeing whether every Saturday grew is harder when those days are separated.','Find the tall peak in week five among the repeating pairs.','Plot one point per calendar day with equal date spacing. Retain week boundaries and show any missing readings.','Check that two weeks contain fourteen observations in order and equal date gaps occupy equal widths.'],
      ['seasonal-overlay','Seasonal overlay','Drawing one week over another puts all Saturdays at the same x position. A single festival can stand out from the repeated pattern.','Overlapping many weeks hides individual lines. The order of weeks is less obvious than on a continuous axis.','Read the emphasized week against the seven pale lines.','Overlay comparable cycles on a shared weekday axis. Preserve the original calendar and distinguish the chosen cycle.','Trace two dates of the same weekday to the same horizontal position and check their vertical values against the data.'],
      ['seasonal-subseries','Seasonal subseries','A panel per weekday turns each sequence of matching days into a mini timeline. Short reference lines show their separate means.','Reading one full week requires jumping between panels. A mean can move under a single exceptional day.','Follow successive Saturdays in their own panel and find the small orange mean line.','Split the series by recurring weekday. Keep chronological order inside every panel and use a common scale.','Check every day appears once. Recompute the mean in two panels and compare them at the shared y positions.'],
      ['calendar-heatmap','Calendar heatmap','Rows and columns encode week and weekday. Repeated high values form stripes, while a single event occupies one tile.','Shade alone makes nearby counts hard to compare. Include labeled values and avoid implying that an absent day is a quiet one.','Follow the two rightmost columns and locate week five.','Arrange each date at the intersection of its week and weekday. Preserve readings and use a stable intensity range.','Verify the first weekday, week boundary, highest tile and any missing days against the original dates.']
    ],
    compute([m,lift,trend,h]){
      const weeks=seq(8,i=>seq(7,j=>44+trend*i+(j>4?lift:0)+((i*5+j*7+3)%13)-6+(j===5&&i===4?h:0)));
      const means=seq(7,j=>mean(weeks.map(a=>a[j])));
      const max=Math.max(...weeks.flat());
      return {weeks,means,units:m===3?'Riders · shade 0–180':'Riders · 8 weeks',
        rows:weeks.flatMap((w,i)=>w.map((n,j)=>[i+1,weekdays[j],n,fmt(means[j])])),cols:['Week','Weekday','Riders','Weekday mean'],
        take:'Saturday mean '+fmt(means[5]),reading:'Week 5 · '+weeks[4][5],description:'The mean Saturday count is '+fmt(means[5])+'. Week five has '+weeks[4][5]+' Saturday riders. The highest daily count is '+max+'.'};
    },
    draw(k,f,[m]){
      const {axes,text,box,line,dot,label,heat,heatText,ink,teal,rust}=k;
      if(m===3){
        weekdays.forEach((day,j)=>text(day,135+83*j,84,'center',16,ink,650));
        f.weeks.forEach((a,i)=>{
          const y=95+i*36;
          label('W'+(i+1),77,y+22,'right');
          a.forEach((n,j)=>{box(95+j*83,y,80,33,heat(n/180),2);text(n,135+j*83,y+22,'center',16,heatText(n/180),650)});
        });
        return;
      }
      const {X,Y}=axes({left:62,right:676,top:101,bottom:350,xt:m===0?seq(8,i=>7*i):m===1?seq(7):[],xlim:[0,m===0?55:m===1?6:7],xf:i=>m===0?'W'+(i/7+1):weekdays[i],yt:ticks(200)});
      if(m===0){
        // Place week ticks at each seventh observation.
        seq(8).forEach(i=>line([[X(i*7),101],[X(i*7),350]],grid));
        trace(k,f.weeks.flat().map((n,i)=>[X(i),Y(n)]),teal,2.4,3);
        dot(X(33),Y(f.weeks[4][5]),6,rust);
      }else if(m===1){
        f.weeks.forEach((a,i)=>{if(i!==4)trace(k,a.map((n,j)=>[X(j),Y(n)]),'#90afae',2,3.4)});
        trace(k,f.weeks[4].map((n,j)=>[X(j),Y(n)]),rust,3.5,5);
      }else{
        weekdays.forEach((day,j)=>{
          const x=X(j),w=X(1)-X(0);
          line([[x,101],[x,350]],grid);
          label(day,x+w/2,375,'center');
          trace(k,f.weeks.map((week,i)=>[x+8+i*(w-16)/7,Y(week[j])]),teal,2,3.1);
          line([[x+2,Y(f.means[j])],[x+w-2,Y(f.means[j])]],rust,2.5);
        });
      }
      label(['One dot per day · festival in orange','Week 5 in orange','Week 1 → 8 in each panel · means in orange'][m],674,79,'right');
    }
  });
})();
