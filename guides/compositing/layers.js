// The crossing at Anemone Sound. All the layers are drawn here, offline.
// Paint at triple resolution before decoding the source plates into linear light.
(() => {
  'use strict';
  function paint(draw){
    const W=456,H=304,d=document.createElement('canvas'),out=document.createElement('canvas');
    d.width=W*3;d.height=H*3;
    out.width=W;out.height=H;
    const c=d.getContext('2d');
    c.scale(3,3);
    c.lineJoin=c.lineCap='round';
    const ramp=(a,colors)=>{
      colors.forEach((v,i)=>Array.isArray(v)?a.addColorStop(...v):a.addColorStop(i/(colors.length-1),v));
      return a;
    };
    const gradient=(x,y,X,Y,...colors)=>ramp(c.createLinearGradient(x,y,X,Y),colors);
    const radial=(x,y,r,X,Y,R,...colors)=>ramp(c.createRadialGradient(x,y,r,X,Y,R),colors);
    const finish=(p,f,s,w)=>{
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    };
    const path=(p,f,s,w=1)=>finish(new Path2D(p),f,s,w);
    const oval=(x,y,w,h,f,s,l=1)=>{
      const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);finish(p,f,s,l);
    };
    const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
    draw({c,path,oval,box,gradient,radial});
    const ctx=out.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(d,0,0,W,H);
    return ctx.getImageData(0,0,W,H).data;
  }

  function fjord({c,path,oval,box,gradient,radial}){
    box(0,0,456,304,gradient(0,0,0,210,'#234969','#4c8fa5','#9cd1cf','#fff1d2'));
    box(0,0,456,304,radial(352,59,12,352,59,180,'#ffdea6de','#ffd99457','#ffe2c900'));
    oval(352,59,35,35,'#fff6ca');
    const cloud=(x,y,s,col)=>{
      c.save();c.translate(x,y);c.scale(s,s);
      path('M0 5 Q6 -2 23 -4 Q31 -22 52 -13 Q68 -45 94 -33 Q107 -31 116 -13 Q128 -21 140 -9 Q163 -10 189 5 Q122 10 0 5Z',col);
      oval(25,11,45,1.3,col);oval(156,14,25,1.1,col);
      c.restore();
    };
    cloud(4,66,.77,'#ffe9bdc9');cloud(279,94,.85,'#fff7ddaa');cloud(395,60,.55,'#fff7ddde');
    cloud(52,104,.5,'#fff6e3bc');cloud(189,125,.8,'#ffedd1a8');
    // Far snowfields and overlapping shelves.
    path('M0 106 L51 83 105 145 159 99 211 116 262 66 302 111 331 99 405 162 456 116 V240 H0Z',
      gradient(0,79,0,205,'#426382','#bad5d2'));
    path('M205 122 L262 66 301 111 275 98 269 101 257 87 237 107 239 99Z M83 129 L159 99 195 113 172 114 157 107 140 119 141 113Z','#feedd1');
    path('M262 66 L301 111 331 99 404 174 297 146 275 113Z','#4658786b');
    path('M0 119 L29 102 58 124 102 93 183 158 204 149 231 167 274 137 329 167 400 103 456 133 V243H0Z',
      gradient(0,95,0,235,'#245276','#94b9bb'));
    path('M58 124 L102 93 145 128 110 112 102 117 97 108 81 120 79 116Z M344 154 L400 103 446 127 402 118 396 127 392 122 365 147Z','#d4e5e2');
    path('M0 133 Q71 133 119 185 L154 178 199 195 248 185 293 206 335 187 344 163 422 136 456 143 V218H0Z','#467b89');
    box(0,211,456,94,gradient(0,211,0,304,'#bee9d8','#56a4ad','#245778'));
    for(let i=0;i<130;i++){
      const x=456*((i*.618034)%1),y=211+93*((i*.1778)%1);
      const f=Math.abs(x-345)<29? '#fff3bbad':'#cdfffc54';
      box(x,y,5+29*((i*.39)%1),.5+(y-210)*.014,f);
    }
    path('M456 164 L389 178 357 201 339 223 318 234 325 255 456 278Z','#1b4754');
    path('M456 164 L388 178 357 201 339 221 374 218 399 200 435 191 456 194Z','#6e956b');
    path('M317 234 L343 218 371 214 357 228 361 242 345 236 319 247Z','#788d82');
    path('M386 183H407L411 200L383 201Z','#eff2cc');
    path('M382 185L396 175L410 185Z','#b34238');box(394,191,4,9,'#163749');
    // Light station with a cycling optic represented by a fixed amber pane.
    path('M363 198 L369 139 382 139 386 197Z','#fff2c7');
    path('M376 139 L382 139 386 197 378 197Z','#9eb7b1');
    path('M365 173 L367 161 383 161 384 173Z','#c84c36');
    box(366,138,19,3,'#222f48');box(369,127,13,11,'#1f3b4e');
    box(371,129,9,7,'#ffc252');box(373,129,3,7,'#fff7c0');
    path('M366 127L375 118L385 127Z','#b74434');box(375,115,1,6,'#163748');
    box(369,182,4,16,'#27424b');box(373,150,3,5,'#28495b');
    for(let i=0;i<15;i++){
      const x=404+i*4.2,s=(i%5)*2+10;
      path('M'+x+' 180l5 -'+s+'l6 '+s+'Z',i%2?'#164346':'#28655a');
    }
    path('M0 155 L76 173 116 219 169 239 179 266 215 283 229 304 H0Z',
      gradient(0,186,0,296,'#2d6171','#142c42'));
    path('M0 146 L27 147 74 168 115 207 128 225 95 212 63 195 30 194 0 191Z','#4a8272');
    path('M0 188L22 197 32 227 47 240 52 284 72 304 H0Z','#0e283d');
    for(let i=0;i<23;i++){
      const x=i*6-7,y=155+i*3.65,s=22+18*Math.sin(i+3);
      path('M'+x+' '+y+'l5 -'+s+'l8 '+(s+9)+'Z',i%3?'#154052':'#1f515b');
    }
    for(const [x,y,s] of [[307,51,1.1],[279,40,.75],[317,32,.54],[106,64,.61],[133,77,.53]]){
      c.save();c.translate(x,y);c.scale(s,s);
      path('M-9 -3Q-3 -4 0 1 Q4 -4 10 -3 Q3 -2 0 3Z','#283d4b');
      c.restore();
    }
  }

  function balloon({c,path,oval,box,gradient,radial}){
    // True transparent coverage along a veil, rigging and the tapered flags.
    c.save();c.translate(226,24);
    const iron='#361d29',cord='#5a2930',warm='#ffd67a';
    path('M-44 172 C-90 165 -135 225 -165 175 Q-149 193 -143 167 C-116 212 -93 164 -52 151Z',
      gradient(-150,183,-51,165,'#ffbf4768','#f638108a','#fecb5aa9'));
    path('M-42 170 C-88 170 -127 226 -166 175',null,'#fbe0adcc',1.2);
    // Fitted panels share a contour, with a curved seam at every boundary.
    const red=['#ffbb69','#e8512a','#c0262c','#721537'];
    const cream=['#fffcdc','#fce9be','#edbf84','#a15139'];
    const intervals=[-1,-.919,-.735,-.42,-.038,.33,.655,.89,1];
    const colors=[cream,red,cream,red,cream,red,cream,red];
    const side=(a,b)=>'M0 0 C'+(69*a)+' 0 '+(107*a)+' 39 '+(107*a)+' 88 C'+(107*a)+' 147 '+(44*a)+' 169 '+(26*a)+' 201 L'+(26*b)+' 201 C'+(44*b)+' 169 '+(107*b)+' 147 '+(107*b)+' 88 C'+(107*b)+' 39 '+(69*b)+' 0 0 0Z';
    for(let j=0;j<8;j++){
      const a=intervals[j],b=intervals[j+1];
      path(side(a,b),radial(-47,39,7,-24,67,155,...colors[j]),'#9c453d',.54);
      const glow=gradient(107*a,72,107*b,85,'#6a193032','#ffffff20','#fceac300','#5610323d');
      path(side(a,b),glow);
    }
    c.save();
    c.clip(new Path2D(side(-1,1)));
    path('M-122 71 Q0 125 123 71 L121 94 Q0 149 -125 94Z',
      gradient(-105,90,103,90,'#72471f','#fac03f','#f78326','#84311d'));
    for(let i=0;i<2;i++){
      const y=77+i*11;
      path('M-123 '+y+'q123 54 246 0',null,'#fff7c4c6',1.7);
    }
    for(let i=-6;i<7;i++){
      const x=21*i,y=109-.0018*x*x;
      path('M'+x+' '+(y-5)+'l4 5 -4 5 -4 -5Z',i%2? '#881830':'#fff5b4');
    }
    path('M-120 12 Q31 -14 89 6 L141 196H-113Z',radial(-53,42,10,-44,66,156,'#fff77c20','#ff000000','#510e2e50'));
    // A real green patch and a translucent knot complicate screen extraction.
    oval(26,78,26,26,'#492533a0');
    oval(25,76,25,25,'#eff3d4','#903125',1.3);
    oval(25,76,21.5,21.5,'#21ae55','#771d2d',1.1);
    path('M25 57L29 69 44 74 31 79 26 94 21 80 7 76 21 70Z','#fffade');
    path('M25 57L25 76 44 74 29 69ZM26 94L25 76 7 76 21 80Z','#e7a735');
    for(let i=0;i<16;i++){
      const a=i/16*2*Math.PI;
      oval(25+23.4*Math.cos(a),76+23.4*Math.sin(a),.68,.7,'#822339');
    }
    // A dark skirt, rolled hem and golden fittings.
    path('M-62 181 Q0 197 62 181 L51 213H-48Z',gradient(-36,191,36,191,'#2e1724','#864045','#331627'));
    for(let i=-4;i<=4;i++)box(9*i-1.6,187,3.2,17,'#fac85c');
    c.restore();
    oval(0,2,18,3.5,'#b52e30');oval(0,1,12,1.4,warm);
    // Suspension.
    for(const i of [-1,1]){
      path('M'+(83*i)+' 143 Q'+(71*i)+' 183 '+(19*i)+' 239',null,cord,1.45);
      path('M'+(53*i)+' 168 L'+(11*i)+' 239',null,cord,1.1);
      path('M'+(24*i)+' 198 L'+(18*i)+' 236',null,iron,2.1);
      path('M'+(45*i)+' 202 Q'+(74*i)+' 225 '+(100*i)+' 202',null,cord,.95);
      for(let j=0;j<4;j++){
        const x=i*(49+13*j),y=204+9*Math.sin((j+.15)*.85);
        path('M'+x+' '+y+'h'+(8*i),null,cord,.6);
        path('M'+x+' '+y+'l'+(10*i)+' 0 '+(-2*i)+' '+(11+j%2*4)+'Z',
          j%2?'#ee5642b5':'#ffd25ad9');
      }
    }
    const wicker=gradient(-20,254,21,254,'#582727','#bb7037','#d59843','#723026');
    path('M-24 236 H24L19 263Q2 269 -19 263Z',wicker,iron,1.8);
    for(let i=0;i<6;i++)path('M-19 '+(242+i*3.7)+'q20 5 38 0',null,'#50212b',.86);
    for(let i=-3;i<=3;i++)box(5.5*i,239,1.5,24,'#f7b963a6');
    box(-25,235,50,5,iron);box(-24,235,48,1.45,'#ffc981');
    box(-15,226,5,10,iron);box(10,226,5,10,iron);
    path('M-8 232Q-16 216 0 205Q20 221 7 232Z','#ff622cd1');
    path('M-5 232Q-6 226 0 214Q10 229 4 232Z','#fff5a9');
    c.restore();
  }

  function rescueSign({c,path,oval,box,gradient}){
    box(0,0,456,304,gradient(0,0,0,305,'#0c4050','#1b6772'));
    for(let i=-8;i<25;i++){
      box(16*i,0,1,304,'#c7ffff34');
      box(0,16*i,456,1,'#c7ffff34');
    }
    path('M24 24H432V280H24Z',null,'#ffc678',9);
    path('M55 171 L134 68 170 107 204 70 274 151 M217 154L307 51 405 151',null,'#fff1c4',8);
    oval(233,72,21,21,'#ff8550');
    box(24,178,408,102,'#c44333');
    c.fillStyle='#ffefbf';c.font='900 72px Georgia,serif';c.textAlign='center';
    c.fillText('ALPINE',228,252,385);
    for(const x of [37,419])for(const y of [37,267])oval(x,y,4.5,4.5,'#293946');
  }
  window.compositeArt={paint,fjord,balloon,rescueSign};
})();
