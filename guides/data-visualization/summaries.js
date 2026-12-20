(() => {
  'use strict';
  const {study,sum,mean,median,quantile,order,sd,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,normal,random,sample}=window.guide.chart;
  const location=['NIST · Measures of location','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm'];
  const spread=['NIST · Measures of scale','https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm'];
  const quantiles=['R · Sample quantiles, type 7','https://stat.ethz.ch/R-manual/R-devel/library/stats/html/quantile.html'];
  const waits=(late,extra)=>[10,12,16,19,21,23,24,25,26,27,29,30,31,34,38].map((n,i)=>i===14?late:n+(i>=6?extra:0));
  const controls=['Last arrival/46 90/ min','Delay final group/0 10/ min'],defaults=[76,3];
  study({
    group:'Finding the center',question:'Why does one very late ferry move the average so far?',
    selector:'Typical time',choices:['Mean','Median','Trimmed mean','Midrange'],
    controls,defaults,
    links:[location,['SciPy · Trimming observations from both ends','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.trim_mean.html']],
    heading:'Which observations get a vote?',
    evidence:'The transit times are ordered shortest to longest. The arithmetic mean gives every time equal weight. The median picks the middle rank here. A 20% trimmed mean removes three values from each end of this 15-value sample. The midrange averages only the two extremes. Orange disks show exactly which values enter the calculation.',
    experiment:'Set the last arrival to 46, pin it and then increase it to 90. Compare the four markers. Which two stay still even though one of the recorded times changed?',
    rows:[
      ['arithmetic-mean','Arithmetic mean','Equal weights make the average a balance point. Moving one trip by 15 minutes moves this 15-trip mean by one minute.','A small group of long delays can put the mean above most riders’ actual experience. Show the data too.','Move the final dot while watching the vertical result marker.','Show the arithmetic mean beside the original distribution. Keep every observed wait and use minutes.','Check that multiplying the unrounded mean by the observation count reproduces the total.'],
      ['median','Median','Taking the middle ranked value puts half the other observations on each side in this odd sample. A long tail can stretch without changing it.','Large changes far from the middle may leave this summary unchanged. The burden of extreme delays can disappear.','Find the eighth dot and count seven positions on either side.','Mark the sample median after sorting the observations. Preserve the full range and label the middle rank.','For an odd sample check the center observation. For an even sample verify the stated interpolation between the two middle readings.'],
      ['trimmed-mean','Trimmed mean','Removing equal fractions from both ends before averaging limits the influence of a few extremes while still using several central values.','The trim fraction changes the question. Quietly trimming valid long trips can hide a service problem.','Count three pale dots at either end and nine orange ones in between.','Add a visibly labeled 20% trimmed mean. Keep the untrimmed data and show the retained rank interval.','Drop the floor of 20% of the count from each sorted end. Recompute the average of only the remaining values.'],
      ['midrange','Midrange','Averaging the shortest and longest values gives the midpoint of the observed span. This can be useful for centering an axis.','Every observation except the extremes is ignored. A single long trip can move the midpoint far from typical travel.','The marker is exactly halfway between the two orange extremes.','Display the midpoint of the observed range as an extent guide. Retain the full distribution and avoid calling it the typical trip.','Check that the marker is equidistant from the minimum and maximum. Change an interior value and check that it stays put.']
    ],
    compute([m,late,extra]){
      const raw=waits(late,extra),chosen=raw.map((v,i)=>[true,i===7,i>=3&&i<12,i===0||i===14][m]);
      const retained=raw.filter((v,i)=>chosen[i]),x=mean(retained);
      return {raw,chosen,x,units:'15 crossing times · minutes',cols:['Rank','Minutes','Used in result'],rows:raw.map((v,i)=>[i+1,v,chosen[i]?'Yes':'No']),
        take:'Center '+fmt(x,2)+' min',reading:retained.length+' of 15 used',description:'The highlighted '+retained.length+' of 15 sorted values give '+fmt(x,2)+' minutes. The longest crossing takes '+late+' minutes.'};
    },
    draw({axes,line,dot,text,dash,label,teal,rust,ink},f){
      const {X}=axes({left:56,right:683,top:107,bottom:344,xt:ticks(100,5),vertical:true});
      const x=X(f.x);
      f.raw.forEach((v,i)=>{
        const y=115+14.7*i;
        line([[X(0),y],[X(v),y]],f.chosen[i]?'#e7b096':grid,1.4);
        dot(X(v),y,6.7,f.chosen[i]?rust:'#bdcfc9');
      });
      dash([[x,103],[x,348]],ink,2);
      text(fmt(f.x,2)+' min',x,90,'center',18,ink,650);
      label('Longest',671,309,'right');
    }
  });
  study({
    group:'Measuring spread',question:'Do most waits vary widely or is one arrival pulling the spread out?',
    selector:'Spread statistic',choices:['Range','Interquartile range','Sample SD','Median absolute deviation'],
    controls,defaults,links:[spread,quantiles],
    heading:'A span and a distance are different quantities',
    evidence:'Range and interquartile range are widths between two marked endpoints. Sample standard deviation uses squared distances from the mean and divides by n − 1 before taking the square root. MAD here is the unscaled median absolute deviation from the median. For either distance, the orange segment starts at the appropriate center and extends one spread unit to the right.',
    experiment:'Increase the last arrival by 30 minutes. Watch the full range move and compare the IQR. Switch between SD and MAD and inspect which center the segment starts from.',
    rows:[
      ['range','Observed range','The minimum and maximum set the full observed extent. Their difference answers how far apart the two extreme values are.','A single extreme sets an endpoint. This span says nothing about where the other observations cluster.','Compare the two outermost dots with the orange span.','Mark the minimum and maximum and label the difference in the original units. Keep all recorded values visible.','Verify the span equals maximum minus minimum and that no observation lies outside it.'],
      ['interquartile-range','Interquartile range','Subtracting the lower quartile from the upper quartile measures how wide the middle half is. Distant outliers have less effect.','Quartile conventions can differ in small samples. The middle half also says little about rare long delays.','Locate the two quartile markers and read their difference.','Show the interquartile range with labeled endpoints and retain the observations outside it. State the quantile method.','Use linear interpolation at ranks 1 + (n − 1)p for p of 0.25 and 0.75. Subtract the lower result from the upper.'],
      ['sample-sd','Sample standard deviation','Squaring deviations gives distant observations extra weight. The final square root returns a distance in the original unit.','This distance describes the sample spread. Estimating the precision of the mean requires a different calculation.','Measure the orange span from the sample mean. Change only the last trip.','Show one sample SD from the mean and label both quantities. Preserve raw observations and distinguish spread from uncertainty in the mean.','Sum squared deviations about the mean, divide by n minus one and take the square root. Flag fewer than two observations.'],
      ['mad','Median absolute deviation','Taking the middle absolute distance from the median resists an isolated extreme. Its units are still minutes here.','Many repeated observations can make MAD zero even with a long tail. A scaled MAD would give another number.','Inspect the distance column and locate the median of those distances.','Display the unscaled median absolute deviation alongside the median. Keep all values and identify the units.','Find the median, compute all absolute distances from it and take their median. Include a tied sample in the check.']
    ],
    compute([m,late,extra]){
      const raw=waits(late,extra),mu=mean(raw),mid=median(raw);
      const dist=raw.map(n=>Math.abs(n-(m===2?mu:mid)));
      const [a,b]=[[raw[0],raw.at(-1)],[quantile(raw,.25),quantile(raw,.75)],[mu,mu+sd(raw)],[mid,mid+median(dist)]][m];
      return {raw,a,b,units:'15 crossing times · minutes',cols:['Rank','Minutes','Distance from '+(m===2?'mean':'median')],rows:raw.map((n,i)=>[i+1,n,dist[i]]),
        take:['Range','IQR','Sample SD','MAD'][m]+'  '+fmt(b-a,2)+' min',reading:m<2?'Extent':m===2?'From mean':'From median',
        description:'The highlighted '+(m<2?'span':'distance')+' measures '+fmt(b-a,2)+' minutes. It starts at '+fmt(a,2)+' and ends at '+fmt(b,2)+'.'};
    },
    draw({axes,box,line,dot,text,label,teal,rust,ink},f,[m]){
      const {X}=axes({left:52,right:678,xt:ticks(100,5),vertical:true,top:120,bottom:334});
      const x1=X(f.a),x2=X(f.b);
      box(x1,146,x2-x1,156,'#dc895425');
      f.raw.forEach((n,i)=>dot(X(n),184+25*(i%4),7,teal));
      line([[x1,146],[x2,146]],rust,5);
      for(const x of [x1,x2])line([[x,133],[x,300]],rust,1.75);
      text(fmt(f.a,2),x1-4,115,'right',17,ink,650);
      text(fmt(f.b,2),x2+4,115,'left',17,ink,650);
      label(m<2?'Span between limits':m===2?'Mean plus one SD':'Median plus one MAD',360,81,'center');
    }
  });
  const errors=['Wilke · Reading error bars','https://clauswilke.com/dataviz/visualizing-uncertainty.html'];
  const known=['OpenStax · A normal mean with known spread','https://openstax.org/books/introductory-statistics-2e/pages/8-1-a-single-population-mean-using-the-normal-distribution'];
  study({
    group:'Interpreting error bars',question:'Why do error bars shrink even though individual readings still vary?',
    selector:'Half width',choices:['One population SD','One standard error','95% confidence'],
    controls:['Readings per sample/5 80 5','Known spread/2 10/ units/Population standard deviation in this normal model.','Repeat/1 12'],defaults:[20,8,2],
    links:[known,errors,['NIST · Confidence limits for a mean','https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm']],
    heading:'Name the quantity before interpreting its width',
    evidence:'Each batch comprises independent draws from a normal model with true mean 50 and known population SD. The standard error of the sample mean is that SD divided by √n. A two-sided 95% normal confidence interval adds and subtracts about 1.96 standard errors. Its 95% refers to repeated use of the method. These 18 simulated intervals are one illustration.',
    experiment:'Increase the sample size from 5 to 20 with spread fixed. The SD bar stays equally wide and the other widths halve. Change Repeat to see which estimates miss the true center.',
    rows:[
      ['population-spread','Population spread bars','Using one known population standard deviation on each side of the sample mean illustrates variability at the individual level.','This bar does not quantify the uncertainty of the mean. A known population spread is a special assumption of this model.','Change sample size. Each line keeps its width as the estimated centers move.','Label bars explicitly as plus or minus one population SD. Keep the estimated mean as the center and state where the SD came from.','Check bar width is twice the specified population SD for every sample size. Distinguish an estimated sample SD if used instead.'],
      ['standard-error','Standard error bars','A sample mean varies less than an individual reading. Four times as many independent observations halve its standard error here.','Dependence or clustering changes the formula. A one-SE bar is also narrower than the usual 95% interval.','Compare samples of 5 and 20 with the same known spread.','Show one standard error on either side of the estimated mean. State the sampling unit and independence assumption.','Check the standard error against SD divided by the square root of the independent count. Quadruple the sample size.'],
      ['confidence-interval','Confidence interval coverage','A 95% procedure is designed to include the true mean in about 95% of repeated independent samples under these assumptions.','A particular batch can miss more often. Unmodeled bias or a wrong spread cannot be fixed by plotting a wider-looking bar.','The orange intervals miss the known mean at 50. Try another batch.','Show two-sided 95% intervals for the estimated mean. State the model, method and sample size. Preserve the point estimates.','Check endpoints against the stated critical value. Use repeated simulated samples to check long-run coverage under the assumed model.']
    ],
    compute([m,n,sigma,seed]){
      const se=sigma/Math.sqrt(n),half=[sigma,se,1.959964*se][m];
      const data=seq(18,i=>{
        const value=50+sigma*mean(sample(n,seed*4013+i*53));
        return {value,lo:value-half,hi:value+half,hit:Math.abs(value-50)<=half};
      });
      const count=data.filter(x=>x.hit).length;
      return {data,half,units:'18 samples · true mean 50',cols:['Sample','Mean','Low','High','Spans 50'],rows:data.map((d,i)=>[i+1,d.value,d.lo,d.hi,d.hit?'Yes':'No']),
        take:'Each mean ± '+fmt(half,2),reading:count+' of 18 span 50',
        description:'Each sample contains '+n+' observations. '+count+' of these 18 bars include the true mean of 50. Half width is '+fmt(half,2)+'.'};
    },
    draw({axes,dot,dash,line,text,ink,teal,rust},f,[m]){
      const {X,Y}=axes({left:56,right:674,xt:seq(18,i=>i+1),top:103,bottom:353,yt:range(25,75,5)});
      dash([[56,Y(50)],[674,Y(50)]],ink,2);
      text('Sample number · orange misses 50',365,81,'center',16,dim);
      f.data.forEach((d,i)=>{
        const x=X(i+1),col=d.hit?teal:rust;
        line([[x,Y(d.lo)],[x,Y(d.hi)]],col,2.7);
        for(const y of [Y(d.lo),Y(d.hi)])line([[x-8,y],[x+8,y]],col,2);
        dot(x,Y(d.value),4.6,col,'#fff',1.2);
      });
    }
  });
  // For x observed events, invert P(X ≥ x) for the lower bound. Reflecting
  // successes to failures supplies the upper bound without cancellation.
  function exactLower(x,n,tail){
    if(x===0)return 0;
    let lo=0,hi=1;
    const c=seq(n+1);c[0]=1;
    for(let i=1;i<=n;i++)c[i]=c[i-1]*(n-i+1)/i;
    for(let j=0;j<52;j++){
      const p=(lo+hi)/2;
      let s=0;for(let i=x;i<=n;i++)s+=c[i]*p**i*(1-p)**(n-i);
      if(s>tail)hi=p;else lo=p;
    }
    return (lo+hi)/2;
  }
  study({
    group:'Small proportions',question:'We saw zero failures. How much uncertainty could still remain?',
    selector:'Interval',choices:['Wald','Wilson','Clopper–Pearson'],
    controls:['Trips/12 120 12','Late departures/0 12','Confidence/90%,95%,99%'],defaults:[24,1,1],
    links:[['NIST · Wilson and exact binomial intervals','https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm'],['SciPy · Clopper–Pearson and Wilson','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats._result_classes.BinomTestResult.proportion_ci.html'],['statsmodels · Proportion interval methods','https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.proportion_confint.html']],
    heading:'What does zero observed failure tell us?',
    evidence:'Assume independent departures with one fixed chance of being late. The Wald approximation plugs the measured share into a symmetric standard error and can leave the possible range. Wilson inverts a score test. Clopper–Pearson inverts binomial tails for a two-sided equal-tail interval and can be conservative. All three are shown without hiding out-of-range ends.',
    experiment:'Use 12 trips with no late departures. Change method. The symmetric interval collapses while the other upper limits remain positive. Then try one late departure and inspect the negative part of the Wald interval.',
    rows:[
      ['wald-interval','Wald interval failure','The familiar symmetric interval uses the observed share to estimate its own spread. At zero events the formula assigns zero width.','Small samples and rates near zero or one can yield poor coverage or impossible boundaries. This view demonstrates the failure.','Set late departures to zero, then one. Look at the left endpoint.','Audit proportion error bars for the symmetric Wald approximation. Keep the measured counts and flag degenerate or impossible intervals.','Test zero events and one event in a small sample. Expose both raw endpoints and compare with a bounded alternative.'],
      ['wilson-score','Wilson score interval','The score-based construction can leave room for an unobserved event. Bounds stay inside the probability range and may sit asymmetrically around the observed share.','The interval still assumes an appropriate binomial model. Shared causes across a day can invalidate independence.','With zero events, increase the trip count. Check how the upper endpoint falls.','Show a Wilson interval without continuity correction. Preserve the observed fraction and label the count and confidence level.','Verify both endpoints stay between zero and one. For no events, check the upper limit against z² divided by n + z².'],
      ['clopper-pearson','Exact binomial interval','Solving for the event chances that produce the specified binomial tails gives endpoints that work even at observed zero or one.','Discrete event counts make exact equal-tail intervals conservative. The nominal level need not equal actual coverage.','Try zero events in 12 trips, then repeat with 120 trips.','Plot a two-sided equal-tail Clopper–Pearson interval with count and denominator. Preserve the observed event fraction.','Check the corresponding binomial tail probabilities at both endpoints. For zero events the lower bound must be zero.']
    ],
    compute([m,n,x,c]){
      const p=x/n,z=[1.644854,1.959964,2.575829][c],tail=[.05,.025,.005][c];
      const a=z*z/n,q=p*(1-p),half=z*Math.sqrt(q/n),mid=(p+a/2)/(1+a),span=z*Math.sqrt((q+a/4)/n)/(1+a);
      const [lo,hi]=m===0?[p-half,p+half]:m===1?[Math.max(0,mid-span),Math.min(1,mid+span)]:[exactLower(x,n,tail),1-exactLower(n-x,n,tail)];
      return {p,lo,hi,units:[90,95,99][c]+'% · late share',cols:['Events','Trips','Observed','Lower','Upper'],rows:[[x,n,pct(p,3),pct(lo,3),pct(hi,3)]],
        take:x+' of '+n+' · '+pct(p),reading:pct(lo,2)+' to '+pct(hi,2),
        description:'Observed late share '+pct(p,2)+'. The interval runs from '+pct(lo,2)+' to '+pct(hi,2)+'.'+(lo<0||hi>1?' It extends outside the possible range.':hi===lo?' Its width is zero.':'')};
    },
    draw({axes,box,text,line,dot,dash,ink,teal,rust},f,[m,n,x]){
      const {X}=axes({left:52,right:667,xt:range(-.25,1.25,6),xf:n=>pct(n),top:205,bottom:337,vertical:true});
      box(X(0),205,X(1)-X(0),132,'#12796f10');text('Possible shares',X(.5),230,'center',15,teal,650);
      const step=Math.min(25,580/Math.min(n,30)),rows=Math.ceil(n/30);
      for(let j=0;j<n;j++){
        const count=Math.min(30,n-30*Math.floor(j/30));
        dot(360+(j%30-(count-1)/2)*step,132+(Math.floor(j/30)-(rows-1)/2)*22,7,j<x?rust:'#c7d7d2',j<x?rust:'#829c94',1);
      }
      text('One disk per trip · '+x+' late',360,78,'center',16,ink,600);
      const a=X(f.lo),b=X(f.hi);
      line([[a,277],[b,277]],teal,5);
      for(const j of [a,b])line([[j,263],[j,291]],ink,2);
      dot(X(f.p),277,7,rust);
      text(pct(f.lo,2),a-6,318,'right',15,ink,620);text(pct(f.hi,2),b+6,318,'left',15,ink,620);
    }
  });
  study({
    group:'Resampling the data',question:'How much can the mean move if I resample the same crossings?',
    selector:'Bootstrap view',choices:['Draw with replacement','Distribution of means','Percentile interval'],
    controls:['Last trip/46 90/ min','Batch/1 20/ /Repeat with a new reproducible set of random draws.','Resamples/100 500 100'],defaults:[72,4,300],
    links:[['SciPy · Percentile bootstrap procedure','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html'],['NIST · Bootstrap plots','https://www.itl.nist.gov/div898/handbook/eda/section3/bootplot.htm'],quantiles],
    heading:'The unit of resampling matters',
    evidence:'Each resample draws 15 independent indices with replacement from the original 15 fictional crossings. A mean is calculated for every resample. The percentile interval uses interpolated 2.5th and 97.5th percentiles. This small batch illustrates the mechanism. Precision and coverage need checks. Resampling individual observations is inappropriate when dependence requires blocks or clusters.',
    experiment:'Follow repeats and omissions in the final resample. Switch to the distribution and interval. Change the batch at 100 resamples and again at 500. Sampling noise can shift the endpoints.',
    rows:[
      ['bootstrap-draw','Bootstrap resample','Sampling with replacement lets one trip appear several times and another vanish. Each repeat forms a new possible sample from the observed values.','This reuses observations. It cannot supply an unobserved type of trip or remove a bias in the original selection.','Check which columns have several disks or none in the final draw.','Show the observed data and one resample of equal size drawn with replacement. Keep source IDs and a repeatable random seed.','Sum the resampled multiplicities. Every selected value should match an original unit and duplicates must be allowed.'],
      ['bootstrap-means','Bootstrap distribution','Repeating the resampling step yields a distribution of estimated means. Its spread approximates the variability of the estimator.','More repeats reduce simulation noise. They cannot add information to the original 15 trips.','Increase the long wait and compare the right tail with the left.','Plot the means of repeated full-size resamples. Preserve sample membership rules and mark the original estimate.','Recompute several means from their selected indices. Check bin totals equal the number of resamples.'],
      ['bootstrap-percentile','Percentile bootstrap interval','Taking two quantiles of the resampled means produces an interval that can be asymmetric around the original mean.','Bias, a tiny original sample or too few repeats can distort percentile bounds. Validate the method for the statistic and sampling scheme.','Locate the two cutoffs on the sorted means and read their values below.','Display equal-tail bootstrap percentiles beside the original statistic. Specify resampling unit, number of repeats and quantile convention.','Sort the replicate estimates and recalculate both percentiles. Change the seed and report whether precision is sufficient.']
    ],
    compute([m,late,batch,n]){
      const src=waits(late,3),r=random(batch*927),values=seq(n,()=>{
        const count=src.map(()=>0);
        for(let i=0;i<15;i++)count[Math.floor(r()*15)]++;
        return {count,avg:sum(count.map((c,i)=>c*src[i]))/15};
      });
      const means=order(values.map(x=>x.avg)),observed=mean(src),last=values.at(-1);
      const lo=quantile(means,.025),hi=quantile(means,.975);
      return {src,last,means,lo,hi,observed,units:'15 trips · minutes',cols:m===0?['Source ID','Minutes','Times drawn']:['Resample','Mean','Final trip repeats'],
        rows:m===0?last.count.map((c,i)=>[i+1,src[i],c]):values.map((p,i)=>[i+1,p.avg,p.count.at(-1)]),
        take:'Original '+fmt(observed,2),reading:m?'95% · '+fmt(lo,2)+' to '+fmt(hi,2):'Last draw '+fmt(last.avg,2),
        description:'The observed mean is '+fmt(observed,2)+' minutes. '+(m?'The percentile interval across '+n+' resamples is '+fmt(lo,2)+' to '+fmt(hi,2)+' minutes.':'In resample '+n+' the final trip occurs '+last.count.at(-1)+' times. The resampled mean is '+fmt(last.avg,2)+'.')};
    },
    draw({axes,line,box,text,dot,dash,ink,teal,rust},f,[m]){
      if(!m){
        text('Final draw · disks per original trip',360,88,'center',18,ink,650);
        const step=Math.min(38,195/Math.max(...f.last.count));
        f.src.forEach((v,i)=>{
          const x=53+i*44;
          line([[x-16,312],[x+16,312]],dim,2);
          text(v,x,339,'center',16,ink,600);
          for(let j=0;j<f.last.count[i];j++)dot(x,308-(j+.5)*step,Math.min(14,step*.42),i===14?rust:teal);
        });
        text('Observed minutes · final trip in orange',360,380,'center',16,dim);return;
      }
      const low=Math.floor(f.means[0])-1,hi=Math.ceil(f.means.at(-1))+1;
      const bins=seq(hi-low,()=>0);f.means.forEach(n=>bins[Math.floor(n)-low]++);
      const {X,Y}=axes({left:76,right:671,top:101,bottom:349,xt:range(low,hi,4),yt:ticks(m===1?nice(Math.max(...bins),4):1),yf:n=>m===1?fmt(n):pct(n)});
      if(m===1){
        bins.forEach((n,i)=>{if(n)box(X(i+low),Y(n),X(i+1+low)-X(i+low)-1,349-Y(n),teal)});
        dash([[X(f.observed),98],[X(f.observed),349]],rust,3);
        text('Resamples per minute · original mean dashed',369,82,'center',16,dim);
      }else{
        box(X(f.lo),101,X(f.hi)-X(f.lo),248,'#177c7425');
        for(const v of [f.lo,f.hi])dash([[X(v),101],[X(v),349]],rust,2);
        line(f.means.map((x,i)=>[X(x),Y(i/(f.means.length-1))]),teal,3);
        text('Sorted means · middle 95% highlighted',369,82,'center',16,dim);
      }
    }
  });
})();
