/* Original schematics. Each pair shares coordinates so comparisons stay aligned. */
function diagram(id,after) {
 const ink='#133438', green='#17685f', sky='#ffe3ba', gold='#ffbd48', light='#fff5db'
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
 const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
 const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
 const line=(d,color,w=3,dash='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash||'none'}"/>`
 const label=(x,y,t,c=ink,size=21)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="Segoe UI,Arial,sans-serif" font-weight="600" font-size="${size}">${t}</text>`
 let art
 switch(id){
 case 'sound':
   art=rect(0,0,600,405,sky)+rect(94,88,83,115,ink,6)+dot(135,163,26,green)+dot(135,163,12,gold)+dot(135,113,8,gold)+rect(287,51,26,176,'#ac5032')
   art+=dot(468,122,33,ink)+path('M413 205Q414 161 468 161T523 205Z',ink)+many(3,i=>line('M'+(194+i*24)+' 111q25 29 0 58',green,5)+line('M'+(345+i*22)+' 111q25 29 0 58',after?'#bcad89':green,5))
   art+=[76,60,65,56,48,42,38,33,29,25].map((h,i)=>{const a=after?h/(1+(i/3)**2):h;return rect(75+i*46,329-a,34,a,green,3)}).join('')+label(123,364,'Bass')+label(478,364,'Treble')
   break
 case 'time':
   art=rect(0,0,600,405,ink)
   art+=[12,13,11,14,13,15,12,after?16:32,14,13,11,14,11,15,12,14].map((h,i)=>rect(47+i*32,330-h*8,23,h*8,h>16.67?'#ff7850':'#72d4b8',3)).join('')
   art+=line('M38 196.64H561',gold,3,'6 7')+label(129,180,'16.67 ms',gold)+label(282,after?162:58,after?'16 ms':'32 ms',light)+label(300,370,'Consecutive frames →',light)
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 405">${art}</svg>`
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
