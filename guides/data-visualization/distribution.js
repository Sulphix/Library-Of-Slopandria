(() => {
  'use strict';
  const {study,sum,mean,median,quantile,order,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,normal,random,sample}=window.guide.chart;
  const dist=['Wilke · Histograms and density','https://clauswilke.com/dataviz/histograms-density-plots.html'];
  const overlaps=['Wilke · Handling overlapping points','https://clauswilke.com/dataviz/overlapping-points.html'];
  const groups=['Wilke · Comparing distributions','https://clauswilke.com/dataviz/boxplots-violins.html'];
  const ecdf=['Wilke · Empirical cumulative distributions','https://clauswilke.com/dataviz/ecdf-qq.html'];
  function waitTimes(n,extra=14){
    const r=random(84);
    return seq(n,i=>Math.round(16+4.3*normal(r)+(i%5<2?extra:0)));
  }
  function density(samples,h,x){
    return sum(samples.map(t=>Math.exp(-.5*((t-x)/h)**2)))/(samples.length*h*Math.sqrt(2*Math.PI));
  }
  function pack(xs,d){
    const points=[];
    for(const x of xs){
      const neighbors=points.filter(p=>x-p[0]<d);
      const offsets=neighbors.flatMap(([u,y])=>{
        const gap=Math.sqrt(d*d-(x-u)**2);
        return [y-gap,y+gap];
      });
      const y=[0,...offsets.sort((a,b)=>Math.abs(a)-Math.abs(b))].find(v=>neighbors.every(([u,w])=>Math.hypot(u-x,w-v)>=d-1e-8));
      points.push([x,y]);
    }
    return points;
  }
  study({
    group:'Showing individual values',question:'Where did all the trips with the same waiting time go?',
    selector:'Placement',choices:['Rug','Random jitter','Stacked dots','Beeswarm'],
    controls:['Observed trips/20 90 5','Round to nearest/1 4/ min','Separation of peaks/2 20/ min'],defaults:[70,2,12],
    links:[overlaps,['Observable Plot · Dot packing','https://observablehq.com/plot/transforms/dodge'],groups],
    heading:'The horizontal position carries the measurement',
    evidence:'The sample combines two groups of fictional waits. Times are rounded before placement. A rug uses one short line per trip, but equal values cover one another. Random jitter here moves vertically only. Stacking counts ties. The swarm finds the closest free vertical position for each dot, starting with the shortest wait. None of the vertical offsets represent waiting time.',
    experiment:'Set rounding to four minutes. Compare the number of rug marks with the trip total. Then switch to stacked dots and read the number at the busiest time.',
    rows:[
      ['rug','Rug plot','A tick per observation marks where measured values occur. A rug can sit on the edge of a larger chart without occupying much space.','Ticks at the same coordinate hide one another. A rug cannot reliably show multiplicity in rounded data.','Compare the visible ticks with the reported number of distinct times.','Add one rug tick at every observed value on the existing axis. Keep the sample size and a table of ties available.','Verify the extreme ticks and check that repeated values share a coordinate without removing rows from the data.'],
      ['jitter','Jittered strip plot','A small display offset reveals duplicate points. Here the offset is perpendicular to the time axis, so the horizontal reading is untouched.','Random displacement may still leave overlaps. Unexplained jitter in the measured direction would imply false precision.','Read down one loose vertical cluster and compare its horizontal position with the rug.','Jitter dots only across the unmeasured dimension. Keep a reproducible seed and preserve the original values.','Check that every dot retains its true time coordinate and returning to the same settings restores its position.'],
      ['stacked-dots','Stacked dot plot','Equal waits stack into a column with one disk per observation. Counting the disks recovers the frequency exactly.','The tallest stack sets the available dot size. Rounding can combine measurements that were distinct.','Find the tallest pile and compare its size with the table.','Stack trips with equal rounded waits using a shared dot size. Keep the measurement scale and disclose rounding.','Sum all piles and compare with the sample size. Verify one pile by counting matches in the source rows.'],
      ['beeswarm','Beeswarm plot','Placing each dot in the nearest free space preserves its measured coordinate while preventing overlaps. Crowded regions bulge outward.','The shape depends on dot size and packing order. Treat the apparent area as a visual clue only.','Follow the outline of each cluster and check that the circles do not overlap.','Pack circles along the free axis while preserving each measured position. Keep a stable order and uniform radius.','Verify center distances are at least one diameter and the point count equals the number of observations.']
    ],
    compute([m,n,round,extra]){
      const raw=waitTimes(n,extra),vals=raw.map(x=>Math.round(x/round)*round),sorted=order(vals);
      const counts=new Map();
      for(const x of sorted)counts.set(x,(counts.get(x)||0)+1);
      const [popular,max]=Array.from(counts).sort((a,b)=>b[1]-a[1])[0];
      const rng=random(62),xs=sorted.map(scale(0,56,57,683));
      const swarm=pack(xs,13);
      return {raw,counts,max,sorted,swarm,jitter:seq(n,()=>rng()*160-80),units:'Wait · minutes',cols:['Trip','Initial minutes','Rounded minutes','Trips tied here'],rows:vals.map((x,i)=>[i+1,raw[i],x,counts.get(x)]),
        take:n+' trips · '+counts.size+' distinct times',reading:popular+' min × '+max,
        description:n+' trips produce '+counts.size+' distinct rounded waits. '+max+' trips have a wait of '+popular+' minutes.'};
    },
    draw({axes,box,line,text,dot,ink,teal,rust},f,[m]){
      const {X}=axes({xt:ticks(56,7),vertical:true,left:57,right:683,bottom:342,top:103});
      const pitch=Math.min(14,195/f.max);
      const swScale=Math.min(1,111/Math.max(1,...f.swarm.map(p=>Math.abs(p[1]))));
      const ranks=new Map();
      if(m===0||m===2)line([[57,m?325:253],[683,m?325:253]],dim,1.4);
      f.sorted.forEach((v,i)=>{
        const x=X(v),c=f.counts.get(v)===f.max?rust:teal;
        const offset=ranks.get(v)||0;ranks.set(v,offset+1);
        if(m===0)line([[x,185],[x,252]],c,3);
        if(m===1)dot(x,215+f.jitter[i],6.1,c+'b5','white',.9);
        if(m===2)dot(x,324-(.5+offset)*pitch,pitch*.45,c,'white',.6);
        if(m===3)dot(x,220+f.swarm[i][1]*swScale,5.9*swScale,c,'white',.65);
      });
      text('Most frequent wait'+(Array.from(f.counts.values()).filter(n=>n===f.max).length>1?'s':'')+' in orange',366,82,'center',16,ink,620);
      text('Wait in minutes',366,393,'center',15,dim,600);
    }
  });
  const histogram=['NIST · Histogram definitions','https://www.itl.nist.gov/div898/handbook/eda/section3/histogra.htm'];
  study({
    group:'Binning observations',question:'Why does my histogram grow a second peak when I move the bins?',
    selector:'Height',choices:['Count','Density','Cumulative share'],
    controls:['Bin width/2 10/ min','First edge/-3 0/ min','Separation of peaks/0 18/ min'],defaults:[5,-2,12],
    links:[histogram,dist,['ggplot2 · Histogram width and boundary','https://ggplot2.tidyverse.org/reference/geom_histogram.html']],
    heading:'Count, area and running percentage answer different questions',
    evidence:'The left edge belongs to a bin and the right edge belongs to the next one. Moving the first edge or widening bins changes which waits share a bar. Density divides count by both sample size and bin width, so the total bar area in data units is one. A cumulative histogram reports the running fraction through the current bin.',
    experiment:'Choose five-minute bins. Move the first edge from −3 to zero. Check how the two largest bins change while the total stays fixed. Switch to density and multiply heights by the bin width.',
    rows:[
      ['histogram','Frequency histogram','Each bar counts observations in an interval. Touching edges indicate consecutive values on one numeric axis.','A peak can appear or disappear with bin width or origin. Comparing counts across unequal bin widths can also mislead.','Follow one bin edge through the dark tick marks below it.','Bin measured waits into equal adjacent intervals. Keep the raw values visible in a rug and publish the edge convention.','Sum the counts and compare with the number of observations. Verify a reading on an edge belongs to exactly one bin.'],
      ['density-histogram','Density histogram','Dividing a bin’s sample share by its width makes area represent probability mass. The scale is per unit of the measurement.','Multiply the height by bin width to recover the share. Reading a five-minute bar as a one-minute event gives the wrong answer.','Compare height and width. Inspect the probability column in the table.','Normalize histogram heights by sample size and each bin width. Preserve the measurement axis and label density units.','Multiply every height by its own width and add the resulting areas. Their sum should be one before rounding.'],
      ['cumulative-histogram','Cumulative histogram','Adding each bin to the previous ones makes the chart rise toward 100%. The height answers how many readings fell below the right edge.','A complete bin hides where the individual thresholds were crossed inside it. A step at every measurement can be more precise.','Read across the 50% grid line. Find the first bar that reaches it.','Show the cumulative share through each interval and label whether edge values are included. Keep the original counts available.','Check that the bars never decrease, the final bar reaches 100% and neighboring height differences recover bin shares.']
    ],
    compute([m,w,start,extra]){
      const raw=waitTimes(140,extra);
      const bins=seq(Math.ceil((52-start)/w),i=>({lo:start+i*w,hi:start+(i+1)*w,n:0}));
      raw.forEach(x=>bins[Math.floor((x-start)/w)].n++);
      let cum=0;
      for(const b of bins){
        cum+=b.n;b.f=b.n/raw.length;b.cum=cum/raw.length;b.density=b.f/w;
        b.v=[b.n,b.density,b.cum][m];
      }
      const top=bins.reduce((a,b)=>b.n>a.n?b:a);
      return {bins,raw,units:['Trips per bin','Density per minute','Share below right edge'][m],cols:['Minutes','Trips','Share','Density','Cumulative'],
        rows:bins.map(b=>['['+b.lo+', '+b.hi+')',b.n,pct(b.f,2),b.density,pct(b.cum,2)]),
        take:'Most trips · '+top.lo+' to under '+top.hi+' min',reading:top.n+' of '+raw.length,
        description:'One busiest interval runs from '+top.lo+' up to but excluding '+top.hi+' minutes. It contains '+top.n+' of the '+raw.length+' trips.'};
    },
    draw({axes,box,text,line,ink,teal,rust},f,[m,w,start]){
      const high=Math.max(...f.bins.map(b=>b.v)),hi=m===2?1:m?nice(high,.04):nice(high,8);
      const xt=f.bins.filter((b,i)=>i%Math.ceil(f.bins.length/9)===0).map(b=>b.lo);
      const {X,Y}=axes({left:75,right:688,top:90,bottom:330,xt,yt:ticks(hi),xlim:[start,f.bins.at(-1).hi],yf:n=>m===2?pct(n):fmt(n,2)});
      f.bins.forEach(b=>{
        if(!b.v)return;
        box(X(b.lo),Y(b.v),X(b.hi)-X(b.lo),330-Y(b.v),m!==2&&b.v===high?rust:teal,0,'#f9f8f2',1);
      });
      f.raw.forEach(n=>line([[X(n),364],[X(n),375]],ink,1.3));
      text('Individual waits · minutes',376,395,'center',15,dim);
    }
  });
  study({
    group:'Comparing distributions',question:'Are there two groups of waiting times hidden behind the median?',
    selector:'Summary',choices:['Box and whiskers','Violin','Raincloud','Ridgeline'],
    controls:['Second peak/0 18/ min','Late extra trip/25 58/ min','Bandwidth/1 6/ min/Standard deviation of the kernel at each observed wait.'],defaults:[13,54,2],
    links:[groups,dist,['ggplot2 · Tukey-style whiskers','https://ggplot2.tidyverse.org/reference/geom_boxplot.html'],['Allen et al. · Raincloud plots','https://pmc.ncbi.nlm.nih.gov/articles/PMC6480976/']],
    heading:'Summary, smoothed shape and observations',
    evidence:'A box spans the middle half. This example uses linearly interpolated quartiles. Whiskers end at the most distant observed values within 1.5 interquartile ranges of the box. Densities average Gaussian curves of the chosen bandwidth at each observation. The three equal-size samples share a width scale. Curves are drawn only over the visible time range.',
    experiment:'Set the second peak to 15. Compare the same Cove waits in a box and in a violin. Increase the bandwidth until the valley fills. Move the extra trip and check which marks follow it.',
    rows:[
      ['box-plot','Box and whisker plot','The center line identifies the median and the box shows the middle half. Whiskers and individual distant points expose the tails.','Two distinct clusters may share one unremarkable box. Investigate any point beyond the fence before considering exclusion.','Move the extra Cove departure toward the right. Check when it becomes a separate point.','Draw horizontal boxes on one wait-time axis. State the quartile convention and the whisker rule. Keep every flagged observation.','Recompute quartiles and the 1.5 IQR fences. Whiskers should stop at observations inside the fences, with more distant points retained.'],
      ['violin','Violin plot','A mirrored density uses thicker sections for more common times. Separated bulges can reveal groups that one median hides.','Bandwidth controls the apparent modes. Smooth tails may extend beyond the observed values.','Inspect the narrow waist of Cove and move the bandwidth slider.','Add mirrored density silhouettes on one scale. Preserve the observations and state the smoothing bandwidth and width normalization.','Check symmetry, sample sizes and common scaling. Compare peaks across two bandwidths before labeling groups.'],
      ['raincloud','Raincloud plot','Placing a half density, compact box and individual dots together lets the reader compare the estimate with actual observations.','Dense samples can cover one another. Too many groups leave little room to separate the layers.','Compare a thin tail above the row with the isolated dot below.','Combine a half density, a compact box and one point per observation on a shared axis. Keep the same sample in all layers.','Reconcile dot counts, quartiles and kernel inputs against the source. Alter one extreme reading and check all layers update.'],
      ['ridgeline','Ridgeline plot','Offsetting several one-sided densities puts peaks on the same measurement axis. The rows reveal shifts across groups.','An overlapping ridge can hide a neighbor’s tail. Rescaling each row independently would also hide height differences.','Look at the crest and any smaller shoulder in each row.','Offset the density curves in labeled rows using a common bandwidth and scale. Preserve the order of the groups.','Verify the same wait maps to the same horizontal position in every row. Check no neighboring curve masks a tail.']
    ],
    compute([m,d,late,h]){
      const data=seq(3,i=>{
        const raw=waitTimes(59,[0,d,8][i]).map(n=>n+i*2);
        raw.push([20,late,32][i]);const a=order(raw);
        const q1=quantile(a,.25),q2=median(a),q3=quantile(a,.75),margin=1.5*(q3-q1);
        const low=a.find(v=>v>=q1-margin),high=a.filter(v=>v<=q3+margin).at(-1);
        const curve=m?seq(249,j=>density(a,h,j/4)):[];
        return {name:['Bay','Cove','Dune'][i],raw,q1,q2,q3,low,high,curve};
      });
      const rows=data.flatMap(d=>d.raw.map((n,i)=>[d.name,i+1,n,d.q1,d.q2,d.q3,d.low,d.high]));
      return {data,units:'Wait in minutes · 60 per route',cols:['Route','Trip','Minutes','Q1','Median','Q3','Lower whisker','Upper whisker'],rows,
        take:'Cove · median '+fmt(data[1].q2)+' min',reading:m?'Kernel '+h+' min':'IQR '+fmt(data[1].q3-data[1].q1,2)+' min',
        description:'Cove’s median is '+fmt(data[1].q2)+' minutes. Its middle half runs from '+fmt(data[1].q1,2)+' to '+fmt(data[1].q3,2)+' minutes.'};
    },
    draw({axes,line,dot,box,text,teal,rust,ink},f,[m]){
      const {X}=axes({left:91,right:684,top:75,bottom:358,xt:ticks(60,6),xlim:[0,62],vertical:true});
      const peak=m?Math.max(...f.data.flatMap(d=>d.curve)):1;
      const rng=random(46);
      f.data.forEach((d,i)=>{
        const col=i===1?rust:teal,y=116+i*94;
        text(d.name,24,y+6,'left',17,ink,650);
        if(m){
          const base=y+[0,0,-6,32][m],amp=[0,36,32,70][m];
          const up=d.curve.map((v,j)=>[X(j/4),base-v*amp/peak]);
          const down=m===1?d.curve.map((v,j)=>[X(j/4),base+v*amp/peak]).reverse():[[X(62),base],[X(0),base]];
          line([...up,...down,up[0]],col,1.7,col+'70');
        }
        if(!m||m===2){
          const b=y+(m?7:0),h=m?12:34;
          line([[X(d.low),b],[X(d.high),b]],ink,2);
          for(const n of [d.low,d.high])line([[X(n),b-h*.32],[X(n),b+h*.32]],ink,2);
          box(X(d.q1),b-h/2,X(d.q3)-X(d.q1),h,m?'white':col,0,ink,1.6);
          line([[X(d.q2),b-h/2],[X(d.q2),b+h/2]],m?ink:'white',3);
          if(!m)for(const v of d.raw)if(v<d.low||v>d.high)dot(X(v),b,4,col);
        }
        if(m===2)d.raw.forEach(v=>dot(X(v),y+19+17*rng(),2.6,col+'a9',null,0));
      });
    }
  });
  const g=window.guide;
  g.inactive=(s,v)=>s.group==='Comparing distributions'&&v[0]===0?{3:'Box plots use measured quartiles. Switch to a density view to set bandwidth.'}:{};
  study({
    group:'Share below a threshold',question:'How many trips actually meet the wait target?',
    selector:'Readout',choices:['At or below','Strictly above','Percentile dots'],
    probe:{field:1,left:74,right:674,min:0,max:50,top:86,bottom:360},
    controls:['Target/8 42/ min','Extra transfer time/0 18/ min'],defaults:[21,13],
    links:[ecdf,['R · Empirical cumulative distribution function','https://stat.ethz.ch/R-manual/R-devel/library/stats/html/ecdf.html'],['Wilke · Quantile dots','https://clauswilke.com/dataviz/visualizing-uncertainty.html']],
    heading:'Read every jump, including ties',
    evidence:'The empirical distribution function counts observations at or below a threshold and divides by the sample size. Subtracting from one counts only those strictly above it. For the compact dot view, each group of five sorted observations contributes its middle representative. Counting those dots approximates the share. The footer and table always use the full sample.',
    experiment:'Move the target one minute at a time. Find a large jump caused by repeated waits. Check that the exact two percentages add to 100 and compare them with the dot estimate.',
    rows:[
      ['ecdf','Empirical cumulative distribution','Every observation contributes one step to the share at or below the chosen wait. Repeated values create a larger jump.','A steep section shows many near-equal waits. It does not show how those waits were ordered over time.','Follow the vertical target up to the filled point and read across.','Draw a right-continuous cumulative staircase from exact waits. Mark the target and report the fraction meeting it.','Count observations less than or equal to the threshold. Compare with the curve at a repeated value and check its final height is one.'],
      ['exceedance','Empirical exceedance curve','Reading the remaining share above the chosen time gives the frequency of a missed target directly.','The treatment of equality matters. A curve for at least the threshold counts ties differently from this strictly greater rule.','Find where the descending line reaches the orange target.','Plot the proportion strictly exceeding each threshold. Keep the same complete observations and label the inequality.','Check the miss count excludes ties and is complementary to the share at or below the target.'],
      ['quantile-dots','Quantile dot plot','A fixed number of dots stands for equal portions of a distribution. Twenty dots let you estimate a share in five-point steps.','The representative of a five-observation group can fall on one side of the target while part of the group falls on the other.','Count the teal dots, multiply by five and compare with the exact percentage.','Represent equal-mass groups by dots at their central quantiles. Keep an exact readout and label the weight of each dot.','Verify the dots jointly represent the entire sample and compare approximate threshold counts with the full sorted data.']
    ],
    compute([m,goal,d]){
      const raw=order(waitTimes(100,d)),n=raw.filter(t=>t<=goal).length;
      const reps=seq(20,i=>raw[5*i+2]);
      return {raw,n,reps,units:'Wait · minutes',cols:['Rank','Wait','Met target','Representative'],rows:raw.map((v,i)=>[i+1,v,v<=goal?'Yes':'No',i%5===2?'Yes':'—']),
        take:'At most '+goal+' min · '+n+'%',reading:'Over '+goal+' min · '+(100-n)+'%',
        description:n+' of 100 wait '+goal+' minutes or less. '+(100-n)+' wait longer.'+(m===2?' The dots estimate '+(reps.filter(x=>x<=goal).length*5)+'% meeting the target.':'')};
    },
    draw({axes,dot,dash,line,text,ink,teal,rust},f,[m,goal]){
      const {X,Y}=axes({left:74,right:674,top:108,bottom:349,xt:ticks(50,5),yt:m===2?[]:ticks(1),yf:t=>pct(t)});
      const x=X(goal);
      dash([[x,103],[x,349]],rust,2);
      text(goal+' min',x,88,'center',17,rust,650);
      if(m===2){
        const layers=[];
        f.reps.forEach(n=>{
          const x=X(n);let j=0;
          while(layers[j]!=null&&x-layers[j]<24)j++;
          layers[j]=x;dot(x,330-24*j,11,n<=goal?teal:rust);
        });
        text('Each dot ≈ 5%',671,391,'right',15,ink);
      }else{
        const path=[[X(0),Y(m)]];
        f.raw.forEach((n,i)=>path.push([X(n),Y(m?1-i/100:i/100)],[X(n),Y(m?1-(i+1)/100:(i+1)/100)]));
        path.push([X(50),Y(m?0:1)]);line(path,teal,3);
        const y=Y(m?1-f.n/100:f.n/100);
        dash([[X(0),y],[x,y]],rust,2);dot(x,y,7,rust);
      }
    }
  });
})();
