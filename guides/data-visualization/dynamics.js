(() => {
  'use strict';
  const {study,sum,mean,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,normal,random,sample}=window.guide.chart;
  const stats=['Hyndman & Athanasopoulos · Time series graphics','https://otexts.com/fpp3/graphics.html'];
  const times=['Wilke · Time series and connected paths','https://clauswilke.com/dataviz/time-series.html'];
  const plot=(k,points,col,rad=4)=>{
    k.line(points,col,2.7);for(const [x,y] of points)k.dot(x,y,rad,col);
  };
  study({
    group:'Repetition and lag',question:'How do I tell whether a peak repeats every seven days?',
    selector:'Diagnostic',choices:['Offset overlay','Lag plot','Autocorrelation'],
    controls:['Lag/1 14/ days','Cycle/3 12/ days','Noise/0 12/ units'],defaults:[7,7,5],
    links:[['NIST · Lag plot','https://www.itl.nist.gov/div898/handbook/eda/section3/lagplot.htm'],['NIST · Sample autocorrelation','https://www.itl.nist.gov/div898/handbook/eda/section3/eda35c.htm'],stats],
    heading:'Pair the series with an earlier copy',
    evidence:'The fictional index contains a repeating wave plus fixed random perturbations. At lag k the first k dates have no earlier partner. The sample autocorrelation sums paired products centered on the full-series mean, then divides by the full sum of squared deviations. Fewer pairs contribute at a larger lag. A pattern can suggest dependence without establishing its cause.',
    experiment:'Set lag and cycle to seven, then move lag to three. Inspect both point clouds and the positive or negative stems. Repeat with high noise and compare the seven-day peak.',
    rows:[
      ['lag-overlay','Lagged overlay','Shifting an earlier copy forward makes repeating peaks meet. A mismatch shows whether the chosen delay puts one peak over a trough.','An overall trend can line up nearby points even without a cycle. Keep the unpaired region visible.','Compare the solid current line with the dashed earlier reading.','Overlay values from a chosen number of days earlier. Preserve true dates, shared units and the empty lead-in.','Check the first possible pair and confirm none of the last readings wraps around to the start.'],
      ['lag-plot','Lag plot','Each dot pairs an earlier value with its later counterpart. A diagonal cloud suggests that high values recur after the selected delay.','A cloud can reflect seasonality or drift. A missing date must stay missing when constructing the pairs.','Trace the dashed equality line. Check whether dots follow it or cross it.','Plot the later reading against its corresponding lagged reading. Preserve the time increment and use matching numeric scales.','Verify the pair count equals the number of complete calendar pairs. Check sample coordinates against the two source dates.'],
      ['autocorrelation','Autocorrelation plot','A stem for each delay summarizes whether centered values tend to agree or move in opposite directions. Repeated high stems can expose a period.','A large sample correlation is descriptive here. A formal significance claim needs assumptions about the process and lags examined.','Find the highest positive nonzero lag and compare it with the selected orange stem.','Plot the sample autocorrelation by lag. State the centering and normalization and highlight the delay under inspection.','Verify lag zero equals one for a nonconstant series. Recompute the selected stem from centered cross-products and flag constant input.']
    ],
    compute([m,lag,period,noise]){
      const raw=sample(56,340).map((z,i)=>45+17*Math.sin(i*Math.PI*2/period)+noise*z*.63);
      const mu=mean(raw),ss=sum(raw.map(x=>(x-mu)**2));
      const acf=seq(15,k=>sum(raw.slice(k).map((n,i)=>(n-mu)*(raw[i]-mu)))/ss);
      const pairs=raw.slice(lag).map((x,i)=>[raw[i],x]);
      return {raw,pairs,acf,units:m===2?'Correlation · lag in days':'Demand index · 56 days',
        cols:m===2?['Lag (days)','Pairs','Correlation']:['Day','Earlier','Current'],
        rows:m===2?acf.map((r,i)=>[i,56-i,r]):pairs.map(([x,y],i)=>[i+lag+1,x,y]),
        take:'Lag '+lag+' · '+pairs.length+' pairs',reading:'Correlation '+fmt(acf[lag],3),
        description:'There are '+pairs.length+' pairs '+lag+' days apart. Sample autocorrelation is '+fmt(acf[lag],3)+'. The model repeats every '+period+' days.'};
    },
    draw({axes,line,dot,dash,label,key,ink,teal,rust},f,[m,lag]){
      if(m===0){
        key(['Current','Earlier · dashed'],206,82,151,[teal,rust]);
        const {X,Y}=axes({xt:[1,14,28,42,56],yt:ticks(100),top:99});
        line(f.raw.map((n,i)=>[X(i+1),Y(n)]),teal,3.8);
        dash(f.pairs.map(([n],i)=>[X(i+1+lag),Y(n)]),rust,3,[4,5]);
      }else if(m===1){
        const {X,Y}=axes({left:210,right:480,xt:ticks(100),yt:ticks(100),vertical:true});
        dash([[X(0),Y(0)],[X(100),Y(100)]],dim);
        f.pairs.forEach(([a,b])=>dot(X(a),Y(b),5,'#106c67a8','#105750',1));
        label('Earlier →',345,398,'center');label('Current ↑',148,189,'right');
      }else{
        const {X,Y}=axes({left:68,right:666,xt:seq(15),yt:range(-1,1,4)});
        f.acf.forEach((v,i)=>{
          const c=i===lag?rust:teal;
          line([[X(i),Y(0)],[X(i),Y(v)]],c,i===lag?6:2.5);
          dot(X(i),Y(v),i===lag?8:5,c);
        });
      }
    }
  });
  study({
    group:'Two moving measures',question:'Do the queues rise before the second terminal fills up?',
    selector:'View',choices:['Shared line plot','Aligned panels','Connected scatter'],
    controls:['Cove delay/0 5/ hours','Cove peak lift/10 40/ people','Inspect hour/1 12'],defaults:[2,31,5],
    links:[times,stats],
    heading:'What does the direction of a line represent?',
    evidence:'Each hour has one count for each terminal. In the first two views time runs left to right. In the connected scatterplot the axes are counts, and each point represents a pair observed at one hour. Reversals can bend the path back over itself. The numbered point and open starting circle establish sequence.',
    experiment:'Move the highlighted hour forward one step at a time. Compare a two-hour delay with zero delay. Observe when the connected loop collapses into a retraced line.',
    rows:[
      ['shared-time-axis','Shared time axis','Drawing both series on one scale makes their vertical gap readable at every hour. Equal heights mean equal values.','Crossings can hide the series identities. Overlaying incompatible units makes a vertical gap meaningless.','Find the highlighted hour and compare the two points above it.','Plot both counts against one time axis and one shared unit scale. Keep their timestamps aligned.','Check the highlighted pair against the raw rows. Identical counts must occupy the same vertical coordinate.'],
      ['aligned-time-panels','Aligned time panels','Separate strips prevent one series from covering another. A common time cursor reveals how far apart the peaks occur.','Different vertical scales can exaggerate weak motion in one panel. State the range in each strip.','Follow the vertical cursor across the two aligned panels.','Use vertically aligned time panels with a common cursor. Preserve units and scale so aligned counts remain comparable.','Confirm that one cursor selects exactly the same timestamp in both panels, including the first and last sample.'],
      ['connected-scatter','Connected scatterplot','Each point holds both terminal counts. Connecting consecutive pairs reveals whether the relationship loops as time advances.','Horizontal position no longer measures time. A path that crosses itself can hide the order without a directional cue.','The open circle starts the sequence. Step the numbered point through the loop.','Plot one variable against the other and connect pairs in time order. Mark the start and name both axes.','Inspect the coordinates for three successive dates. Verify their order survives repeated or decreasing horizontal values.']
    ],
    compute([m,lag,a,h]){
      const data=seq(12,i=>[Math.round(45+36*Math.sin(i*Math.PI/6)),Math.round(45+a*Math.sin((i-lag)*Math.PI/6))]);
      const [x,y]=data[h-1];
      return {data,units:'People waiting · two queues',cols:['Hour','Bay','Cove'],rows:data.map(([x,y],i)=>[i+1,x,y]),
        take:'Hour '+h+' · Bay '+x+'  /  Cove '+y,reading:'Delay '+lag+' h',description:'At hour '+h+', Bay has '+x+' people and Cove has '+y+'. The synthetic Cove cycle lags by '+lag+' hours.'};
    },
    draw({axes,line,dot,dash,label,text,teal,rust,ink},f,[m,,,h]){
      const positions=seq(12,i=>i+1);
      if(m===2){
        const {X,Y}=axes({left:88,right:663,top:98,bottom:342,xt:ticks(100),yt:ticks(100),vertical:true});
        label('Cove ↑',64,79);label('Bay →',667,392,'right');
        const pts=f.data.map(([x,y])=>[X(x),Y(y)]);
        line(pts,teal,3);pts.forEach(([x,y],i)=>dot(x,y,i?5:9,i?teal:'white',teal,2));
        const [x,y]=pts[h-1];dot(x,y,15,rust);text(h,x,y+5,'center',15,'white',700);
      }else{
        const scale=i=>axes({left:64,right:667,top:m?88+i*157:96,bottom:m?194+i*157:351,xt:i||!m?positions:[],xlim:[1,12],yt:ticks(100,m?2:4)});
        const a=scale(0),b=m?scale(1):a;
        [a,b].forEach(({X,Y},i)=>{
          const col=i?rust:teal,pts=f.data.map((p,j)=>[X(j+1),Y(p[i])]);
          if(!i)dash([[X(h),a.top],[X(h),b.bottom]],ink,1.5);
          if(i)dash(pts,col,3,[8,5]);else line(pts,col,3);
          text(i?'Cove · dashed':'Bay',m?64:i?382:251,m?a.top+i*157-10:81,'left',16,col,650);
          dot(...pts[h-1],i?6:9,col);
        });
      }
    }
  });
  const forecast=['Hyndman & Athanasopoulos · Distributional forecasts and paths','https://otexts.com/fpp3/toolbox.html'];
  study({
    group:'Forecast uncertainty',question:'How can the forecast stay level while its uncertainty grows?',
    selector:'Representation',choices:['Point and interval','Nested fan','Simulated paths'],
    controls:['Horizon/3 12/ days','Daily noise/1 6/ units/Assumed standard deviation of an independent daily increment.'],defaults:[9,4],
    links:[forecast,['Wilke · Visualizing uncertainty','https://clauswilke.com/dataviz/visualizing-uncertainty.html']],
    heading:'The point forecast is the center of many possible paths',
    evidence:'A fictional index starts at 100. Each new day adds independent normal noise with zero mean and a known standard deviation. At horizon h the forecast standard deviation is the daily value times √h. The plotted bands are central pointwise prediction intervals under that model. Whole paths need not stay inside them. Simulated paths use fixed random draws.',
    experiment:'Set daily noise to four. Compare horizon four with horizon nine. The endpoint standard deviation rises from eight to twelve. Inspect the 24 sample paths alongside the shaded fan.',
    rows:[
      ['forecast-whiskers','Forecast interval bars','A point marks the expected value at each horizon. Vertical whiskers show the modeled range of a future observation.','Pointwise limits do not describe the probability of staying within the range on every day. They depend on the assumed noise.','Check the gap between the last whisker caps at different horizons.','Draw the point forecasts and central 95% prediction intervals. Preserve the last observation and specify the assumed process.','Check the first horizon against the model and verify variance adds under the stated independent increments.'],
      ['fan-chart','Forecast fan chart','Nested bands distinguish the central half of the modeled outcomes from wider, less concentrated ranges.','The bands are pointwise. Reading their outlines as possible paths or guarantees overstates what they show.','Find the 50%, 80% and 95% bands. Check where they collapse to one starting value.','Render nested prediction bands around the same point forecast. Label each probability and keep the observed series visually separate.','Check that the 50% interval stays inside the 80% interval and that both stay inside 95% at every horizon.'],
      ['forecast-paths','Simulated future paths','Drawing complete trajectories reveals the dependence between dates. Each line accumulates its own sequence of shocks.','A few paths cannot stand in for precise probabilities. These samples are illustrative and reproducible.','Compare an individual line’s short reversals with the unchanged central forecast.','Simulate complete paths from the specified process, keeping a repeatable seed and the same last observation.','Check that every path shares its origin, extending the horizon preserves its earlier values and the ensemble reflects the modeled spread.']
    ],
    compute([m,h,noise]){
      const r=random(673),paths=seq(24,()=>{
        const a=[100];
        for(let i=1;i<=12;i++)a.push(a.at(-1)+noise*normal(r));
        return a.slice(0,h+1);
      });
      const bands=[1.959964,1.281552,.67449].map(z=>seq(h+1,i=>z*noise*Math.sqrt(i)));
      const lo=100-bands[0][h],hi=100+bands[0][h];
      const rows=seq(h+1,i=>[i,100,100-bands[0][i],100+bands[0][i],100-bands[1][i],100+bands[1][i],100-bands[2][i],100+bands[2][i]]);
      return {bands,paths,units:'Demand index · modeled',cols:m===2?['Path','Day','Index']:['Day','Center','95% low','95% high','80% low','80% high','50% low','50% high'],
        rows:m===2?paths.flatMap((p,j)=>p.map((x,i)=>[j+1,i,x])):rows,
        take:'Day '+h+' · point forecast 100',reading:'95%  '+fmt(lo)+' – '+fmt(hi),
        description:'The model’s day '+h+' forecast is 100. Its central 95% interval runs from '+fmt(lo)+' to '+fmt(hi)+'.'};
    },
    draw({axes,box,line,dot,dash,key,text,ink,teal,rust},f,[m,h]){
      const {X,Y}=axes({left:65,right:676,top:97,bottom:350,xt:seq(h+1),yt:range(20,180,4)});
      if(m===1){
        const fills=['#c9e6da','#84c0b3','#378a83'];
        key(['95%','80%','50%'],212,82,122,fills);
        f.bands.forEach((b,j)=>{
          const up=b.map((d,i)=>[X(i),Y(100+d)]),down=b.map((d,i)=>[X(i),Y(100-d)]);
          line([...up,...down.reverse()],fills[j],.8,fills[j]);
        });
      }else if(!m){
        text('Point and 95% interval',364,82,'center');
        f.bands[0].forEach((d,i)=>{
          const x=X(i),lo=Y(100-d),hi=Y(100+d);
          line([[x,lo],[x,hi]],teal,2.5);
          for(const y of [lo,hi])line([[x-8,y],[x+8,y]],teal,2.5);
          dot(x,Y(100),5,ink);
        });
      }else{
        text('24 sample paths · days ahead',364,82,'center');
        f.paths.forEach((p,i)=>line(p.map((d,j)=>[X(j),Y(d)]),i?'#10746f66':rust,i?1.8:3));
      }
      dash([[X(0),Y(100)],[X(h),Y(100)]],ink,2);dot(X(0),Y(100),6,ink);
    }
  });
  // For a controlled comparison, keep 240 internal observations in whole buckets
  // with the first and last input as mandatory anchors for every method.
  function reduce(values,width,method){
    const count=(values.length-2)/width;
    const batches=seq(count,i=>seq(width,j=>1+i*width+j));
    const picks=[0],last=values.length-1;
    for(const [j,b] of batches.entries()){
      if(method===0)picks.push(b[0]);
      else if(method===3){
        const prev=picks.at(-1),next=batches[j+1]||[last];
        const cx=mean(next),cy=mean(next.map(i=>values[i]));
        const area=i=>Math.abs((i-prev)*(cy-values[prev])-(values[i]-values[prev])*(cx-prev));
        picks.push(b.reduce((best,n)=>area(n)>area(best)?n:best));
      }else{
        const low=b.reduce((i,n)=>values[n]<values[i]?n:i),high=b.reduce((i,n)=>values[n]>values[i]?n:i);
        const ids=method===1?[low,high]:[low,high,b[0],b.at(-1)];
        picks.push(...new Set(ids.sort((a,b)=>a-b)));
      }
    }
    picks.push(last);
    return picks;
  }
  study({
    group:'Keeping peaks in dense lines',question:'Why does a spike disappear when I draw fewer points?',
    selector:'Retained points',choices:['Every nth','Minimum and maximum','M4','Largest triangle'],
    probe:{field:2,left:65,right:680,min:0,max:241,top:96,bottom:362},
    controls:['Points per bucket/4,8,12,20,24,40','Spike position/71 143'],defaults:[2,99],
    links:[['Van Der Donckt et al. · EveryNth, MinMax, M4 and LTTB (PDF)','https://arxiv.org/pdf/2305.00332#page=2'],times],
    heading:'What gets dropped when a display has too few pixels?',
    evidence:'Two endpoints and 240 internal readings form this trace. The interior falls into equal buckets. Every nth takes the first. MinMax keeps both extremes. M4 adds the first and last distinct positions. Largest triangle chooses by area from a past anchor and the next bucket’s average. These retain different numbers of points per bucket. This comparison exposes fidelity. A speed or storage test would require matched budgets.',
    experiment:'Move the tall spike by one position. Compare the retained points in orange with the full gray trace. Inspect the number of retained points and the highest one in each method.',
    rows:[
      ['every-nth','Every nth point','Selecting a regular stride cuts the drawing workload with a predictable number of points.','A narrow pulse between chosen positions disappears. Regular spacing can also turn a fast pattern into a misleading slow one.','Move the spike into and out of a selected position.','Apply a fixed stride for a preview, keep both endpoints and overlay the source for inspection.','Slide a one-sample spike through a full stride. Flag positions where the preview loses it before using the method.'],
      ['minmax','MinMax downsampling','Taking the low and high readings in each time bucket preserves its full vertical range.','The line between extremes can suggest timing and transitions that never occurred. The exact data must remain available.','Check whether both the tall positive spike and the deep dip survive.','Keep the minimum and maximum of each bucket in timestamp order. Preserve endpoints and the complete source data.','Verify each bucket’s extrema against the original and retain ties only once at the same timestamp.'],
      ['m4','M4 downsampling','Adding the first and last points to the local extremes keeps the entry and exit of a bucket visible.','A bucket can contribute four distinct positions. A strict point budget may require wider buckets.','Find the close pair of points around a bucket boundary.','Keep first, last, minimum and maximum within each display bucket. Deduplicate identical positions and preserve time order.','Count at most four distinct positions per bucket and check a monotonic bucket reduces to its boundary points.'],
      ['lttb','Largest Triangle Three Buckets','Of the candidates in one bucket, the point that bends furthest from a neighboring trend can yield the largest triangle.','Only one point survives per bucket. A bucket that holds both a deep dip and a high spike can lose an extreme.','At a wide bucket size, watch the chosen points shift when the spike moves.','Choose the largest triangle using the previous selection and the next bucket’s mean coordinates. Keep the original first and last points.','Compute triangle areas for one bucket independently. Check the chosen point maximizes the area and dates remain strictly increasing.']
    ],
    compute([m,w,pos]){
      const raw=seq(242,i=>Math.round(44+12*Math.sin(i*.12)+8*Math.cos(i*.32)+(i===pos?51:i===111?-32:0)));
      const selected=reduce(raw,[4,8,12,20,24,40][w],m);
      const high=Math.max(...selected.map(i=>raw[i]));
      return {raw,selected,units:'Sensor · 242 samples',cols:['Position','Reading','Retained'],rows:raw.map((v,i)=>[i,v,selected.includes(i)?'Yes':'No']),
        take:selected.length+' points retained',reading:'Peak '+high+' of '+Math.max(...raw),
        description:'The full trace peaks at '+Math.max(...raw)+'. Retaining '+selected.length+' points gives a displayed peak of '+high+'.'};
    },
    draw(k,f){
      const {axes,line,key,dot,ink,rust}=k;
      key(['Full trace','Retained trace'],204,81,163,['#809899',rust]);
      const {X,Y}=axes({left:65,right:680,xt:[0,40,80,120,160,200,241],yt:range(0,120,4),top:99});
      line(f.raw.map((n,i)=>[X(i),Y(n)]),'#809899',2.4);
      plot(k,f.selected.map(i=>[X(i),Y(f.raw[i])]),rust,f.selected.length>85?2.45:4.5);
    }
  });
})();
