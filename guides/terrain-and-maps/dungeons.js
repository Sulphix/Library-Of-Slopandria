function dungeonEngine(terrain){
 const {random,floor,min,max,abs,clamp,hash}=terrain
 // Each tile is a four-bit mask of open N, E, S and W edges.
 function solveTiles(r,options){
   const tiles=Array.from({length:16},(_,i)=>i)
   const weights=tiles.map(t=>{
     const ports=[1,2,4,8].filter(b=>t&b).length
     return (options.portWeight??1)**ports*(ports>=3?(options.junctionWeight??1.5):1)
   })
   const domains=Array.from({length:96},()=>tiles)
   const offsets=[-12,1,12,-1]
   // The full tile set can accommodate any combination of forced edges.
   for(let choice=0;choice<(options.decisions??96);choice++){
     let selected=-1,lowest=Infinity
     for(let i=0;i<96;i++){
       if(domains[i].length<2)continue
       let sum=0,weightedLog=0
       for(const t of domains[i]){
         sum+=weights[t]
         weightedLog+=weights[t]*Math.log(weights[t])
       }
       const entropy=Math.log(sum)-weightedLog/sum+r()*1e-8
       if(entropy<lowest){lowest=entropy;selected=i}
     }
     if(selected<0)break
     let sample=r()*domains[selected].reduce((sum,t)=>sum+weights[t],0)
     for(const tile of domains[selected])if((sample-=weights[tile])<=0){
       domains[selected]=[tile]
       break
     }
     const work=[selected]
     while(work.length){
       const i=work.pop()
       for(let d=0;d<4;d++){
         const neighbor=i+offsets[d]
         if(neighbor<0||neighbor>=96||abs(neighbor%12-i%12)>1)continue
         const open=domains[i].some(t=>t&(1<<d))
         const closed=domains[i].some(t=>!(t&(1<<d)))
         if(open&&closed)continue
         const opposite=1<<((d+2)%4)
         const compatible=domains[neighbor].filter(t=>!!(t&opposite)===open)
         if(compatible.length!==domains[neighbor].length){
           domains[neighbor]=compatible
           work.push(neighbor)
         }
       }
     }
   }
   return domains
 }
 // Carve logical cells at odd coordinates. The midpoint between cells is a door.
 function makeMaze(kind,s,p={},cols=39,rows=26){
   const w=2*cols+1,h=2*rows+1,a=new Uint8Array(w*h),randomStep=random(s)
   const cell=(x,y)=>(2*y+1)*w+2*x+1
   const door=(x,y,dx,dy)=>a[cell(x,y)+dx+dy*w]=1
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)a[cell(x,y)]=1
   if(kind==='binaryMaze'){
     const corner=p.corner??0,dx=corner===1||corner===2?1:-1,dy=corner>1?1:-1
     for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
       const canX=x+dx>=0&&x+dx<cols,canY=y+dy>=0&&y+dy<rows
       if(canY&&(!canX||hash(x,y,s)*100<(p.verticalBias??55)))door(x,y,0,dy)
       else if(canX)door(x,y,dx,0)
     }
   }else if(kind==='sideMaze'){
     for(let y=0;y<rows;y++){
       let start=0
       for(let x=0;x<cols;x++){
         if(x<cols-1&&(y===0||hash(x,y,s)*100<(p.runChance??65)))door(x,y,1,0)
         else if(y){
           const exit=hash(x,y+100,s)*100<(p.exitBias??20)?x:start+floor(hash(x,y+200,s)*(x-start+1))
           door(exit,y,0,-1);start=x+1
         }
       }
     }
   }else{
     // Open all links, then remove each divider except at one randomly chosen door.
     for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
       if(x+1<cols)door(x,y,1,0)
       if(y+1<rows)door(x,y,0,1)
     }
     function divide(x,y,m,n){
       if(m<2||n<2)return
       const vertical=randomStep()*100<(p.splitBias??50),size=vertical?m:n
       const f=(randomStep()-.5)*(1-(p.centralCut??45)/100)+.5
       const cut=1+floor(f*(size-1)),gap=floor(randomStep()*(vertical?n:m))
       if(vertical){
         for(let j=0;j<n;j++)if(j!==gap)a[cell(x+cut,y+j)-1]=0
         divide(x,y,cut,n);divide(x+cut,y,m-cut,n)
       }else{
         for(let i=0;i<m;i++)if(i!==gap)a[cell(x+i,y+cut)-w]=0
         divide(x,y,m,cut);divide(x,y+cut,m,n-cut)
       }
     }
     divide(0,0,cols,rows)
   }
   return a
 }
 function dungeon(ctx,kind,s,draw,options={}){
  const {rect,dot,badge,stroke,text,ink,cream,blue,orange}=draw,r=random(s)
  const w=79,h=53,a=new Uint8Array(w*h),index=(x,y)=>x+w*y
  let summary=''
  const fill=(x,y,dx=1,dy=1,c=1)=>{
    for(let j=y;j<y+dy;j++)for(let i=x;i<x+dx;i++)a[index(i,j)]=c
  }
  const steps=[1,-1,w,-w]
  let labels=[]
  if(['rock','ca','connect','component','walk'].includes(kind)){
    if(kind==='walk'){
      let x=40,y=26,d
      for(let i=0;i<(options.steps??3500);i++){
        const candidate=floor(r()*4)
        if(!i||hash(i,8,s)*100>=(options.straight??0))d=candidate
        x=clamp(x+(d===0)-(d===1),1,w-2);y=clamp(y+(d===2)-(d===3),1,h-2)
        fill(x,y)
      }
    }else{
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)a[index(x,y)]=+(r()*100<(options.floorRate??48.4))
      if(kind!=='rock')for(let t=0;t<(options.passes??5);t++){
        const b=a.slice()
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          const i=index(x,y)
          let n=0
          for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)n+=b[i+j*w+k]
          a[i]=+(n>=5)
        }
      }
      if(['connect','component'].includes(kind)){
        const seen=new Set(),groups=[]
        // Shrink the floor by one cell per side for each extra cell of player radius.
        for(let p=1;p<(options.clearance??1);p+=2){
          const prev=a.slice()
          for(let i=0;i<a.length;i++)if(prev[i]){
            for(let y=-w;y<=w;y+=w)for(let x=-1;x<=1;x++)if(!prev[i+y+x])a[i]=0
          }
        }
        for(let i=0;i<a.length;i++)if(a[i]&&!seen.has(i)){
          const cells=[i];seen.add(i)
          for(const j of cells)for(const d of steps)if(a[j+d]&&!seen.has(j+d)){seen.add(j+d);cells.push(j+d)}
          groups.push(cells)
        }
        groups.sort((x,y)=>y.length-x.length)
        if(kind==='component'){
          const largest=groups[0]??[]
          for(const i of largest)a[i]=2
          summary=groups.length+' regions  ·  '+largest.length+' cells in largest'
        }else{
          const joined=groups.shift()
          const radius=((options.cut??1)-1)/2
          const target=Math.round(groups.length*(options.join??100)/100)
          for(const cells of groups.slice(0,target)){
            let best=Infinity,from,to
            for(const i of cells)for(const j of joined){
              const d=abs(i%w-j%w)+abs(floor(i/w)-floor(j/w))
              if(d<best){best=d;from=i;to=j}
            }
            while(from!==to){
              const x=from%w,y=floor(from/w)
              for(let v=max(1,y-radius);v<=min(h-2,y+radius);v++)for(let u=max(1,x-radius);u<=min(w-2,x+radius);u++){
                if(!a[index(u,v)])a[index(u,v)]=3
              }
              from+=from%w===to%w?w*Math.sign(to-from):Math.sign(to%w-from%w)
            }
            joined.push(...cells)
          }
        }
      }
    }
  }else if(['binaryMaze','sideMaze','divideMaze'].includes(kind)){
    a.set(makeMaze(kind,s,options))
    let ends=0
    for(let i=0;i<a.length;i++)if(a[i]&&steps.filter(d=>a[i+d]).length===1)ends++
    summary=ends+' dead ends  ·  39 × 26 cells'
  }else if(kind==='kruskal'||kind==='wilson'){
    const cells=[]
    for(let y=1;y<h-1;y+=2)for(let x=1;x<w-1;x+=2)cells.push(index(x,y))
    const adjacent=i=>steps.map(d=>i+2*d).filter(j=>j>w&&j<w*(h-1)&&j%w>0&&j%w<w-1&&abs(j%w-i%w)<=2)
    if(kind==='kruskal'){
      const edges=[],parent=new Int32Array(a.length)
      for(const i of cells){
        a[i]=1;parent[i]=i
        for(const j of adjacent(i))if(j>i)edges.push([i,j])
      }
      function root(i){
        while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
        return i
      }
      for(let n=edges.length;n>0;n--){
        const k=floor(r()*n),[i,j]=edges[k]
        edges[k]=edges[n-1]
        const u=root(i),v=root(j)
        if(u===v)continue
        parent[u]=v;a[(i+j)/2]=1
      }
    }else{
      // Recording the final outgoing edge from every visited cell erases loops.
      const out=new Int32Array(a.length),weight=options.horizontalWeight??1
      a[index((options.rootColumn??20)*2-1,25)]=1
      for(const start of cells){
        let i=start
        while(!a[i]){
          const candidates=adjacent(i)
          const cost=j=>abs(j-i)===2?weight:1
          let n=r()*candidates.reduce((v,j)=>v+cost(j),0)
          for(const j of candidates)if((n-=cost(j))<=0){out[i]=j;break}
          i=out[i]
        }
        for(let j=start;!a[j];j=out[j]){a[j]=1;a[(j+out[j])/2]=1}
      }
    }
  }else if(['dfs','prim','braid'].includes(kind)){
    // Growing tree. Choosing a random active cell gives a Prim-like frontier.
    const open=[index(1,1)]
    a[open[0]]=1
    let step=0
    while(open.length){
      const pickAny=kind==='prim'&&hash(step++,11,s)*100<(options.frontier??100)
      const n=pickAny?floor(r()*open.length):open.length-1,i=open[n]
      const valid=steps.filter(d=>{
        const j=i+d*2
        return j>w&&j<w*(h-1)&&j%w>0&&j%w<w-1&&abs(j%w-i%w)<=2&&!a[j]
      })
      if(valid.length===0){open.splice(n,1);continue}
      const across=valid.filter(d=>abs(d)===1)
      const dirs=across.length&&hash(i,12,s)*100<(options.horizontal??0)?across:valid
      const d=dirs[floor(r()*dirs.length)]
      a[i+d]=a[i+2*d]=1;open.push(i+2*d)
    }
    if(kind==='braid')for(let y=1;y<h-1;y+=2)for(let x=1;x<w-1;x+=2){
      const i=index(x,y)
      if(steps.filter(d=>a[i+d]).length!==1||hash(i,23,s)*100>=(options.openings??100))continue
      const d=steps.find(d=>!a[i+d]&&i+d>w&&i+d<w*(h-1)&&abs((i+d)%w-x)===0)
      if(d)a[i+d]=3
    }
  }else if(['bsp','bspRooms'].includes(kind)){
    const splitWidth=options.splitWidth??21,splitHeight=options.splitHeight??17
    function divide(x,y,b,d){
      if(b<splitWidth&&d<splitHeight){
        const left=1+floor(3*r()),top=1+floor(2*r())
        fill(x+left,y+top,b-left-2,d-top-2)
        return [x+floor(b/2),y+floor(d/2)]
      }
      const v=b>=splitWidth&&(b>d||d<splitHeight)
      const k=floor((v?b:d)*(.41+.18*r()))
      const p=divide(x,y,v?k:b,v?d:k),q=divide(v?x+k:x,v?y:y+k,v?b-k:b,v?d:d-k)
      if(kind==='bsp'){
        fill(min(p[0],q[0]),p[1],abs(p[0]-q[0])+1)
        fill(q[0],min(p[1],q[1]),1,abs(p[1]-q[1])+1)
      }
      return p
    }
    divide(0,0,w,h)
  }else if(['tiles','match','weights','wfc'].includes(kind)){
    const domains=kind==='wfc'?solveTiles(r,options):null
    rect(0,0,960,648,'#2b5050')
    for(let j=0;j<8;j++)for(let i=0;i<12;i++){
      let x=i*80,y=j*80+4
      rect(x+1,y+1,78,78,'#426961')
      const domain=domains?.[i+12*j]
      if(domain&&domain.length!==1){
        rect(x+1,y+1,78,78,ink)
        text(x+40,y+50,String(domain.length),blue,28)
        continue
      }
      const rate=kind==='weights'?77:51
      const sides=[[0,-40],[40,0],[0,40],[-40,0]]
      let count=0
      for(let k=0;k<4;k++){
        let [dx,dy]=sides[k]
        const u=i*2+dx/40,v=j*2+dy/40
        const independent=kind==='tiles'||hash(u,v,s+5)*100>=(options.matching??100)
        const open=domain?(domain[0]&(1<<k)):hash(u,v,s+(independent&&k>1?1:0))*100<((dx?options.eastWest:options.northSouth)??rate)
        if(open){
          stroke([[x+40,y+40],[x+40+dx,y+40+dy]],cream,12);count++
        }
      }
      if(count>2)dot(x+40,y+40,8,orange)
    }
    return
  }else if(['stats','filtered','archive'].includes(kind)){
    // Measure reachability on generated binary maps. A small illustrative ensemble.
    rect(0,0,960,648,ink)
    let kept=0,tries=0,passed=0
    const budget=options.budget??(kind==='archive'?1500:500)
    while((kept<24||kind==='filtered')&&tries<budget){
      const cells=Array.from({length:15*13},()=>r()*100>(options.walls??32))
      cells[0]=cells[194]=true
      const queue=[0],dist=new Int32Array(195).fill(-1)
      dist[0]=0
      for(const i of queue)for(const j of [i-1,i+1,i-15,i+15])if(cells[j]&&abs(i%15-j%15)<=1&&dist[j]<0){
        dist[j]=dist[i]+1;queue.push(j)
      }
      tries++
      const good=dist[194]>=0
      if(!good&&kind!=='stats')continue
      if(kind==='archive'&&dist[194]<(options.minimum??30))continue
      if(good)passed++
      if(kept>=24)continue
      const x=22+(kept%6)*155,y=23+floor(kept/6)*152
      rect(x-3,y-3,141,123,good?'#59b798':'#f26e46')
      for(let i=0;i<195;i++)rect(x+(i%15)*9,y+floor(i/15)*9,9,9,!cells[i]?ink:dist[i]>=0?cream:'#709896')
      rect(x,y,9,9,orange);rect(x+126,y+108,9,9,orange)
      text(x+66,y+137,good?dist[194]+' steps':'blocked',good?cream:'#ffab90',15)
      kept++
    }
    if(!kept){
      text(480,302,'No qualifying routes',cream,34)
      text(480,348,kind==='archive'?'Lower the minimum length or adjust the wall rate.':'Reduce walls or increase the candidate budget.',blue,24)
    }
    text(480,641,passed+' of '+tries+' passed  ·  '+kept+' shown'+(kept<24?'  ·  budget reached':''),cream,19)
    return
  }else{
    const rooms=[[8,25],[20,12],[23,40],[38,27],[52,10],[55,41],[69,24]]
    const shift=()=>floor(r()*5)-2
    rooms.forEach(p=>{p[0]+=shift();p[1]+=shift()})
    const edges=[[0,1],[0,2],[1,3],[3,4],[3,5],[5,6]]
    edges.push(...[[2,5],[4,6],[1,4],[2,3]].slice(0,options.links??(kind==='loopy'?2:0)))
    const width=options.passage??(kind==='wide'?3:1)
    if(kind!=='rooms')for(const [i,j] of edges){
      const [x,y]=rooms[i],[u,v]=rooms[j],k=floor(width/2)
      fill(min(x,u)-k,y-k,abs(u-x)+width,width)
      fill(u-k,min(y,v)-k,width,abs(y-v)+width)
    }
    const rw=options.roomWidth??10,rh=options.roomHeight??9
    for(const [x,y] of rooms)fill(x-floor(rw/2),y-floor(rh/2),rw,rh)
    // Shortest floor distances count actual carved cells, including incidental shortcuts.
    function distance(p,q,block=-1){
      const from=index(...p),target=index(...q),queue=[from],dist=new Int32Array(a.length).fill(-1)
      dist[from]=0
      for(const i of queue)for(const d of steps){
        const j=i+d
        if(a[j]&&j!==block&&dist[j]<0&&abs(i%w-j%w)<=1){dist[j]=dist[i]+1;queue.push(j)}
      }
      return dist[target]
    }
    labels=[[...rooms[0],'S'],[...rooms[6],'E']]
    if(kind==='key'||kind==='locked'){
      const key=rooms[options.keyRoom??(kind==='key'?2:4)]
      const gates=[[rooms[1][0],rooms[1][1]+6],[rooms[3][0],rooms[1][1]+6],[rooms[5][0],rooms[5][1]-6]]
      const gate=gates[(options.gate??2)-1]
      labels.push([...key,'K'],[...gate,'L'])
      summary=distance(rooms[0],key,index(...gate))<0?'Key blocked by lock':'Key reachable before lock'
      if(distance(rooms[0],rooms[6],index(...gate))>=0)summary+='  ·  Exit bypasses lock'
    }
    if(kind==='goal'||kind==='fair'){
      const reward=rooms[options.star??(kind==='goal'?1:3)]
      labels=[[...rooms[0],'A'],[...rooms[6],'B'],[...reward,'★']]
      summary='A   '+distance(rooms[0],reward)+' steps     ·     B   '+distance(rooms[6],reward)+' steps'
    }
  }
  rect(0,0,960,648,ink)
  for(let i=0;i<a.length;i++){
    const x=6+12*(i%w),y=6+12*floor(i/w)
    if(!a[i]){rect(x,y,11.5,11.5,hash(i,8,s)>.5?'#214447':'#204143');continue}
    rect(x,y,12,12,a[i]===3?'#ed8140':a[i]===2?blue:cream)
    if(!a[i-w])rect(x,y,12,3,'#b59571')
  }
  for(const [x,y,t] of labels)badge(12+x*12,12+y*12,t,t==='L'?'#9b3527':t==='K'?'#187867':orange)
  if(summary){
    rect(166,0,628,42,ink)
    text(480,30,summary,cream,24)
  }
 }
 dungeon.makeMaze=makeMaze
 return dungeon
}
