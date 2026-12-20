(() => {
  'use strict';
  const {study,sum,mean,median,quantile,order,sd,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,normal,random,sample,ports,separate}=window.guide.chart;
  const nist='https://www.itl.nist.gov/div898/handbook/';
  const scatter=['NIST · Structure in a scatter plot',nist+'eda/section3/scatterp.htm'];
  const least=['NIST · Linear least squares, including polynomial models',nist+'pmd/section1/pmd141.htm'];
  const assoc=['Wilke · Quantitative associations','https://clauswilke.com/dataviz/visualizing-associations.html'];
  const norm=a=>Math.sqrt(sum(a.map(x=>x*x)));
  function correlation(x,y){
    const u=mean(x),v=mean(y),a=x.map(n=>n-u),b=y.map(n=>n-v);
    const denominator=norm(a)*norm(b);
    return denominator?sum(a.map((t,i)=>t*b[i]))/denominator:null;
  }
  function ranks(values){
    const xs=order(values);
    return values.map(x=>1+(xs.indexOf(x)+xs.lastIndexOf(x))/2);
  }
  const score=x=>x==null?'constant input':fmt(x,3);
  study({
    group:'Shape of a relationship',question:'Can two readings be related even if their correlation is zero?',
    selector:'Diagnostic',choices:['Scatterplot','Rank correlation','Linear residuals','Quadratic trend'],
    controls:['Tilt/-20 20','Curvature/-20 20','Noise/0 8'],defaults:[0,19,2],
    links:[scatter,least,['NIST · Residual checks',nist+'pmd/section4/pmd44.htm'],['SciPy · Pearson correlation','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.pearsonr.html'],['SciPy · Spearman rank correlation','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.spearmanr.html']],
    heading:'A single number cannot describe every relationship',
    evidence:'These synthetic readings vary with a controllable slope, bend and small fixed perturbations. Pearson correlation measures linear association. Spearman correlation uses ranks, giving ties their average rank. The residual view subtracts a least-squares straight line. The final view fits a quadratic to the same observations. A better fit on these points alone is weak evidence about new data.',
    experiment:'Set Tilt and Noise to zero. A symmetric U still has zero linear correlation. Try rank coordinates, then inspect the residuals. Flatten Curvature too and see why a constant series has no defined correlation.',
    rows:[
      ['scatterplot','Scatterplot and Pearson r','A dot keeps two measurements paired. Pearson correlation summarizes how closely the cloud follows a straight direction.','A cloud can bend back on itself and still have zero correlation. A relationship alone does not establish a cause.','Set Tilt to zero and trace the bend from both sides of the cloud.','Plot one point per paired reading. Preserve raw units, label both variables and report linear correlation beside the cloud.','Pair the data by ID before calculating Pearson r. Test an exact line, a symmetric U and a constant variable.'],
      ['rank-correlation','Spearman rank plot','Replacing values with their ranks reveals whether one measure tends to rise whenever the other rises, even along a curve.','Ranking discards distances. A U shape reverses direction, and a constant rank gives no defined correlation.','Change Tilt. Check how tied vertical values share a rank.','Display paired ranks with average ranks for ties. Preserve raw values in a table and identify the coefficient as Spearman’s.','Verify the reported value equals Pearson correlation of the two rank columns. Test strictly increasing nonlinear data.'],
      ['residual-plot','Residual plot','Subtracting the fitted line removes its straight trend. A remaining curve above and below zero makes systematic error visible.','Patterns at a few edge points can be unstable. A clean display alone cannot confirm every model assumption.','Change Tilt. The fitted line turns, while the errors below stay fixed because the fit removes the same straight trend.','Subtract the fitted response from each observed response. Plot signed residuals against the predictor on an axis centered at zero.','Check a point above the fitted line has a positive residual and the least-squares residuals sum to zero when an intercept is fitted.'],
      ['quadratic-fit','Quadratic fit','A squared term lets the fitted trend bend once. The curve can track a middle dip that a straight line misses.','The bend can be driven by a few readings. Extrapolating the squared term can produce implausible predictions.','Compare the curve with the dashed straight fit over exactly the observed range.','Fit a quadratic and show it alongside the original points and straight-line reference. Preserve the observed domain.','Verify the curve recovers exact quadratic data and compare errors on held-out observations before choosing it.']
    ],
    compute([m,tilt,bend,noise]){
      const x=seq(25,i=>i-12),u=x.map(t=>t/12),r=random(13);
      const y=u.map(v=>50+tilt*v+bend*v*v+noise*(2*r()-1)),rank=ranks(y);
      const center=mean(y),avg2=mean(u.map(z=>z*z));
      // On the symmetric equally spaced x values, 1, u and (u² − mean(u²))
      // are mutually orthogonal. Their individual projections give the fit.
      const q=u.map(z=>z*z-avg2),project=z=>sum(z.map((n,i)=>n*y[i]))/sum(z.map(n=>n*n));
      const b=project(u),c=project(q);
      const linear=n=>center+b*n/12,curve=n=>linear(n)+c*((n/12)**2-avg2);
      const resid=x.map((v,i)=>y[i]-linear(v));
      const pearson=correlation(x,y),spearman=correlation(x,rank);
      return {x,y,resid,rank,linear,curve,pearson,spearman,units:['Offset and load index','Ranks on both axes','Offset and residual','Offset and load index'][m],
        cols:['Offset','Load index','X rank','Y rank','Straight fit','Residual','Quadratic'],rows:x.map((v,i)=>[v,y[i],i+1,rank[i],linear(v),resid[i],curve(v)]),
        take:'Pearson r  '+score(pearson),reading:'Spearman  '+score(spearman),
        description:pearson===null?'A constant reading gives no defined correlation.':'Pearson r is '+score(pearson)+' and Spearman’s rank correlation is '+score(spearman)+'. Both use 25 pairs.'};
    },
    draw({axes,line,dot,dash,label,teal,rust,ink},f,[m]){
      const {X,Y}=axes({left:62,right:671,xt:m===1?range(1,25,4):range(-12,12,6),yt:m===1?range(1,25,4):m===2?range(-30,30,2):ticks(100),top:m===2?246:103,vertical:true});
      const labelText=['Load index ↑   ·   offset →','Load rank ↑   ·   offset rank →','Observed load   ·   straight fit dashed','Straight fit dashed   ·   quadratic solid'][m];
      label(labelText,368,81,'center');
      if(m===2){
        const {Y:load}=axes({left:62,right:671,xlim:[-12,12],yt:ticks(100,2),top:96,bottom:199});
        dash([[X(-12),load(f.linear(-12))],[X(12),load(f.linear(12))]],ink,2);
        f.x.forEach((v,i)=>dot(X(v),load(f.y[i]),4,teal));
        label('Error = observed − fitted   ·   offset →',368,229,'center');
      }
      if(m===3){
        dash([[X(-12),Y(f.linear(-12))],[X(12),Y(f.linear(12))]],ink,2);
        line(range(-12,12,90).map(n=>[X(n),Y(f.curve(n))]),rust,3);
      }
      f.x.forEach((v,i)=>{
        const x=X(m===1?i+1:v),y=Y(m===1?f.rank[i]:m===2?f.resid[i]:f.y[i]);
        if(m===2)line([[x,Y(0)],[x,y]],'#a4b9b8',1.8);
        dot(x,y,5.6,m===2&&f.resid[i]<0?rust:teal);
      });
    }
  });
  study({
    group:'Influential observations',question:'Why does moving one distant observation swing the fitted line?',
    selector:'Fit',choices:['Least squares','Theil–Sen','Through zero'],
    controls:['Last trip distance/16 42/ km','Last trip time/8 125/ min','Boarding delay/0 24/ min'],defaults:[37,35,16],
    links:[least,['SciPy · Median pairwise slopes and intercepts','https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.theilslopes.html'],scatter],
    heading:'One unusual trip, three assumptions',
    evidence:'Ordinary least squares minimizes the sum of squared vertical errors and fits an intercept. Theil–Sen takes the median of pairwise slopes. Its intercept here is the median of time minus fitted slope times distance. Forcing a line through zero instead solves a different least-squares problem. The horizontal range of the model ends at the farthest observation.',
    experiment:'Keep the last trip short in minutes while moving it to 42 km. Compare the prediction at 10 km. Raise the shared boarding delay and inspect the zero-intercept assumption.',
    rows:[
      ['least-squares','Least-squares line','Minimizing squared vertical errors balances deviations above and below the fitted line. A distant observation has leverage over the slope.','Extreme predictors or responses can swing the result. Inspect the unusual row and its measurement before excluding it.','Follow the orange point as you increase its distance. Compare the residual stems.','Fit an ordinary least-squares line with an intercept and display signed vertical errors. Keep the unusual point in view.','Verify the line passes through the pair of sample means. Compare predictions with and without the influential point as a sensitivity check.'],
      ['theil-sen','Theil–Sen line','The median of many pairwise slopes can stay close to the main trend when one remote point changes several pairs.','It still assumes a straight summary is useful. Equal predictor values give vertical pairs. State how you handle those pairs.','Compare the nearly stationary line with the moving orange observation.','Estimate a robust slope from the median of finite pairwise slopes. Keep all raw points visible and name the intercept convention.','For a small fixture enumerate pairs. Verify the median slope and the median of response minus slope times predictor.'],
      ['origin-fit','Regression through the origin','Requiring zero response at zero input leaves just one fitted slope. It can express a known physical proportionality.','A fixed time to board violates that constraint. The line can then miss many short trips in the same direction.','Increase boarding delay. See which side of the line contains short journeys.','Show a zero-intercept comparison only when zero has a defensible meaning. Keep the same observations and ordinary fit available.','Verify the constrained slope equals the sum of products divided by the sum of squared predictors. Inspect error signs near zero.']
    ],
    compute([m,last,t,base]){
      const x=seq(15,i=>i+1).concat(last),y=seq(15,i=>base+2.1*(i+1)+Math.sin(i*3.7)*3).concat(t);
      const slopes=x.flatMap((v,i)=>x.slice(i+1).map((w,j)=>(y[j+i+1]-y[i])/(w-v)));
      const center=m===2?0:mean(x),dy=m===2?0:mean(y);
      const b=m===1?median(slopes):sum(x.map((v,i)=>(v-center)*(y[i]-dy)))/sum(x.map(v=>(v-center)**2));
      const a=m===1?median(y.map((v,i)=>v-b*x[i])):dy-b*center;
      const fit=x=>a+b*x;
      return {x,y,fit,a,b,units:'Distance and time',cols:['km','Observed min','Fitted min','Residual min'],rows:x.map((v,i)=>[v,y[i],fit(v),y[i]-fit(v)]),
        take:'Slope '+fmt(b,2)+' min per km',reading:'At 10 km · '+fmt(fit(10),1)+' min',
        description:'The fit starts at '+fmt(a,2)+' minutes and adds '+fmt(b,2)+' per km. The final trip takes '+t+' minutes over '+last+' km.'};
    },
    draw({axes,line,dot,dash,text,label,teal,rust,ink},f,[m,last]){
      const {X,Y}=axes({left:70,right:671,top:98,xt:ticks(45,5),yt:range(-30,150,6),vertical:true});
      label('Minutes ↑     ·     trip distance in km →',364,80,'center');
      for(const [i,n] of f.x.entries())line([[X(n),Y(f.y[i])],[X(n),Y(f.fit(n))]],i===15?rust:'#90b0ac',1.6);
      line([[X(0),Y(f.a)],[X(last),Y(f.fit(last))]],ink,3);
      f.x.forEach((n,i)=>dot(X(n),Y(f.y[i]),i===15?7:5,i===15?rust:teal));
      dash([[X(10),Y(0)],[X(10),Y(f.fit(10))]],blue,2);
    }
  });
  const matrix=['Observable Plot · Two-dimensional bins','https://observablehq.com/plot/transforms/bin'];
  study({
    group:'Overlapping points',question:'Why does a dense cloud look like one solid stain?',
    selector:'Display',choices:['Opaque points','Transparent points','Square bins','Hexagonal bins'],
    controls:['Readings/120 960 60','Bin or dot scale/8 24 2/ units/Width in the chart’s drawing coordinates.','Cluster gap/0 40'],defaults:[720,16,24],
    links:[['Wilke · Overlapping points','https://clauswilke.com/dataviz/overlapping-points.html'],matrix,['Observable Plot · Hexagonal bins','https://observablehq.com/plot/transforms/hexbin']],
    heading:'Keep each dot or count its neighborhood',
    evidence:'The same seeded cloud is drawn in all views. Transparent disks darken with overlap until saturation. The bin views count readings by nearest cell center in plot coordinates. Hexagon rows alternate by half a cell, so each regular cell has six edge neighbors. The darkest shade corresponds to the largest occupied bin in that view. Bin size changes that count.',
    experiment:'Raise readings to 960 and compare opaque with transparent dots. Use 12-unit cells, then double the width. Check whether the dense regions remain and how the maximum cell count changes.',
    rows:[
      ['overplotting','Overplotting','Solid dots reveal the occupied region but later marks cover earlier ones. This diagnostic demonstrates how counts disappear in a dense scatterplot.','A uniform patch can represent many different concentrations. A count table or alternate view is needed.','Increase the number of readings at the same dot size. Watch the two centers fill in.','Audit a dense scatterplot by drawing the original marks at a fixed size. Preserve bounds and sample membership.','Count points and occupied positions separately. Compare the solid rendering with an aggregated view before claiming equal density.'],
      ['point-alpha','Point transparency','Layering partially transparent marks makes crowded regions darker. Sparse points remain separate at the edges.','As layers build up, extra points make less visible difference. Darkness cannot be read as an exact count.','Compare the two centers with the edges at low and high sample sizes.','Apply fixed opacity to all points without moving them. Preserve colors and axis limits and provide counts separately.','Check an isolated dot, two coincident dots and a dense region. Ensure the visual still distinguishes sparse points at delivery size.'],
      ['square-bins','Two-dimensional histogram','Counting points inside a grid replaces overlap with one number per cell. A shared shade scale reveals concentrations.','A cluster on a cell boundary can split. A wider bin can make nearby groups look like one.','Look for the darkest cell as you vary width. Check its count in the data.','Aggregate the point cloud into non-overlapping rectangular bins and color by count. Keep numeric extents and publish the bin size.','Sum all bin counts and compare with the raw point total. Test a boundary point and repeat at a second resolution.'],
      ['hexbin','Hexbin plot','Honeycomb cells summarize local counts with six equally spaced neighboring centers. Staggering the rows changes how boundaries cut the cloud.','Changing the aspect ratio can change membership when binning in display coordinates. Color scales must be reconciled before comparing counts.','Notice the staggered centers and compare a dense patch with square bins of the same width.','Count points in regular hexagonal bins on one fixed plotting surface. State the scale, legend range and coordinate transformation.','Check neighboring center distances, verify every point belongs to one bin and reconcile counts after resizing.']
    ],
    compute([m,n,w,d]){
      const r=random(89078);
      const pts=seq(n,i=>{
        const sign=i%4?1:-1;
        const x=50+sign*d/2+normal(r)*8,y=50+sign*d/3+normal(r)*10;
        return [Math.max(7,Math.min(93,x)),Math.max(9,Math.min(91,y))];
      });
      const bins=new Map(),dx=w,dy=m===3?w*Math.sqrt(3)/2:w;
      const xy=pts.map(([x,y])=>[6*x,2.4*(100-y)]);
      if(m>=2)for(const [x,y] of xy){
        const row=Math.round(y/dy);
        let nearest,dist=Infinity;
        for(let j=row-1;j<=row+1;j++){
          const offset=m===3?(j&1)*.5:0;
          const i=Math.round(x/dx-offset),u=(i+offset)*dx,v=j*dy;
          const dd=(x-u)**2+(y-v)**2;
          if(dd<dist){nearest={x:u,y:v,id:i+'·'+j};dist=dd}
        }
        const b=bins.get(nearest.id);
        if(b)b.n++;else bins.set(nearest.id,{...nearest,n:1});
      }
      const cells=[...bins.values()];
      const max=m>=2?Math.max(...cells.map(b=>b.n)):0;
      return {xy,cells,max,units:'Two sensor readings',cols:m>=2?['Cell','Center X','Center Y','Count']:['Reading','X','Y'],
        rows:m>=2?cells.map(b=>[b.id,b.x/6,100-b.y/2.4,b.n]):pts.map(([x,y],i)=>[i+1,x,y]),
        take:n+' observations',reading:m>=2?'Peak bin · '+max:['Opaque','18% opacity'][m],
        description:m>=2?cells.length+' occupied bins contain '+n+' observations. The largest holds '+max+'.':n+' raw observations are shown. Three quarters come from one simulated cluster and one quarter from another.'};
    },
    draw({axes,clip,dot,box,line,text,heat,teal},f,[m,n,w]){
      axes({left:59,right:659,top:107,bottom:347,xt:ticks(100),yt:ticks(100),vertical:true});
      text(m<2?'Sensor Y ↑  ·  Sensor X →':'Count per cell · light 1 to dark '+f.max,360,82,'center',16,dim);
      clip(59,107,600,240,()=>{
        if(m<2)for(const [x,y] of f.xy)dot(59+x,107+y,w*.28,m?'#126b662e':teal,null,0);
        else for(const b of f.cells){
          const x=59+b.x,y=107+b.y,col=heat(.15+.85*b.n/f.max);
          if(m===2)box(x-w/2,y-w/2,w,w,col,0,'white',.6);
          else{
            const r=w/Math.sqrt(3);
            line(seq(7,i=>[x+r*Math.sin(i*Math.PI/3),y+r*Math.cos(i*Math.PI/3)]),'white',.55,col);
          }
        }
      });
    }
  });
  study({
    group:'Changing the mix',question:'How can Bay be more punctual in both conditions but worse overall?',
    selector:'Grouping',choices:['Pooled','By condition','Equal weights'],
    controls:['Bay sheltered trips/10 90 10/%','Cove sheltered trips/10 90 10/%','Bay advantage/0 15/ points/Added to both conditional rates.'],defaults:[20,80,5],
    links:[['Stanford Encyclopedia of Philosophy · Simpson’s paradox','https://plato.stanford.edu/entries/paradox-simpson/'],['Wilke · Visualizing proportions','https://clauswilke.com/dataviz/visualizing-proportions.html']],
    heading:'Simpson’s paradox and the denominator',
    evidence:'Each route makes 1,000 trips. Cove’s on-time rates are 82% in sheltered conditions and 49% in open water. Bay gains a fixed number of percentage points within both groups. Pooled rates weight those two conditions by real trip counts. The standardized view deliberately assigns half the weight to each. Neither comparison by itself establishes a causal effect.',
    experiment:'Keep Bay’s advantage at five points. Set sheltered trips to 20% for Bay and 80% for Cove. Compare each condition, the pooled rates and equal weights. Then match the route mixes.',
    rows:[
      ['simpson','Simpson’s paradox','Aggregating groups with different mixes can reverse a comparison. Bay runs many more of its trips in the harder open-water condition.','A pooled rate answers a question about actual trips. It cannot isolate the effect of route when conditions differ.','Read the orange overall result, then compare the sheltered and open shares.','Compare pooled rates and their component denominators. Preserve the observed counts and flag any reversal across conditions.','Rebuild each pooled rate from the sum of successes divided by the sum of trials. Compare signs with both within-group gaps.'],
      ['stratify','Stratified rates','Comparing routes within each condition holds one source of variation fixed. The same advantage can appear twice even when the pooled ranking flips.','Unmeasured differences can remain inside a group. Small groups give less stable rates.','Compare Bay with Cove in each column. The mix strips below change with the sample composition.','Split the outcome rates by a relevant preexisting condition. Keep each group’s denominator and overall result available.','Verify every trip occurs in one stratum and the group counts recover the pooled rates. Check tiny and empty strata explicitly.'],
      ['standardized-rate','Direct standardization','Applying the same weights to each route’s conditional rates answers how they would compare under one specified mix.','A reference distribution is a choice. The result is hypothetical and requires rates for every weighted group.','The top bars use 50% sheltered trips for both routes. Compare with the actual mix below.','Choose and disclose a common reference mix. Compute weighted averages of conditional rates and keep the original rates separate.','Check weights sum to one. With identical conditional gaps the standardized gap must equal that common difference regardless of observed mix.']
    ],
    compute([m,a,b,bonus]){
      const data=[a,b].map((share,i)=>{
        const w=share/100,calm=(82+(i?0:bonus))/100,open=(49+(i?0:bonus))/100;
        return {w,calm,open,observed:w*calm+(1-w)*open,standard:(calm+open)/2};
      });
      const diff=data[0].observed-data[1].observed;
      return {data,diff,units:'On time · 1,000 per route',cols:['Route','Sheltered trips','On time','Open trips','On time','Pooled','Equal weights'],
        rows:data.map((v,i)=>[ports[i],Math.round(v.w*1000),Math.round(v.w*1000*v.calm),Math.round((1-v.w)*1000),Math.round((1-v.w)*1000*v.open),pct(v.observed),pct(v.standard)]),
        take:'Pooled gap '+signed(100*diff)+' points',reading:'Within groups '+signed(bonus),
        description:'Bay is '+signed(bonus)+' percentage points ahead within both groups. Its overall gap is '+signed(100*diff)+' points.'+(diff<0&&bonus>0?' The ranking reverses.':'')};
    },
    draw({line,label,text,box,ink,rust,teal},f,[m]){
      const headings=m===1?['Sheltered','Open water']:[m===2?'Equal 50–50 mix':'Observed mix'];
      headings.forEach((s,j)=>{
        const x=123+j*276,w=m===1?204:490;
        text(s,x,91,'left',18,ink,650);
        f.data.forEach((v,i)=>{
          const y=113+i*59,n=m===1?[v.calm,v.open][j]:m===2?v.standard:v.observed;
          if(!j)text(ports[i],33,y+23,'left',18,ink,650);
          box(x,y,w,34,grid,2);box(x,y,w*n,34,i?teal:rust,2);
          text(pct(n),x+w+8,y+23,'left',17,ink,650);
        });
      });
      label('Actual trips  ·  sheltered on left, open on right',125,261);
      f.data.forEach((v,i)=>{
        const y=278+i*53;
        text(ports[i],33,y+22,'left',16,ink,650);
        box(123,y,536*v.w,32,teal);box(123+536*v.w,y,536*(1-v.w),32,ink);
        text(pct(v.w),123+268*v.w,y+22,'center',16,'white',650);
        text(pct(1-v.w),391+268*v.w,y+22,'center',16,'white',650);
      });
    }
  });
})();
