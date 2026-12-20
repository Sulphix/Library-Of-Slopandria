// Alder Quay is an original teaching model. Each plate isolates one choice.
// Drawing units are logical pixels unless a specific experiment supplies a scale.
(() => {
  'use strict';
  window.atlas({
    title:'Urban design & streets',chapters:[],animated:true,
    description:'Rebuild Alder Quay, a fictional waterfront town. Compare a journey, a block or a street while holding the rest of the plan steady.',
    scope:'These original illustrations explore design tradeoffs for game environments and concept plans. Distances, activity, travel, weather and construction assumptions are illustrative. Geometry is measured only where stated. A route trace shows a possible path. It cannot certify access, visibility, drainage, traffic capacity or safety. Consult local requirements and qualified designers for a real project.',
    setup(state){
      if(state.before)return;
      const note=document.createElement('span');
      note.className='city-result';
      state.tools.append(note);
      state.note=note;
    }
  });
  const g=window.guide;
  g.motion=s=>!!s.motion;
  // All other studies are still. For movement, small traces remain legible on
  // pause and a static frame always shows the complete intended path.
  const tone={
    ground:'#e4ddc9',lot:'#f0dfc5',house:'#c68158',roof:'#f4b783',shadow:'#73665542',
    wall:'#934f3b',cream:'#fff9e6',road:'#65777b',edge:'#42565d',white:'#fffbef',
    walk:'#faeed4',slate:'#254654',cool:'#5a9494',grass:'#b9ca86',tree:'#528468',
    leaf:'#76a16e',pine:'#2b624f',water:'#80bdc9',pool:'#438999',sun:'#ffce59',
    route:'#aa3726',dim:'#6d6551',glass:'#c8e3d8',pale:'#d6e5d7',stripe:'#ce7b42'
  };
  const n=(length,f)=>Array.from({length},(_,i)=>f(i));
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const span=p=>p.slice(1).reduce((d,pt,i)=>d+dist(p[i],pt),0);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
  function locate(p,len){
    for(let i=1;i<p.length;i++){
      const d=dist(p[i-1],p[i]);
      if(d&&len<=d)return mix(p[i-1],p[i],clamp(len/d));
      len-=d;
    }
    return p.at(-1);
  }
  const dec=(x,d=1)=>Number(x.toFixed(d)).toString();
  function tools(k,time){
    const {box,oval,line,word,c,ink,teal,rust,paper}=k;
    const {ground,lot,house,roof,shadow,wall,cream,road,edge,white,walk,slate,cool,grass,
      tree,leaf,pine,water,pool,sun,route,dim,glass,pale,stripe}=tone;
    const dot=(x,y,r,f,s,w=1)=>oval(x,y,r,r,f,s,w);
    const poly=(ps,f,s=f,w=1)=>line([...ps,ps[0]],s,w,f);
    function dash(ps,color=cream,w=2,pat=[6,6]){
      c.save();c.setLineDash(pat);line(ps,color,w);c.restore();
    }
    function around(x,y,deg,draw){
      c.save();c.translate(x,y);c.rotate(deg*Math.PI/180);draw();c.restore();
    }
    function arrow(a,b,color=route,w=3,tip=9){
      line([a,b],color,w);
      around(...b,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,()=>{
        poly([[1,0],[-tip,tip*.56],[-tip*.8,0],[-tip,-tip*.56]],color);
      });
    }
    // A rendered line carries the plan. This traveler only shows direction.
    function trace(ps,color=route,width=5,rate=72,offset=0){
      line(ps,cream,width+4);line(ps,color,width);
      if(rate){
        const p=locate(ps,(time*rate+offset)%Math.max(.001,span(ps)));
        dot(...p,width*.65+4,sun,ink,1.8);
      }
    }
    function badge(x,y,label,bg=ink,color=white,width=0){
      const size=16,w=width||Math.max(28,Math.round(Array.from(label).length*8.6+21));
      box(x-w/2,y-14,w,28,bg,8);
      word(label,x,y+5.5,size,color,680,'center',w-10);
    }
    function measure(x,y,x2,y2,label,w=82,color=ink){
      around(x,y,Math.atan2(y2-y,x2-x)*180/Math.PI,()=>{
        const d=Math.hypot(x2-x,y2-y);
        line([[0,0],[d,0]],color,1.6);
        for(const t of [0,d])line([[t,-5],[t,5]],color,2);
        badge(d/2,0,label,paper,ink,w);
      });
    }
    function canopy(x,y,r=12){
      dot(x+r*.16,y+r*.25,r,shadow);
      dot(x,y,r,pine);dot(x-r*.12,y-r*.13,r*.87,tree);
      dot(x-r*.25,y-r*.25,r*.65,leaf);
      if(r>10){
        dot(x-r*.18,y-r*.31,r*.23,'#91b377');
        dot(x+r*.4,y-r*.18,r*.16,'#92af70');
      }
    }
    function block(x,y,w,h,top=roof,outline=wall){
      if(w<=1||h<=1)return;
      const e=Math.min(Math.min(w,h)/6,4);
      box(x+e,y+e,w,h,shadow,1);box(x,y,w,h,top,1,outline,1.3);
      if(w>12&&h>12){
        if(w>=h){
          poly([[x+2,y+h-2],[x+e+1,y+h*.54],[x+w-e-1,y+h*.54],[x+w-2,y+h-2]],'#3a180b34');
          line([[x+e,y+h*.5],[x+w-e,y+h*.5]],cream,1);
        }else{
          poly([[x+w-2,y+2],[x+w*.55,y+e+1],[x+w*.55,y+h-e-1],[x+w-2,y+h-2]],'#3a180b34');
          line([[x+w*.5,y+e],[x+w*.5,y+h-e]],cream,1);
        }
      }
    }
    function lotGrid(x,y,w,h,step=42){
      box(x,y,w,h,ground);
      const cols=Math.floor(w/step),rows=Math.floor(h/step);
      n(cols,i=>n(rows,j=>{
        const left=x+i*w/cols,top=y+j*h/rows;
        if((i*3+j)%7===3)canopy(left+.42*step,top+.4*step,.22*step);
        else block(left+5,top+6,w/cols*.65,h/rows*.5,'#c7ba9f','#ad9f89');
      }));
    }
    function ripples(x,y,w,h){
      box(x,y,w,h,water);
      for(let j=12;j<h;j+=21)for(let i=7+(j%4)*3;i<w-10;i+=42)
        line([[x+i,y+j],[x+Math.min(i+13+(j%9),w-4),y+j]],'#c5e0dc',2);
    }
    function person(x,y,s=1,color=route){
      c.save();c.translate(x,y);c.scale(s,s);
      oval(1,1,5,2,shadow);line([[-2,0],[-2,-8],[2,-8],[2,0]],ink,2.4);
      box(-3.5,-17,7,10,color,2);dot(0,-20,3,'#975634');
      line([[-2,-22],[2,-22]],ink,2.3);c.restore();
    }
    function treeSide(x,y,h=66,r=.35*h){
      box(x-h*.033,y-h*.74,h*.066,h*.74,dim);
      for(const f of [-1,1])line([[x,y-h*.31],[x+f*r*.55,y-h*.61]],dim,h*.037);
      oval(x+2,y-h*.66,r,h*.34,pine);
      oval(x-2,y-h*.69,r*.95,h*.33,tree);
      oval(x-r*.15,y-h*.765,r*.76,h*.26,leaf);
    }
    function car(x,y,w=42,h=21,color=rust,angle=0,bus=false){
      around(x,y,angle,()=>{
        box(-w/2+2,-h/2+2,w,h,shadow,4);box(-w/2,-h/2,w,h,color,3,ink,1);
        box(-w*.32,-h*.4,w*.58,h*.8,ink,2);box(-w*.23,-h*.45,w*.35,h*.9,bus?cream:color,2);
        if(bus)box(-w*.19,-h*.28,w*.25,h*.56,glass,2);
        for(const side of [-1,1])box(w*.42,side*h*.245-1.6,w*.08,3.2,cream,1);
      });
    }
    function paving(x,y,w,h,step=20){
      box(x,y,w,h,walk);
      for(let i=step;i<w;i+=step)line([[x+i,y],[x+i,y+h]],'#e5d7bd',.85);
      for(let j=step;j<h;j+=step)line([[x,y+j],[x+w,y+j]],'#e5d7bd',.85);
    }
    function scale(x,y,length,metres){
      box(x-6,y-23,length+12,32,white,4);
      for(let i=0;i<4;i++)box(x+i*length/4,y,length/4,5,i%2?white:ink,0,ink,.8);
      word(metres+' m',x+length/2,y-4,14,ink,650,'center',length);
    }
    return {...k,...tone,dot,poly,dash,arrow,trace,badge,measure,canopy,treeSide,person,
      block,lotGrid,ripples,paving,around,car,scale,time};
  }
  function study({name,title='Plan',q,selector='Design',fields,links,note,detail,tryIt,rows,draw,move=false,start,verify}){
    const items=g.series({group:name,question:q,start,selector,
      controls:fields.map(f=>f[0]),defaults:fields.map(f=>f[1]),links,
      heading:note,evidence:detail,experiment:tryIt,rows,
      render(k,item,v,t,state){
        k.head(item.title,'Alder Quay   ·   '+title);
        k.c.save();k.c.beginPath();k.c.roundRect(16,54,688,338,10);k.c.clip();
        k.box(16,54,688,338,tone.ground);
        const [left,right]=draw(tools(k,t),v);
        k.c.restore();
        k.foot(left,right);
        if(state.note){
          const value=left+'   ·   '+right;
          if(state.note.textContent!==value)state.note.textContent=value;
        }
      }
    });
    for(const s of items){
      s.motion=move;
      if(verify)s.verify=verify;
    }
  }
  g.city={n,dist,span,mix,locate,clamp,dec,tone,study};
})();
