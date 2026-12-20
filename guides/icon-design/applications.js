// Graphic hierarchy, applications across formats and physical proof studies.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,navy,red,mint,blue,glow,light,art,rect,circle,raster,icon,seal,gull,letters,lockup,
    card,pane,bracket,rnd,center,role,pair,motif,frame,architecture,pier}=window.iconForms;

  // Ink area includes antialias coverage. It is an engineering check,
  // not a predictor of the relative prominence of two brands.
  function coverage(asset){
    const c=raster(asset,288),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let total=0;
    for(let i=3;i<data.length;i+=4)total+=data[i];
    return total/(255*c.width*c.height);
  }
  g.board({
    group:'Partner marks',question:'How do I make two partner logos look equally important?',start:'partner-weight',
    selector:'Partner rule',controls:['Partner gap/10 36/ units','Partner shape/Square,Landscape'],defaults:[22,0],
    links:[role,pair],heading:'Define what equal prominence means for these partners',
    evidence:'Stirling’s equal-partner guidance aims for optical balance. Johns Hopkins discusses how the type of relationship changes logo presentation. Our square Pier mark and wide Tidelark signature illustrate three geometric starting points. Filled area is estimated from raster alpha. It ignores hue, familiarity and any partnership terms.',
    experiment:'Choose Square. Compare equal height with matched ink. Switch to Landscape and watch whether the same rule still works. Ask a reader who appears to lead the project.',
    rows:[
      ['equal-logo-height','Equal logo height','Giving both partners the same box height makes their top and bottom edges line up.','A long horizontal logo can occupy much more of the page than a compact mark at that height.','Compare the height of the square and the width of the Tidelark name.','Align partner logos to equal-height boxes. Preserve their aspect ratios. Check prominence in both tall and wide arrangements.','Measure the two bounds and ask a fresh viewer whether either partner appears dominant.'],
      ['partner-weight','Matched ink coverage','Estimating the filled area of each asset gives another way to size partners with different aspect ratios.','A dark or familiar mark can still dominate. Equal coverage is a diagnostic rather than a perception test.','Inspect the measured ink ratio before judging the row by eye.','Use filled area to propose a balanced co-brand lockup. Preserve both originals. Check prominence with readers and both partners.','Calculate alpha coverage after scaling. Compare perceived emphasis without the diagnostic border.'],
      ['lead-partner','Lead partner hierarchy','The main operator retains its signature while the secondary partner gets a smaller supporting position.','Size can imply a relationship the organizations did not intend. Confirm the role and credit order.','Compare the smaller Pier mark with the same mark in the equal pairing.','Make the lead and supporting roles explicit in the lockup. Preserve both approved marks. Check the partner’s minimum size.','Read the credits in context, verify size and exclusion rules, and confirm the intended lead is identifiable.']
    ],
    model(m,gap,landscape){
      const a=lockup(),b=landscape?lockup(pier(),letters('PIER',blue),2):pier();
      const areaA=coverage(a)*a.w*a.h,areaB=coverage(b)*b.w*b.h;
      const scale=[1,Math.sqrt(areaA/areaB),.62][m];
      const h=Math.max(a.h,b.h*scale)+6;
      const sample=art(a.w+gap+b.w*scale,h).add(a,0,(h-a.h)/2)
        .add(b,a.w+gap,(h-b.h*scale)/2,b.w*scale)
        .line('M'+(a.w+gap/2)+' 4V'+(h-4),.45,'#78978d',{cap:'butt'});
      return {sample,name:'Tidelark and Pier',label:'Illustrative partnership',
        note:'Pier height '+rnd(b.h*scale,1)+' · Tidelark '+a.h,
        value:'Ink ratio '+rnd(areaB*scale*scale/areaA)+'×',scale,a,b};
    },
    draw(k,m,mode,gap){
      card(k,25,66,670,312);
      k.word('ISLAND WEEK',68,125,23,sea,730);
      k.line([[68,147],[651,147]],mint,1.5);
      pane(k,m.sample,65,161,590,160);
      center(k,'Pier ink divided by Tidelark ink',360,356,500,17,sea);
    }
  });

  g.board({
    group:'Brand architecture',question:'Should a new service look like part of the parent brand or carry its own identity?',
    selector:'Relationship',controls:['Service name/Pier,Pier North,Pier Club','Placement width/270 580 10/ units'],defaults:[1,460],
    links:[architecture,pair],heading:'Establish whose name carries the message',
    evidence:'MIT distinguishes a sub-brand directly tied to the parent from a distinct identity with a supporting endorsement. Johns Hopkins also describes using the main mark with unit names separately in text. Here the same fictional service is presented three ways. No institution’s artwork or permissions are implied.',
    experiment:'Change the service name to Pier Club and compare all three relationships. Without reading the footer, ask a colleague who offers the service and who supports it.',
    rows:[
      ['parent-brand','Parent-led identity','The parent signature remains the only logo. Ordinary service text identifies the particular offer.','An unfamiliar service may need a clearer description than its name alone.','The service name is text below the brand. Only the parent drawing is exported.','Use a single parent signature and identify the service in regular copy. Keep the service name. Check ownership is clear.','Review the full layout and separately inspect the logo asset. The service label should remain editable as content.'],
      ['sub-brand','Sub-brand lockup','A shared symbol and custom service line make the new offer look like a unit of the same operator.','Long unit names can disrupt a rigid lockup. A stacked or multiline alternative may be necessary.','Compare the lettering and placement of both names under one symbol.','Design a reusable sub-brand lockup. Preserve the parent symbol and name. Try the shortest and longest service names.','Compare adjoining units with the same scale and name hierarchy. Check the smallest acceptable service label.'],
      ['endorsement','Endorsed identity','The service leads with its own mark while a smaller parent signature identifies the connection.','Without an explicit relationship label the smaller logo can be read as a sponsor or a partner.','Find the separate endorsement under the horizontal rule. Only the lead signature is exported.','Give the service its own identity. Add the approved parent endorsement as a separate unit. Preserve both marks and verify the relationship label.','Ask a first-time viewer to identify both the service and its parent. Inspect them at the smallest placement.']
    ],
    model(m,which,w){
      const label=['Pier','Pier North','Pier Club'][which];
      const child=letters(label.toUpperCase(),m===2?blue:sea,2.4,1.8);
      let sample=lockup();
      if(m===1)sample=art(91,31).add(seal(),0,1,24).add(letters(),26,3,64).add(child,26,18,child.w*.7);
      if(m===2)sample=lockup(pier(),child,3,0,1.16);
      return {sample,name:['Parent signature','Service lockup','Endorsed service'][m],label:'Same service · '+label,
        note:['Tidelark leads','Shared identity','Pier leads'][m],value:'Width '+w,labelName:label};
    },
    draw(k,m,mode,name,w){
      card(k,36,64,648,317);
      k.c.save();k.c.setLineDash([5,4]);k.box(360-w/2,104,w,139,null,1,'#94b7b0',1);k.c.restore();
      pane(k,m.sample,360-w/2,104,w,139);
      k.line([[85,273],[635,273]],mint,2);
      if(mode===2){
        k.word('A service of',193,331,21,ink,600);
        pane(k,lockup(),337,291,186,66);
      }else center(k,mode===0?m.labelName:'Island connections',360,337,420,32,ink);
    }
  });

  // One secondary motif appears at three scales. None of the patterns
  // duplicates the identifying seal or removes it from the ticket.
  function pattern(m,spacing,swatch){
    const a=art(271,112),col=[sea,ink,red][swatch];
    a.fill(rect(0,0,271,112),col);
    if(m===0){
      for(let y=-1;y<112/spacing+1;y++)
        for(let x=-1;x<271/spacing+1;x++)
          a.fill(gull(spacing*.79,spacing*.24,0),'#fff',{alpha:.28,t:[1,0,0,1,x*spacing-12+(y%2?spacing/2:0),y*spacing]});
    }else if(m===1){
      a.fill(gull(338,130,65),'#fff',{alpha:.35,t:[1,0,0,1,spacing*2+78,10-spacing*.45]});
    }else{
      for(let i=0;i<5;i++){
        const y=114-i*spacing*.46;
        a.line('M-28 '+y+'Q24 '+(y-28)+' 76 '+y+'T180 '+y+'T284 '+y,spacing*.18,'#fff',{alpha:.29});
      }
    }
    return a;
  }
  g.board({
    group:'Identity beyond the logo',question:'How do I make different ferry passes feel like the same brand?',start:'graphic-motif',
    selector:'Supporting graphic',controls:['Graphic unit/18 48 2/ units','Route color/Green,Blue,Vermilion'],defaults:[30,0],
    links:[motif,frame],heading:'Repeat a visual idea without repeating the logo',
    evidence:'Illinois uses a campus-inspired finial as both pattern and grid. Berkeley distinguishes a secondary graphic from its identifying wordmark. Here the bird and sea are redrawn as supporting shapes, with the intact Tidelark logo in a separate panel. The sample exports the decorative panel only.',
    experiment:'Change the route color without touching the supporting graphic. Then leave color fixed and compare the repeat, crop and line pattern. Check the logo and departure time still have a quiet field.',
    rows:[
      ['graphic-motif','Repeated brand motif','Repeating a familiar wing shape gives the pass a recognizable texture while leaving the logo intact.','Too much repetition can resemble visual noise or create a false sequence of directional arrows.','Count the rows as the unit changes. The logo on the left stays fixed.','Develop a repeating motif derived from the identity. Keep the primary mark separate. Test contrast against all adjacent content.','Inspect the repeat across seams and at final size. Confirm it cannot be confused with navigation or a second logo.'],
      ['supergraphic','Cropped supergraphic','A large fragment of a familiar curve can organize the whole panel even when the complete figure is absent.','A tight crop can erase the distinctive part. Avoid cropping a protected logo when only supporting shapes may be cropped.','Follow the central notch of the oversized bird as it crosses the panel edge.','Use an oversized crop of a separate brand motif. Preserve the complete primary mark. Inspect the crop in wide and narrow panels.','Verify the licensed asset role and inspect whether the identifying bend survives in each format.'],
      ['brand-rhythm','Shared line rhythm','Repeating the wave curvature ties routes together without showing the bird again.','A busy field behind small type can compete with the journey details.','Watch the curves in the colored panel echo the separation between waves.','Extend the wave geometry into supporting linework. Keep the logo intact. Check text remains on a calm region.','Overlay two applications. Compare curve direction, spacing and the separation between decoration and functional symbols.']
    ],
    model(m,spacing,color){
      return {sample:pattern(m,spacing,color),name:'Decorative panel',label:'Passenger pass',
        note:['Repeated gull','Cropped gull','Wave bands'][m],value:'Unit '+spacing};
    },
    draw(k,m){
      card(k,34,81,652,284);
      pane(k,lockup(),70,110,202,67);m.sample.draw(k.c,302,90,365,151);
      k.word('Island day pass',70,224,24,ink,650);
      k.line([[70,262],[665,262]],'#a6b8af',1.2);
      k.word('FERN QUAY',70,320,18,sea,730);icon('arrow',{color:red}).draw(k.c,209,293,33);
      k.word('NORTH BELL',266,320,18,sea,730);
      k.word('07.45',635,322,24,ink,700,'right');
    }
  });

  // Bridge sectors retain a piece of the substrate between the central
  // island and outside plate. The working aperture is the complementary arc.
  const pt=(r,a)=>[12+r*Math.cos(a),12+r*Math.sin(a)].join(' ');
  function aperture(n,w,deg){
    const r=9-w;
    if(!n)return circle(12,12,9)+circle(12,12,r,true);
    let path='';
    const large=+(360/n-deg>180),half=deg*Math.PI/360;
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n+half,b=2*Math.PI*(i+1)/n-half;
      path+='M'+pt(9,a)+'A9 9 0 '+large+' 1 '+pt(9,b)+'L'+pt(r,b)+'A'+r+' '+r+' 0 '+large+' 0 '+pt(r,a)+'Z';
    }
    return path;
  }
  const stencil=['Ponoko · Keeping stencil islands attached','https://help.ponoko.com/en/articles/4849326-designing-for-stencils'];
  g.board({
    group:'Stencil adaptation',question:'Why does the middle of a cut-out letter fall out?',start:'stencil-bridge',
    selector:'Plate',controls:['Ring thickness/2 5 0.25/ units','Bridge angle/6 40 2/°'],defaults:[3,16],
    disabled:mode=>mode?{}:{2:'There are no bridges on this plate.'},
    links:[stencil,['W3C · Drawing elliptical arcs in SVG','https://www.w3.org/TR/SVG2/paths.html']],
    heading:'A counter must stay attached to the plate',
    evidence:'A stencil needs a material connection from each interior island to the outer plate. Ponoko recommends bridges and checking the selected material’s feature limits. Our ideal radial bridge is narrowest at the inner edge. The yellow island in the first version is loose. The print assumes that loose pieces have fallen out. No cutting allowance or manufacturing tolerances are included.',
    experiment:'Start with an enclosed ring and inspect the solid print. Add a bridge and check the gap it leaves in the paint. Increase ring thickness to see the narrow end of a bridge shrink.',
    rows:[
      ['stencil-island','Detached stencil island','A complete ring cuts the center free. With the island gone, the opening prints a solid disc.','A cutout can work as a digital counter while failing as a single physical plate.','The gold island is disconnected. Compare the disc printed on the right.','Inspect every enclosed counter in a proposed stencil. Keep the outer shape. Identify which islands would fall out.','Flood the retained material from the outside edge and flag every disconnected region before production.'],
      ['stencil-bridge','Stencil bridge','One break across the opening connects the center to the rest of the plate. Paint cannot pass through that break.','A bridge can be too weak for the material or too bold to preserve the intended glyph.','Look at the narrow inner end of the bridge and the missing wedge in the print.','Connect the inner island with a bridge. Preserve the outer profile. Check the narrowest retained width with the fabricator.','Verify that the entire retained plate is connected and inspect the printed silhouette at delivery size.'],
      ['opposed-bridges','Opposed bridges','Two opposing connections retain the center from both sides. Both leave gaps in the transferred color.','Repeated gaps can make the ring resemble a pair of unrelated arcs. Structural strength depends on the physical process.','Check both ends of the horizontal bar against the pair of printed arcs.','Split the ring with opposed bridges. Preserve the center. Check both residual channels and review the resulting mark.','Test connectedness and minimum feature size, then inspect an actual sample before choosing the layout.']
    ],
    model(n,w,d){
      const a=aperture(n,w,d),r=9-w;
      const sample=art().fill(rect(0,0,24,24)+a,ink,{rule:'evenodd'});
      const print=art().fill(n?a:circle(12,12,9),red,{rule:'evenodd'});
      return {sample,print,name:'Stencil plate',label:'Ideal geometry only',note:n?'Center connected':'Loose island',
        value:n?'Inner chord '+rnd(2*r*Math.sin(d*Math.PI/360))+' units':'0 bridges'};
    },
    draw(k,m,n,w){
      card(k,24,60,323,326);card(k,372,60,324,326);
      center(k,'Plate before lifting',185,105);center(k,'Paint after lifting',534,105);
      m.sample.draw(k.c,65,130,240);
      if(!n)k.oval(185,250,(9-w)*10,(9-w)*10,glow);
      m.print.draw(k.c,414,130,240);
    }
  });

  // Drawn stitch runs show the path density on a simple T. Stitches and
  // the source artwork are distinct. No machine commands are generated.
  function sewing(mode,width,spacing){
    const sketch=art().line('M3 5H21M12 '+(5+width/2)+'V21',width,ink,{cap:'butt'});
    const runs=[];
    function strip(x,y,len,vertical){
      function at(u,v){return vertical?[x+v,y+u]:[x+u,y+v]}
      if(mode===0){
        const n=Math.max(2,Math.round(len/(spacing*3)));
        for(let i=0;i<n;i++)runs.push([at(len*i/n,0),at(len*(i+1)/n,0)]);
      }else if(mode===1){
        const n=Math.max(3,Math.round(len/spacing));
        for(let i=0;i<n;i++){
          const side=(i%2?.5:-.5)*width;
          runs.push([at(len*i/n,side),at(len*(i+1)/n,-side)]);
        }
      }else{
        const rows=Math.max(2,Math.round(width/spacing));
        for(let r=0;r<=rows;r++){
          const v=width*(r/rows-.5),step=3*spacing;
          let u=0;
          while(u<len-1e-8){
            const next=Math.min(len,u+step*(u===0&&r%2?.5:1));
            const pair=[at(u,v),at(next,v)];runs.push(r%2?pair.reverse():pair);
            u=next;
          }
        }
      }
    }
    strip(3,5,18,false);strip(12,mode?5+width/2:5,mode?16-width/2:16,true);
    return {sketch,runs};
  }
  g.board({
    group:'Embroidered identity',question:'What happens to my logo when it is converted to stitches?',
    selector:'Stitch plan',controls:['Stem width/2 6 0.5/ units','Stitch spacing/0.25 1 0.05/ units'],defaults:[4,.55],
    links:[['Ink/Stitch · Running stitches','https://inkstitch.org/docs/stitches/running-stitch/'],
      ['Ink/Stitch · Satin columns','https://inkstitch.org/docs/stitches/satin-column/'],
      ['Wilcom · Tatami fills','https://docs.wilcom.com/embroiderystudio/26/en/OnlineHelp/Digitizing/stitches/Tatami_stitching.htm'],
      ['Printful · Preparing artwork for embroidery','https://help.printful.com/hc/en-us/articles/50263985175953-How-should-I-prepare-my-design-for-embroidery']],
    heading:'Keep the original art separate from the digitized plan',
    evidence:'Running stitches follow a line. Satin connects opposite rails. Tatami uses rows of smaller stitches to fill a region. This partial drawing shows visible passes on a block initial. It omits travel, ties, underlay, pull compensation and fabric response. The SVG is the original artwork only. Production requires digitizing, process-specific limits and a sew-out.',
    experiment:'Keep the same T. Compare the path of a running line, the increasing span of satin and the rows of tatami. Widen the stem and check which plan adds more rows.',
    rows:[
      ['running-line','Running stitch outline','A narrow sequence of stitches can follow a centerline with very little area coverage.','A single run can be too faint to carry a bold brand initial. The reference stem here is a solid shape.','Compare the stitched centerline with the original stem.','Translate the thin detail into a running path. Keep the source artwork separate. Verify readability on a stitched sample.','Compare the centerline and the requested visual weight. Check joins and corners at actual size.'],
      ['satin-column','Satin column','Long passes across two rails give a narrow stem a distinct direction and sheen.','The stitch span grows with column width. Excessively long passes can require a different fill.','Follow the alternating diagonals from one edge of the T to the other.','Plan satin columns for narrow stems. Preserve the stroke boundary. Verify span and direction with the digitizer.','Compare narrow and broad columns against the chosen process limits, then inspect a sew-out.'],
      ['tatami-fill','Tatami fill','Short staggered rows cover a wider area without one stitch spanning the full shape.','Row direction and density change the surface. The digitizer may need a different treatment for fine edges.','Count the parallel rows across the stem as you increase its width.','Use a tatami fill for the broad regions. Preserve the counters. Verify row direction, spacing and surface texture on a sew-out.','Inspect a real sample for coverage, gaps and distortion. Confirm narrow details are separately digitized.']
    ],
    model(m,w,s){
      const {sketch,runs}=sewing(m,w,s);
      return {sample:sketch,runs,name:'Source initial T',label:'Illustrative stitch map',note:'SVG contains source art',value:runs.length+' visible segments'};
    },
    draw(k,m){
      card(k,24,60,323,326);card(k,372,60,324,326);
      center(k,'Source artwork',185,101);center(k,'Stitch sketch',534,101);
      m.sample.draw(k.c,59,114,252);
      k.c.save();k.c.globalAlpha=.12;m.sample.draw(k.c,408,114,252);k.c.restore();
      for(const [a,b] of m.runs){
        const pts=[a,b].map(([x,y])=>[408+x*10.5,114+y*10.5]);
        k.line(pts,sea,2.45);k.oval(...pts[0],1.45,1.45,ink);
      }
    }
  });
})();
