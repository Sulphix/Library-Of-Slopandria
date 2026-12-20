(() => {
  'use strict';
  const {study,sum,seq,fmt,pct,signed,scale,nice,ticks,range,ports,colors,grid,dim,mint,warm,blue,separate,quantile}=window.guide.chart;
  const guide=['Datawrapper · Choosing a chart type','https://www.datawrapper.de/blog/chart-types-guide'];
  const lineGuide=['ONS · Line charts and the order of time','https://service-manual.ons.gov.uk/data-visualisation/chart-types/line-chart'];
  const fred=['Federal Reserve Bank of St. Louis · Growth formulas','https://fred.stlouisfed.org/help/data/understanding-the-data/formulas-calculate-growth-rates'];
  const index=['FRED · Setting a series to 100 on a chosen date','https://fred.stlouisfed.org/help/graphs/customize-a-fred-graph/edit-data-series-units/'];
  const d3=(title,slug)=>['D3 · '+title,'https://d3js.org/d3-scale/'+slug];
  study({
    group:'Start and finish',question:'Which ferry gained riders even though it finished near the bottom?',
    selector:'Comparison',choices:['Slope','Dumbbell','Difference'],
    controls:['Bay in June/20 120/ riders','Cove in June/20 120/ riders'],defaults:[77,63],
    links:[guide,['Tableau Playbook · Dumbbell charts','https://www.pluralsight.com/resources/blog/guides/tableau-playbook-dumbbell-chart'],lineGuide],
    heading:'Two observations leave the path unknown',
    evidence:'The same five routes have counts in March and June. A slope chart keeps both rankings and the direction of each change. A dumbbell keeps each route in one row. Subtracting start from finish leaves just the signed change. None of these displays can tell us what happened in April or May.',
    experiment:'Set Bay to 77 and Cove to 63. Compare their crossing in the slope chart with the two lengths in the difference view. Set Cove to 85 to test an unchanged route.',
    rows:[
      ['slopegraph','Slopegraph','Joining two values on matching vertical axes shows both direction and relative order. Lines cross when the order swaps.','Ties and many crossings make paths hard to follow. Two dates cannot show the trajectory between them.','Trace the Bay line from its March label through June.','Join the same routes at two dates with a slopegraph. Use equal vertical scales and label both ends.','Check equal values yield a flat line. Compare endpoint ranks and inspect every tie for text collisions.'],
      ['dumbbell','Dumbbell plot','A connector spans two measured positions within a single row. The length shows the gap while the open and filled marks identify the dates.','A small or zero gap can merge the markers. Keep endpoint values available.','Track each open March circle to its solid June point.','Use one row per route and connect both dates on a single count axis. Preserve the earlier and later marker styles.','Verify the span equals the absolute difference. Test a loss, a gain and equal endpoints.'],
      ['difference-bars','Diverging change bars','Subtracting the starting value gives each route one signed amount. A central zero divides losses from gains.','This view hides the original scale of each route. Two equal gains may be very different percentage changes.','Read the numbers at opposite sides of zero. Compare them with June totals.','Plot signed changes about a common zero. Keep the start and end data in the accessible table.','Compute end minus start for every row. Confirm decreases extend left and zero change has no bar.']
    ],
    compute([m,b,c]){
      const old=[55,85,32,93,67],now=[b,c,47,105,56],d=now.map((x,i)=>x-old[i]);
      return {old,now,d,units:'March to June · riders',rows:d.map((x,i)=>[ports[i],old[i],now[i],signed(x)]),
        cols:['Route','March','June','Change'],take:'Bay '+signed(d[0])+'  ·  Cove '+signed(d[1]),reading:'Total '+signed(sum(d)),
        description:'From March to June, Bay changes by '+signed(d[0])+' riders and Cove by '+signed(d[1])+'. Across all five routes the change is '+signed(sum(d))+'.'};
    },
    draw({axes,line,dot,text,bars,ink,rust,teal},f,[m]){
      if(m===0){
        const y=scale(20,120,364,107);
        const a=separate(f.old.map(y),91,370,28),b=separate(f.now.map(y),91,370,28);
        for(const [x,name] of [[169,'March'],[548,'June']]){
          line([[x,103],[x,368]],grid,2);text(name,x,80,'center',16,dim,600);
        }
        f.d.forEach((v,i)=>{
          const y1=y(f.old[i]),y2=y(f.now[i]),col=i===1?rust:colors[i];
          line([[141,a[i]],[169,y1],[548,y2],[575,b[i]]],col,3);
          dot(169,y1,6,col);dot(548,y2,6,col);
          text(ports[i]+'  '+f.old[i],133,a[i]+6,'right',17,ink,650);
          text(f.now[i]+'  '+ports[i],583,b[i]+6,'left',17,ink,650);
        });
      }else{
        const {X}=axes({left:109,right:641,top:98,bottom:361,xt:m===1?ticks(120):range(-80,80,4),vertical:true});
        if(m===1){
          dot(242,79,7,'white',ink,2);text('March',258,84);
          dot(380,79,6,teal);text('June',396,84);
        }else line([[X(0),92],[X(0),361]],ink,1.5);
        f.d.forEach((v,i)=>{
          const y=123+51*i;
          text(ports[i],25,y+5,'left',17,ink,600);
          if(m===1){
            line([[X(f.old[i]),y],[X(f.now[i]),y]],'#82a7a4',5);
            dot(X(f.old[i]),y,9,'white',ink,2);
            dot(X(f.now[i]),y,6,teal);
            text(signed(v),688,y+5,'right',16,ink,650);
          }else{
            bars(X(0),X(v),y,26,v<0?rust:teal);
            text(signed(v),X(v)+(v<0?-8:8),y+5,v<0?'right':'left',16,ink,650);
          }
        });
      }
    }
  });
  study({
    group:'Reconciling a total',question:'How did an almost full ferry end up half empty?',
    selector:'Journey view',choices:['Waterfall','Step line','Stop changes'],
    controls:['Board at Bay/4 48/ people','Leave at Cove/6 64/ people','Board at Jetty/2 50/ people'],defaults:[27,59,13],
    links:[['Microsoft · Running totals in a waterfall chart','https://support.microsoft.com/en-us/excel/create-a-waterfall-chart'],lineGuide],
    heading:'Walk from opening load to final load',
    evidence:'North Quay starts with 90 riders. Each named stop records a net flow, positive when people board. A floating column starts at the old balance and ends at the new one. The step view assumes that the load stays fixed between stops. Stops are ordered categories here. Their spacing represents no travel time.',
    experiment:'Make Cove a large loss. Compare the upper edge before it and the lower edge after it. Use the table to reconcile the final count from the four changes.',
    rows:[
      ['waterfall','Waterfall chart','Floating bars add or remove a quantity from the previous balance. The opening and closing totals return to zero so the whole change can be checked.','Calling a subtotal another increase would count it twice. A reader also needs an unambiguous sign for each movement.','Follow the dashed line from the top of Bay to the start of the Cove drop.','Build a waterfall from the opening load, signed increments and closing load. Anchor only balances at zero and keep stop order.','Add the signed increments to the opening total. Match each floating start to the prior end and verify the final bar.'],
      ['step-after','Step chart','A horizontal run shows a quantity that stays fixed until a recorded event changes it. The jump lands on the event itself.','A step asserts the old value remained valid. That assumption fails for continuous change measured only occasionally.','Look at the horizontal plateau leading up to Cove.','Use a step-after line with a jump at each stop. Keep the load constant between boarding events.','Check immediately before, at and after a stop. The new value should persist until the next event.'],
      ['net-flow','Net flow by event','Drawing each signed change from zero makes large gains and losses comparable regardless of the starting balance.','Entries and exits can cancel. A net change of zero does not establish that nobody moved.','Compare the largest upward and downward bars with the closing load.','Show signed net flow per stop, keeping opening and closing totals as separate context.','Recompute boardings minus exits for every event. Confirm the sum equals closing load minus opening load.']
    ],
    compute([m,a,b,c]){
      const flow=[0,a,-b,-21,c,0],vals=[];let total=90;
      for(const n of flow){total+=n;vals.push(total)}
      const names=['Open',...ports.slice(0,4),'Close'];
      return {flow,vals,names,units:m===2?'Riders gained or lost':'Riders on board',cols:['Point','Net change','On board'],rows:vals.map((n,i)=>[names[i],i&&i<5?signed(flow[i]):'—',n]),
        take:'Opening 90  ·  Net '+signed(total-90),reading:'Closing '+total,description:'The ferry starts with 90 and ends with '+total+' riders. The change across the four stops is '+signed(total-90)+'.'};
    },
    draw({axes,box,line,text,dash,dot,ink,rust,teal},f,[m]){
      const {Y}=axes({left:62,right:680,top:87,bottom:344,yt:m===2?range(-80,80,4):ticks(200)});
      const path=[];
      f.vals.forEach((n,i)=>{
        const x=111+104*i,cap=!i||i===5,d=f.flow[i],col=cap?ink:d>0?teal:rust;
        text(f.names[i],x,374,'center',17,ink,600);
        if(m===1){
          if(i)path.push([x,Y(f.vals[i-1])]);
          path.push([x,Y(n)]);
          text(n,x,Y(n)-11,'center',16,ink,650);
        }else{
          if(m===2&&cap){text(n,x,Y(0)-15,'center',16,dim);return}
          const a=Y(m===2||cap?0:n-d),b=Y(m===2?d:n);
          box(x-32,Math.min(a,b),64,Math.abs(a-b),col);
          if(m===0&&i!==5)dash([[x+32,b],[x+72,b]],dim);
          text(cap?n:signed(d),x,Math.min(a,b)-10,'center',17,col,650);
        }
      });
      if(path.length){
        line(path,teal,3.8);
        path.forEach(([x,y],i)=>{if(!i||i%2===0)dot(x,y,5,teal)});
      }
    }
  });
  study({
    group:'Computing growth',question:'How do I compare growth on routes that started far apart?',
    selector:'Vertical measure',choices:['Rider count','Index','Change from start','Growth since start'],
    controls:['Bay in January/20 80/ riders','Cove added each month/2 14/ riders','Bay added each month/2 14/ riders'],defaults:[35,9,7],
    links:[index,fred],
    heading:'Hold the reference period still',
    evidence:'A fixed-base index divides each count by its January count and multiplies by 100. Subtract 100 to get percentage growth since January. An absolute change subtracts the starting count. The experiment keeps a positive base and adds a constant number of riders each month, so its straight lines illustrate arithmetic growth.',
    experiment:'Give both routes the same monthly gain. Compare rider totals and the indexed view. Increase Bay’s January count without changing the gain. Watch the change in relative growth.',
    rows:[
      ['level-series','Absolute levels','A shared count axis shows how many riders each service carries. Similar slopes mean similar additions per month.','The same addition matters more relative to a smaller starting route. The slope alone does not give a growth rate.','Compare the vertical gap at the left with the gap at the right.','Plot both monthly count series on a common scale. Keep their true starting levels and use the same months.','Read back the January and June counts from the chart and compare the differences with the source table.'],
      ['base-index','Rebased index','Starting both series at 100 makes proportional change visible. A value of 130 means 30% above the starting level.','A tiny base can dominate the result, and a zero base prevents division. The index hides differences in initial size.','Both lines start together. Change Bay’s initial count and watch the fan open or close.','Index both series to 100 in one common month. Preserve the raw baseline counts and flag missing or zero bases.','Verify the common start of 100 and check that doubling a count lands at 200.'],
      ['absolute-change','Absolute change from baseline','Subtracting each starting count removes the initial gap. The line height now reports riders gained since January.','Equal gains can mean very different growth rates. Without the reference month, none of the differences can be calculated.','Change the January count. The starting bars move while the change lines stay fixed. Equal monthly additions make them coincide.','Subtract the first observed count in the agreed baseline month. Keep rider units and compare the resulting changes.','Confirm that both lines start at zero and adding the baseline back reconstructs every original count.'],
      ['relative-change','Percentage change from baseline','Dividing the gain by the starting count makes relative growth comparable. Doubling a count means a gain of 100%.','A percentage gain depends on its denominator. Switching the start and finish does not simply reverse the sign.','Compare the percentage beside each line with its January count in the table.','Show percentage change from one fixed starting month. Keep the base values available and label the result as change.','Check that a rise from 40 to 60 shows +50% and a return from 60 to 40 would show about −33.3%.']
    ],
    compute([m,a,gc,gb]){
      const raw=[[a,gb],[110,gc]].map(([base,r])=>seq(6,i=>base+r*i));
      const data=raw.map(v=>v.map(n=>[n,100*n/v[0],n-v[0],100*(n/v[0]-1)][m]));
      const names=['Jan','Feb','Mar','Apr','May','Jun'],show=n=>fmt(n)+(m===3?'%':'');
      const units=['Riders','January = 100','Added riders','Growth since January'][m];
      return {raw,data,names,show,units,cols:['Month','Bay riders','Cove riders','Bay · '+units,'Cove · '+units],rows:names.map((name,i)=>[name,raw[0][i],raw[1][i],show(data[0][i]),show(data[1][i])]),
        take:'June · Bay '+show(data[0][5]),reading:'Cove '+show(data[1][5]),description:'Bay starts at '+a+' and adds '+gb+' each month. Cove starts at 110 and adds '+gc+'. June values on this scale are '+show(data[0][5])+' and '+show(data[1][5])+'.'};
    },
    draw({axes,line,dot,text,dash,bars,ink,rust,teal},f,[m]){
      const high=nice(Math.max(...f.data.flat())*1.08,20);
      const {X,Y}=axes({left:70,right:578,xt:seq(6),xf:i=>f.names[i],yt:ticks(high),yf:f.show,top:m===2?148:86,bottom:346});
      if(m===2){
        text('January counts',70,92,'left',16,ink,650);
        f.raw.forEach((a,i)=>{
          const y=77+31*i,col=i?rust:teal;
          text(ports[i],295,y+5,'right',16,col,600);
          bars(312,312+2*a[0],y,16,col);
          text(a[0],322+2*a[0],y+5,'left',16,ink,600);
        });
      }
      const targets=separate(f.data.map(v=>Y(v[5])),m===2?152:100,339,25);
      f.data.forEach((v,i)=>{
        const pts=v.map((n,j)=>[X(j),Y(n)]),col=i?rust:teal;
        if(!i)line(pts,col,4.5);else dash(pts,col,3,[9,5]);
        pts.forEach(([x,y])=>dot(x,y,i?3.5:6,col));
        line([pts.at(-1),[598,targets[i]]],col,1.5);text(ports[i],604,targets[i]+5,'left',17,col,660);
      });
    }
  });
  study({
    group:'Distance on a ruler',question:'How do I see a small route and a huge terminal on the same axis?',
    selector:'Position scale',choices:['Linear','Logarithmic','Square root'],
    controls:['Smallest stop/1 10/ trips','Large terminal/100 10000 100/ trips'],defaults:[2,1600],
    links:[d3('Linear mapping','linear'),d3('Logarithmic mapping','log'),d3('Power mapping','pow'),['Wilke · Axes and coordinates','https://clauswilke.com/dataviz/coordinate-systems-axes.html']],
    heading:'The number under a tick still describes the raw trips',
    evidence:'A linear axis uses a fixed distance for an addition. A logarithmic axis uses a fixed distance for a ratio and cannot include zero here. The square-root transformation compresses large values less strongly and still represents zero. All three views position dots. Extending transformed lengths from a baseline would invite a different reading.',
    experiment:'Set the small stop to 5. The first four counts double at every row. Compare those gaps on each axis, then increase the large terminal to 10,000.',
    rows:[
      ['linear-scale','Linear position scale','Equal additions move a point by equal distances. Subtracting two readings corresponds directly to the spacing between marks.','A very large maximum can crowd small values against one edge. Labels or a second view may be needed.','Raise the maximum and watch how the first four dots bunch up.','Map all values to position with one linear scale. Keep the observed units and the largest value in view.','Confirm equal numeric intervals occupy equal distances and the smallest marks remain distinguishable.'],
      ['log-scale','Logarithmic position scale','Equal multiplication factors produce equal spacing. The same doubling step is visible near 1 and near 1,000.','Zero and negative counts cannot appear on this positive log axis. Avoid adding an arbitrary constant without disclosing the change.','Find the three equally spaced doublings and read the raw tick labels.','Place positive counts on a logarithmic axis. Preserve raw tick labels and treat zero or missing counts explicitly.','Compare 2 to 4 with 4 to 8. Their pixel gaps should match, and zero must be flagged separately.'],
      ['sqrt-scale','Square-root position scale','Taking the square root opens up smaller values while keeping a finite position for zero. Equal gaps now represent equal increments in square root.','Equal additions and equal multipliers usually occupy unequal distances. Label the transformation prominently.','Read the labeled zero, then compare the largest and smallest doubling gaps.','Use a square-root axis for nonnegative point positions. Preserve raw labels and expose the transformation.','Check that values 0, 25 and 100 land at evenly spaced positions. Test very small counts as well.']
    ],
    compute([m,a,b]){
      const v=[a,2*a,4*a,8*a,100,b];
      const hi=m===1?10**Math.ceil(Math.log10(b)):m===2?Math.ceil(Math.sqrt(b)/4)**2*16:b;
      const lo=m===1?1:0,fn=[x=>x,Math.log10,Math.sqrt][m],X=scale(fn(lo),fn(hi),119,576);
      const labels=m===1?seq(Math.round(Math.log10(hi))+1,i=>10**i):m===2?ticks(Math.sqrt(hi)).map(x=>x*x):ticks(hi);
      const pos=v.map(x=>X(fn(x)));
      return {v,pos,labels,at:n=>X(fn(n)),units:'Trips · '+['linear','log base 10','square root'][m],cols:['Stop','Trips','Axis fraction'],rows:v.map((n,i)=>[ports[i],n,pct((pos[i]-119)/457,2)]),
        take:'First four · ×2 each time',reading:'Largest '+fmt(b),description:'The first four stops double from '+a+' to '+8*a+' trips. The largest terminal has '+fmt(b)+' trips.'};
    },
    draw({text,label,line,dot,ink,rust,teal},f){
      for(const n of f.labels){const x=f.at(n);line([[x,72],[x,358]],grid,1.5);label(fmt(n),x,381,'center')}
      f.v.forEach((n,i)=>{
        const y=94+48*i;
        line([[119,y],[576,y]],grid);text(ports[i],26,y+6,'left',17,ink,620);
        dot(f.pos[i],y,8,i<4?teal:rust);
        text(fmt(n),687,y+6,'right',18,ink,650);
      });
    }
  });
  study({
    group:'Classifying readings',question:'Why do the same delays change categories when one outlier arrives?',
    selector:'Breaks',choices:['Equal intervals','Quantiles','Fixed limits'],
    controls:['Longest delay/36 180/ min','Central delays/10 28/ min'],defaults:[68,18],
    links:[d3('Equal intervals','quantize'),d3('Quantile bins','quantile'),d3('Custom thresholds','threshold')],
    heading:'Are boundaries set by distance, rank or policy?',
    evidence:'The equal-interval view divides zero to the sample maximum into four equal widths. Quantiles place boundaries at the interpolated 25th, 50th and 75th percentiles. Ties can make groups unequal. Fixed cutoffs at 10, 20 and 30 minutes are invented service categories. An observation on a boundary enters the higher category.',
    experiment:'Increase the longest delay. Compare the three numbers printed on the boundaries. Inspect which old readings change class and which remain in place.',
    rows:[
      ['equal-interval','Equal-interval bins','Equal numeric widths keep a consistent meaning for each color step within a chart.','One extreme maximum can force nearly all the other values into one interval. Recomputing breaks also changes comparisons.','Raise the maximum to 180 and count the readings in the first band.','Split the specified numerical range into equal-width classes. Preserve raw values in a table and publish the boundaries.','Check that interval widths match and each observation, including the maximum, belongs to one class.'],
      ['quantile-scale','Quantile classes','Rank-based breaks aim for a similar number of observations in each group. Crowded parts of the distribution get narrower bands.','Near-equal values may fall on opposite sides of a boundary. Tied observations may make class sizes unequal.','Compare successive band widths with the counts printed underneath.','Calculate class breaks using sample quantiles. Keep equal observations together and show the actual thresholds.','Check sorted ranks around each break, document interpolation and count ties and empty classes.'],
      ['threshold-scale','Fixed threshold classes','Preselected cutoffs keep a delay in the same class even as the rest of the sample changes.','A cutoff only matters if it corresponds to a real decision. This example uses illustrative limits.','Move just the longest delay. The printed boundaries stay at 10, 20 and 30.','Classify readings against declared thresholds independent of observed extremes. Keep the units on every legend.','Test values just below, equal to and just above each break. Confirm that adding an outlier leaves old classes intact.']
    ],
    compute([m,max,c]){
      const vals=[2,4,6,8,10,c-2,c-1,c,c+2,c+3,18,21,24,30,35,max].sort((a,b)=>a-b);
      const cuts=[1,2,3].map(i=>m===0?max*i/4:m===1?quantile(vals,i/4):10*i);
      const classes=vals.map(x=>cuts.filter(c=>x>=c).length);
      const sizes=seq(4,i=>classes.filter(k=>k===i).length);
      return {vals,cuts,classes,sizes,units:'Delay · minutes',cols:['Sorted rank','Minutes','Class'],rows:vals.map((n,i)=>[i+1,n,classes[i]+1]),
        take:'Breaks  '+cuts.map(c=>fmt(c,2)).join('  ·  '),reading:'16 delays',description:'The four classes contain '+sizes.join(', ')+' observations. Breaks are '+cuts.map(c=>fmt(c,2)).join(', ')+' minutes.'};
    },
    draw({text,line,box,label,dot,ink},f,[m,max]){
      const X=scale(0,max,44,673),palette=['#b5dfd6','#6db1a3','#217f7b','#173c4c'],bounds=[0,...f.cuts,max];
      for(let j=0;j<4;j++){
        const a=X(bounds[j]),b=X(bounds[j+1]);
        box(a,133,b-a,46,palette[j]);
        const x=45+j*162;
        box(x,297,138,55,palette[j],5);text(f.sizes[j]+' readings',x+69,331,'center',17,j<2?ink:'white',650);
        label('Class '+(j+1),x+69,375,'center');
      }
      const labels=separate(f.cuts.map(X),77,632,63);
      f.cuts.forEach((n,i)=>{
        const x=X(n);line([[labels[i],100],[x,133],[x,180]],ink,1.5);
        text(fmt(n,2),labels[i],93,'center',17,ink,650);
      });
      const ends=[];
      f.vals.forEach((n,i)=>{
        const x=X(n);let j=0;
        while(ends[j]!=null&&x-ends[j]<13)j++;
        ends[j]=x;dot(x,197+j*13,6.3,palette[f.classes[i]],ink,1);
      });
      label('0',44,271,'center');label(max+' min',673,271,'right');
    }
  });
})();
