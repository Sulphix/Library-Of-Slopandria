(() => {
  'use strict';
  const {study,sum,mean,median,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,ports,separate}=window.guide.chart;
  const context=['Wilke · Balancing data and context','https://clauswilke.com/dataviz/balance-data-context.html'];
  const redundant=['Wilke · Distinguishing series in more than one way','https://clauswilke.com/dataviz/redundant-coding.html'];
  const amounts=['Wilke · Visualizing amounts','https://clauswilke.com/dataviz/visualizing-amounts.html'];
  const ons='https://service-manual.ons.gov.uk/data-visualisation/guidance/';
  const vega='https://vega.github.io/vega-lite/';
  const schedules=(extra=0)=>seq(5,i=>seq(8,d=>Math.round(46+14*Math.sin(i+d*.88)+16*Math.cos(i*.5-d*.69)+i*3)+(i===1?Math.round(extra*d/7):0)));
  const routes='Bay,Cove,Dune,Jetty,Reef';
  study({
    group:'Finding the right line',question:'How do I stop losing my route when five lines cross?',
    selector:'Identification',choices:['Legend','Direct labels','Focus and context','Line patterns'],
    controls:['Follow/'+routes,'Cove final adjustment/-18 22/ riders','Inspect week/1 8'],defaults:[1,6,5],
    probe:{field:3,left:62,right:545,min:1,max:8,top:111,bottom:350},
    links:[redundant,['Datawrapper · Selective emphasis','https://www.datawrapper.de/blog/10-ways-to-use-fewer-colors-in-your-data-visualizations'],['Vega-Lite · Labels on several series',vega+'examples/interactive_multi_line_label.html']],
    heading:'Match a name to its path',
    evidence:'A legend saves space but requires matching each symbol to a line. Endpoint names bring the key into the plot. Leader lines here separate nearby names without moving the data. A focus view gives one series more contrast. Dashes provide an additional cue alongside color. Compare how easily you can find the chosen week after a crossing.',
    experiment:'Follow Cove at week five. Drag the week cursor or use its arrow keys. Compare a separate legend with direct labeling. Adjust the Cove ending until two names need leader lines.',
    rows:[
      ['series-legend','Keyed legend','A compact key names a set of marks once. The same key can serve many observations without repeated text.','A color-only key asks the reader to look back and forth. Similar colors or many crossings make the mapping fragile.','Find the chosen route in the key and trace it to the outlined point.','Use a compact key in a predictable order. Preserve category identity across panels and provide a text alternative.','Match every legend sample to its series. Check a crossing at narrow width and verify all values remain available without color.'],
      ['direct-labels','Direct line labels','Placing names at the corresponding endpoints shortens the search from label to line. Leaders can separate close names.','Names need room, especially where many endpoints coincide. A missing final observation may need a label at an earlier date.','Move Cove up and down. Its name shifts but its leader stays attached.','Label each line at its last observed point. Preserve the actual endpoint positions and move only the labels to avoid overlaps.','Force equal final values and long names. Verify no label covers another or points to a different line.'],
      ['focus-context','Focus and context','Giving one path stronger contrast lets the reader follow it through a crowd while retaining the surrounding range.','Quiet lines can become unreadable. Keep exact values and a way to choose a different focus.','Change Follow and compare the selected point with the subdued neighbors.','Emphasize one selected route and keep its peers as context on the same axis. Preserve the legend and complete data.','Switch focus without changing any coordinates. Check that the selected identity is named and peer values remain accessible.'],
      ['redundant-marks','Redundant line patterns','Combining pattern and color provides two ways to follow a series. A keyed dash sequence can survive a monochrome print.','Small dashes disappear after reduction. Too many patterns become hard to differentiate.','Match the style of a dashed line to the sample beside its name.','Differentiate lines with both color and stroke pattern. Keep the same mapping in the legend and data.','Check a grayscale export and a phone-size view. Trace the selected series through two crossings without relying on hue.']
    ],
    compute([m,route,extra,week]){
      const data=schedules(extra),v=data[route][week-1];
      return {data,units:'Weekly riders · 5 routes',rows:seq(8,i=>[i+1,...data.map(a=>a[i])]),cols:['Week',...ports.slice(0,5)],
        take:ports[route]+' · week '+week,reading:v+' riders',description:ports[route]+' carries '+v+' riders in week '+week+'. Drag across the plot or use the arrow keys to inspect another week.'};
    },
    draw({axes,line,dash,dot,text,key,label,ink,teal,rust},f,[m,route,,week]){
      const palette=[teal,rust,blue,'#876222','#864973'];
      const {X,Y}=axes({left:62,right:545,top:114,bottom:345,xt:seq(8,i=>i+1),yt:ticks(120)});
      const ends=separate(f.data.map(v=>Y(v[7])),111,340,27);
      const pattern=[null,[12,6],[4,6],[14,6,3,6],[16,5,4,5,4,5]];
      const draw=(pts,i,width)=>{
        const col=m===2&&i!==route?'#8a9e9d':palette[i];
        if(m===3&&pattern[i])dash(pts,col,width,pattern[i]);else line(pts,col,width);
      };
      dash([[X(week),109],[X(week),345]],dim);
      for(const i of [...seq(5).filter(i=>i!==route),route]){
        const v=f.data[i],pts=v.map((n,j)=>[X(j+1),Y(n)]);
        draw(pts,i,m===2?i===route?5:1.75:3);
        if(m===1){
          line([pts.at(-1),[580,ends[i]]],palette[i],1.6);
          text(ports[i],589,ends[i]+6,'left',17,ink,600);
        }else{
          const x=27+134*i;
          draw([[x,82],[x+48,82]],i,3.8);
          text(ports[i],x+55,88,'left',16,ink,route===i?750:520);
        }
      }
      const y=Y(f.data[route][week-1]);
      dot(X(week),y,8,palette[route],'white',2.4);
      if(m!==1){
        text(ports[route],625,214,'center',20,palette[route],650);
        text(f.data[route][week-1],625,250,'center',30,ink,700);
      }
    }
  });
  study({
    group:'Annotating an event',question:'Should I point to a spike, a change date or an entire closure?',
    selector:'Annotation',choices:['Point','Reference line','Time band','Target line'],
    controls:['First day/3 11/ days','Length/2 6/ days','Lift/8 42/ riders'],defaults:[6,4,32],
    probe:{field:1,left:64,right:675,min:1,max:18,top:106,bottom:350},
    links:[['ONS · Point, line and range annotations',ons+'annotations'],['ONS · Axes, gridlines and context',ons+'axes-and-gridlines'],context],
    heading:'Match the geometry of the note to its claim',
    evidence:'This scenario adds a known simulated lift to each day of a dock festival. A point calls out one reading. A line marks an instant or a target. A band has a start and end. The ONS recommends placing a concise annotation near its subject and giving essential information in text as well. In observational data, dates lining up cannot establish a cause.',
    experiment:'Move the start across the chart. Compare the first-day line with the full band. Extend the event until another day becomes highest. Check which readings clear the illustrative 70-rider goal.',
    rows:[
      ['point-annotation','Point annotation','A short callout ties an explanation to one specific observation. Its attachment identifies the value even near other marks.','One selected point can distract from the broader pattern. A maximum may also occur more than once.','Find the highest festival day and follow the leader to its label.','Label the first highest reading inside the named period. Keep the original curve and place a concise explanation beside the point.','Test tied maxima and move the period near both chart edges. Verify the callout points to the right date without hiding a neighbor.'],
      ['event-rule','Event line','A vertical rule aligns one event with an exact time. The shared horizontal position connects it to readings above and below.','A single time marker says nothing about duration. A nearby jump can be coincidental.','Watch the line remain on the opening day as the length changes.','Mark the recorded start with a vertical rule, a short label and the date in the text summary. Keep all source observations.','Compare the rule against the first included timestamp. Verify resizing preserves the alignment and avoids implying causation.'],
      ['event-band','Time range annotation','A shaded span shows all observations in a period. Both boundaries help distinguish a temporary event from a permanent shift.','Layered bands can obscure the series. Rules for including boundary dates must be explicit.','Count points inside the shaded span and compare with Length.','Shade the event interval behind the data, name both boundary dates and preserve the original line contrast.','Verify the number of included observations matches the inclusive date range and adjacent dates remain outside it.'],
      ['target-rule','Target reference line','A horizontal rule puts a fixed goal beside every value. Crossings reveal when the series reaches or falls below it.','A target without context can resemble an average or a measured threshold. Label its source and meaning.','Count filled orange points at or above the dashed line.','Draw the stated target across the full date range. Label the threshold and mark observations meeting it, with the same units.','Check values just below, equal to and above the threshold. Compare the highlighted count with the data table.']
    ],
    compute([m,start,d,lift]){
      const data=seq(18,i=>Math.round(38+10*Math.sin(i*1.72)+6*Math.cos(i*.7))+(i>=start-1&&i<start-1+d?lift:0));
      const end=start+d-1,peak=Math.max(...data.slice(start-1,end)),day=1+data.indexOf(peak,start-1),hits=data.filter(n=>n>=70).length;
      return {data,end,peak,day,hits,units:'Riders · festival days',cols:['Day','Riders','Festival','Met goal'],rows:data.map((v,i)=>[i+1,v,i>=start-1&&i<end?'Yes':'No',v>=70?'Yes':'No']),
        take:'Festival · days '+start+'–'+end,reading:hits+' days at 70 or more',
        description:'Festival days '+start+' through '+end+' peak at '+peak+' on day '+day+'. '+hits+' of the 18 days reach the illustrative target of 70.'};
    },
    draw({axes,box,line,text,dot,dash,ink,rust,teal},f,[m,start]){
      const {X,Y}=axes({left:64,right:675,top:112,bottom:350,xt:seq(18,i=>i+1),yt:ticks(100)});
      if(m===2){
        const x=X(start-.5),w=X(f.end+.5)-x;
        box(x,112,w,238,'#d8923639');text('Festival',x+w/2,93,'center',17,rust,650);
      }
      if(m===1){
        dash([[X(start),101],[X(start),350]],rust,2);
        text('Opens · day '+start,X(start),88,'center',17,rust,650);
      }
      const pts=f.data.map((n,i)=>[X(i+1),Y(n)]);
      line(pts,teal,3.5);
      if(m===3){
        dash([[64,Y(70)],[675,Y(70)]],rust,2);
        text('Goal · 70 riders',675,91,'right',17,rust,650);
      }
      pts.forEach(([x,y],i)=>dot(x,y,5.2,m===3&&f.data[i]>=70?rust:teal));
      if(!m){
        const [x,y]=pts[f.day-1],a=x>490?x-55:x+55;
        line([[x,y],[x,y-17],[a,95]],rust,2);dot(x,y,7,rust);
        text('Peak · '+f.peak+' on day '+f.day,a,84,x>490?'right':'left',17,rust,650);
      }
    }
  });
  study({
    group:'Small charts in tables',question:'How can the table keep exact counts and still show the trend?',
    selector:'Cells',choices:['Numbers','In-cell bars','Sparklines','Win–loss strips'],
    controls:['Cove final adjustment/-20 24/ riders','Highlight/'+routes,'Sort rows/Route order,Final count,Change'],defaults:[5,1,1],
    links:[['UK Government Analysis Function · Designing tables','https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-tables/'],['Microsoft · Sparklines','https://support.microsoft.com/en-us/excel/get-started/use-sparklines-to-show-data-trends'],['Microsoft · Conditional formatting','https://support.microsoft.com/en-us/excel/use-conditional-formatting-to-highlight-information-in-excel'],['W3C · Table structure','https://www.w3.org/WAI/tutorials/tables/']],
    heading:'Keep numbers available when adding patterns',
    evidence:'Aligned digits support lookup. Data bars add a common length scale. Each sparkline shows eight weeks on one shared scale. The win–loss version shows only the direction between consecutive weeks. The first and last values stay in place in all four views. Inspect data opens the equivalent structured table with explicit headings.',
    experiment:'Read the exact fifth week for Cove. Switch to a sparkline and ask which route changed direction most often. Try the win–loss strip, then check whether the size of each move survived.',
    rows:[
      ['aligned-table','Aligned numeric table','Consistent column alignment gives each digit a predictable position. A row header anchors the route when the table is sorted.','A precise number grid is slow to scan for a turning point. Sorting a single column without its related values breaks the record.','Locate week five in the selected row. Sort rows and locate it again.','Keep the numeric table with clear row and column headers, aligned units and a stable row identity on sort.','Read a chosen cell from both the visual and accessible table before and after sorting. Check that the same record remains selected.'],
      ['data-bars','In-cell bars','Bars behind the numbers make larger values stand out while retaining each exact count. A common maximum lets rows align.','Different scales per column can reverse visual comparisons. High fill contrast can also make overlaid digits hard to read.','Find two nearby counts and compare bar lengths under the numbers.','Add pale zero-based in-cell bars to the numeric table. Keep the original numbers and use one maximum across all comparable cells.','Check equal values across columns produce equal widths. Confirm values remain legible on both filled and empty backgrounds.'],
      ['sparkline','Sparkline','A miniature line inside each row reveals direction and changes of pace. Neighboring columns retain the precise endpoints.','A small trace may hide exact values. Per-row automatic scales can make gentle and violent swings appear similar.','Compare the shapes in the center cells and recover exact values through Inspect data.','Replace the intermediate columns with a common-scale sparkline per route. Preserve endpoints and an accessible path to every number.','Verify the same eight timestamps and value range in all rows. Recheck each first and last mark against its printed value.'],
      ['win-loss','Win–loss sparkline','Each tiny bar records whether a value rose or fell. Equal-height marks make an alternating pattern easy to count.','A one-unit gain and a large gain have the same height. A flat period needs its own mark.','Count the seven changes between eight observations.','Show one equal-height direction mark per interval. Keep the underlying measurements and show unchanged intervals on the baseline.','Verify the number of transitions is one fewer than the observations. Test a gain, a loss and a tie.']
    ],
    compute([m,extra,focus,sort]){
      const rows=schedules(extra).map((a,i)=>({i,a,d:a.at(-1)-a[0]}));
      if(sort)rows.sort((p,q)=>sort===1?q.a.at(-1)-p.a.at(-1):q.d-p.d);
      const chosen=rows.find(p=>p.i===focus);
      return {data:rows,units:'Weekly rider counts',cols:['Route',...seq(8,i=>'W'+(i+1)),'Change'],rows:rows.map(d=>[ports[d.i],...d.a,signed(d.d)]),
        take:ports[focus]+' · week 5 is '+chosen.a[4],reading:'Change '+signed(chosen.d),
        description:ports[focus]+' starts at '+chosen.a[0]+', reaches '+chosen.a[4]+' in week five and ends at '+chosen.a[7]+'.'};
    },
    draw({line,label,text,dot,box,ink,rust,teal},f,[m,,focus]){
      const x=j=>185+j*64;
      text('Route',39,90,'left',16,ink,650);
      if(m<2)seq(8).forEach(j=>label('W'+(j+1),x(j),90,'right'));
      else{label('W1',x(0),90,'right');label(m===2?'Eight weeks · 0 to 120':'Change since previous week',384,90,'center');label('W8',x(7),90,'right')}
      f.data.forEach(({a,i},j)=>{
        const y=128+j*57,hi=focus===i;
        if(hi)box(23,y-25,672,50,'#dcece4',5);
        line([[23,y-28],[695,y-28]],grid);
        text(ports[i],39,y+6,'left',17,hi?teal:ink,hi?720:550);
        if(m<2){
          a.forEach((v,k)=>{
            if(m)box(x(k)-49,y-14,51*v/120,28,'#9bcec5',2);
            text(v,x(k),y+6,'right',17,ink,hi?690:540);
          });
        }else{
          text(a[0],x(0),y+6,'right',17,ink,650);text(a[7],x(7),y+6,'right',17,ink,650);
          if(m===2){
            const pts=a.map((v,k)=>[230+k*45,y+22-v/120*44]);
            line(pts,teal,2.4);dot(...pts[7],4,teal);
          }else{
            line([[228,y],[548,y]],dim);
            a.slice(1).forEach((v,k)=>{
              const d=v-a[k],u=236+k*45;
              if(!d)box(u,y-1.6,32,3.2,ink);
              else box(u,d>0?y-17:y,32,17,d>0?teal:rust,1);
            });
          }
        }
      });
    }
  });
  study({
    group:'Exploring a time window',question:'How do I inspect a short time range without losing my place?',
    selector:'Selection behavior',choices:['Highlight','Filter','Overview and detail','Linked views'],
    controls:['First day/1 37','Window length/3 12/ days','Festival lift/0 50/ people'],defaults:[18,10,26],
    probe:{field:1,left:66,right:669,min:1,max:48,top:95,bottom:191},
    links:[['Shneiderman · The Eyes Have It (PDF)','https://www.cs.umd.edu/~ben/papers/Shneiderman1996eyes.pdf'],['Vega-Lite · Selection parameters',vega+'docs/selection.html'],['Vega-Lite · Overview and detail',vega+'examples/interactive_overview_detail.html'],['Vega-Lite · Linked highlighting',vega+'examples/interactive_layered_crossfilter.html']],
    heading:'One selection, four different consequences',
    evidence:'Drag over the upper strip or focus the chart and use the arrow keys to place the first day. The selection includes both boundary dates. Highlighting keeps other points. Filtering removes them from the lower view. A detail view changes the horizontal domain. Linking highlights matching day IDs in another chart. Summary measures use selected days only.',
    experiment:'Choose days 18 through 27. Switch between the four views and check that the same ten dates stay selected. Drag the first day to the right, then check the selected rows against the table.',
    rows:[
      ['highlight','Selection highlighting','Quiet background marks preserve context while a stronger line draws attention to selected dates.','A highlighted subset can look like the complete sample if the rest fades too far. Report the selected count.','Move the band above and watch the same run of dates stand out below.','Emphasize the selected observations in place. Keep unselected data, current axis limits and a count of the selected rows.','Select a range and compare all mark positions before and after. Only emphasis and the subset summary should change.'],
      ['filter','Range filtering','Excluding unselected rows makes the included marks unambiguous. Fixed axes show where the remaining dates sit in the full period.','Filtering can hide the original context. A summary may change denominator even when the axis stays fixed.','Follow the empty space below the unselected part of the upper strip.','Filter the detail layer to the selected date range. Keep an unfiltered overview and report the active dates.','Match the visible records and their mean to the underlying subset. Clear the selection and confirm the source data are intact.'],
      ['overview-detail','Overview and detail','A short interval expands to fill the detail chart. The overview keeps the selected time span visible in context.','A wider horizontal scale changes apparent slopes. A narrow time window can make a short fluctuation look sustained.','Compare the first and last detail labels with the edges of the upper band.','Link a movable interval in the overview to a zoomed detail view. Preserve the full overview and the vertical value scale.','Check both boundary dates, the shortest interval and the last possible start. Verify the vertical scale is unchanged.'],
      ['brushing-linking','Brushing and linking','Selecting dates in one view highlights their corresponding measurements in another. Stable row IDs preserve the relationship after reordering.','Two records may share a screen position. A selection made by value instead of identity can highlight unrelated records.','Drag over the overview. The lower axes now compare count and wait instead of dates.','Link selected records across the timeline and scatterplot by stable IDs. Include keyboard control and keep both views on shared data.','Select one known range and verify the same record IDs and count in both charts and the data table.']
    ],
    compute([m,first,n,lift]){
      const data=seq(48,i=>{
        const count=Math.round(41+12*Math.sin(i*.7)+13*Math.cos(i*.25))+(i>=19&&i<=23?lift:0);
        return {day:i+1,count,wait:Math.round(7+count*.18+5*Math.sin(i*.48)),on:i+1>=first&&i+1<first+n};
      });
      const selected=data.filter(d=>d.on),avg=mean(selected.map(d=>d.count));
      return {data,selected,units:'48 days · rider counts',cols:['Day','Riders','Wait (min)','Selected'],rows:data.map(d=>[d.day,d.count,d.wait,d.on?'Yes':'No']),
        take:'Days '+first+'–'+(first+n-1)+'  ·  '+n+' selected',reading:'Mean '+fmt(avg,2),
        description:'The '+n+' selected days average '+fmt(avg,2)+' riders. Drag the upper chart or use the arrow keys to change the first day.'};
    },
    draw({axes,line,text,dot,box,label,ink,rust,teal},f,[m,a,n]){
      const b=a+n-1,X=scale(1,48,66,669),Y=scale(0,120,182,98);
      box(65,97,605,91,'#e7ece5',3);
      box(X(a)-5,97,X(b)-X(a)+10,91,'#edc79b');
      line(f.data.map(d=>[X(d.day),Y(d.count)]),ink,2.1);
      for(const x of [X(a)-5,X(b)+5])line([[x,96],[x,190]],rust,2.7);
      text('Days '+a+'–'+b,66,80,'left',15,rust,670);
      label('Drag here or use arrow keys',669,80,'right');
      label(m===3?'Wait in minutes ↑  ·  riders →':'Riders ↑  ·  day →',668,222,'right');
      const lo=m===2?a:1,hi=m===2?b:48;
      const {X:xx,Y:yy}=axes({left:66,right:669,top:236,bottom:354,xt:m===3?ticks(120):m===2?[lo,hi]:[1,12,24,36,48],yt:ticks(m===3?36:120,3)});
      if(m===3){
        for(const d of [...f.data.filter(d=>!d.on),...f.selected])dot(xx(d.count),yy(d.wait),d.on?6:4.7,d.on?rust:'#91adae');
        return;
      }
      if(!m)line(f.data.map(d=>[xx(d.day),yy(d.count)]),'#90a9ac',2);
      const pts=f.selected.map(d=>[xx(d.day),yy(d.count)]);
      line(pts,rust,3);pts.forEach(([x,y])=>dot(x,y,4.6,rust));
    }
  });
})();
