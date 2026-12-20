// Gull Wharf ceramic panels. A bit in a sixteen-cell mask is one free square.
// Search branches on a deterministic cell, so reordering unrelated placements
// cannot count the same completed floor twice.
(() => {
  'use strict';
  const q=window.quay,{name,range,act,sum}=q;
  const shapes={
    D:[0,1], L:[0,4,8,9], S:[1,2,4,5], I:[0,1,2,3], T:[0,1,2,5],
    O:[0,1,4,5], V:[0,1,4]
  };
  const names={D:'Pair',L:'Elbow',S:'Bend',I:'Bar',T:'Tee',O:'Box',V:'Corner'};
  const palette=['#f3bf5a','#93dac0','#ff9d87','#87c9e5','#d8c1f3','#b7d567','#fbe5b0','#d3efee'];
  const coords=range(16);
  const cell=i=>name(i%4)+(1+(i>>2));
  const mask=arr=>arr.reduce((v,i)=>v|1<<i,0);
  const squares=n=>coords.filter(i=>n>>i&1);
  const bits=n=>{let b=0;while(n){n&=n-1;b++}return b};
  const neighbours=coords.map(i=>mask([i-4,i+4,i-1,i+1].filter(j=>j>=0&&j<16&&Math.abs(i%4-j%4)<=1)));
  function islands(n){
    const out=[];
    while(n){
      let part=0,todo=n&-n;
      while(todo){
        const bit=todo&-todo;
        part|=bit;todo&=~bit;
        todo|=(neighbours[31-Math.clz32(bit)]&n&~part);
      }
      n&=~part;out.push(part);
    }
    return out;
  }
  function transform(i,d){
    let x=i%4,y=i>>2;
    if(d>=4)x=3-x;
    for(let n=d%4;n>0;n--)[x,y]=[3-y,x];
    return y*4+x;
  }
  function rotate(tiles,d){
    const pts=tiles.map(i=>transform(i,d));
    const dx=Math.min(...pts.map(i=>i%4)),dy=Math.min(...pts.map(i=>i>>2));
    return pts.map(i=>i-dx-4*dy).sort((a,b)=>a-b);
  }
  function variants(id,policy){
    const seen=new Set(),out=[];
    for(const d of range([1,4,8][policy])){
      const tiles=rotate(shapes[id],d),n=mask(tiles);
      if(!seen.has(n)){out.push({tiles,d});seen.add(n)}
    }
    return out;
  }
  const placements=q.memo((id,policy)=>{
    const rows=[];
    for(const {tiles,d} of variants(id,policy)){
      for(const i of coords){
        if(tiles.some(j=>j+i>=16||i%4+j%4>3))continue;
        const cells=tiles.map(j=>j+i);
        const key=100+Object.keys(shapes).indexOf(id)*128+d*16+i;
        rows.push({id,key,cells,fill:mask(cells),label:names[id]+' '+cells.map(cell).join(' ')});
      }
    }
    return rows;
  });
  const panels=[[12,13,14,15],[0,3,12,15],[5,6,9,10],[0,1,7,12]];
  const kits=['LLDD','TTDD','LIDD','VVVV','DDDDDD','OODD'];
  const size=kit=>sum([...kit].map(id=>shapes[id].length));
  const opts={
    turn:['Slide only','Quarter turns','Flip and turn'],
    pivot:['First open cell','Most placements','Fewest placements'],
    screen:['Area test','Color balance','Island sizes'],
    stock:['Exact inventory','Spare pieces','Gaps allowed'],
    match:['Numbered tiles','Identical copies','Rotate the board','Flip the board']
  };
  const fixture=q.memo((study,m,a,b)=>{
    let kit=kits[a],holes=panels[b];
    if(study==='turn'){
      kit='LSTIO'[a]+'DDDD';
      if(b===3)holes=[5,7,10,12];
    }
    if(study==='screen'){
      holes=[[],[5],[5,7,10,12],[8,11,13,14],[0,3,12,15]][b];
      const id='DLIS'[a];
      kit=id.repeat(Math.floor((16-holes.length)/shapes[id].length));
    }
    if(study==='stock'){
      kit=['LL','DDDDD','LIDD','LIDDD','TSLDD'][a];
      holes=coords.slice([8,12,16][b]);
    }
    const ids=[...new Set(kit)],pieces=ids.flatMap(id=>placements(id,id==='D'||study!=='turn'?2:m));
    const tray=65535^mask(holes),rows=pieces.filter(p=>(p.fill&tray)===p.fill);
    return {kit,holes,tray,rows,ids,study,m};
  });
  function screen(open,kit){
    const area=bits(open),dark=bits(open&0xa5a5),light=area-dark,zones=islands(open);
    const unit=shapes[kit[0]||'D'].length;
    return {area,dark,light,zones,pass:[area===size(kit),dark===light,zones.every(z=>bits(z)%unit===0)]};
  }
  const put=(open,kit,p)=>[open^p.fill,p.id?kit.replace(p.id,''):kit];
  function choose(f,open,kit){
    const {rows,study,m}=f,available=rows.filter(p=>kit.includes(p.id)&&(p.fill&open)===p.fill);
    const dots=coords.map(()=>[]);
    for(const p of available)for(const i of p.cells)dots[i].push(p);
    let pivot=-1;
    for(const i of squares(open)){
      if(pivot===-1)pivot=i;
      if(study==='pivot'&&(m===1?dots[pivot].length<dots[i].length:m===2&&dots[pivot].length>dots[i].length))pivot=i;
    }
    const actions=pivot<0?[]:dots[pivot].slice();
    if(study==='stock'&&m===2&&kit.length&&bits(open)>size(kit))
      actions.push({id:'',fill:1<<pivot,key:10+pivot,cells:[pivot],label:'Gap '+cell(pivot)});
    return {pivot,dots:dots.map(a=>a.length),actions,available};
  }
  function won(f,open,kit){
    if(f.study==='stock'&&f.m===1)return !open;
    if(f.study==='stock'&&f.m===2)return !kit;
    return !open&&!kit;
  }
  function visit(f,open,kit,record,path=[]){
    const {study,m}=f;
    if(won(f,open,kit)){
      record?.(path);return {count:1,work:1,reject:0};
    }
    if(study==='screen'&&!screen(open,kit).pass[m])return {count:0,work:1,reject:1};
    if(study==='stock'){
      const d=bits(open)-size(kit);
      if((m!==1&&d<0)||(m!==2&&d>0))return {count:0,work:1,reject:1};
    }
    let count=0,work=1,reject=0;
    for(const action of choose(f,open,kit).actions){
      const res=visit(f,...put(open,kit,action),record,record?path.concat(action):[]);
      count+=res.count;work+=res.work;reject+=res.reject;
    }
    return {count,work,reject};
  }
  function equiv(f,open,kit,used){
    // Quotient by board transforms only when they preserve the outline
    // and the partition of the already placed tiles, including their types.
    const offsets=range(8).map(d=>{
      const cells=squares(f.tray).map(i=>transform(i,d));
      return Math.min(...cells.map(i=>i%4))+4*Math.min(...cells.map(i=>i>>2));
    });
    const flip=(n,d)=>mask(squares(n).map(i=>transform(i,d)-offsets[d]));
    const key=(pieces,d)=>pieces.map(p=>p.id+flip(p.fill,d)).sort().join('.');
    const transforms=range(8).filter(d=>flip(f.tray,d)===f.tray&&key(used,d)===key(used,0));
    const turns=transforms.filter(d=>d<4);
    const species=new Set(),facing=new Set();
    const res=visit(f,open,kit,moves=>{
      species.add(transforms.map(d=>key(moves,d)).sort()[0]);
      facing.add(turns.map(d=>key(moves,d)).sort()[0]);
    });
    let factor=1;
    for(const id of f.ids)for(let k=[...kit].filter(c=>c===id).length;k>1;k--)factor*=k;
    return {...res,factor,turns:turns.length,mirrors:transforms.length,
      groups:[res.count*factor,res.count,facing.size,species.size]};
  }
  const solve=q.memo((study,m,a,b,steps)=>{
    const f=fixture(study,m,a,b);
    let open=f.tray,kit=f.kit;
    const used=[];
    for(const key of steps){
      const action=choose(f,open,kit).actions.find(p=>p.key===key);
      if(!action)throw Error('Missing ceramic action');
      [open,kit]=put(open,kit,action);used.push(action);
    }
    const done=won(f,open,kit),row=choose(f,open,kit),filter=screen(open,kit);
    const info=study==='match'?equiv(f,open,kit,used):visit(f,open,kit);
    const checks=row.actions.map(p=>visit(f,...put(open,kit,p)).count);
    return {f,open,kit,used,done,...row,...info,filter,checks};
  });
  q.ceramic={fixture,mask,squares,bits,shapes,variants,choose,put,won,visit,equiv,screen,cell,solve,names,opts,palette,size};
})();

