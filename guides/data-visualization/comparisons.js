// Comparing totals and their parts at North Quay.
(() => {
  'use strict';
  const {study,sum,seq,fmt,pct,signed,scale,nice,ticks,range,ports,colors,grid,dim,mint,warm,blue}=window.guide.chart;
  const amounts=['Wilke · Comparing amounts','https://clauswilke.com/dataviz/visualizing-amounts.html'];
  const perception=['Heer & Bostock · Replication of graphical perception experiments (PDF)','https://hci.stanford.edu/publications/2010/crowd-perception/heer-chi2010.pdf#page=3'];
  const bars=['Office for National Statistics · Bar charts','https://service-manual.ons.gov.uk/data-visualisation/chart-types/bar-charts'];
  study({
    group:'Reading amounts',question:'Which mark makes two almost equal passenger counts easiest to compare?',
    selector:'Mark',choices:['Bars','Dots','Lollipops','Ticket strips'],
    controls:['Cove passengers/20 160/ people','Route order/Along the coast,Most first','Numbers/Hide,Show'],defaults:[95,0,1],
    links:[perception,amounts,bars],
    heading:'What does the eye line up?',
    evidence:'Heer and Bostock repeated a ratio estimation experiment and found that position judgments were more accurate than length judgments in those tasks. The ends of zero-based bars also provide aligned positions. This example lets you compare endpoints on one axis. It does not predict which mark your audience will prefer.',
    experiment:'Hide numbers and set Cove to 95. Can you tell whether it carries more passengers than Bay? Sort the routes, try each mark, then show numbers to check.',
    rows:[
      ['horizontal-bars','Horizontal bar chart','Each route starts at zero. A bar twice as long means twice as many people. Left-aligned names make long categories easy to scan.','The biggest value sets the scale. A close race can look like a tie even when the numbers differ.','Line up the ends of the Bay and Cove bars.','Draw horizontal bars for the route counts. Preserve each label and start every bar at zero.','Check equal widths for equal counts and a two-to-one length ratio for 80 versus 40.'],
      ['dot-comparison','Cleveland dot plot','A dot locates each count on the same ruler. Empty space before the dot makes it easier to follow a guide across neighboring rows.','Dots alone give no sense of the total. Sparse rows also make it easy to lose the label.','Follow the pale rules from each route name to the dot.','Replace the bars with same-size dots. Keep a single count axis and link names to their rows with a faint rule.','Check that a tie aligns two dot centers and sorting keeps the names paired with the right counts.'],
      ['lollipop','Lollipop chart','A thin stem connects each baseline to a prominent endpoint. The stem helps trace the row without filling a large area.','A large marker can obscure tiny differences. Read the center of the cap.','Compare the end of each narrow stem with the dot on top.','Draw a thin zero-based stem capped with a dot on each route row. Preserve counts and labels.','Verify the center of each cap lands at the count and the stem starts at zero.'],
      ['unit-strip','Unit strip chart','A strip of equal tiles turns a count into repeatable groups. Each complete ticket stands for ten passengers here.','Prominent gaps or partial symbols make exact comparisons harder. State the unit and expose the underlying count.','At 95 passengers, find nine whole tickets and half a ticket.','Group each count into equal ten-person tiles. Keep the same axis and fill a fractional final tile.','For 20, 25 and 30 people, verify two, two and a half, then three tiles. Check the key against the raw data.']
    ],
    compute([m,b,sort,labels]){
      const data=[90,b,124,44,74].map((n,i)=>[ports[i],n]);
      if(sort)data.sort((a,b)=>b[1]-a[1]);
      return {data,units:'Passengers by route',cols:['Route','People','Units of ten'],rows:data.map(([p,n])=>[p,n,n/10]),
        take:m===3?'One ticket = 10 passengers':'Bay and Cove · counts',reading:labels?Math.abs(90-b)+' people apart':'Count labels hidden',
        description:labels?'Cove carries '+b+' passengers. Bay carries 90. The gap is '+Math.abs(90-b)+'.':'Compare the marks first. Show numbers or inspect the table to check.'};
    },
    draw({axes,bars,line,text,box,dot,ink,teal,rust},f,[m,,,labels]){
      const {X}=axes({left:109,right:639,top:76,bottom:362,xt:ticks(160),vertical:true});
      f.data.forEach(([p,n],i)=>{
        const y=101+i*55,col=p==='Cove'?rust:teal;
        text(p,28,y+6,'left',18,ink,650);
        if(m===0)bars(X(0),X(n),y,31,col);
        if(m===1)line([[X(0),y],[X(160),y]],'#b2c9c4',1.4);
        if(m===2)line([[X(0),y],[X(n),y]],col,3);
        if(m===1||m===2)dot(X(n),y,9,col);
        if(m===3)for(let j=0;j<16;j++){
          box(X(10*j),y-13,30,26,'#dbe6dd',3);
          if(n>10*j)box(X(10*j),y-13,30*Math.min(1,(n-10*j)/10),26,col,2);
        }
        if(labels)text(n,m===3?686:X(n)+16,y+6,m===3?'right':'left',18,col,700);
      });
    }
  });
  study({
    group:'Area and radius',question:'Why does doubling my bubble value make it look four times larger?',
    selector:'Size rule',choices:['Radius follows count','Area follows count','Square area'],
    controls:['First count/20 80/ people','Second count/20 160/ people'],defaults:[50,100],
    links:[['Wilke · Proportional ink','https://clauswilke.com/dataviz/proportional-ink.html'],perception],
    heading:'Square the radius to recover the area',
    evidence:'The area of a circle is π times radius squared. Doubling a radius multiplies area by four. To show a total by area, scale the radius with the square root of that total. The same principle applies to square side lengths. Each view fixes the larger mark and reports the area ratio without stroke or padding.',
    experiment:'Use 40 and 80. Switch between direct radius and proportional area. Compare the factor printed below the shapes with the true count ratio.',
    rows:[
      ['radius-error','Bubble radius error','If count controls radius directly, the filled area grows with the square of the count. Large categories get exaggerated.','Readers may treat ink as the quantity. This deliberately distorted example is a diagnostic for a size scale.','Double the second count and compare the two ratios below.','Audit the quantity-to-radius mapping. Keep centers and totals fixed, calculate the implied ink ratio and flag a squared effect.','Check the input pair 40 and 80. A radius ratio of two gives area ratio four. A proportional area display should give two.'],
      ['bubble-area','Proportional bubble area','Taking a square root before setting radius makes twice the count occupy twice the disk area.','Area ratios can be difficult to judge by eye even when mathematically accurate. Keep a size key or values nearby.','With counts 40 and 80, the second diameter is about 1.41 times the first.','Size each disk by the square root of its count. Preserve centers and show a count key.','Divide the squared radii and compare the result with the original count ratio. Check equal and very unequal inputs.'],
      ['square-area','Proportional squares','Scaling both sides by the square root of a quantity keeps the square’s area proportional. Matching edges offer a second size cue.','The longer side does not double when the value doubles. Labels are needed for precise reading.','Compare side lengths with the reported area ratio.','Encode the totals by square area. Keep the centers fixed and use one conversion factor for both axes.','Multiply each width by its height. The ratio of those products should equal the ratio of counts.']
    ],
    compute([m,a,b]){
      const max=Math.max(a,b),sizes=[a,b].map(n=>200*(m?Math.sqrt(n/max):n/max));
      const ratio=(sizes[1]/sizes[0])**2;
      return {sizes,ratio,units:'Two route totals',cols:['Route','People',m===2?'Side (units)':'Diameter (units)','Area (units²)'],
        rows:sizes.map((d,i)=>[ports[i],[a,b][i],d,d*d*(m===2?1:Math.PI/4)]),
        take:'Cove ÷ Bay · count '+fmt(b/a,2)+'×',reading:'Area '+fmt(ratio,2)+'×',
        description:'Cove has '+fmt(b/a,2)+' times Bay’s count and occupies '+fmt(ratio,2)+' times its area.'};
    },
    draw({box,dot,text,line,ink,teal,rust},f,[m]){
      f.sizes.forEach((s,i)=>{
        const x=190+340*i,y=220,col=[teal,rust][i];
        text(f.rows[i][0]+'  ·  '+f.rows[i][1],x,95,'center',21,ink,650);
        if(m===2)box(x-s/2,y-s/2,s,s,col);else dot(x,y,s/2,col,null,0);
        line([[x-s/2+2,y],[x+s/2-2,y]],'white',2);
        text((m===2?'Side ':'Diameter ')+fmt(s),x,365,'center',18,col,650);
      });
    }
  });
  study({
    group:'Ranking priorities',question:'Should the most common delay go first if another delay costs more time?',
    selector:'Measure',choices:['Frequency','Minutes lost','Cumulative share'],
    controls:['Ramp incidents/4 38','Ramp delay/1 20/ min','Top causes/1 5'],defaults:[21,3,2],
    links:[['ASQ · Pareto charts','https://asq.org/quality-resources/pareto'],amounts],
    heading:'The first bar depends on the question',
    evidence:'ASQ describes Pareto analysis by frequency or by a measure such as cost or time. Here total lost minutes are incidents times assumed minutes per incident. The cumulative curve uses a second scale from zero to 100% and adds the causes in descending order of lost minutes. No fixed 80% split is assumed.',
    experiment:'Set Ramp incidents to 21. Increase minutes per incident from 1 to 12. Compare the first two causes by incident count and total time, then inspect the cumulative curve.',
    rows:[
      ['frequency-rank','Frequency ranking','Sorting by count brings common delay reports together. The first rows cover the most incidents for a fixed number of causes.','A frequent short delay can matter less than a rare long one. The minute labels expose that distinction.','Watch the little duration beside Ramp when you change its cost.','Rank the same incident categories by count. Keep durations visible and label the combined share for the selected top group.','Recompute the top counts from the raw rows, test a tie and check that changing only duration preserves the order.'],
      ['impact-rank','Impact ranking','Multiplying frequency by duration turns each cause into minutes lost. An infrequent but long outage can lead the list.','The example treats each delay as independent. Overlapping incidents can double-count lost time.','Check when Ramp passes Tide as its duration rises.','Order causes by total delay minutes. Preserve both input columns and clarify how overlapping incidents are handled.','Verify the per-cause products, sort descending and compare their sum with the ledger.'],
      ['pareto','Pareto chart','The descending bars identify the largest causes. Each point on the cumulative line includes everything to its left.','The line reads against a percentage scale. Its height cannot be compared directly to a bar in minutes.','Follow the orange point above the last highlighted bar to the percentage readout.','Show descending lost minutes with a cumulative percentage curve. Keep all causes, label both scales and highlight the selected first causes.','Check that the cumulative increments equal each category’s fraction of total minutes and the final point reaches 100%.']
    ],
    compute([m,a,b,k]){
      const data=['Ramp','Tide','Crew','Freight','Gate'].map((p,i)=>{const count=[a,9,16,6,25][i],time=[b,17,5,8,2][i];return {p,count,time,val:m?count*time:count}});
      data.sort((a,b)=>b.val-a.val);
      const total=sum(data.map(d=>d.val));
      let n=0;
      const rows=data.map(d=>{n+=d.val;d.cum=n/total;return [d.p,d.count,d.time,d.time*d.count,pct(d.cum)]});
      const share=pct(data[k-1].cum);
      return {data,rows,units:m?'Minutes lost':'Number of incidents',cols:['Cause','Incidents','Minutes each','Minutes lost','Cumulative '+(m?'time':'count')],
        take:'First '+k+' of 5 · '+share,reading:m?'of lost minutes':'of incidents',description:'The first '+k+' causes account for '+share+' of '+(m?'lost minutes.':'incidents.')+' Ramp takes '+b+' minutes each time.'};
    },
    draw({text,axes,line,box,label,dot,teal,rust,ink},f,[m,,,k]){
      const high=nice(f.data[0].val*1.17,4);
      const {Y}=axes({left:58,right:637,yt:ticks(high),bottom:326,top:86});
      if(m===2)ticks(1).forEach(t=>label(pct(t),691,Y(t*high)+5,'right'));
      const path=f.data.map((d,i)=>{
        const x=116+i*115,Yd=Y(d.val);
        box(x-39,Yd,78,326-Yd,i<k?teal:'#b1c9c5');
        text(d.val,x,Yd<299?Yd+21:Yd-7,'center',16,Yd<299&&i<k?'white':ink,650);
        text(d.p,x,351,'center',17,ink,650);
        label(d.time+' min each',x,375,'center');
        box(x-36,384,72,4,grid);box(x-36,384,72*d.time/20,4,blue);
        return [x,Y(d.cum*high)];
      });
      if(m===2){
        line(path,'#f9f8f2',6);line(path,rust,3);path.forEach(([x,y],i)=>dot(x,y,i===k-1?8:5,rust));
      }
    }
  });
})();
