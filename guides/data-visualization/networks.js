(() => {
  'use strict';
  const {study,sum,mean,seq,fmt,pct,signed,scale,nice,ticks,range,colors,grid,dim,mint,warm,blue,ports,separate}=window.guide.chart;
  const network=['Ghoniem, Fekete & Castagliola · Graph readability experiment (PDF)','https://iihm.imag.fr/blanch/teaching/infovis/readings/2004-Ghoniem-GraphReadability.pdf'];
  const matrix=['NetworkX · Adjacency matrix entries','https://networkx.org/documentation/stable/reference/generated/networkx.linalg.graphmatrix.adjacency_matrix.html'];
  const assoc=['Wilke · Quantitative associations','https://clauswilke.com/dataviz/visualizing-associations.html'];
  study({
    group:'Routes in a network',question:'Is it easier to follow a path or check a direct connection?',
    selector:'Representation',choices:['Node–link','Adjacency matrix','Arc diagram'],
    controls:['Extra links/0 9','Layout order/Route name,Most links first','Highlight port/Bay,Cove,Dune,Jetty,Reef,Sound,Pier'],defaults:[4,0,1],
    links:[network,matrix,['D3 · Arc diagram','https://observablehq.com/@d3/arc-diagram']],
    heading:'A direct edge and a multi-stop path answer different questions',
    evidence:'Each link is a two-way service, independent of distance. Ghoniem and colleagues found that path finding favored node-link diagrams in their experiment. Matrices performed better on many other tasks for their larger graphs. Our seven-port example illustrates the distinction without reproducing their study. The linked ports appear as filled cells in both halves of a symmetric matrix.',
    experiment:'Highlight Cove. Count its direct neighbors, reorder by number of links and count again. Add connections. Can you find a two-hop path as readily as a direct edge?',
    rows:[
      ['node-link','Node-link diagram','A point represents a port and a line represents a direct service. Following consecutive edges shows how a traveler could reach another port.','Crossings can look like junctions. The layout gives no information about travel distance.','The selected port has a dark center. Trace each orange edge to an actual port.','Draw the undirected service network with distinct nodes and edges. Keep the topology and highlight immediate neighbors.','Follow a known two-edge path. Confirm every crossing without a node leaves the routes separate and labels remain attached after reordering.'],
      ['adjacency-matrix','Adjacency matrix','Putting the same ports on both axes makes each cell a direct connection test. Crossings disappear even when many links are present.','A path through several ports takes several lookups. A two-way route appears in two cells, so counting all filled cells doubles the total.','Read the selected row from left to right and check its matching column.','Use a square matrix with identical row and column order. Distinguish connected, absent and self cells. Preserve port labels.','Verify symmetry for two-way services. Check each row sum equals the node degree and count each pair only once.'],
      ['arc-diagram','Arc diagram','Placing ports on a single line leaves room for their names. Arcs carry connection information above the ordered list.','Long arcs can cross many others. Moving the nodes changes the shape even when no service changes.','Change layout order. Watch how the highlighted arc spans change while the count stays fixed.','Arrange ports along one ordered baseline. Connect the same pairs with arcs and keep labels stable when sorting.','Reorder by degree and compare the edge set and selected port neighbors before and after.']
    ],
    compute([m,extra,sort,focus]){
      const edges=[[0,1],[1,2],[2,4],[4,6],[1,3],[3,5],[5,6],[0,2],[2,3],[0,4],[4,5],[1,5],[1,6],[3,4],[0,5],[2,6]].slice(0,7+extra);
      const adj=seq(7,()=>seq(7,()=>0));edges.forEach(([a,b])=>{adj[a][b]=1;adj[b][a]=1});
      const ids=seq(7),degrees=adj.map(sum);
      if(sort)ids.sort((a,b)=>degrees[b]-degrees[a]);
      const near=ids.filter(i=>adj[focus][i]).map(i=>ports[i]);
      return {edges,ids,degrees,adj,units:'Two-way ferry services',cols:['Port',...ids.map(i=>ports[i]),'Degree'],rows:ids.map(i=>[ports[i],...ids.map(j=>adj[i][j]),degrees[i]]),
        take:ports[focus]+' · '+near.length+' neighbors',reading:edges.length+' direct links',
        description:ports[focus]+' has direct links to '+near.join(', ')+'. The full network has '+edges.length+' two-way links.'};
    },
    draw({line,dot,box,label,text,ink,teal,rust,c},f,[m,,,focus]){
      const ids=f.ids;
      if(m===1){
        ids.forEach((v,i)=>{
          const y=114+38*i;
          text(ports[v],117,y+5,'right',16,v===focus?rust:ink,650);
          text(ports[v],172+78*i,82,'center',15,v===focus?rust:ink,650);
          ids.forEach((w,j)=>{
            const x=172+78*j,hot=[v,w].includes(focus);
            box(x-36,y-17,72,34,v===w?'#dadfd9':f.adj[v][w]?hot?rust:teal:hot?warm:'#f1f0e9',3);
            if(f.adj[v][w])dot(x,y,4.2,'white',null,0);
            if(v===w)text('×',x,y+5,'center',17,dim);
          });
        });
        return;
      }
      const pts=ids.map((n,i)=>m===2?[72+96*i,322]:[360+232*Math.sin(i*Math.PI*2/7),226-124*Math.cos(i*Math.PI*2/7)]);
      for(const hi of [false,true])for(const e of f.edges){
        if(e.includes(focus)!==hi)continue;
        const a=pts[ids.indexOf(e[0])],b=pts[ids.indexOf(e[1])];
        c.beginPath();c.moveTo(...a);
        if(m===2){
          const h=14+.51*Math.abs(a[0]-b[0]);
          c.bezierCurveTo(a[0],322-h,b[0],322-h,...b);
        }else c.lineTo(...b);
        c.strokeStyle=hi?rust:'#8bacab';c.lineWidth=hi?3.5:2;c.stroke();
      }
      pts.forEach(([x,y],j)=>{
        const id=ids[j],col=id===focus?ink:f.adj[id][focus]?rust:teal;
        dot(x,y,14,col,'#f9f8f2',2);
        text(f.degrees[id],x,y+5,'center',15,'white',700);
        if(m===2)text(ports[id],x,y+39,'center',17,col,650);
        else text(ports[id],x+(x-360)*.23,y+5+(y-226)*.26,'center',17,col,650);
      });
    }
  });
  const units=['Walk','Bus','Cycle'],stations=['Bay','Cove','Dune'];
  study({
    group:'Where people go',question:'Which arrival mode sends the most people to each boat?',
    selector:'Flow view',choices:['Sankey','Flow matrix','Alluvial paths'],
    controls:['Walk to Cove/8 65/ riders','Bus to Bay/8 65/ riders','Trace/Walk,Bus,Cycle'],defaults:[46,32,1],
    links:[['D3 · Sankey flow links','https://github.com/d3/d3-sankey'],['Brunson · Alluvial plots and cases','https://corybrunson.github.io/ggalluvial/articles/ggalluvial.html'],matrix],
    heading:'The width belongs to a count of riders',
    evidence:'Every rider has an arrival mode, a ticket type and a destination. Sankey ribbons summarize flows between adjacent stages and merge at the shared ticket nodes. The matrix jumps directly from mode to destination. The alluvial view retains each complete mode–ticket–destination path through the middle. Ribbon thickness uses the same pixels per rider everywhere in a view.',
    experiment:'Follow arrivals by bus. At the ticket stage, compare what is still known about an individual path in the two ribbon views. Use the matrix and the table to verify the totals.',
    rows:[
      ['sankey','Sankey diagram','Width represents a flow between stages. Checking the incoming and outgoing totals at each ticket node reveals whether the counts balance.','After two streams merge, an outgoing ribbon alone cannot identify which earlier route supplied it.','Trace the highlighted first-stage flow to each ticket node. The outgoing ribbons combine all modes.','Aggregate adjacent-stage flows and size links by count on one scale. Preserve every stage total and label merged paths.','Reconcile all incoming and outgoing counts at each internal node. Verify the total stays constant from source to destination.'],
      ['flow-matrix','Origin–destination matrix','A row and column identify one origin and destination without tracing a crossing. Margin totals recover the whole traffic count.','Intermediate stops and the order of the journey disappear. The cells cannot show which ticket types were used.','Read the highlighted row, then check its sum in the right margin.','Tabulate flows by origin and destination with counts and margins. Keep zero cells and the underlying journey records.','Check each origin and destination total separately and reconcile the grand total with unique journeys.'],
      ['alluvial','Alluvial diagram','Keeping a ribbon for each complete path preserves the relationship between the first and last stages through the middle.','Many small combinations produce ribbons too thin to follow. Wider neighboring ribbons can cover a crossing.','Follow the colored strands into and out of the ticket column.','Carry each complete category sequence through all stages without merging its identity. Preserve counts and highlight one origin.','Trace a named sequence across every axis. Sum the paths per stage and verify each record contributes once to a complete path.']
    ],
    compute([m,a,b,focus]){
      const counts=[[28,a,17],[b,24,16],[15,26,34]];
      const paths=[];
      counts.forEach((row,i)=>row.forEach((n,j)=>{
        const pass=Math.round(n*[.62,.35,.55][i]);
        [pass,n-pass].forEach((w,k)=>paths.push({nodes:[i,k,j],w}));
      }));
      const totals=[3,2,3].map((n,t)=>seq(n,i=>sum(paths.filter(d=>d.nodes[t]===i).map(d=>d.w))));
      return {counts,paths,totals,units:'Riders from street to boat',cols:['Arrive','Ticket','Boat','Riders'],
        rows:paths.map(({nodes:[a,t,b],w})=>[units[a],t?'Single':'Pass',stations[b],w]),
        take:units[focus]+' · '+totals[0][focus]+' riders',reading:sum(totals[0])+' in all',
        description:units[focus]+' supplies '+counts[focus][0]+' riders to Bay, '+counts[focus][1]+' to Cove and '+counts[focus][2]+' to Dune.'};
    },
    draw({box,line,text,label,c,heat,heatText,ink,rust,teal},f,[m,,,focus]){
      if(m===1){
        const max=Math.max(...f.counts.flat());
        [...stations,'Total'].forEach((v,j)=>text(v,196+139*j,91,'center',17,ink,650));
        f.counts.forEach((row,i)=>{
          const y=132+i*71;
          text(units[i],105,y+6,'right',17,i===focus?rust:ink,670);
          row.forEach((n,j)=>{
            const x=196+139*j,t=n/max;
            box(x-66,y-32,132,64,heat(t),3);
            text(n,x,y+7,'center',20,heatText(t),650);
          });
          text(sum(row),614,y+6,'center',18,ink,660);
          if(i===focus)box(124,y-35,422,70,null,3,rust,3);
        });
        line([[34,317],[663,317]],grid,1.8);
        text('Total',105,357,'right',17,ink,670);
        [...f.totals[2],sum(f.totals[2])].forEach((n,j)=>text(n,196+139*j,357,'center',18,ink,700));
        return;
      }
      const k=251/sum(f.totals[0]),xs=[104,360,603];
      const groups=f.totals.map(a=>{
        let y=94+(3-a.length)*11;
        return a.map(n=>{const start=y;y+=n*k+22;return {start,h:n*k}});
      });
      const ribbon=(x,y,u,v,h,col)=>{
        const mid=(x+u)/2;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(mid,y,mid,v,u,v);
        c.lineTo(u,v+h);c.bezierCurveTo(mid,v+h,mid,y+h,x,y+h);c.closePath();
        c.fillStyle=col;c.fill();
      };
      const paths=[];
      for(let s=0;s<2;s++){
        const from=groups[s].map(d=>d.start),to=groups[s+1].map(d=>d.start);
        const link=(i,j,n,origin)=>{
          const h=n*k;
          const strong=focus===origin;
          paths.push({args:[xs[s]+6,from[i],xs[s+1]-6,to[j],h,strong?colors[origin]+'c9':origin==null?'#72909799':'#96afa85c'],strong});
          from[i]+=h;to[j]+=h;
        };
        if(m===0){
          from.forEach((a,i)=>to.forEach((b,j)=>{
            const d=f.paths.filter(p=>p.nodes[s]===i&&p.nodes[s+1]===j);
            link(i,j,sum(d.map(p=>p.w)),s===0?i:null);
          }));
        }else for(const p of f.paths)link(p.nodes[s],p.nodes[s+1],p.w,p.nodes[0]);
      }
      paths.sort((a,b)=>Number(a.strong)-Number(b.strong)).forEach(p=>ribbon(...p.args));
      groups.forEach((nodes,s)=>{
        text(['Arrive','Ticket','Boat'][s],xs[s],79,'center',16,ink,620);
        nodes.forEach(({start,h},i)=>{
          const x=xs[s],y=start+h/2;
          box(x-6,start,12,h,s===0&&i===focus?colors[i]:ink,2);
          const title=[units,['Pass','Single'],stations][s][i]+' '+f.totals[s][i];
          if(s===1){
            box(x-50,y-13,100,26,'#f9f8f2',3);
            text(title,x,y+5,'center',16,ink,650);
          }else text(title,s?x+12:x-12,y+5,s?'left':'right',16,ink,620,85);
        });
      });
    }
  });
  study({
    group:'Several measures per item',question:'Can I compare four scores for each boat without losing the tradeoffs?',
    selector:'Projection',choices:['Parallel coordinates','Scatterplot matrix','Profile panels'],
    controls:['Selected boat/Bay,Cove,Dune,Jetty,Reef,Sound','Cove speed score/15 95','Axis order/Speed first,Access first'],defaults:[1,72,0],
    links:[assoc,['NIST · Scatter plot matrix','https://www.itl.nist.gov/div898/handbook/eda/section3/scatplma.htm'],['Plotly · Parallel coordinates','https://plotly.com/javascript/parallel-coordinates-plot/']],
    heading:'No single grand score',
    evidence:'All four fictional scores use the same zero-to-100 scale and higher means better. A line across parallel axes belongs to one boat. The matrix instead shows a dot per boat on every pair of measures. Small panels keep the four scores separate. Changing the axis order exposes different adjacencies without changing any score.',
    experiment:'Select Cove. Move its speed score, then reorder the axes. Compare the number of crossing lines with the underlying pairwise values. Check that the selected boat still has four original scores.',
    rows:[
      ['parallel-coordinates','Parallel coordinates','A connected path visits one scale per attribute. Following a single path reveals combinations of high and low scores across a record.','Many records become a tangle. Reordering axes changes which relationships are easy to see.','Trace the orange boat from left to right, then change which axes are adjacent.','Draw aligned numeric axes with one connected path per item. Keep units, direction and stable identities visible.','Check four values for a single item against its path. Reorder the axes and verify those same values move with the labels.'],
      ['scatterplot-matrix','Scatterplot matrix','A grid shows each pair of measurements with the same records. Repeated coordinates reveal which pairs show a pattern.','The number of panels grows rapidly. Patterns inspected across many pairs need independent confirmation.','Use the column as x and the row as y. Locate the same highlighted boat in each panel.','Construct pairwise scatterplots for the same observations. Share scales per variable and keep a consistent highlight.','Verify opposite panels transpose x and y. Match the highlighted point to its row in the table for at least two pairs.'],
      ['profile-panels','Profile panels','One compact set of bars per item keeps each attribute on the same numeric scale. All four values can be compared without tracing a path.','Tracking a subtle difference for one variable across many panels takes effort. Keep their ordering and scales consistent.','Compare the selected boat’s longest and shortest bars with its neighbor’s.','Use a small common-scale bar profile for each record. Keep the attribute order and units identical across panels.','Verify the same score occupies the same width in every panel and that reordering updates all panels together.']
    ],
    compute([m,selected,speed,reverse]){
      const src=[[46,73,84,38],[speed,56,52,79],[82,32,35,85],[65,61,44,55],[39,86,74,40],[56,67,62,70]];
      const labels=['Speed','Access','Space','Range'],order=reverse?[1,3,0,2]:[0,1,2,3];
      const data=src.map(row=>order.map(i=>row[i]));
      return {labels:order.map(i=>labels[i]),data,units:'Illustrative scores · 0–100',cols:['Boat',...labels],rows:src.map((v,i)=>[ports[i],...v]),
        take:ports[selected]+' · '+src[selected].join('  ·  '),reading:'Speed to range',
        description:ports[selected]+' scores '+src[selected][0]+' for speed, '+src[selected][1]+' for access, '+src[selected][2]+' for space and '+src[selected][3]+' for range.'};
    },
    draw({text,label,line,box,dot,ink,rust,teal},f,[m,focus]){
      if(!m){
        const X=i=>90+i*180,Y=scale(0,100,351,113);
        f.labels.forEach((s,i)=>{
          const x=X(i);text(s,x,84,'center',17,ink,650);line([[x,113],[x,351]],dim,2);
          for(const k of [0,50,100]){line([[x-4,Y(k)],[x+4,Y(k)]],dim);label(k,x-8,Y(k)+5,'right')}
        });
        for(const i of [...seq(6).filter(i=>i!==focus),focus]){
          const pts=f.data[i].map((v,j)=>[X(j),Y(v)]);
          const col=i===focus?rust:'#80a9a7';
          line(pts,col,i===focus?4:1.75);pts.forEach(([x,y])=>dot(x,y,i===focus?6:3.8,col));
        }
      }else if(m===1){
        f.labels.forEach((a,i)=>{
          const y=99+71*i;text(a,109,y+38,'right',16,ink,620);
          f.labels.forEach((b,j)=>{
            const x=128+139*j;
            if(!i)text(b,x+66,87,'center',16,ink,620);
            box(x,y,133,65,i===j?grid:'#eef2ec',3);
            if(i===j){label('0 – 100',x+66,y+38,'center');return}
            for(const z of [...seq(6).filter(t=>t!==focus),focus]){
              const v=f.data[z],hot=z===focus;
              dot(x+7+v[j]*1.18,y+59-v[i]*.53,hot?5.7:3.2,hot?rust:teal,'white',1);
            }
          });
        });
      }else{
        f.data.forEach((a,i)=>{
          const x=27+i%3*225,y=68+Math.floor(i/3)*163;
          box(x,y,211,153,i===focus?warm:'#edf1eb',7);
          text(ports[i],x+13,y+25,'left',17,ink,680);
          a.forEach((v,j)=>{
            const yy=y+49+j*27;
            label(f.labels[j],x+11,yy+5);
            box(x+73,yy-5,122,10,'#c7d7d1',2);
            box(x+73,yy-5,v*1.22,10,i===focus?rust:teal,2);
          });
        });
      }
    }
  });
  study({
    group:'Schedules and slack',question:'Which late task would actually delay the launch?',
    selector:'Project view',choices:['Gantt','Critical path','Slack'],
    controls:['Fit seats/1 9/ days','Wire cabin/1 9/ days','Test cabin/1 5/ days'],defaults:[6,3,2],
    links:[['Microsoft · Critical path and slack','https://support.microsoft.com/en-us/project/show-the-critical-path-of-your-project-in-project'],['Microsoft · Task dependencies','https://support.microsoft.com/en-us/project/how-project-schedules-tasks-behind-the-scenes']],
    heading:'Which chain determines the finish?',
    evidence:'After a two-day hull inspection, seats and wiring can start together. Cabin tests depend only on wiring. A one-day launch requires both finished seating and completed tests. Every link is finish-to-start without a gap. The earliest finish follows the longer parallel branch. Slack is how much that branch could slip without moving launch. Resource limits and calendar exceptions are excluded.',
    experiment:'Use six days for seats, three for wiring and two for testing. Add one day to testing, then another. Compare the project duration at the tie and after the critical path changes.',
    rows:[
      ['gantt','Gantt chart','A task bar runs from start to finish on one time axis. Simultaneous work lines up vertically and duration reads as width.','Overlapping bars do not show whether the same people are available to do both jobs. Missing dependencies can produce an impossible plan.','Find the two activities that begin on day two and compare their finishing dates.','Draw task start and finish bars on the same calendar. Retain all dependencies and state the time unit and boundary convention.','Verify bar lengths against task durations and confirm each dependent task starts no earlier than every predecessor’s finish.'],
      ['critical-path','Critical path diagram','Highlighting the dependency chains with no slack shows which delays move the earliest finish. Two paths can tie.','Adding or shortening work can change the controlling chain. Date restrictions and resource limits can alter the answer.','Compare the seating branch with wiring plus testing. Force a tie.','Show the task dependency graph and highlight every complete path controlling the finish. Preserve task durations and parallelism.','Recalculate the latest join over both branches. Delay each highlighted task by one day and verify the earliest finish moves.'],
      ['schedule-slack','Slack bars','Extending each task to its latest permitted finish shows how much delay can be absorbed without changing the project end.','Tasks on the same branch can share the same spare time. Adding those individual slack values would double-count it.','Inspect the dashed extension of the shorter branch. Compare two tasks sharing the same slack.','Show total slack from earliest and latest finish times. Retain the common deadline and the dependency graph.','Check the critical tasks have zero slack. Consume the available slack once and recompute it for every successor.']
    ],
    compute([m,a,b,c]){
      const join=Math.max(a,b+c),start=[0,2,2,2+b,2+join],duration=[2,a,b,c,1];
      const names=['Inspect','Fit seats','Wire','Test','Launch'],slack=[0,join-a,join-b-c,join-b-c,0];
      const done=join+3,critical=a===b+c?'Both branches':a>b+c?'Fit seats':'Wire and test';
      return {names,start,duration,slack,done,units:'Workdays from day 0',
        cols:['Task','Start','Finish','Duration','Slack','Needs'],rows:names.map((v,i)=>[v,start[i],start[i]+duration[i],duration[i],slack[i],['—','Inspect','Inspect','Wire','Fit seats and test'][i]]),
        take:'Finish · day '+done,reading:critical,description:'The earliest finish is day '+done+'. '+(a===b+c?'Both branches tie.':critical+' controls the finish.')};
    },
    draw({axes,line,dash,box,text,label,ink,teal,rust},f,[m]){
      if(m===1){
        const positions=[[98,218],[365,132],[265,308],[463,308],[624,218]];
        for(const [a,b] of [[0,1],[1,4],[0,2],[2,3],[3,4]]){
          const [x,y]=positions[a],[u,v]=positions[b],color=f.slack[a]||f.slack[b]?dim:rust;
          line([[x+54,y],[u-62,v]],color,2.5);
          const t=Math.atan2(v-y,u-x-116);
          const tip=[u-62,v];
          line([[-1,-1],[0,0],[-1,1]].map(([i,j])=>[tip[0]+i*10*Math.cos(t)-j*5*Math.sin(t),tip[1]+i*10*Math.sin(t)+j*5*Math.cos(t)]),color,2.5);
        }
        positions.forEach(([x,y],i)=>{
          box(x-60,y-38,120,76,f.slack[i]?mint:warm,6,f.slack[i]?teal:rust,2);
          text(f.names[i],x,y-6,'center',18,ink,650);label(f.duration[i]+' d',x,y+19,'center');
        });
        label('Orange · zero slack',683,79,'right');
      }else{
        const {X}=axes({left:133,right:673,xt:ticks(20,10),vertical:true,top:94,bottom:350});
        label(m===2?'Dashed extension · available delay':'Bars show scheduled days',674,81,'right');
        f.names.forEach((v,i)=>{
          const x=X(f.start[i]),u=X(f.start[i]+f.duration[i]),y=118+49*i;
          text(v,27,y+6,'left',16,ink,620);
          box(x,y-14,u-x,28,m===2&&!f.slack[i]?rust:teal,2);
          text(f.duration[i],(x+u)/2,y+5,'center',15,'white',700);
          if(m===2&&f.slack[i]){
            const end=X(f.start[i]+f.duration[i]+f.slack[i]);
            dash([[u,y],[end,y]],dim,2);
            line([[end,y-12],[end,y+12]],dim,2);
            text('+'+f.slack[i],end+7,y+6,'left',15,ink,650);
          }
        });
      }
    }
  });
})();
