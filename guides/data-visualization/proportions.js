(() => {
  'use strict';
  const {study,sum,seq,fmt,pct,signed,scale,nice,ticks,range,ports,colors,grid,dim,mint,warm,blue}=window.guide.chart;
  const amounts=['Wilke · Comparing amounts','https://clauswilke.com/dataviz/visualizing-amounts.html'];
  const parts=['Wilke · Parts of a whole','https://clauswilke.com/dataviz/visualizing-proportions.html'];
  const nested=['Wilke · Nested proportions','https://clauswilke.com/dataviz/nested-proportions.html'];
  const tau=Math.PI*2;
  const modes=['Walk','Cycle','Drive'];
  study({
    group:'One whole',question:'Which view shows that half the riders arrive on foot?',
    selector:'Chart',choices:['Pie','Donut','Strip','Waffle'],
    controls:['Walking share/15 60/%','Cycling share/10 35/%','First category/Walk,Cycle,Drive'],defaults:[50,21,0],
    links:[parts,['CDC · A waffle chart and its total','https://www.cdc.gov/cove/data-visualization-types/waffle-and-gauge.html']],
    heading:'One denominator and three mutually exclusive groups',
    evidence:'Each person in this synthetic group of 100 reports one arrival mode. Driving fills the remainder. Slices use turn angle, the strip uses length and a square in the waffle stands for one person. In the donut the hole removes ink evenly across all slices. With a different total a 100-cell grid would need rounding or fractional cells.',
    experiment:'Set walking to 50%. Move it into the middle of the order. Compare the semicircle, the half strip and the rows of squares. Now try 48% with the same cycling share.',
    rows:[
      ['pie','Pie chart','A complete turn stands for everyone. Half a turn makes a half share easy to spot, especially with few groups.','Close wedges lack a common edge for comparison. Missing or overlapping groups make a full circle misleading.','Find the straight diameter formed by the edges of a 50% slice.','Show the arrival mix in a pie chart. Keep mutually exclusive counts and label each share with its category.','Verify the shares total 100%, each angle equals its fraction of a turn and no category is omitted.'],
      ['donut','Donut chart','Each share spans part of a ring. The center can carry a useful total while the arc still shows the fraction.','A small or very thin ring leaves little room for precise labels. The center must use the same denominator as the slices.','Trace the three arcs around the fixed rider count.','Use a constant-width ring for mode share and put the number of riders in the center. Preserve the category order.','Confirm that the ring totals one turn and the center matches the sum of the underlying groups.'],
      ['segmented-strip','Divided percentage bar','One straight strip represents the whole. Distance from either end gives a reference for the first and last shares.','A middle segment has no fixed starting point. Its width may be hard to compare across separate strips.','Move Walk to the middle and check both ends against the ticks.','Display one 100% bar with adjacent, labeled arrival modes. Preserve shares and show a common percentage axis.','Check that every segment spans exactly its share of total width and the last edge lands at 100%.'],
      ['waffle','Waffle chart','One tile per rider lets you count units directly. A complete row of ten represents ten percent in this example.','Rounding each category independently can leave holes or extra cells. This example uses exactly 100 riders.','Count full rows, then count the split row from the left.','Build a ten-by-ten unit chart of arrivals with one square per percentage point. Preserve the total and explain fractional cases.','Count all filled cells by category. With 100 riders the cell counts must match the input counts exactly.']
    ],
    compute([m,a,b,o]){
      const raw=[a,b,100-a-b],ids=seq(3,i=>(i+o)%3);
      let j=0;
      const data=ids.map(i=>{const start=j;j+=raw[i];return {i,n:raw[i],start,end:j}});
      return {raw,data,units:'100 riders · arrival mode',cols:['Mode','People','Share','Angle'],rows:data.map(d=>[modes[d.i],d.n,d.n+'%',fmt(d.n*3.6)+'°']),
        take:'Walk '+a+'%  ·  Cycle '+b+'%',reading:'Drive '+raw[2]+'%',description:'Of 100 riders, '+a+' walk, '+b+' cycle and '+raw[2]+' drive.'};
    },
    draw({slice,text,box,axes,line,ink,teal},f,[m]){
      if(m===2){
        const {X}=axes({left:52,right:666,xt:ticks(100),xf:v=>v+'%',vertical:true,top:107,bottom:248});
        f.data.forEach(d=>box(X(d.start),136,X(d.end)-X(d.start),81,colors[d.i]));
      }
      for(const [j,d] of f.data.entries()){
        if(m<2)slice(204,225,m?81:0,150,tau*(d.start/100-.25),tau*(d.end/100-.25),colors[d.i]);
        if(m===3)for(let i=d.start;i<d.end;i++)box(68+(i%10)*31,73+Math.floor(i/10)*31,27,27,colors[d.i],4);
        const x=m===2?64+j*204:418,y=m===2?333:141+j*84;
        box(x,y-17,20,20,colors[d.i],4);
        text(modes[d.i],x+33,y,'left',19);
        text(d.n+'%',m===2?x+165:665,y,'right',22,ink,700);
        if(m!==2)line([[x,y+21],[665,y+21]],grid);
      }
      if(m===1){
        text('100',204,229,'center',37,teal,700);
        text('riders',204,253,'center',17);
      }
    }
  });
  study({
    group:'Comparing groups',question:'How can I compare the mix on busy and quiet routes together?',
    selector:'Arrangement',choices:['Grouped','Stacked','100% stacked','Separate panels'],
    controls:['Cove capacity/40 200/ seats','Walking at Cove/5 75/%','Mode first/Walk,Cycle,Drive'],defaults:[165,40,0],
    links:[amounts,parts,['Heer & Bostock · Comparing unaligned marks (PDF)','https://hci.stanford.edu/publications/2010/crowd-perception/heer-chi2010.pdf#page=3']],
    heading:'What stays aligned?',
    evidence:'The four boats are full. The model rounds walking and cycling counts to whole riders and assigns the remainder to driving. Grouping aligns each category to a common zero. Stacking aligns only the first category. Equal-length stacks divide by a different passenger total on each route, so the scale changes to percentages.',
    experiment:'Make Cove the largest boat but give it a lower walking share than Bay. Compare walking counts, then shares. Put Cycle first and see which segments now have aligned starts.',
    rows:[
      ['grouped-bars','Grouped bars','Placing categories side by side gives each one the same baseline. The lengths show counts within and between routes.','Many categories turn into a dense cluster. The total is harder to read than in a single stack.','Compare only the Walk bar in each group against zero.','Group the mode counts by route. Start all bars at zero and use the same mode order in every cluster.','Measure two equal values across groups and verify matching lengths. Check an empty category keeps its slot.'],
      ['stacked-bars','Stacked bars','Lining up each segment after the previous one makes the far edge show the total while retaining the contributions.','Interior segments slide when earlier ones change. Small differences in their lengths are hard to read.','Find the longest full bar. Move its middle category to the left.','Stack passenger counts in the same order on every route. Preserve route totals and show them at the far ends.','Sum each row and verify that the last edge matches its total on the common count axis.'],
      ['normalized-stack','100% stacked bars','Each bar fills the same width. A small route and a large one can now be compared by their within-route percentages.','A full-length bar hides the difference in group sizes. Include each denominator. A zero total has no defined mix.','Read the sample sizes beside two equal-width bars.','Normalize each route to its own total. Retain the original rider count beside every 100% bar.','Check that every nonempty route fills the same width. Recompute the first segment from its unrounded count and total.'],
      ['small-multiples','Small multiples','One panel per mode lets the same quantity line up across routes. Shared scales keep equal counts equally long.','Independent scales could make a quiet panel look as busy as a much larger one. Very many panels shrink the marks.','Compare the 100 marks on each panel, then trace one route across the row.','Split the mode comparison into aligned panels. Preserve row order, count units and a common axis range.','Make two equal counts in different panels. Verify equal lengths and matching ticks before assessing differences.']
    ],
    compute([m,capacity,w,o]){
      const data=[100,capacity,115,78].map((n,i)=>{
        const walk=Math.round(n*[.55,w/100,.25,.38][i]),cycle=Math.round(n*[.13,.18,.4,.29][i]);
        return {n,a:[walk,cycle,n-walk-cycle]};
      });
      const order=seq(3,i=>(i+o)%3),n=data[1].a[0];
      return {data,order,units:m===2?'Share within each boat':'Riders on four full boats',
        cols:['Route','Walk','Cycle','Drive','All','Walk share'],rows:data.map((d,i)=>[ports[i],...d.a,d.n,pct(d.a[0]/d.n)]),
        take:'Cove · '+n+' walking',reading:pct(n/capacity)+' of '+capacity,
        description:n+' people walk at Cove, or '+pct(n/capacity)+' of its riders. At Bay, 55 of 100 walk.'};
    },
    draw({key,text,axes,bars,box,label,ink},f,[m]){
      const order=f.order;
      if(m!==3)key(order.map(i=>modes[i]),163,84,156,order.map(i=>colors[i]));
      if(m===3){
        order.forEach((j,k)=>{
          const left=104+k*196;
          key([modes[j]],left+35,86,126,[colors[j]]);
          const {X}=axes({left,right:left+166,top:100,bottom:353,xt:[0,100,200],vertical:true});
          f.data.forEach((d,i)=>{
            const y=131+i*62;
            if(!k)text(ports[i],23,y+5);
            bars(X(0),X(d.a[j]),y,23,colors[j]);text(d.a[j],X(d.a[j])+5,y+5,'left',15,ink,650);
          });
        });
        return;
      }
      const {X}=axes({left:132,right:641,top:103,bottom:362,xt:ticks(m===2?100:200),vertical:true,xf:n=>n+(m===2?'%':'')});
      f.data.forEach((d,i)=>{
        const y=136+i*62;
        text(ports[i],23,y+6,'left',18,ink,650);
        if(m===2)label('n '+d.n,125,y+5,'right',53);
        let x=0;
        order.forEach((j,k)=>{
          const length=m===2?100*d.a[j]/d.n:d.a[j];
          bars(X(x),X(x+length),y+(m?0:(k-1)*15),m?31:12,colors[j]);
          if(m)x+=length;
        });
        if(m===1)text(d.n,X(x)+7,y+6,'left',16,ink,650);
      });
    }
  });
  study({
    group:'Two categorical variables',question:'Are the low counts a route problem or just a short shift?',
    selector:'Encoding',choices:['Count heatmap','Share heatmap','Mosaic'],
    controls:['Evening departures/2 20','Evening Cove load/1 9/ per trip'],defaults:[5,8],
    links:[amounts,nested],
    heading:'One cell, two possible denominators',
    evidence:'The matrix counts riders by departure period and route. The share view divides each count by the total for its period. In the mosaic, column width recovers the period total and cell height encodes share within that period. Multiplying them gives area proportional to a joint count.',
    experiment:'Hold load fixed and double evening departures. Compare the bottom-line totals. Evening counts increase while the percentages within that shift stay put.',
    rows:[
      ['heat-table','Count heatmap','Equal-size cells line up two categories. A shared shade scale draws attention to large counts without rearranging the rows.','Long shifts naturally accumulate more people. Color alone is a poor way to recover a precise count.','Find the darkest evening cell and check its number.','Encode route-by-shift counts with one sequential scale. Keep row order, label values and show totals.','Confirm that equal counts in different shifts get identical fills and all cell counts sum to the rider total.'],
      ['within-group-share','Conditional share heatmap','Dividing by each column total reveals how riders split among routes within a shift. Volume moves to the margins.','The same percentage can represent very different counts. A zero denominator must stay distinct from a measured zero.','Compare the percentages when you change the number of evening trips.','Display each route as a fraction of its shift. Keep counts available and include every column denominator.','Recompute each percentage before rounding. Doubling a whole column should leave its shares unchanged.'],
      ['mosaic','Mosaic plot','A busy shift earns a wider column. Each route then takes its share of that height, so area represents its count among all riders.','Comparing a small interior tile across unequal columns requires reading both dimensions. Exact comparisons benefit from a table.','Compare the evening column width with the height of its Cove tile.','Size each shift by its rider total and split it by route. Keep every rider in exactly one tile.','Multiply each width share by its height share and compare with its count divided by the grand total.']
    ],
    compute([m,n,load]){
      const labels=['Morning','Midday','Evening'];
      const data=[[9,5,4],[4,6,5],[5,load,4]].map((a,i)=>a.map(v=>v*[12,8,n][i]));
      const totals=data.map(sum),rows=data.flatMap((a,i)=>a.map((v,j)=>[labels[i],ports[j],v,pct(v/totals[i]),pct(v/sum(totals))]));
      return {labels,data,totals,rows,units:['Riders · shade 0–180','Share · shade 0–100%','Width by shift total'][m],
        cols:['Shift','Route','Riders','Within shift','Of all'],
        take:'Evening · '+totals[2]+' riders',reading:'Cove '+pct(data[2][1]/totals[2]),
        description:'Cove accounts for '+data[2][1]+' of '+totals[2]+' evening riders. Evening service carries '+pct(totals[2]/sum(totals))+' of all riders.'};
    },
    draw({key,box,text,label,heat,heatText,ink,line},f,[m]){
      if(m===2){
        key(ports.slice(0,3),178,89,133);
        let x=42;
        f.data.forEach((a,i)=>{
          const w=636*f.totals[i]/sum(f.totals);let y=106;
          a.forEach((v,j)=>{
            const h=224*v/f.totals[i];
            box(x,y,w,h,colors[j]);
            if(w>32&&h>=22)text(v,x+w/2,y+h/2+5,'center',16,j===1?'#182431':'white',700,w-5);
            y+=h;
          });
          line([[x,106],[x,330]],'#f9f8f2',1);
          text(f.labels[i],x+w/2,355,'center',17,ink,620,w-3);
          label(f.totals[i],x+w/2,377,'center',w-2);x+=w;
        });
        return;
      }
      f.data.forEach((a,i)=>{
        const x=123+i*185;
        text(f.labels[i],x+89,91,'center',17,ink,650);
        a.forEach((v,j)=>{
          const t=v/(m===1?f.totals[i]:180),y=105+j*74;
          if(!i)text(ports[j],29,y+42,'left',17,ink,620);
          box(x,y,180,69,heat(t),3);
          text(m===1?pct(t):v,x+90,y+42,'center',21,heatText(t),700);
        });
        label(f.totals[i]+' riders',x+89,359,'center');
        if(m===1)box(x+6,372,168*f.totals[i]/360,7,'#527d81',3);
      });
    }
  });
  study({
    group:'Hierarchies',question:'How do I show which routes belong to the busiest district?',
    selector:'Layout',choices:['Treemap','Icicle','Sunburst'],
    controls:['Bay riders/12 88','Jetty riders/12 88','District order/Coast first,Harbor first'],defaults:[48,63,0],
    links:[nested,['D3 · Partition layouts','https://d3js.org/d3-hierarchy/partition'],['D3 · Treemap tiling','https://d3js.org/d3-hierarchy/treemap']],
    heading:'Sum leaves once, then partition the parent',
    evidence:'Each district has two routes. In the treemap each rectangle gets a fraction of its parent area. The icicle reads width across equal-depth levels. The sunburst wraps that partition around a circle, where angle carries the total. Outer sectors naturally cover more ink per degree than inner sectors. Never sum a parent and its children together.',
    experiment:'Make Bay and Jetty equal. In the rectangle view compare the areas inside unequal parents. In the icicle align the widths, then compare angles in the ring.',
    rows:[
      ['treemap','Treemap','A parent rectangle is divided into smaller rectangles according to child totals. Large groups take up more of the page.','Equal areas with different aspect ratios are tricky to compare. Tiny rectangles may have no room for labels.','Read the district width first, then the split inside it.','Build a slice-and-dice treemap from leaf counts. Keep both hierarchy levels and size by area.','Confirm that each parent equals the sum of its children and any two leaves with a 2:1 count ratio occupy a 2:1 area ratio.'],
      ['icicle','Icicle diagram','The same width represents the same count at every depth. A child sits directly below the parent that contains it.','Each new level costs vertical space. Narrow leaves still need accessible names outside the marks.','Trace the Bay block upward through its district to the root.','Lay out the tree in horizontal depth bands with child widths adding to the parent. Keep a single count scale.','Verify the outer edges of each sibling run coincide with its parent and all four leaves fill the root width.'],
      ['sunburst','Sunburst chart','A ring per depth turns a family tree into nested arcs. The sweep of a sector follows the share of the whole.','Ink area grows with distance from the center. Compare angular spans or read the values at the same depth.','Follow the boundary of each inner sector into the outer ring.','Show district and route shares in concentric rings. Keep sibling order and give each leaf its fraction of a turn.','Check that child angles partition the parent exactly and the outer ring adds to 360 degrees.']
    ],
    compute([m,a,b,o]){
      const v=[a,36,29,b],all=sum(v),names=['Coast','Harbor'];
      let start=0;
      const data=[o,1-o].map(i=>{
        const n=v[i*2]+v[i*2+1],base=start;
        const kids=[2*i,2*i+1].map(j=>{const x=start;start+=v[j];return {p:ports[j],j,n:v[j],x:x/all,w:v[j]/all}});
        return {i,p:names[i],n,x:base/all,w:n/all,kids};
      });
      const rows=data.flatMap(d=>d.kids.map(k=>[d.p,k.p,k.n,pct(k.n/d.n),pct(k.w)]));
      return {all,data,rows,cols:['District','Route','Riders','Within district','Of all'],units:'Districts and routes',
        take:'All routes · '+all,reading:'Coast '+pct((a+36)/all),description:'Coast carries '+(a+36)+' of '+all+' people. Harbor carries '+(29+b)+'.'};
    },
    draw({box,line,slice,text,label,key,ink,teal},f,[m]){
      const fills=['#14665f','#47837a','#424c7b','#6371a5'];
      if(m===1){
        box(32,88,656,69,ink);text('All riders  ·  '+f.all,360,130,'center',21,'white',700);
      }
      f.data.forEach((d,i)=>{
        const x=32+656*d.x,w=656*d.w,parent=d.i?blue:teal;
        if(m===2){
          const angle=(a)=>tau*(a-.25);
          slice(215,228,35,90,angle(d.x),angle(d.x+d.w),parent);
          text(d.p+'  ·  '+d.n,419,109+144*i,'left',20,parent,700);
          d.kids.forEach((k,j)=>{
            slice(215,228,90,157,angle(k.x),angle(k.x+k.w),fills[k.j]);
            const u=angle(k.x+k.w/2);
            text(k.p,215+126*Math.cos(u),233+126*Math.sin(u),'center',16,'white',650,Math.min(83,k.w*tau*100));
            box(420,128+i*144+j*35,16,16,fills[k.j],2);
            text(k.p,449,142+i*144+j*35);text(k.n,645,142+i*144+j*35,'right',18,ink,650);
          });
        }else if(!m){
          text(d.p+' · '+d.n,x+w/2,96,'center',18,parent,700,w-10);
          let y=110;
          d.kids.forEach(k=>{
            const h=256*k.n/d.n;
            box(x,y,w,h,fills[k.j],0,'#f9f8f2',1.8);
            text(k.p+'  '+k.n,x+w/2,y+h/2+6,'center',18,'white',650,w-10);
            y+=h;
          });
        }else{
          box(x,160,w,78,parent,0,'#f9f8f2',2);
          text(d.p+'  '+d.n,x+w/2,205,'center',18,'white',700,w-6);
          d.kids.forEach(k=>{
            const mid=32+(k.x+k.w/2)*656;
            box(32+k.x*656,241,k.w*656,113,fills[k.j],0,'#f9f8f2',2);
            text(k.p,mid,292,'center',17,'white',650,k.w*656-5);
            text(k.n,mid,318,'center',17,'white',600,k.w*656-5);
          });
        }
      });
    }
  });
})();
