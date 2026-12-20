// Echo Bay proof sheets. Register data without a DOM so lookup and skill exports
// use the exact same sources, constraints and units as the live specimens.
(() => {
  'use strict';
  const g=window.guide;
  const ink='#143441',teal='#006659',rust='#a6351d',red='#eb603e',
    tint='#badbd2',gold='#efbc49',paper='#f7e9c9',white='#fffcf0';
  const pick=(name,labels,base=0,hint='')=>[name,0,labels.length-1,base,1,'',hint,labels];
  const guides=()=>pick('Construction guides',['Hide','Show'],1);
  function chapter({group,question,refs,note,experiment,lessons,pairs=[]}){
    const members=[];
    for(const [id,title,fields,why,watch,limit,prompt,verify,proof] of lessons){
      const controls=fields.map(([name,min,max,value,step=1,unit='',hint='',options])=>
        [name,min,max,value,step,unit,hint,options]);
      const topic={id,title,group,fields:controls,why,watch,limit,prompt,verify,
        refs:refs.split(' ')[0],proof};
      members.push(id);
      g.items.push(topic);
    }
    g.studies.push([members.join(' '),question,refs,note,experiment]);
    g.pairs.push(...pairs);
  }
  const sources=rows=>Object.assign(g.sources,rows);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const label=(x,y,n,s,fill=ink,weight=550,anchor='start',extra='')=>
    '<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="'+anchor+'" font-weight="'+weight+'" fill="'+fill+'" '+extra+'>'+esc(s)+'</text>';
  const line=(x,y,x2,y2,c=ink,w=2,dash='')=>
    '<path d="M'+x+' '+y+' L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
  const path=(d,fill=ink,stroke='none',w=1,extra='')=>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+extra+'/>';
  const rect=(x,y,w,h,fill,attr='')=>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+attr+'/>';
  const dot=(x,y,r,fill=rust,stroke='none',w=1)=>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const group=(svg,x=0,y=0,scale=1)=>
    '<g transform="translate('+x+' '+y+') scale('+scale+')">'+svg+'</g>';
  const box=(x,y,w,h,c=rust,dash='6 5')=>
    rect(x,y,w,h,'none','stroke="'+c+'" stroke-width="2" stroke-dasharray="'+dash+'"');
  function sheet(item,body,left,right,alt){
    return '<svg class="eb-sheet" viewBox="0 0 800 590" role="img" aria-label="'+
      esc(item.title+'. '+alt)+'">'+
      label(40,54,24,item.title,ink,740)+label(760,54,19,'ECHO BAY   /   PROOF',teal,650,'end','letter-spacing="1.5"')+
      line(40,77,760,77,ink,2.4)+body+line(40,513,760,513,ink,2.4)+
      label(40,555,22,left,ink,650)+label(760,555,22,right,rust,650,'end')+'</svg>';
  }
  function html(item,body,left,right){
    return '<div class="eb-study"><div class="eb-mast"><b>'+esc(item.title)+'</b><span>ECHO BAY  /  PROOF</span></div>'+
      '<div class="eb-inside">'+body+'</div><div class="eb-strip"><span>'+esc(left)+'</span><b>'+esc(right)+'</b></div></div>';
  }
  // 800 × 590 design coordinates. HTML uses the same scale as adjacent SVG proofs.
  const du=n=>(n/8)+'cqw';
  const proofFace='BayProof, Cambria, Georgia, serif';
  g.sheets={chapter,sources,pick,guides,ink,teal,rust,red,tint,gold,paper,white,
    label,line,path,rect,dot,group,box,sheet,html,du,esc,proofFace};
  // Explain when another choice makes a control redundant. Retain the value
  // so it can take effect again after the page geometry or fold changes.
  g.inactive=({id,fields},[a,b,c])=>{
    if(id==='section-folios'&&!a)return {2:'Restart the numbering to use the section start.'};
    if(id==='tab-leaders'&&!a)return {2:'Choose a dot or dash to space the leader marks.'};
    if(id==='signature-padding'&&a%[4,8,12,16][b]===0)return {2:'These pages fill every slot. There are no blanks to move.'};
    if(id==='trifold-panels'&&a)return {2:'The Z-fold uses equal panels. A roll fold has a tuck panel.'};
    if(id==='column-fill'&&Math.ceil(c/2)>=b)return {0:'Both policies fill the first column. Add space or shorten the story.'};
    if(['widow-control','orphan-control','keep-next','keep-together'].includes(id)){
      if(b>=a)return {2:'The entire passage fits. Reduce the free lines to introduce a break.'};
      if(id==='widow-control'&&a-b>=fields[2][2])return {2:'All these minimums fit. Make more room on page one to leave a shorter ending.'};
      if((id==='orphan-control'||id==='keep-next')&&b>=fields[2][2]+Number(id==='keep-next'))
        return {2:'Every available minimum fits. Reduce the free lines on page one.'};
    }
    return {};
  };
  g.scope+=' The additional sheets use Adobe Source Serif 4, local script fonts and original vector drawings. Geometry, pagination and sheet counts are measured in the illustrated examples. Optical choices and print allowances need a proof at production size.';
  g.intro+=' Source Serif 4 is included for OpenType proofs. Japanese, Korean, Arabic and Indic examples depend on local script support.';
})();
