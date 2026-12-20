// The astronomer's workshop. Positions and camera distances are in millimetres.
// Project the same original solids for every study, including offline without WebGL.
(() => {
 'use strict';
 const {abs,sin,cos,sqrt,hypot,min,max,PI,tan,atan2,round,floor,ceil}=Math;
 const rad=PI/180, tau=2*PI;
 const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
 const unit=([x,y,z])=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]};
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const minus=(a,b)=>a.map((p,i)=>p-b[i]);
 const add=(a,b,t=1)=>a.map((p,i)=>p+t*b[i]);
 const mix=(l,r,t)=>l+(r-l)*t;
 const makeColor=(hex,gloss=0,metal=0)=>[...hex.match(/../g).map(s=>(parseInt(s,16)/255)**2.2),gloss,metal];
 const paint={
   red:makeColor('cf3c25',.36), darkRed:makeColor('881b18',.28), snow:makeColor('f6e8c9',.18),
   brass:makeColor('db9a4f',.96,.68), gold:makeColor('edbd76',.86,.52), copper:makeColor('87522b',.65,.35),
   black:makeColor('16242b',.12), ink:makeColor('142a36',.35), cobalt:makeColor('155471',.65),
   blue:makeColor('278094',.36), teal:makeColor('117071',.46), pale:makeColor('89c2c0',.18),
   steel:makeColor('cad5ce',.8,.7), nickel:makeColor('90999b',.8,.64), yellow:makeColor('ffb441',.23),
   wood:makeColor('d89351',.08), wall:makeColor('305260'), wire:makeColor('243138'),
   green:makeColor('458075'), mint:makeColor('8bcabe'), dark:makeColor('203231')
 };
 const shapes=[];
 let group=0;
 function face(a,b,c,mat,na,nb,nc){
   if(!na)na=nb=nc=unit(cross(minus(b,a),minus(c,a)));
   shapes.push([a,b,c,paint[mat],na,nb,nc,group]);
 }
 function quad(a,b,c,d,mat,na,nb,nc,nd){
   face(a,b,c,mat,na,nb,nc);face(a,c,d,mat,na,nc,nd);
 }
 function block(x,y,z,w,h,d,m){
   const ps=Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
   for(const f of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[6,7,3,2],[0,1,5,4]])quad(...f.map(i=>ps[i]),m);
 }
 // Revolve a profile around any axis. Rows carry axial distance, radius and
 // the material of the face that ends there. Smooth around, crease between rings.
 function lathe(origin,axis,rows,steps=40,pattern){
   const e=unit(axis),a=unit(cross(e,abs(e[2])<.9?[0,0,-1]:[0,1,0])),b=cross(e,a);
   const spokes=Array.from({length:steps},(_,i)=>a.map((v,j)=>v*cos(i*tau/steps)+b[j]*sin(i*tau/steps)));
   for(let j=1;j<rows.length;j++){
     const [t0,r0]=rows[j-1],[t1,r1,m]=rows[j];
     const p0=add(origin,e,t0),p1=add(origin,e,t1);
     const N=spokes.map(v=>unit(v.map((f,k)=>(t1-t0)*f-(r1-r0)*e[k])));
     for(let i=0;i<steps;i++){
       const k=(i+1)%steps,n=N[i],q=N[k],l=spokes[i],r=spokes[k];
       const u=add(p0,l,r0),v=add(p0,r,r0),s=add(p1,r,r1),p=add(p1,l,r1);
       const mat=pattern?.(j,i,m)||m;
       if(r0)face(u,v,s,mat,n,q,q);
       if(r1)face(u,s,p,mat,n,q,n);
     }
   }
 }
 const up=[0,1,0],front=[0,0,-1];
 function rod(a,b,r,m,steps=10){
   const d=minus(b,a),h=hypot(...d);
   lathe(a,d,[[0,0],[0,r,m],[h,r,m],[h,0,m]],steps);
 }
 function orb(x,y,z,r,m,steps=12){
   lathe([x,y,z],up,Array.from({length:steps+1},(_,i)=>[-r*cos(i*PI/steps),r*sin(i*PI/steps),m]),steps*2);
 }
 function tube(f,start,end,n,r,m,steps=8){
   let a=f(start);
   for(let i=1;i<=n;i++){
     const b=f(mix(start,end,i/n));rod(a,b,r,m,steps);a=b;
   }
 }
 // The central subject is a 260 mm tin rocket on a wheeled cradle.
 group=1;
 const ship=[0,0,1100];
 block(0,23,1100,186,14,110,'ink');block(0,31,1100,178,4,106,'yellow');
 for(const x of [-65,65])for(const z of [1055,1152]){
   lathe([x,15,z],front,[[0,0],[0,15,'black'],[11,15,'black'],[13,12,'nickel'],[13,7,'black'],[15,5,'brass'],[15,0,'brass']],20);
 }
 for(let x=-32;x<=32;x+=8)block(x,23,1044,.85,6,1,'pale');
 lathe(ship,up,[
   [33,0],[33,27,'ink'],[38,29,'brass'],[39,24,'ink'],[49,18,'nickel'],[54,18,'black'],
   [55,25,'gold'],[62,28,'brass'],[62,30,'ink'],[75,36,'darkRed'],[90,40,'red'],
   [91,40,'snow'],[99,42,'ink'],[108,44,'snow'],[131,47,'snow'],[154,47,'snow'],
   [185,44,'snow'],[196,42,'snow'],[197,44,'brass'],[202,43,'gold'],
   [203,41,'brass'],[206,41,'ink'],[213,40,'red'],[226,37,'red'],[240,31,'red'],
   [252,24,'red'],[264,15,'red'],[274,5,'red'],[275,0,'gold']
 ],64,(j,i,m)=>[12,13].includes(j)?((floor(i/2)+j)%2?'snow':'ink'):m);
 rod([0,275,1100],[0,285,1100],1.6,'gold');orb(0,285,1100,3.8,'brass',5);
 // Swept stabilizers and brushed gold feet.
 for(const s of [-1,1]){
   const edge=[[28,64],[41,118],[55,106],[75,74],[81,33],[67,33],[57,57],[40,67]];
   const pts=z=>edge.map(([x,y])=>[x*s,y,z]);
   const near=pts(1092),far=pts(1108);
   for(let i=0;i<near.length;i++){
     const k=(i+1)%near.length;
     quad(near[i],near[k],far[k],far[i],i===0?'gold':'darkRed');
     face([53*s,80,1092],near[i],near[k],'red');
     face([53*s,80,1108],far[i],far[k],'red');
   }
   block(74*s,37,1100,16,6,18,'brass');
   rod([s*44,109,1091],[s*70,68,1091],1.6,'snow',6);
 }
 lathe([0,158,1053],front,[
   [-8,0],[-8,27,'copper'],[0,28,'brass'],[5,26,'gold'],[6,22,'brass'],
   [5,20,'copper'],[3,19,'ink'],[4,18,'teal'],[8,14,'cobalt'],[10,7,'cobalt'],[11,0,'ink']
 ],48);
 for(let i=0;i<12;i++){
   const a=tau*i/12;
   orb(24*sin(a),158+24*cos(a),1047,1.35,'ink',4);
 }
 rod([-10,164,1041],[-5,169,1041],1.5,'pale',8);
 for(let i=0;i<7;i++)block(2.6*(i-3),119,1053,1.3,6,1,i%3?'ink':'red');
 for(const x of [-27,27])for(let i=0;i<6;i++)orb(x,135+8*i,1061.4,1.35,'brass',4);
 // Foreground stoneware pencil cup.
 group=2;
 const cup=[-180,0,770];
 lathe(cup,up,[[0,0],[0,38,'ink'],[6,43,'teal'],[22,45,'teal'],[25,46,'snow'],[30,46,'teal'],
     [35,46,'snow'],[70,48,'teal'],[74,48,'snow'],[78,48,'teal'],[84,49,'snow'],[109,50,'teal'],
     [112,51,'gold'],[115,50,'brass'],[115,46,'gold'],[72,44,'ink'],[72,0,'black']],48);
 for(const [x,z,height,m] of [[-45,9,208,'yellow'],[-17,-10,186,'red'],[11,16,226,'pale'],[45,14,171,'yellow'],[28,-24,160,'blue']]){
   const from=[-180+x*.21,70,770+z*.3],axis=minus([-180+x,height,770+z],from),l=hypot(...axis);
   lathe(from,axis,[[0,0],[0,6,m],[l-18,6,m],[l-5,1.7,'wood'],[l,0,'black']],6);
 }
 // Background model of a ringed planet and a brass orrery stand.
 group=3;
 const center=[273,156,1630];
 lathe([273,0,1630],up,[[0,52],[6,54,'ink'],[14,48,'gold'],[20,23,'brass'],[32,9,'ink'],[82,6,'brass'],[100,18,'gold']],36);
 const belts=['brass','yellow','yellow','snow','wood','wood','red','wood','yellow','snow','yellow','wood','wood','red','wood','gold','snow','wood','yellow','wood','yellow','yellow','gold','wood','yellow','gold'];
 const planetAxis=unit([.39,1,.29]);
 lathe(center,planetAxis,Array.from({length:27},(_,i)=>[-76*cos(i*PI/26),76*sin(i*PI/26),belts[max(0,i-1)]]),48);
 lathe(center,planetAxis,[[0,86],[0,92,'ink'],[0,99,'brass'],[0,105,'snow'],[0,110,'blue'],[0,116,'teal'],[0,122,'gold'],[0,130,'ink'],[0,134,'gold']],76);
 // Planed planks, fine grid and straight seams are generated at ray hits.
 // The back wall is 3.2 m away, with warm point lights in front of it.
 const lights=[];
 for(let i=-6;i<=6;i++){
   const x=207*i;
   lights.push([x,400+91*sin(.78*i-.46),3020,15,i%3===0?'#99ece9':'#ffd78a']);
   lights.push([x+65,121+38*cos(.78*i),2950,8,'#ffc471']);
 }
 const width=864,height=420;
 function project(s,w=width,h=height){
   const f=s.imageDistance||s.f, d=s.distance;
   const C=[s.side||0,s.height,1100-d];
   const tilt=(s.tilt??atan2(s.target-s.height,d)/rad)*rad;
   const yaw=(s.yaw??atan2(-C[0],d)/rad)*rad;
   const F=[sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)],R=[cos(yaw),0,-sin(yaw)],U=cross(F,R);
   const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
   const k=f*w/s.sensor, cx=w*(.5+(s.shiftX||0)),cy=h*(.5+(s.shiftY||0));
   function point(p){
     const x=minus(p,C),z=dot(F,x);
     return [cx+k*dot(x,R)/z,cy-k*dot(x,U)/z,z];
   }
   return {C,F,R,U,k,cx,cy,point};
 }
 function raster(s,shipOnly){
   const W=width,H=height,K=W*H,P=project(s),{C,F,R,U,k,cx,cy}=P;
   const z=new Float32Array(K).fill(1e6),material=new Array(K),nx=new Float32Array(K),ny=new Float32Array(K),nz=new Float32Array(K);
   const albedo=new Float32Array(K),groupId=new Uint8Array(K);
   if(!shipOnly){
     for(let y=0,p=0;y<H;y++){
       const v=(cy-y-.5)/k;
       for(let x=0;x<W;x++,p++){
         const u=(x+.5-cx)/k;
         const ax=F[0]+R[0]*u+U[0]*v,ay=F[1]+R[1]*u+U[1]*v,az=F[2]+R[2]*u+U[2]*v;
         const floorZ=ay<0?-C[1]/ay:1e6,wallZ=az>0?(3200-C[2])/az:1e6;
         const t=min(floorZ,wallZ),X=C[0]+t*ax,Y=C[1]+t*ay,Z=C[2]+t*az;
         z[p]=t;
         if(floorZ<wallZ){
           ny[p]=1;
           if(X>-355&&X<482&&Z>655&&Z<1844){
             const lines=min(abs(X-round(X/25)*25),abs(Z-round(Z/25)*25));
             material[p]=paint.green;
             albedo[p]=.31+.64*clamp((1.05-lines)*2);
             if(abs(Z-998)<5||abs(Z-1202)<5){
               material[p]=paint.gold;albedo[p]=abs(Z-round(Z/100)*100)<1.9?.63:.26;
             }
           }else{
             material[p]=paint.wood;
             const grain=.09*sin(.97*Z+.5*sin(X*.032))+.05*sin(Z*.11+X*.002)+.12*sin(.045*Z);
             albedo[p]=abs(Z-round(Z/135)*135)<1?.17:.68+grain;
           }
         }else{
           nz[p]=-1;
           material[p]=paint.wall;
           const strip=abs(X-round(X/175)*175),edge=abs(Y-round(Y/486)*486);
           let a=.29+.13*cos(X*.006)+.09*sin(X*.002+.24*sin(.002*Y));
           if(strip<6)a*=.31;
           if(edge<11)a*=.49;
           // A drafting grid and a circular orbital chart behind the set.
           const r=hypot(X-66,Y-286);
           const dist=min(abs(X-round(X/50)*50),abs(Y-round(Y/50)*50));
           if(r<330&&dist<1.6)a+=.35;
           if(abs(r-310)<3||abs(r-220)<2||abs(r-184)<3)a+=1.35;
           if(abs(r-310)<17&&sin(atan2(Y-286,X-66)*60)>.75)a+=.9;
           if(r>500&&abs(sin(X*.018+.000001*Y*Y)*sin(Y*.031))>.998)a+=1.35;
           albedo[p]=a;
         }
       }
     }
   }
   for(const [a,b,c,mat,na,nb,nc,g] of shapes){
     if(shipOnly!==(g===1))continue;
     const [ax,ay,az]=P.point(a),[bx,by,bz]=P.point(b),[cx,cy,cz]=P.point(c);
     if(az<=0||bz<=0||cz<=0)continue;
     const top=max(0,ceil(min(ay,by,cy)-.5)),bottom=min(H-1,floor(max(ay,by,cy)-.5));
     const left=max(0,ceil(min(ax,bx,cx)-.5)),right=min(W-1,floor(max(ax,bx,cx)-.5));
     if(top>bottom||left>right)continue;
     const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
     if(abs(det)<1e-8)continue;
     const dx=(by-cy)/det,dy=(cx-bx)/det,ex=(cy-ay)/det,ey=(ax-cx)/det;
     for(let y=top;y<=bottom;y++){
       let u=dx*(left+.5-cx)+dy*(y+.5-cy),v=ex*(left+.5-cx)+ey*(y+.5-cy);
       for(let x=left,p=y*W+left;x<=right;x++,p++,u+=dx,v+=ex){
         const q=1-u-v;
         if(min(u,v,q)<-1e-7)continue;
         const t=1/(u/az+v/bz+q/cz);
         if(t>=z[p])continue;
         z[p]=t;material[p]=mat;groupId[p]=g;albedo[p]=1;
         const A=t*u/az,B=t*v/bz,D=t*q/cz;
         let xx=na[0]*A+nb[0]*B+nc[0]*D,yy=na[1]*A+nb[1]*B+nc[1]*D,zz=na[2]*A+nb[2]*B+nc[2]*D;
         let scale=1/sqrt(xx*xx+yy*yy+zz*zz);
         if(xx*(a[0]-C[0])+yy*(a[1]-C[1])+zz*(a[2]-C[2])>0)scale=-scale;
         nx[p]=scale*xx;ny[p]=scale*yy;nz[p]=scale*zz;
       }
     }
   }
   return {P,z,material,nx,ny,nz,groupId,albedo,shipOnly};
 }
 // Deferred illumination keeps a change of exposure independent of projection.
 // Use a finite point or distant key, a cool fill and a rear edge light.
 const keyVector=(angle,elev)=>[sin(angle*rad)*cos(elev*rad),sin(elev*rad),-cos(angle*rad)*cos(elev*rad)];
 // Project the same mesh onto the mat along the light rays. A blurred
 // penumbra is an approximation about a reference height above the desk.
 const sw=820,sh=760,sx=sw/2,sz=-186,ss=.5;
 function castOnTable(s,Kx,Ky,Kz){
   const d=s.lightDistance,X=Kx*d,Y=149+Ky*d,Z=1100+Kz*d;
   function projectShadow([x,y,z]){
     const f=d?y/max(1,Y-y):y/Ky;
     return [sx+ss*(x-f*(d?X-x:Kx)),sz+ss*(z-f*(d?Z-z:Kz))];
   }
   function spread(mask,amount){
     if(amount<1)return mask;
     let inp=mask,out=new Float32Array(sw*sh);
     // Three pairs of box passes approximate a Gaussian around a hard umbra.
     const r=round(min(amount,120)),w=2*r+1;
     for(let i=0;i<6;i++){
       const horizontal=!(i%2),pitch=horizontal?1:sw,stride=horizontal?sw:1;
       const length=horizontal?sw:sh,count=horizontal?sh:sw;
       for(let j=0,start=0;j<count;j++,start+=stride){
         let sum=0;
         for(let x=0;x<r;x++)sum+=inp[start+x*pitch];
         for(let x=0,k=start;x<length;x++,k+=pitch){
           if(x+r<length)sum+=inp[k+r*pitch];
           if(x>r)sum-=inp[k-(r+1)*pitch];
           out[k]=sum/w;
         }
       }
       [inp,out]=[out,inp];
     }
     return inp;
   }
   const mask=new Float32Array(sw*sh);
   for(const [a,b,c] of shapes){
     const [ax,ay]=projectShadow(a),[bx,by]=projectShadow(b),[cx,cy]=projectShadow(c);
     const top=max(0,ceil(min(ay,by,cy)-.5)),bottom=min(sh-1,floor(max(ay,by,cy)-.5));
     const left=max(0,ceil(min(ax,bx,cx)-.5)),right=min(sw-1,floor(max(ax,bx,cx)-.5));
     if(top>bottom||left>right)continue;
     const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
     if(abs(det)<1e-8)continue;
     const dx=(by-cy)/det,dy=(cx-bx)/det,ex=(cy-ay)/det,ey=(ax-cx)/det;
     for(let y=top;y<=bottom;y++){
       let u=dx*(left+.5-cx)+dy*(y+.5-cy),v=ex*(left+.5-cx)+ey*(y+.5-cy);
       for(let x=left,p=y*sw+left;x<=right;x++,p++,u+=dx,v+=ex){
         if(min(u,v,1-u-v)>-1e-6)mask[p]=1;
       }
     }
   }
   const data=spread(mask,s.softness*ss*72);
   return (X,Z)=>{
     const x=sx+ss*X-.5,y=sz+ss*Z-.5;
     if(x<0||x>=sw-1||y<0||y>=sh-1)return 0;
     const i=floor(x),j=floor(y),p=i+sw*j,u=x-i,v=y-j;
     return (1-v)*((1-u)*data[p]+u*data[p+1])+v*((1-u)*data[p+sw]+u*data[p+sw+1]);
   };
 }
 function illuminate(buf,s){
   const {P:{F,U,R,C,k,cx,cy},z,material,nx,ny,nz,groupId,albedo,shipOnly}=buf;
   const W=width,H=height,rgba=new Float32Array(W*H*4);
   const [Kx,Ky,Kz]=keyVector(s.angle,s.elevation), [Rx,Ry,Rz]=keyVector(134,20);
   const [fr,fg,fb]=s.fillColor,[kr,kg,kb]=s.keyColor;
   const softness=s.softness,dist=s.lightDistance,D=dist*dist;
   const lightY=149+Ky*dist,lightX=Kx*dist,lightZ=1100+Kz*dist;
   const shade=s.cast&&!shipOnly?shadows([s.softness,dist,s.angle,s.elevation].join(),()=>castOnTable(s,Kx,Ky,Kz)):null;
   const beam=s.beam;
   for(let y=0,p=0;y<H;y++){
     const v=(cy-y-.5)/k;
     for(let x=0;x<W;x++,p++){
       if(!material[p])continue;
       const u=(x+.5-cx)/k,t=z[p];
       const vx=-F[0]-R[0]*u-U[0]*v,vy=-F[1]-R[1]*u-U[1]*v,vz=-F[2]-R[2]*u-U[2]*v;
       const X=C[0]-t*vx,Y=C[1]-t*vy,Z=C[2]-t*vz;
       let key=s.key,lx=Kx,ly=Ky,lz=Kz;
       if(dist){
         lx=lightX-X;ly=lightY-Y;lz=lightZ-Z;
         const q=max(25,lx*lx+ly*ly+lz*lz),r=1/sqrt(q);
         lx*=r;ly*=r;lz*=r;key*=D/q;
       }
       if(beam){
         const u=(X-lightX)*beam.x+(Z-lightZ)*beam.z;
         const v=(X-lightX)*beam.z-(Z-lightZ)*beam.x;
         // Approximate the measured beam on a plane normal to the lamp in
         // terms of horizontal and vertical angles from its optical axis.
         const h=lightY-Y,forward=u*beam.c+h*beam.s,vertical=u*beam.s-h*beam.c;
         const d=forward>0?sqrt(v*v+vertical*vertical)/forward:1e6;
         key*=clamp((beam.radius-d)/beam.fade+.5);
         if(beam.flag!=null)key*=clamp((beam.flag-v/max(.001,forward))/beam.edge+.5);
       }
       const A=nx[p],B=ny[p],E=nz[p];
       let cosine=A*lx+B*ly+E*lz;
       let diffuse=softness>0&&abs(cosine)<softness?(cosine+softness)**2/(4*softness):max(0,cosine);
       const materialAt=material[p],metal=materialAt[4];
       const j=p*4;
       let natural=albedo[p],fill=s.fill*(.79+.18*B+.22*A);
       if(s.card)fill+=s.card*max(0,A*.88+B*.12-E*.46);
       let rim=s.rim*max(0,A*Rx+B*Ry+E*Rz)**2;
       // Soft elliptical contact and thrown shadows on the mat are approximations.
       if(!groupId[p]){
         if(B===1){
           const gx=X*lx+(Z-1100)*lz,gy=X*lz-(Z-1100)*lx;
           const spread=1+softness*2;
           const cast=((gx+78)/(113*spread))**2+(gy/(35*spread))**2;
           const contact=min(s.motion?10:(X/121)**2+((Z-1100)/66)**2,((X+180)/61)**2+((Z-770)/59)**2,((X-273)/77)**2+((Z-1630)/72)**2);
           natural*=1-.77*clamp(1.25-contact);
           if(shade)key*=1-shade(X,Z);
           else if(!s.motion)key*=1-.78*clamp((1.1-cast)/(.09+softness*1.6));
           rim=0;
         }else{
           natural*=s.wall;
           key*=.6;
           rim=.22*s.rim;
         }
       }else{
         natural*=.55+.45*clamp(Y/53);
       }
       const mag=1/sqrt(1+u*u+v*v);
       const hx=lx+vx*mag,hy=ly+vy*mag,hz=lz+vz*mag;
       const spec=max(0,(A*hx+B*hy+E*hz)/sqrt(hx*hx+hy*hy+hz*hz+1e-10));
       const power=82/(1+softness*13);
       const gloss=spec>.45&&cosine>0?spec**power*materialAt[3]*key*(1+metal)*1.6*s.reflection:0;
       const keyLevel=natural*key*diffuse,ambient=natural*fill,edge=natural*rim;
       rgba[j]=materialAt[0]*(keyLevel*kr+ambient*fr+edge*.43)+gloss*kr*(1-metal+metal*materialAt[0]);
       rgba[j+1]=materialAt[1]*(keyLevel*kg+ambient*fg+edge*.79)+gloss*kg*(1-metal+metal*materialAt[1]);
       rgba[j+2]=materialAt[2]*(keyLevel*kb+ambient*fb+edge)+gloss*kb*(1-metal+metal*materialAt[2]);
       rgba[j+3]=1;
     }
   }
   return rgba;
 }
 const tinyCache=(limit)=>{
   const map=new Map();
   return (key,make)=>{
     const hit=map.get(key);
     if(hit){map.delete(key);map.set(key,hit);return hit}
     const result=make();
     if(map.size>=limit)map.delete(map.keys().next().value);
     map.set(key,result);return result;
   }
 };
 const geometry=tinyCache(2),light=tinyCache(2),shadows=tinyCache(3);
 function draw(s){
   const pose=[s.sensor,s.f,s.imageDistance,s.distance,s.height,s.target,s.side,s.yaw,s.tilt,s.shiftX,s.shiftY].join();
   const key=pose+'|'+[s.angle,s.elevation,s.key,s.fill,s.keyColor,s.fillColor,s.softness,s.rim,s.wall,s.lightDistance,s.reflection,s.motion,s.cast,JSON.stringify(s.beam),s.card].join();
   return light(key,()=>{
     const [back,ship]=geometry(pose,()=>[raster(s,false),raster(s,true)]);
     const base=illuminate(back,s),subject=illuminate(ship,s);
     return {base,subject,back,ship,key};
   });
 }
 window.workshop={width,height,lights,project,draw,tinyCache,clamp,rad,unit,keyVector};
})();
