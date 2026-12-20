// Simplified print production proofs. The dimensions are model inputs, never
// automatic tolerances for a particular paper, device or binding machine.
(() => {
  'use strict';
  const g=window.guide;
  const {chapter,sources,pick,guides,ink,teal,rust,red,tint,gold,paper,white,
    label,line,path,rect,dot,group,box,sheet}=g.sheets;
  const print='https://helpx.adobe.com/indesign/desktop/print/';
  const booklet=print+'print-booklets/';
  sources({
    booklet:['Adobe · Imposition and printer spreads',booklet+'impose-documents-for-booklet-printing.html'],
    signature:['Adobe · Four-page sheets and larger signatures',booklet+'booklet-types.html'],
    creep:['Adobe · Booklet creep and signed adjustments',booklet+'adjust-creep-settings-in-booklets.html'],
    foldLetter:['Pittsburg State University · Three-panel template (PDF)','https://www.pittstate.edu/office/gorilla-graphics/_files/documents/trifold_brochure_8.5x11_template.pdf#page=1'],
    accordion:['Columbia Print · Tri-folds and Z-folds','https://print.columbia.edu/content/frequently-asked-questions'],
    foldGuide:['Ball State University · Folds and panels (PDF)','https://www.bsu.edu/-/media/www/departmentalcontent/printing-services/pdfs/print-shop/tip-sheets/tipsheet---folds-and-panels.pdf?hash=24E727E05015646C2E406C6A143897367FC00912&sc_lang=en#page=1'],
    slug:['Adobe · Mark offset and slug areas',print+'page-set-up-and-printer-marks/print-bleed-and-slug-areas.html'],
    boxes:['Adobe · Acrobat page boundaries','https://helpx.adobe.com/acrobat/desktop/edit-documents/organize-pages/crop-pages.html'],
    tiles:['Adobe · Tile oversized documents','https://helpx.adobe.com/sg/indesign/desktop/print/print-production-and-file-creation/print-oversized-documents.html'],
    sampling:['Adobe · Resizing and resampling','https://helpx.adobe.com/photoshop/desktop/crop-resize-transform/resize-adjust-resolution/image-size-resolution-and-resampling.html'],
    effective:['Adobe · Effective image resolution','https://helpx.adobe.com/indesign/desktop/troubleshoot/file-and-output-issues/pixelated-graphics.html'],
    pressGain:['Adobe · Dot gain and prepress terms (PDF)','https://www.adobe.com/studio/print/pdf/prepress_terms.pdf#page=1'],
    moire:['University of Arizona · Moiré fringes from gratings (PDF)','https://wp.optics.arizona.edu/jcwyant/wp-content/uploads/sites/13/2016/08/04-BASIC_INTERFEROMETRY_AND_OPTICAL_TESTING.PPTX.pdf#page=33'],
    digitalDots:['PrintWiki · Stochastic screening','https://printwiki.org/Stochastic_Screening'],
    fmExample:['Kodak · Stochastic screening controls','https://workflowhelp.kodak.com/display/PRIN110/Setting%2Bup%2BStaccato%2Bscreens']
  });
  const decimal=x=>+x.toFixed(2);
  const position=(n,layer)=>[0,1,n-1][layer];
  // Front and back are shown as separate upright views. The opposite side
  // is seen by turning the sheet sideways. Page 1 is at front right.
  function imposed(n,index,back){
    const first=index*2+1,last=4*n-index*2;
    return back?[first+1,last-1]:[last,first];
  }
  function bookletSpread(item,[n,layer,back]){
    const i=position(n,layer),pair=imposed(n,i,back);
    let art=rect(72,113,656,306,white)+line(400,110,400,422,rust,2,'8 5');
    for(let j=0;j<2;j++){
      const x=236+328*j;
      art+=label(x,169,22,j?'RIGHT':'LEFT',teal,680,'middle')+
        label(x,342,153,pair[j],j?rust:ink,740,'middle')+
        label(x,391,21,back?'Reverse':'Front',ink,550,'middle');
    }
    const w=670/n;
    for(let k=0;k<n;k++){
      art+=rect(65+k*w,446,w-5,36,i===k?teal:white)+label(65+(k+.5)*w-2,472,21,k+1,i===k?white:ink,620,'middle');
    }
    return sheet(item,art,'Sheet  '+(i+1)+' of '+n,'Pages  '+pair.join(' + ')+' = '+(4*n+1),
      'Nested sheets for '+4*n+' pages. The '+(back?'reverse':'front')+' of sheet '+(i+1)+' carries pages '+pair.join(' and ')+'.');
  }
  function pad(length,capacity,cover){
    const padding=(capacity-length%capacity)%capacity;
    const ids=Array.from({length},(_,i)=>i+1);
    ids.splice(length-Number(cover),0,...Array(padding).fill(null));
    return ids;
  }
  function signatures(item,[n,k,cover]){
    const per=[4,8,12,16][k],ids=pad(n,per,cover);
    let art=label(54,128,22,per+' pages per signature  ·  reading order',teal,640);
    const cols=8;
    ids.forEach((value,i)=>{
      const x=55+(i%cols)*87,y=161+Math.floor(i/cols)*83;
      const color=Math.floor(i/per)%2?teal:ink;
      art+=rect(x,y,75,67,value===null?white:color)+
        label(x+37,y+43,25,value===null?'—':value,value===null?rust:white,640,'middle');
      if(i%per===0)art+=line(x,y-5,x+75,y-5,red,5);
    });
    const blanks=ids.length-n;
    return sheet(item,art,ids.length/per+' signatures  ·  '+ids.length+' slots',blanks+' blank',
      n+' numbered pages and '+blanks+' blanks. The first page in each fixed-size section carries a red bar.');
  }
  function creepShift(total,n,i){
    return total<0?total*i/(2*(n-1)):total*(n-1-i)/(2*(n-1));
  }
  function creep(item,[n,total,layer]){
    const selected=position(n,layer),row=374/n,h=Math.min(40,row-7);
    let art=label(117,121,19,'SHEET',teal,700,'middle')+label(410,121,19,'SPINE',rust,700,'middle')+
      label(689,121,19,'EACH PAGE',teal,700,'middle');
    for(let i=0;i<n;i++){
      const y=141+(i+.5)*(350/n),change=creepShift(total,n,i),c=selected===i?rust:teal;
      art+=rect(169,y-h/2,482,h,white)+label(116,y+7,20,i+1,c,650,'middle')+
        label(699,y+7,20,(change>0?'+':'')+decimal(change),c,650,'middle');
      for(const sign of [-1,1]){
        const x=sign===1?476:208;
        art+=rect(x+change*3*sign,y-h*.33,136,h*.66,c)+box(x,y-h*.34,136,h*.68,red,'4 4');
      }
      if(i===selected)art+=box(165,y-h/2-2,490,h+4,rust,'');
    }
    art+=line(410,134,410,492,rust,2,'6 4');
    const chosen=decimal(creepShift(total,n,selected));
    return sheet(item,art,'Sheet  '+(selected+1)+'  ·  '+total+' pt total',chosen+' pt per page',
      'Each horizontal strip is a sheet. The dashed boxes show original content. On sheet '+(selected+1)+' the signed offset is '+chosen+' points per page.');
  }

  chapter({
    group:'Booklet production',question:'Which two pages belong on the same sheet?',
    refs:'booklet signature creep',
    note:'One two-sided sheet folded in half supplies four pages. The saddle-stitch proof nests sheets, counting from the outside. The separate signature exercise pads to a requested multiple in reading order. Adobe’s creep example distributes a signed total over the intervals between sheets and halves the resulting shift for each page. The dashes show original placement. These are printer settings to agree with the bindery.',
    experiment:'In a four-sheet booklet find pages 16 and 1 on the front and 2 and 15 on the back of sheet one. In the creep model set four sheets and −24 pt. Read the innermost correction of −12 pt per page.',
    lessons:[
      ['printer-spreads','Saddle-stitch imposition',[['Sheets',3,10,4],pick('Sheet depth',['Outermost','Second','Innermost']),pick('Side',['Front','Reverse'])],
       'Folding nested sheets puts widely separated page numbers together on the press. The first page shares the outside with the last.',
       'Choose the outside of four sheets and flip to the reverse. The two numbers on each spread add to 17.',
       'This example assumes a left-bound booklet, upright views of both sides and no separate cover. Printer duplex settings can rotate the reverse.',
       'Preview a two-up saddle-stitch imposition separately from the reader file. Keep the source in normal page order.',
       'Check that every page appears once across front and back sheets. Fold a numbered mockup and read through it.',bookletSpread],
      ['signature-padding','Signature padding',[['Content pages',5,24,14],pick('Pages per signature',['4','8','12','16'],1),pick('Place blanks',['After content','Before last page'],1)],
       'A fixed-size signature needs all of its page slots, even when the article ends early. Blank placement can determine which artwork lands on the back.',
       'The white cells are blanks. A red bar marks each signature start. Move the blanks and locate the last numbered page.',
       'A bindery may mix signature sizes or print covers separately. This model assumes equal groups and numbers the content alone.',
       'Plan equal-size signatures and locate any necessary blanks deliberately. Preserve the content sequence and approved cover positions.',
       'Verify total slots divide evenly by the agreed size. Count each content page once, then inspect blank locations and the last cover.',signatures],
      ['booklet-creep','Booklet creep compensation',[['Sheets',3,9,4],['Total adjustment',-36,36,-24,2,' pt'],pick('Inspect sheet',['Outermost','Second','Innermost'],2)],
       'Nested paper can push the inner leaves outward. A gradual content shift can keep their outside margins closer after trimming.',
       'With a negative adjustment the cover stays fixed. Follow the colored bars toward the spine and compare the selected row to the dashes.',
       'The bar movement is magnified. The sign follows InDesign and the value is illustrative. A binding test determines what your stock needs.',
       'Preview the bindery’s measured creep compensation per sheet. Preserve page order and the approved reference spread.',
       'Check the stationary sheet, sign and per-page movement on both halves. Compare a folded and trimmed proof with the intended margins.',creep]
    ],
    pairs:[['printer-spreads','signature-padding','Reading slots or printed pairs?','Count the slots, then locate the outer pair on a folded sheet.']]
  });

  function folds(item,[kind,wide,tuck]){
    const drop=kind===0?tuck:0,regular=(wide+drop)/3;
    const widths=[regular-drop,regular,regular],w=680/wide,names=kind===0?['Tuck','Back','Front']:['Left','Middle','Right'];
    let art='',edge=60;
    widths.forEach((value,i)=>{
      const ux=value*w;
      art+=rect(edge,132,ux,219,[tint,white,teal][i])+
        label(edge+ux/2,207,30,names[i],i===2?white:ink,700,'middle')+
        label(edge+ux/2,261,23,decimal(value)+' mm',i===2?white:ink,560,'middle')+
        (i?line(edge,104,edge,370,rust,2.4,'6 5'):'');
      edge+=ux;
    });
    const outline=kind===0?'M485 400 H281 Q246 400 246 429 Q246 458 281 458 H530 Q557 458 557 442 Q557 425 530 425 H300':
      'M215 396 H530 Q570 396 570 414 Q570 430 530 430 H265 Q226 430 226 448 Q226 467 265 467 H600';
    art+=path(outline,'none',ink,7,'stroke-linecap="round"')+label(60,431,21,'Edge view',teal,630);
    return sheet(item,art,'Flat width  '+wide+' mm',kind===0?'Tuck reduced by '+drop+' mm':'Equal panels',
      'A three-panel '+(kind===0?'roll fold with a shorter tuck panel':'accordion fold with equal panels')+'. The edge view shows the fold directions.');
  }
  function pageBoxes(item,[mode,bleed,inset]){
    const layout=[[75,117,446,358],[132-bleed,169-bleed,332+2*bleed,254+2*bleed],[132,169,332,254],[132+inset,169+inset,332-2*inset,254-2*inset]];
    const colors=[ink,'#236695',teal,rust];
    const names=item.fields[0][7];
    let art=rect(75,117,446,358,white)+rect(...layout[1],tint)+
      dot(301,263,60,red)+path('M132 354L222 278L286 335L388 245L464 334V423H132Z',teal)+
      label(300,387,40,'ECHO BAY',white,790,'middle');
    layout.forEach(([x,y,w,h],i)=>{
      art+=box(x,y,w,h,colors[i],i===mode?'':'6 5');
      if(i===mode)art+=box(x-2,y-2,w+4,h+4,colors[i],'');
      art+=label(550,154+i*86,24,names[i],colors[i],mode===i?800:500)+
        label(550,186+i*86,20,w+' × '+h,ink,520);
    });
    return sheet(item,art,'Selected  ·  '+names[mode],layout[mode].slice(2).join(' × ')+' units',
      'The selected solid outline is the '+names[mode]+'. The inner red box marks a proposed artwork boundary.');
  }
  function trimMarks(item,[offset,bleed,slug]){
    const trim=[172,180,456,254],over=offset<bleed;
    const [x,y,w,h]=trim;
    let art=rect(70,98,660,390,white)+rect(x-bleed,y-bleed,w+2*bleed,h+2*bleed,tint)+
      box(x,y,w,h,teal,'7 4')+label(400,304,65,'ECHO BAY',ink,790,'middle')+
      label(400,360,29,'JULY 18  /  THE PIER',teal,670,'middle');
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=i<0?x:x+w,v=j<0?y:y+h,c=over?rust:ink;
      art+=line(u+i*offset,v,u+i*(offset+22),v,c,3)+line(u,v+j*offset,u,v+j*(offset+22),c,3);
    }
    if(slug)art+=label(401,139,21,'JOB 126  ·  ECHO BAY  ·  PROOF 03',rust,700,'middle');
    return sheet(item,art,'Offset  '+offset+'   ·   Bleed  '+bleed,over?'Marks enter bleed':offset===bleed?'Marks touch bleed':'Marks clear bleed',
      'Crop marks sit '+offset+' units from the trim line. Bleed extends '+bleed+' units beyond it. '+(slug?'A proof label sits above the trim.':''));
  }
  chapter({
    group:'Sheet planning',question:'What is visible before a sheet is folded or cut?',
    refs:'foldLetter accordion foldGuide boxes marks slug',
    note:'Columbia Print describes a Z-fold with equal panels. The Pittsburg State template uses a narrower folded-in flap. This drawing shares the width difference between two equal outer panels. In the PDF example CropBox describes the visible or printable area, TrimBox the finish size, BleedBox the extension and ArtBox an intended content extent. Our box dimensions and colors are illustrative. A slug holds production information outside the design.',
    experiment:'Compare the fold directions in the edge views. Sum the three widths before rounding. In the printer proof increase the mark offset until the crop marks no longer enter the colored bleed band.',
    lessons:[
      ['trifold-panels','Letter and accordion folds',[pick('Fold',['Roll inward','Z-fold']),['Flat sheet width',210,420,297,3,' mm'],['Tuck reduction',0,12,6,1,' mm']],
       'A panel folding inside another can need extra clearance. Opposite-direction accordion folds can use equal panels instead.',
       'Compare the first panel width with the other two. Switch to a Z-fold and trace the change of direction below.',
       'The edge view is schematic. The tuck reduction applies to the roll fold alone. Use the vendor’s panel dimensions for real stock.',
       'Plan the outside panels for the chosen fold, keeping the flat width fixed. Confirm the cover and tuck side with the printer.',
       'Sum the unrounded panel widths, print a full-size dummy and fold it. Check the flap closes cleanly and creases avoid text.',folds],
      ['pdf-boxes','PDF page boxes',[pick('Inspect boundary',['CropBox','BleedBox','TrimBox','ArtBox'],2),['Bleed extension',4,38,22],['Art inset',8,62,32]],
       'A PDF can describe several different page rectangles. Changing which rectangle a viewer uses can hide marks while the finish size stays unchanged.',
       'Switch the solid outline between boxes. Expand the blue box without changing the green trim rectangle.',
       'These are independent example boundaries. A particular PDF delivery standard can restrict which boxes to include or how they relate.',
       'Inspect the intended trim, bleed and crop rectangles before output. Keep document artwork and scaling unchanged.',
       'Read the exported page boxes and dimensions. Confirm the print workflow uses the intended boundary and all edge artwork extends far enough.',pageBoxes],
      ['crop-marks','Crop marks and slug',[['Mark offset',0,32,12],['Bleed extension',3,27,19],pick('Production note',['Hide','Show'],1)],
       'Crop marks indicate the intended cut outside the design. Moving their start beyond the bleed keeps ink from the marks out of the extra image area.',
       'Trace the short lines toward each corner. Compare their offset with the tinted bleed. The job note belongs outside the cut.',
       'An excessive offset can put marks beyond the available sheet. A print provider may request a file without marks.',
       'Place crop marks at the specified offset and keep production notes outside the trim. Preserve finish dimensions and required bleed.',
       'Compare the offset with the bleed and inspect all four corners. Confirm no job note or mark survives inside the finished artwork.',trimMarks]
    ],
    pairs:[['pdf-boxes','crop-marks','Boundary metadata or printed marks?','Compare the trim rectangle with the corner strokes that indicate its edges.']]
  });

  // The first print covers the full printable width. Each subsequent print
  // adds one printable width less the overlap. Clip the last print to the art.
  function tileCount(length,size,overlap){
    return 1+Math.ceil(Math.max(0,length-size)/(size-overlap));
  }
  function tiled(item,[wide,w,overlap]){
    const tall=wide*.6,h=w*1.25,cols=tileCount(wide,w,overlap),rows=tileCount(tall,h,overlap);
    const stepX=w-overlap,stepY=h-overlap,s=614/wide;
    const px=x=>93+s*x,py=y=>112+s*y;
    let art=rect(93,112,614,368.4,white)+
      label(137,232,72,'ECHO BAY',ink,800)+dot(593,341,76,red)+
      path('M93 338L230 272L412 368L494 315L597 379L707 300V480.4H93Z',teal)+
      label(136,440,36,'SUMMER  /  THE PIER',white,720);
    for(let i=1;i<cols;i++){
      const x=px(i*stepX);
      art+=rect(x,112,s*overlap,368.4,gold,'opacity=".58"')+line(x,112,x,480,rust,2,'8 5');
    }
    for(let i=1;i<rows;i++){
      const y=py(i*stepY);
      art+=rect(93,y,614,s*overlap,gold,'opacity=".58"')+line(93,y,707,y,rust,2,'8 5');
    }
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const cx=px(i*stepX+Math.min(i<cols-1?stepX:wide-i*stepX,stepX)/2),cy=py(j*stepY)+24;
      art+=dot(cx,cy,18,ink,white,2)+label(cx,cy+7,19,j*cols+i+1,white,670,'middle');
    }
    const grid=cols+' × '+rows+' tiles';
    return sheet(item,art,wide+' × '+decimal(tall)+' mm',grid+'  ·  '+cols*rows+' sheets',
      'A poster divided over '+cols*rows+' numbered prints. Gold bands repeat '+overlap+' millimeters of the image at each join.');
  }
  function ppi(pixels,inches,used){return pixels*used/(100*inches)}
  function resolution(item,[pixels,inches,used]){
    const density=ppi(pixels,inches,used),n=Math.max(1,Math.round(density/10)),s=344/n;
    let art='';
    // A one-tenth-inch square, sampled at the nearest whole pixel count.
    // Functions of x and y describe the sun, headland and water.
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const x=(i+.5)/n,y=(j+.5)/n;
      const c=y>.80?ink:y>.45+.33*x?teal:(x-.6)**2+(y-.4)**2<.24**2?red:white;
      art+=rect(66+i*s,124+j*s,s+.1,s+.1,c);
    }
    for(let k=1;k<n;k++){
      art+=line(66+k*s,124,66+k*s,468,'#14344155',1.1)+line(66,124+k*s,410,124+k*s,'#14344155',1.1);
    }
    art+=label(451,176,24,'Source pixels used',ink,550)+label(451,221,36,Math.round(pixels*used/100)+' of '+pixels,teal,750)+
      label(451,291,24,'Printed width',ink,550)+label(451,336,36,inches+' in',teal,750)+
      label(451,408,22,'Magnified 0.1 in patch',ink,550)+label(451,448,27,'≈ '+n+' pixels across',rust,700);
    return sheet(item,art,used+'% of source width',decimal(density)+' effective ppi',
      'A magnified raster with approximately '+n+' samples across one tenth of a printed inch. Effective resolution is '+decimal(density)+' pixels per inch.');
  }
  chapter({
    group:'Print scale',question:'Can this image cover the final size at the intended detail?',
    refs:'sampling effective tiles',
    note:'Adobe distinguishes the pixel dimensions of an image from its physical size on paper. Effective pixels per inch equal the source pixels spanning the placed width divided by that width in inches. Here the frame stays fixed while the cropped portion is enlarged to fill it. The patch draws a synthetic shape at the nearest whole sample count. Tiling preserves poster scale and repeats the shared area on adjacent prints.',
    experiment:'Use 1,200 pixels across four inches and then eight. Watch the sample count halve. In the poster proof choose a 600 mm width with 200 mm printable tiles. Move overlap above zero and recount the sheets.',
    lessons:[
      ['effective-ppi','Effective print resolution',[['Source width',300,1200,1200,50,' px'],['Placed width',3,10,8,.5,' in'],['Source width used',50,100,100,10,'%']],
       'The same pixels cover more paper when you enlarge a picture. Cropping and enlarging to fill the original frame leaves even fewer samples per inch.',
       'Compare the stair steps on the diagonal hillside. Double the physical width while keeping the pixel count fixed.',
       'This nearest-sample sketch exaggerates edges. Printer dots per inch, screening and viewing distance affect the printed result. Changing a resolution tag alone adds no detail.',
       'Check effective resolution for each placed image at final size and crop. Keep composition unchanged and flag any asset below the printer’s target.',
       'Divide used pixels by placed inches, compare with the layout preflight value and inspect the critical crop on a full-size proof.',resolution],
      ['poster-tiles','Overlapping poster tiles',[['Poster width',350,680,600,10,' mm'],['Printable width',170,300,200,10,' mm'],['Join overlap',0,50,20,2,' mm']],
       'A large poster can print at full scale across several smaller sheets. Shared strips give you landmarks to line up, but each extra strip reduces the new area a sheet covers.',
       'Count the numbered prints. Gold strips are duplicated. The first tile can use its whole printable area, later ones repeat a strip.',
       'This grid assumes a poster height of 60% of its width and a printable height of 125% of tile width. Check the real printable area after margins and marks.',
       'Tile the poster at final scale with a measured overlap on each internal seam. Preserve the artwork aspect ratio and finish dimensions.',
       'Check the sheet count, shared image detail and assembled dimensions. Print adjoining tiles at actual size and align their landmarks.',tiled]
    ],
    pairs:[['effective-ppi','poster-tiles','Pixels or paper?','Check which change affects detail in a printed inch and which changes how many sheets you need.']]
  });

  function pairedScreens(left,right,leftLabel,rightLabel){
    return rect(55,116,326,326,white)+rect(419,116,326,326,white)+left+right+
      label(218,483,22,leftLabel,ink,640,'middle')+label(582,483,22,rightLabel,teal,640,'middle');
  }
  function dotGrid(n,radius,color,places){
    let out='';
    const pitch=326/n;
    for(let i=0;i<n*n;i++){
      if(!places||places.has(i))out+=dot((i%n+.5)*pitch,(Math.floor(i/n)+.5)*pitch,radius*pitch,color);
    }
    return out;
  }
  const expanded=(nominal,growth)=>nominal*(1+growth/100)**2;
  function gain(item,[nominal,growth,n]){
    const final=expanded(nominal,growth),r=Math.sqrt(nominal/100/Math.PI);
    const body=pairedScreens(group(dotGrid(n,r,ink),55,116),
      group(dotGrid(n,r*(1+growth/100),ink),419,116),nominal+'% nominal',decimal(final)+'% covered');
    return sheet(item,body,'Radius  +'+growth+'%','Gain  +'+decimal(final-nominal)+' points',
      'Two grids of '+n*n+' dots. Increasing each radius by '+growth+' percent changes modeled ink area from '+nominal+' to '+decimal(final)+' percent.');
  }
  function mixedOrder(n,seed){
    // Deterministic shuffle. Identical seed preserves site order when shade changes.
    let x=seed;
    const order=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      const j=Math.floor((i+1)*x/4294967296);
      [order[i],order[j]]=[order[j],order[i]];
    }
    return order;
  }
  function stochastic(item,[percent,n,seed]){
    const area=Math.PI*.43**2,m=n*n,k=Math.round(m*percent/100/area);
    const chosen=new Set(mixedOrder(m,seed).slice(0,k));
    const a=group(dotGrid(n,Math.sqrt(percent/100/Math.PI),ink),55,116);
    const b=group(dotGrid(n,.43,ink,chosen),419,116);
    const body=pairedScreens(a,b,'AM  ·  '+m+' variable dots','FM  ·  '+k+' fixed dots');
    const actual=decimal(100*k*area/m);
    return sheet(item,body,'Target  '+percent+'% area','FM model  '+actual+'%',
      'The first square uses every grid site with a changing dot size. The second uses a shuffled subset of '+k+' equally sized dots.');
  }
  function moirePeriod(pitch,angle){
    return angle===0?Infinity:pitch/(2*Math.sin(angle*Math.PI/360));
  }
  function moireBands(item,[pitch,angle,weight],uid){
    const sample=(id,deg,color)=>{
      const name=uid+'-screen-'+id;
      return '<defs><pattern id="'+name+'" patternUnits="userSpaceOnUse" patternTransform="rotate('+deg+' 400 295)" width="'+pitch+'" height="'+pitch+'">'+
        rect(0,0,pitch*weight/100,pitch,color)+'</pattern></defs>'+rect(52,115,696,359,'url(#'+name+')','opacity=".82"');
    };
    const body=rect(52,115,696,359,white)+sample(1,0,ink)+sample(2,angle,rust);
    const repeat=angle===0?'Coincident lines':'Fringe period  '+decimal(moirePeriod(pitch,angle));
    return sheet(item,body,pitch+' units   ·   '+angle+'° apart',repeat,
      'Two equal-pitch stripe patterns differ in angle by '+angle+' degrees. '+repeat+'.');
  }
  chapter({
    group:'Print screens',question:'Why does a field of separate dots look darker or develop stripes?',
    refs:'pressGain halftone digitalDots fmExample moire',
    note:'Conventional amplitude modulation varies dot area. Frequency modulation can build tone by changing the number of small marks. This FM example shuffles a finite set of sites and rounds the count, unlike a commercial screening system. Circle area scales with radius squared. For two ideal equal-pitch line gratings the broad fringe period is pitch divided by twice the sine of half their angle difference, as in the Arizona optics notes. Display pixels may add their own patterns.',
    experiment:'At 25% nominal coverage, grow radii by 20%. The circles now occupy 36%, a gain of 11 percentage points. For the two stripe layers compare 2°, 5° and 20° at the same pitch.',
    lessons:[
      ['dot-gain','Dot gain and coverage',[['Nominal area',4,46,25,1,'%'],['Radius growth',0,26,20,1,'%'],['Dots across',5,17,9]],
       'A small change at the edge of each printed dot can darken an entire field. Area grows with the square of radius while dot centers stay fixed.',
       'Follow the gaps between dots. Compare percentage growth of the radius with the change in covered area, measured in percentage points.',
       'The circles here never overlap. Actual tone value increase also includes optical effects in the stock. Physical expansion alone cannot predict a press curve.',
       'Estimate coverage change for the same nominal patch before and after modeled dot spread. Keep dot centers, count and patch area fixed.',
       'Compare the area calculation with the drawing. Use measured control patches from the chosen stock and press before compensating production artwork.',gain],
      ['stochastic-screen','AM and FM screening',[['Target area',5,50,28,1,'%'],['Sites across',10,24,17],['Placement seed',1,30,7]],
       'The same midtone can come from more dots or larger dots. The two approaches leave different textures even when their covered areas are close.',
       'Raise the target. Dots on the left grow. On the right new ones appear. Change the seed to move the right-hand dots only.',
       'A shuffled square grid leaves visible structure. Production stochastic screens use more sophisticated spacing and may also vary dot size. Equal area does not guarantee equal printed tone.',
       'Compare an AM halftone with a fixed-dot FM approximation at the same area target. Keep patch size and ink constant.',
       'Calculate actual coverage after rounding the FM count, inspect texture at equal magnification and request a print sample before choosing a screen.',stochastic],
      ['moire-fringes','Moiré interference',[['Line pitch',8,26,14],['Angle difference',0,45,6,1,'°'],['Line width share',15,70,50,5,'%']],
       'Two fine regular patterns can produce much wider visible bands. Small angle differences let the lines drift slowly in and out of alignment.',
       'Find the broad dark stripes crossing the fine lines. Lower the angle toward zero and watch the band spacing increase until the layers coincide.',
       'The equation describes equal-pitch line gratings. Rotated dot lattices, multiple inks, sampling and screen scaling can create other bands.',
       'Reproduce moiré with two stripe layers of the same pitch. Rotate only the second around the shared origin and keep output scale fixed.',
       'Measure broad fringe spacing perpendicular to the bands. Compare with the predicted period at two angles and inspect again at final output scale.',moireBands]
    ],
    pairs:[['dot-gain','stochastic-screen','Larger dots or more dots?','Compare the number of occupied sites with the change in area of each printed mark.']]
  });
  Object.assign(g.sheets,{imposed,pad,creepShift,tileCount,ppi,expanded,mixedOrder,moirePeriod});
})();
