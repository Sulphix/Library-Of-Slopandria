// Original two-part explanatory illustrations, all drawn on a 160 × 112 grid.
const pictures = (()=>{
 const ink='#143435',teal='#147368',mint='#84ccae',rust='#ba4826',orange='#f08045',sand='#f8c572',ivory='#fff9e6'
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const group=(s,content)=>'<g transform="'+s+'">'+content+'</g>'
 const circle=(x,y,r,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const box=(x,y,w,h,c=ink,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const shape=(d,c=ink)=>'<path d="'+d+'" fill="'+c+'"/>'
 const line=(d,c=ink,w=4)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
 const ring=(x,y,r,c=ink,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
 const rays=(x,y,start=25,end=34,c=rust)=>many(12,i=>group('rotate('+i*30+' '+x+' '+y+')',line('M'+x+' '+(y-start)+'V'+(y-end),c,3)))
 const ground=shape('M18 88 Q80 79 142 88 Q80 98 18 88', '#173b381c')
 const orb=ground+circle(80,54,34,'url(#sphere)')+circle(69,40,5,ivory)
 const peak=shape('M5 93L52 28 98 93Z',teal)+shape('M49 93L100 15 155 93Z',ink)+shape('M81 44L100 15 121 45 102 37 96 45 90 38Z',ivory)
 const fir=box(76,67,8,31,ink)+shape('M80 10L50 57H62L40 82H120L98 57H110Z',teal)+shape('M80 10V82H120L98 57H110Z',ink)
 const grid=(c=teal)=>many(6,i=>line('M'+(25+i*22)+' 15v82',c,2))+many(5,i=>line('M25 '+(15+20.5*i)+'h110',c,2))
 const block=shape('M80 9L133 34V81L80 105 27 81V34Z',ink)+shape('M27 34L80 9 133 34 80 59Z',mint)+shape('M27 34L80 59V105L27 81Z',teal)
 const clouds=circle(58,55,18,teal)+circle(80,45,28,teal)+circle(105,54,19,teal)+box(58,48,47,25,teal)
 const waterline=(y,c)=>line('M14 '+y+'q11 -11 22 0t22 0t22 0t22 0t22 0t22 0',c,5)
 const swatch=box(29,15,102,82,teal,7)
 const frame=box(17,15,126,82,ink,6)+box(22,20,116,72,ivory,3)
 const star=shape('M80 9Q85 51 126 55Q85 60 80 103Q75 60 34 55Q75 51 80 9Z',rust)
 const aim=ring(80,56,30,ink)+ring(80,56,16,teal)+circle(80,56,6,rust)+line('M80 15v18M80 79v18M39 56h18M103 56h18')
 const pose=(d,x=80,y=22)=>line(d,teal,9)+circle(x,y,11,ink)
 const figure=pose('M53 51L80 38 107 51M80 38V66L60 96M80 66L100 96')
 const squares=(n,fn)=>many(n,i=>fn(i%8,Math.floor(i/8),i))
 const screen=frame+box(74,94,12,8)+box(56,101,48,4)
 const bulb=circle(80,47,29,sand)+line('M68 73L62 65A27 27 0 1 1 98 65L92 73V80H68Z')+line('M70 87H90M74 94H86M80 78V56L71 47M80 56L89 47')
 const arc=line('M23 91Q78 -50 137 91',teal,4)
 const stroke=shape('M30 78Q12 56 41 45L107 18Q145 21 128 49L53 90Z',teal)
 const pictures={
 sun:circle(80,56,26,orange)+rays(80,56,33,44),
 moon:circle(80,56,42,ink)+circle(73,51,27,sand)+circle(86,41,26,ink)+circle(98,66,2,ivory)+circle(105,49,2,ivory),
 sky:circle(99,37,22,orange)+shape('M9 85Q80 -34 151 85Z','#498c902b')+shape('M9 85L57 52 77 68 122 42 151 85Z',teal),
 lamp:bulb,bulbs:many(3,i=>group('translate('+(i*44+1)+' '+(i===1?4:35)+') scale(.44)',bulb+rays(80,47,35,43))),
 spot:shape('M68 28L92 28 132 93H28Z',sand)+box(63,11,34,21,ink,5)+line('M23 93H137'),
 beam:many(4,i=>group('translate('+26*i+' 0)',line('M60 21L21 88M22 69L21 88 38 81',rust,4))),
 window:box(39,12,82,88,ink,3)+box(46,19,68,74,sand)+line('M80 15V96M42 54H118',ink,6)+line('M28 99H132',teal,6),
 glow:circle(80,56,55,'url(#glow)')+circle(80,56,18,ivory),
 bounce:line('M22 19V93H139',teal,9)+line('M98 16L29 54 88 87 132 40M114 43L132 40 132 57',rust,4)+circle(29,54,6,orange)+circle(88,87,6,orange),
 rays:rays(80,56,14,46)+circle(80,56,10,sand),
 probe:ring(80,56,41,teal,2)+rays(80,56,13,35,teal)+circle(80,56,9,rust),
 grid:box(69,35.5,22,20.5,sand)+grid(),
 volume:block+line('M53 22L106 47V93M53 93V47L106 22M27 57L80 82 133 57',ivory,2),
 cube:block,
 mirror:box(24,7,112,98,ink,6)+shape('M47 48L78 15 113 48Z',sand)+shape('M47 63L78 96 113 63Z',mint)+line('M17 55H143',ivory,4),
 rough:line('M11 80l11 -7 12 9 16 -14 15 12 14 -9 14 12 14 -9 12 7 11 -9 16 6',ink,5)+line('M47 17L78 71 131 26M78 71L86 13M78 71L26 40',rust,3),
 ball:orb,
 shade:shape('M37 87L96 71 143 84 89 98Z',ink)+circle(52,59,31,'url(#sphere)'),
 soft:'<g filter="url(#blur)">'+shape('M37 87L96 71 143 84 89 98Z',teal)+'</g>'+circle(52,59,31,'url(#sphere)'),
 corner:shape('M27 13L84 31V99L27 79Z',teal)+shape('M84 31L133 13V79L84 99Z',mint),
 ao:shape('M27 13L84 31V99L27 79Z',teal)+shape('M84 31L133 13V79L84 99Z',mint)+'<g filter="url(#blur)">'+line('M84 34V94',ink,11)+'</g>',
 wall:many(4,i=>many(3,j=>box(19+j*39+(i%2)*9,16+i*20,36,17,i%2?rust:orange,2))),
 leak:box(24,20,112,74,ink)+shape('M79 41L84 41 114 94H47Z',sand)+box(78,20,7,30,ivory),
 tree:ground+fir,city:many(5,i=>{const h=[42,58,87,34,67][i];return box(13+i*27,97-h,25,h,i%2?teal:ink)+many(Math.floor(h/14),k=>box(18+i*27,103-h+k*14,14,5,sand))}),
 camera:box(24,32,112,62,ink,9)+box(58,20,45,20,ink,5)+circle(80,63,26,ivory)+circle(80,63,20,teal)+circle(73,56,6,mint)+box(34,40,12,6,orange),
 screen:screen+group('translate(29 16) scale(.64)',peak),
 pixels:squares(48,(x,y)=>box(20+x*15,11+y*15,14,14,[mint,teal,ink,sand][(x+y*3)%4])),
 noise:squares(48,(x,y)=>box(20+x*15,11+y*15,15,15,[ink,teal,mint,ivory,orange][Math.floor(Math.abs(Math.cos(x*58+y*11))*99)%5])),
 clean:frame+group('translate(29 16) scale(.64)',peak),
 dots:many(26,i=>circle(23+(i*47)%120,15+(i*31)%82,i%3+2,i%5?teal:rust)),
 focus:orb+line('M43 32V17H58M101 17H117V32M43 80V95H58M101 95H117V80',rust,4),
 blur:'<g filter="url(#blur)">'+orb+'</g>',
 chart:many(7,i=>{const h=[32,43,33,81,39,26,35][i];return box(15+i*19,95-h,14,h,i===3?rust:teal,2)})+line('M12 43H148',ink,2),
 time:ring(80,57,38,ink,6)+line('M80 30V57L101 68',rust,6)+circle(80,57,5,ink),
 stack:many(3,i=>shape('M20 '+(72-i*19)+'l60 -23 60 23 -60 24Z',[ink,teal,mint][i])),
 cache:many(3,i=>box(35,15+29*i,90,25,i===0?teal:ink,5)+circle(48,27+29*i,4,sand)+box(86,25+29*i,30,4,ivory)),
 arrow:line('M24 56H135M104 27L135 56 104 85',teal,9),
 split:line('M19 56H59L87 25H135M59 56L87 87H135M122 12L135 25 122 38M122 74L135 87 122 100',teal,5),
 mask:box(31,13,98,86,ink,6)+circle(80,56,33,ivory),
 eye:shape('M13 56Q80 -15 147 56Q80 127 13 56',ivory)+line('M13 56Q80 -15 147 56Q80 127 13 56')+circle(80,56,26,teal)+circle(80,56,14,ink)+circle(74,49,6,ivory),
 chip:many(6,i=>line('M'+(55+i*10)+' 12v88M36 '+(31+i*10)+'h88',ink,4))+box(44,20,72,72,teal,6)+box(57,33,46,46,ink,4),
 map:shape('M17 24L61 10 101 26 143 11V86L101 101 61 85 17 100Z',mint)+shape('M61 10L101 26V101L61 85Z',teal)+line('M30 78Q54 30 85 60T127 33',ivory)+circle(127,33,7,rust),
 mesh:block+line('M27 34L80 105 133 34M27 81L80 59 133 81M80 59V9M53 22L106 47V93M53 93V47L106 22',ivory,2),
 zoom:ring(67,44,31,teal,7)+line('M90 67L123 98',ink,10)+line('M54 44H80M67 31V57',rust,4),
 colors:many(5,i=>box(18+25*i,20,25,72,[rust,orange,sand,mint,teal][i],3)),
 waves:waterline(34,teal)+waterline(58,ink)+waterline(82,teal),
 glass:shape('M47 16H113L101 95H59Z',mint)+line('M24 28L64 54 98 61 141 88',rust)+line('M57 25L63 65',ivory),
 frame,frames:many(3,i=>group('translate('+(i*21+2)+' '+(28-i*11)+') scale(.69)',frame+circle(52+26*i,56,17,orange))),
 target:aim,
 depth:many(4,i=>box(22+i*33,12+i*9,22,88-i*18,[ink,teal,mint,sand][i],2)),
 normal:line('M21 88L58 65 93 86 137 71',ink,6)+line('M39 77L17 39M74 74L95 30M112 79L99 41',rust)+circle(17,39,4,rust)+circle(95,30,4,rust)+circle(99,41,4,rust),
 cloud:clouds,
 stone:ground+shape('M20 75L38 35 85 16 127 36 142 83 92 94 40 90Z',teal)+shape('M38 35L85 16 127 36 77 48Z',mint)+shape('M77 48L127 36 142 83 92 94Z',ink),
 tiles:many(12,i=>box(23+i%4*29,13+Math.floor(i/4)*29,26,26,i%2?teal:mint,3)),
 wood:box(20,19,120,74,orange,5)+many(6,i=>line('M24 '+(28+11*i)+'q24 -10 46 0t66 1',rust,2)),
 grass:ground+many(17,i=>shape('M'+(22+i*7)+' 90q-1 -28 '+(12*Math.cos(i*13))+' '+(-35-i*37%43)+'l8 '+(35+i*37%43)+'Z',i%3?teal:ink)),
 mountain:peak,
 fog:'<g opacity=".45">'+peak+'</g>'+many(4,i=>box(14+i%2*14,47+i*12,113,6,ivory,3)),
 water:shape('M11 45H149V97H11Z',mint)+waterline(43,teal)+line('M28 66H79M88 79H132',ivory,5),
 rain:group('translate(8 -8) scale(.9)',clouds)+many(5,i=>line('M'+(45+18*i)+' 67l-9 22',teal,4)),
 snow:group('translate(8 -8) scale(.9)',clouds)+many(4,i=>group('translate('+(44+24*i)+' '+(74+i%2*15)+')',line('M-6 0H6M0 -6V6M-4 -4L4 4M-4 4L4 -4',teal,2))),
 wind:line('M19 54H118a17 17 0 1 0 -18 -18M36 36H66a10 10 0 1 0 -10 -10M43 72H93a12 12 0 1 1 -12 12',teal,6),
 leaves:shape('M43 86Q23 19 124 12Q135 98 43 86Z',teal)+line('M30 100L105 33M59 74V46M79 55L106 54',ink,4),
 texture:swatch+many(83,i=>circle(33+i*29%94,20+i*37%72,1+i%3,i%2?mint:ink)),
 metal:ground+circle(80,54,38,'url(#chrome)'),
 bevel:shape('M30 94V36L52 14H131V94Z',teal)+shape('M30 36L52 14H131V36Z',mint)+line('M30 36L52 14H131',rust,4),
 paint:stroke+circle(34,30,7,rust)+circle(113,81,10,sand),
 brush:stroke+line('M136 17L91 53',ink,14)+shape('M87 46Q64 41 61 74Q98 77 97 55Z',orange),
 path:shape('M12 100L48 15H112L148 100Z',teal)+line('M80 17Q129 45 67 57T73 100',sand,10),
 pattern:swatch+many(12,i=>group('translate('+(43+i%4*25)+' '+(29+Math.floor(i/4)*27)+')',shape('M0 -9L8 0 0 9 -8 0Z',mint))),
 patch:swatch+shape('M29 33Q59 7 76 41T131 40V86Q65 67 65 93H29Z',sand),
 wear:swatch+line('M38 18H73M32 29V57M127 58V90H103M45 77L58 65M57 76L69 63',sand,4),
 foam:shape('M11 44H149V97H11Z',teal)+many(19,i=>circle(18+i*7,48+9*Math.sin(.53*i),4+i%6,ivory))+waterline(58,mint),
 ripple:group('translate(0 32) scale(1 .5)',ring(80,56,60,teal)+ring(80,56,39,teal)+ring(80,56,18,teal))+circle(80,27,6,rust),
 pose:figure,rig:figure+[[53,51],[80,38],[107,51],[80,66],[60,96],[100,96]].map(([x,y])=>circle(x,y,5,rust)+circle(x,y,2,ivory)).join(''),
 walk:pose('M54 61L82 39 105 53M82 39L78 65 53 94M78 65L102 77 110 94',86),
 run:pose('M34 59L62 36 93 41 103 59 128 39M93 41L67 66 40 82 20 73M67 66L106 66 91 96',109,25),
 face:circle(80,55,42,teal)+circle(65,46,5,ivory)+circle(95,46,5,ivory)+line('M58 67Q80 89 102 67',ivory),
 hair:circle(80,59,33,orange)+shape('M33 87Q3 0 79 15Q152 3 133 95L114 83Q117 30 88 37Q64 58 44 60L52 103Z',ink)+line('M57 24Q23 30 34 71M93 24Q131 27 126 78',teal,4),
 cloth:shape('M23 17H137L126 89Q106 112 86 91T47 87Z',teal)+line('M41 21Q59 109 73 21M73 21Q91 157 119 21',mint),
 foot:shape('M43 16H91V57L125 69Q141 76 132 91H38Z',ink)+line('M37 92H135',rust,7)+line('M76 37H93M76 48H93M76 59H93',ivory),
 hand:box(52,42,66,54,teal,21)+many(4,i=>box(52+17*i,11+Math.abs(1-i)*7,15,57,teal,8))+line('M63 77L34 50',teal,15),
 blend:circle(60,56,39,orange)+'<g opacity=".75">'+circle(100,56,39,teal)+'</g>',
 curve:line('M23 13V93H139',ink,3)+line('M23 93C108 93 49 18 139 18',teal,6),
 steps:shape('M20 91V68H59V45H98V22H139V91Z',teal),
 car:shape('M15 80V52L41 48 58 23H104L124 48 146 55V80Z',teal)+shape('M52 48L64 30H99L113 48Z',mint)+circle(45,81,14)+circle(117,81,14)+circle(45,81,6,sand)+circle(117,81,6,sand),
 smoke:many(5,i=>'<g opacity=".48">'+circle(80+Math.sin(i*2)*16,86-i*16,13+i*3,teal)+'</g>'),
 fire:shape('M81 101Q21 92 53 33Q65 56 65 48Q84 25 74 9Q105 25 102 56L115 40Q144 95 81 101Z',rust)+shape('M80 99Q56 90 83 54Q104 95 80 99Z',sand),
 impact:star+rays(80,56,31,42,ink),
 break:shape('M21 19H68L83 52 59 61 73 93H21Z',teal)+shape('M82 19H137V93H88L74 67 98 58Z',ink),
 particles:many(31,i=>circle(80+Math.cos(i*71)*(7+i*1.6),56+Math.sin(i*71)*(8+i*1.21),6-i*.14,i%3?rust:teal)),
 lens:circle(80,56,46)+circle(80,56,36,teal)+circle(80,56,28,mint)+circle(80,56,21)+circle(70,46,8,ivory),
 film:frame+many(7,i=>box(26+i*16,18,9,7,sand)+box(26+i*16,87,9,7,sand))+box(25,27,110,58,teal)+circle(80,56,20,sand),
 spark:star+group('translate(87 -1) scale(.46)',star)+group('translate(5 42) scale(.42)',star),
 jagged:line('M22 88H46V72H70V56H94V40H118V24H142',teal,8),
 smooth:line('M22 88L142 24',teal,8),
 jump:arc+circle(27,85,9,rust)+circle(132,81,9,rust),
 note:line('M61 79V31L116 19V68',ink,8)+circle(49,79,14,teal)+circle(104,68,14,teal),
 sound:shape('M23 40H45L70 20V93L45 72H23Z',teal)+many(3,i=>line('M'+(86+15*i)+' '+(40-9*i)+'q'+(16+i*7)+' '+(16+i*9)+' 0 '+(32+i*18),ink,4)),
 wave:many(17,i=>{const h=5+32*Math.abs(Math.sin(i*.72));return box(13+i*8,56-h,5,h*2,i%5?teal:rust,2)}),
 ears:circle(80,54,36,teal)+line('M36 56A44 44 0 0 1 124 56',ink,7)+box(27,46,19,34,ink,6)+box(114,46,19,34,ink,6),
 button:circle(80,61,39,ink)+circle(80,53,38,orange)+line('M65 38L95 68M95 38L65 68',ivory,7),
 house:box(37,47,86,48,teal)+shape('M17 49L80 8 143 49Z',ink)+box(68,62,24,33,sand),
 flag:line('M51 98V12',ink,6)+shape('M54 15H130L110 36 130 56H54Z',rust)
 }
 return pictures
})()

function pictureURI(key){
 const g=(id,colors,radial=false)=>{
   const tag=radial?'radialGradient':'linearGradient'
   return '<'+tag+' id="'+id+'" '+(radial?'cx=".5" cy=".5"':'x2="0" y2="1"')+'>'+colors.map(([p,c])=>'<stop offset="'+p+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>'
 }
 const defs=g('chrome',[[0,'#42636d'],[.36,'#efffff'],[.47,'#586e72'],[.49,'#122c31'],[.52,'#fffada'],[.75,'#bf643b'],[1,'#482011']])+g('glow',[[0,'#ffb225'],[1,'#ffb22500']],true)+g('sphere',[[0,'#ffd182'],[.58,'#e76832'],[1,'#793929']])+'<filter id="blur"><feGaussianBlur stdDeviation="6"/></filter>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="112" viewBox="0 0 160 112"><defs>'+defs+'</defs>'+pictures[key]+'</svg>')
}