(() => {
  'use strict';
  const q=window.quay,{name,act,range}=q;
  const {opts,shapes,variants,names,palette,size,bits,squares,cell,solve}=q.ceramic;
  q.models.mosaic=(study,[m,a,b],log)=>{
    let index=0,steps=[],r=solve(study,m,a,b,steps);
    const played=q.repeat(log,key=>{
      const len=r.actions.length;
      if(r.done||!len)return false;
      if(key===1||key===2){
        if(len<2)return false;
        index=(index+(key===1?len-1:1))%len;
      }else{
        if(!r.actions.some(p=>p.key===key))return false;
        steps.push(key);index=0;r=solve(study,m,a,b,steps);
      }
      return true;
    });
    const {kit,f,open,pivot,actions,used,count,filter,done}=r;
    const mode=opts[study][m],curr=actions[index],score=r.groups?r.groups[m]:count;
    const caption=curr?'Preview '+(1+index)+' of '+actions.length:done?'Panel complete':'No legal placement';
    let rows=[],sub='',highlight=-1;
    const forms=study==='turn'?variants(f.kit[0],m):[];
    if(study==='turn'){
      sub=names[f.kit[0]]+' · '+q.count(forms.length,'form');
      rows=[q.count(f.rows.filter(p=>p.id===f.kit[0]).length,'fit')+' on empty tray','Pairs can always turn'];
    }
    if(study==='pivot'){
      sub='Cell numbers count fits';
      const supported=r.checks.filter(Boolean).length;
      rows=[q.count(r.available.length,'placement')+' left',pivot<0?'All cells covered':cell(pivot)+' has '+q.count(actions.length,'option'),
        supported+(supported===1?' leads':' lead')+' to a finish',q.count(r.work,'search call')];
      highlight=3;
    }
    if(study==='screen'){
      sub=filter.pass[m]?'Pass · search continues':'Rejected before search';
      const signs=filter.pass.map(x=>x?'✓':'×');
      rows=[signs[0]+'   '+filter.area+' open · '+size(kit)+' in stock',
        signs[1]+'   '+filter.dark+' dark · '+filter.light+' pale',
        signs[2]+'   Islands '+(filter.zones.map(bits).join(' + ')||'none'),
        q.count(r.work,'search call')];highlight=m;
    }
    if(study==='stock'){
      sub=q.count(bits(open),'cell')+' · '+size(kit)+' in stock';
      rows=[m===2?'Cells may stay open':'Cover every cell',m===1?'Pieces may be left':'Use every piece',
        q.count(actions.length,'choice')+' here',q.count(r.work,'search call')];
      highlight=m===1?1:m===2?0:-1;
    }
    if(study==='match'){
      sub=r.mirrors+' board '+(r.mirrors===1?'symmetry':'symmetries');
      rows=r.groups.map((n,i)=>['Numbered','Copies merged','Turns merged','Mirrors merged'][i]+' · '+n.toLocaleString('en-US'));
      highlight=m;
    }
    const tip=r.checks.findIndex(Boolean),finishes=n=>n+(n===1?' finish':' finishes');
    const goal=study==='stock'&&m===2?'Place every tile. Gaps may remain.':
      study==='stock'&&m===1?'Fill the tray. Spares are allowed.':'Fill the tray with every tile.';
    const status=done?'Complete. '+goal:curr?goal+' '+caption+' · '+curr.label+'. Choose another preview or commit this one.':
      played?'No tile fits the target cell. Undo a placement.':'The target cell cannot be covered. Change the tray or stock.';
    const hint=done?'The placement satisfies all current requirements.':
      tip>=0?'Choose preview '+(1+tip)+' · '+actions[tip].label+'. It leaves '+finishes(r.checks[tip])+'.':
      used.length?'No completion from here. Undo until a finish is possible.':'No finish under these rules. Change a rule, the stock or the tray.';
    const trial=used.map(p=>p.label).join(' → '),read='Blocked cells '+(f.holes.map(cell).join(', ')||'none')+
      '. Stock '+([...kit].map(id=>names[id]).join(', ')||'empty')+'. Placed '+(trial||'nothing')+'. Open cells '+
      (squares(open).map(cell).join(', ')||'none')+'. '+(pivot>=0&&!done?'Target '+cell(pivot)+'.':'');
    const debug=sub+'. '+rows.join('. ')+'.'+(study==='pivot'?' Fits '+squares(open).map(i=>cell(i)+' '+r.dots[i]).join(', ')+'.':'')+
      (study==='turn'?' Forms '+forms.map(t=>t.tiles.map(cell).join(' ')).join(', ')+'.':'');
    const total=q.count(score,study==='stock'&&m===2?'packing':'tiling');
    const buttons=[act(1,'Previous',actions.length>1),act(2,'Next preview',actions.length>1),
      act(curr?.key||0,curr?.id?'Place '+names[curr.id]:curr?'Leave gap':'Place',!!curr)];
    return {...r,study,m,mode,caption,sub,rows,forms,highlight,curr,index,station:'Ceramic workshop',
      status,foot:curr?curr.label:caption,total,hint,played,read,trial,debug,buttons};
  };
  const {chalk,night,mist,accent,mint}=q.palette;
  function icon(k,id,tiles,x,y,unit,fill){
    const w=1+Math.max(...tiles.map(i=>i%4)),h=1+Math.max(...tiles.map(i=>i>>2));
    for(const i of tiles)k.box(x+(i%4-w/2)*unit,y+((i>>2)-h/2)*unit,unit-1,unit-1,fill,1);
  }
  q.paint.mosaic=(k,r,inspect)=>{
    const {box,word,line,teal,ink,rust}=k;
    word(r.caption,35,85,18,mint,650);
    word('Stock',376,85,17,mint,650,'center');
    for(let i=0;i<4;i++){
      word(name(i),94+60*i,112,15,mist,550,'center');
      word(i+1,45,152+60*i,15,mist,550,'center');
    }
    const screen=inspect&&r.study==='screen',pivot=inspect&&r.study==='pivot';
    const legend=pivot?'Number of placements per open cell':screen?
      ['•  Open cell','+  Pale       −  Dark','Letters identify islands'][r.m]:
      r.curr?'Gold preview · outlined target':r.done?'Every requirement met':'No move here';
    for(let i=0;i<16;i++){
      const x=65+i%4*60,y=117+(i>>2)*60;
      const j=r.used.findIndex(p=>p.cells.includes(i));
      const tile=r.used[j],ghost=r.curr?.cells.includes(i),hole=r.f.holes.includes(i);
      let fill=tile?.id?palette[j]:hole?'#1f4554':tile?'#375364':'#315c66';
      let label=tile?.id?tile.id+(1+j):hole?'×':tile?'–':'';
      let color=tile?.id?night:mist;
      if(!hole&&!tile){
        if(screen){
          const dark=(0xa5a5>>i)&1,zone=r.filter.zones.findIndex(n=>n>>i&1);
          fill=[chalk,dark?'#345663':chalk,palette[zone%8]][r.m];
          color=r.m===1&&dark?chalk:night;
          label=['•',dark?'−':'+',name(zone)][r.m];
        }
        if(ghost){
          if(!screen){fill=r.curr.id?accent:mist;color=night}
          if(!pivot&&!screen)label=r.curr.id||'–';
        }
        if(pivot)label=r.dots[i];
      }
      box(x,y,56,56,fill,7,ghost&&!tile&&screen?accent:null,4);
      if(i===r.pivot&&!r.done)box(x+4,y+4,48,48,null,screen&&r.m===1&&(0xa5a5>>i&1)||!(screen||ghost)?chalk:night,2);
      word(label,x+28,y+35,19,color,700,'center');
    }
    word(legend,182,377,14,mist,550,'center',289);
    for(const [j,id] of [...r.kit].entries()){
      const x=330+j%2*47,y=104+Math.floor(j/2)*65;
      box(x,y,42,59,'#254b59',5);
      icon(k,id,shapes[id],x+21,y+21,9,id===r.curr?.id?accent:chalk);
      word(id,x+21,y+52,14,mist,650,'center');
    }
    word(r.mode,467,86,18,teal,700,'left',220);
    if(!inspect){
      ['Gold shows a preview.','Use Next preview to','cycle through choices','at the outlined cell.','Place commits a tile.','Undo steps back.'].forEach((s,i)=>word(s,467,131+32*i,17,ink));
      return;
    }
    word(r.sub,467,122,16,ink,600,'left',220);
    if(r.study==='turn'){
      r.forms.forEach(({tiles},i)=>icon(k,r.f.kit[0],tiles,492+(i%4)*55,164+Math.floor(i/4)*51,11,i>=4?rust:teal));
    }
    for(const [i,s] of r.rows.entries()){
      const y=141+(r.study==='turn'?104:0)+43*i;
      box(465,y,222,36,i===r.highlight?'#f5d490':'#e9eee7',6);
      word(s,475,y+24,16,ink,550,'left',201);
    }
    const check=r.curr?r.checks[r.index]:null;
    word(check===null?r.done?'Complete':'No move':check?check+(r.study==='match'?' raw':'')+(check===1?' finish':' finishes')+' after preview':'Preview leaves no finish',
      467,361,16,check||r.done?teal:rust,650,'left',218);
  };
})();
