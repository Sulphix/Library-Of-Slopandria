// Common drawing and registration tools for the tabletop studies.
// Each rules object remains a pure replay from settings and button indices.
(() => {
  'use strict';
  const g=window.guide;
  const range=(n,fn=i=>i)=>Array.from({length:n},(_,i)=>fn(i));
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const alphabet=n=>String.fromCharCode(65+n);
  const signed=x=>x>0?'+'+x:String(x);
  const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function shuffle(xs,next){
    for(let i=xs.length-1;i>0;i--){
      const j=Math.floor(next()*(i+1));
      [xs[i],xs[j]]=[xs[j],xs[i]];
    }
    return xs;
  }
  const book=['Engelstein and Shalev · Building Blocks of Tabletop Game Design','https://www.routledge.com/Building-Blocks-of-Tabletop-Game-Design-An-Encyclopedia-of-Mechanisms/Engelstein-Shalev/p/book/9781032015835'];
  const elements=['Ian Schreiber · Rules, objectives and turn structure','https://gamedesignconcepts.wordpress.com/2009/07/06/level-3-formal-elements-of-games/'];
  const tone=['#116d67','#a93c25','#405b97','#79507d','#7d5814','#5c6948'];
  const milk='#fffdf8',mint='#d8e9df',peach='#f4ddce',sand='#ece3cd',faded='#dee1d8',stone='#516167';
  function decorate(k){
    const {word,ink,box,oval,teal}=k;
    function center(value,x,y,size=19,color=ink,max=640,weight=660){
      word(value,x,y,size,color,weight,'center',max);
    }
    function label(value,x,y,size=17,color=stone,max=640){
      word(value,x,y,size,color,600,'left',max);
    }
    function chip(value,x,y,w=54,h=42,bg=teal,fg=milk,size=19){
      box(x,y,w,h,bg,7);
      center(value,x+w/2,y+h/2+size*.33,size,fg,w-6);
    }
    function disc(value,x,y,r,bg=teal,fg=milk){
      oval(x,y,r,r,bg);
      oval(x,y,r-4,r-4,null,'#ffffff50',1.8);
      center(value,x,y+r*.35,Math.min(23,r),fg,1.48*r);
    }
    function tile(x,y,width,height,fill=milk,border='#c9d4c9'){
      box(x,y+3,width,height,'#28363412',10);
      box(x,y,width,height,fill,10,border,1.3);
    }
    function band(y,title,value,detail,accent=teal){
      box(31,y,658,58,milk,9);
      box(31,y,7,58,accent,4);
      label(title,49,y+36,19,ink,151);
      label(value,219,y+36,22,accent,221);
      word(detail,669,y+35,17,stone,600,'right',211);
    }
    const note=(v,y=375)=>center(v,360,y,18,ink,644,580);
    return {...k,center,label,chip,disc,tile,band,note};
  }
  function board({rules,paint,checks,...series}){
    if(g.games[series.group])throw Error('Repeated board '+series.group);
    g.games[series.group]=rules;
    const items=g.series({...series,tools:g.play,render(k,s,v,t,state){
      const r=state.run;
      k.head(s.title,'Choices  '+r.n+(r.blocked?'  ·  '+r.blocked+' blocked':''));
      paint(decorate(k),r,v,state);
    }});
    if(checks)items.forEach((s,i)=>s.verify=checks[i]);
    return items;
  }
  g.table={range,sum,alphabet,signed,random,shuffle,book,elements,tone,milk,mint,peach,sand,faded,stone,board};
})();
