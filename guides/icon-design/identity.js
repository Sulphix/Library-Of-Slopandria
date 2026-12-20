// The fictional Tidelark ferry line and independent partner Pier share a set
// of original visual assets. Institution-specific rules remain examples.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,navy,red,mint,blue,glow,light,art,rect,circle,raster,icon,seal,gull,letters,lockup,
    card,guides,pane,bracket,mark,zoom,lineUp,rnd,center,field}=window.iconForms;
  const mit=['MIT · Clear space, color and small-size variants','https://brand.mit.edu/logos-marks/mit-logo'];
  const name=['MIT · Choosing a name and logo lockup','https://brand.mit.edu/logos-marks/logo-lock-ups'];
  const architecture=['MIT · Parent brands, sub-brands and endorsements','https://brand.mit.edu/brand-architecture'];
  const identity=['Adobe · Wordmarks, monograms and symbols','https://business.adobe.com/uk/blog/basics/how-to-build-a-brand'];
  const role=['University of Stirling · Equal partnerships','https://www.stir.ac.uk/brand-bank/co-branding/equal-brand-partner/'];
  const pair=['Johns Hopkins · Representing a partnership','https://brand.jhu.edu/visual-identity/cobranding/'];
  const motif=['Illinois · Patterns and graphic elements','https://brand.illinois.edu/visual-identity/graphic-elements-and-iconography'];
  const frame=['UC Berkeley · Illustrations, shapes and visual identity','https://brand.berkeley.edu/visual-identity/graphic-elements/'];
  const key=['W3C · Compound paths and fill rules','https://www.w3.org/TR/SVG2/painting.html'];
  const mono=color=>seal({sun:color,water:color,solid:true});
  const initial=()=>art().fill('M2 3H22V7H14V17H20V21H10V7H2Z').fill('M17 11L21 8V13H17Z',red);
  const pier=()=>art().fill('M12 1L23 12L12 23L1 12Z',blue).line('M9 17V7H12A3.5 3.5 0 0 1 12 14H9',2.2,'#fff',{cap:'butt'});
  // Alternate masthead with a full-width symbol and a separate service line.
  function mast(){
    const a=art(90,25),name=letters(),sub=letters('FERRY',sea,5,1.6);
    return a.add(seal(),0,.5,24).add(name,28,2,61).add(sub,29,17,21);
  }
  function ticket(k,a,x=42,y=93,w=634,h=250){
    k.box(x+3,y+6,w,h,'#2538332a',11);
    k.box(x,y,w,h,'#fff',11);
    const end=x+w-153;
    k.box(end,y,153,h,sea,[0,11,11,0]);
    k.c.save();k.c.setLineDash([6,6]);k.line([[end-10,y+11],[end-10,y+h-11]],'#a4b7b2',1);k.c.restore();
    center(k,'PIER',end+76,y+55,120,18,mint);
    center(k,'04',end+76,y+129,116,72,'#fff');
    for(let i=0;i<24;i++)k.box(end+23+i*4.48,y+h-69,1+(i*7%3),36,'#fff');
    k.word('Fern Quay',x+28,y+h-58,23,ink,700);
    k.word('North Bell',x+268,y+h-58,23,ink,700);
    icon('arrow',{color:red}).draw(k.c,x+191,y+h-87,37);
    k.word('Foot passenger',x+28,y+h-26,15,sea,600);
    k.word('07.45',x+268,y+h-26,15,sea,600);
    if(a)pane(k,a,x+34,y+19,w-235,h-132);
  }
  g.board({
    group:'Logo forms',question:'Should my ferry logo show the full name, a symbol or both?',start:'combination-mark',
    selector:'Mark',controls:['Available width/90 380 10/ units','Available height/44 120 4/ units'],defaults:[270,100],
    links:[identity,name],heading:'Choose the information a mark must carry',
    evidence:'A wordmark carries the full name. A lettermark condenses it, a pictorial mark uses an image, and a combination mark pairs name and image. MIT describes connecting its symbol with a full name for audiences unfamiliar with the organization. Tidelark is fictional. Ask first-time readers what name, service and symbol they get from each version.',
    experiment:'Keep the ticket fixed. At a narrow width, compare the lettermark and wordmark. At a wide width, compare the pictorial mark and combination mark. Ask which one supplies a name without help.',
    rows:[
      ['wordmark','Wordmark','A wordmark turns the complete written name into a recognizable drawing. A newcomer can read the name directly.','A long name becomes tiny in a square slot. Trimming letters can change the name.','Follow the line of letters as the slot narrows.','Draw the full name as a wordmark. Preserve its spelling and proportions. Verify every letter at the smallest intended width.','Read the name without surrounding copy and inspect narrow, wide and one-color applications.'],
      ['lettermark','Lettermark','The interlocked T and L compress the name to a short sign that fits a nearly square footprint.','Initials can be ambiguous. A new customer may still need the full name nearby.','Look at the horizontal top of the T and the return of the L.','Construct a compact lettermark from the initials. Retain the identity’s corner style and check the forms remain separable.','Review the initials without an accompanying name. Check brand recognition and letter recognition separately.'],
      ['pictorial-mark','Pictorial mark','A bird over two waves condenses the ferry identity into a single silhouette.','A familiar subject can be easy to name while the operator behind it remains unknown.','Cover the destination names. What does the picture identify by itself?','Create an original standalone symbol using the chosen visual motif. Preserve its distinctive gap. Test recognition without a caption.','Ask people to name the pictured object and then the service. Record each response separately.'],
      ['combination-mark','Combination mark','Setting the name beside the symbol makes the connection explicit for a first encounter.','A fixed wide pairing can waste space on a square badge. Prepare another approved arrangement.','Watch how much the bird shrinks as the letters share the slot.','Pair the full wordmark with the symbol. Preserve each asset’s aspect ratio. Check the name and symbol at the minimum width.','Compare the combination mark with its standalone parts across a ticket, square avatar and narrow header.']
    ],
    model(m,w,h){
      const sample=[letters(),initial(),seal(),lockup()][m];
      const width=Math.min(w,h*sample.w/sample.h);
      return {sample,name:['Tidelark name','TL initials','Gull and waves','Tidelark signature'][m],label:'Passenger ticket',note:'Mark width '+rnd(width,1),value:'Height '+rnd(width*sample.h/sample.w,1)};
    },
    draw(k,m,mode,w,h){
      ticket(k,null);
      const x=268-w/2,y=171-h/2;
      pane(k,m.sample,x,y,w,h);
      k.c.save();k.c.setLineDash([5,4]);k.box(x,y,w,h,null,1,'#789b92',1);k.c.restore();
      center(k,'Dotted line · available space',360,382,515,16,sea);
    }
  });

  g.board({
    group:'Figure and ground',question:'How can I hide a second shape inside a logo?',start:'negative-space',
    selector:'Wing treatment',controls:['Wingspan/9 17 0.5/ units','Wing depth/2 4.5 0.25/ units','Surface/Cream,Sage,Midnight,Two bands'],defaults:[15,4,3],
    links:[['Ke et al. · Attention and a hidden arrow','https://link.springer.com/article/10.1186/s41235-023-00494-x'],key],
    heading:'A hidden image may stay hidden',
    evidence:'Ke and colleagues tested hidden arrows in a spatial attention task. The cue affected attention in the expected direction only when explicitly highlighted. Their finding concerns those arrows and that task. It cannot predict how many people will notice this bird. Here one bird is printed, one is simulated with a patch and one is an actual opening.',
    experiment:'Switch from a cream surface to Two bands. Compare the cream overprint with the knockout. Before explaining the design, ask another person what shapes they notice.',
    rows:[
      ['positive-figure','Positive figure','A contrasting bird on top of the disc carries its own ink. Its color stays fixed on changing surfaces.','A separate foreground color can introduce another production step. It can disappear in a one-ink conversion.','Track the dark wings across the background split.','Draw the secondary figure as a separate positive shape. Preserve its outline. Compare it on light, dark and split surfaces.','Inspect the foreground color and count the distinct inks needed on each stock.'],
      ['paper-patch','Paper-colored patch','A light painted shape resembles a hole when it matches the paper underneath.','Move it onto a different surface and the patch exposes itself. It still covers the color below it.','Watch whether the band boundary passes through the wing.','Mock up a counter with the original paper color. Preserve the mark outline. Test over a second backing to reveal the patch.','Compare solid and patterned backgrounds. Inspect the exported path for an opaque fill.'],
      ['negative-space','Negative-space knockout','A cutout lets the surface behind the disc become the bird. A single compound path can carry both shapes.','A narrow opening can close at small sizes. An observer may identify the sun and miss the bird.','The split background should continue uninterrupted through the gull.','Cut the wing-shaped counter out of the mark. Preserve its outer silhouette. Verify genuine transparency over a split backing.','Check transparency in the exported asset and ask first-time viewers to name visible shapes without hints.','negative space logo transparent cut out silhouette']
    ],
    model(m,w,d,surface){
      const body=seal({bird:m===2,birdWidth:w,birdDepth:d});
      if(m!==2)body.fill(gull(w,d,7.6),m===1?light:ink);
      return {sample:body,name:'Bird in the sun',back:[light,mint,ink,mint][surface],label:'Two shapes · one silhouette',note:['Dark ink','Opaque cream','Transparent counter'][m],value:'Wing depth '+d};
    },
    draw(k,m,mode,w,d,surface){
      const bg=[light,mint,ink,mint][surface];
      card(k,24,60,386,326,bg);
      if(surface===3)k.box(217,60,193,326,'#68aabf',[0,10,10,0]);
      m.sample.draw(k.c,65,71,304);
      card(k,429,60,267,326);
      center(k,'Second surface',562,103,236,18);
      field(k,452,124,220,220,'#b8cdea');
      k.box(452,124,110,220,'#e1b870',[10,0,0,10]);
      m.sample.draw(k.c,474,146,176);
    }
  });
  g.board({
    group:'Logo lockups',question:'How do I keep my logo and name together in different shapes of space?',
    selector:'Layout',controls:['Component gap/1 12 0.5/ units','Name height/65 150 5/%'],defaults:[4,100],
    links:[name,['Open University · Logo layouts and minimum sizes','https://brand.open.ac.uk/designer-brand-guidelines/our-logo.php']],
    heading:'Control the relationship inside a single signature',
    evidence:'A lockup fixes component positions, sizes and orientation. MIT publishes multiple layouts for different contexts. Here the symbol box stays at 24 design units. The name’s box starts at 10 units high. Space between them belongs inside the artwork. Clear space outside it is a separate rule.',
    experiment:'Pin the horizontal lockup. Choose stacked and show both views. Keep the name height fixed. Compare the scale of the name in the tall slot and in the long slot.',
    rows:[
      ['horizontal-lockup','Horizontal lockup','Placing the symbol before the name packs both into a short, wide line.','In a tall slot the width limit can make the name illegible despite spare height.','Compare the wide sign with the portrait pass.','Build a horizontal master with a consistent gap. Preserve the name’s proportions and align optical centers. Test both slot shapes.','Verify the gap and reference height in source units. Check the smallest wide placement in context.'],
      ['stacked-lockup','Stacked lockup','A centered stack trades extra height for a shorter width, leaving more room for the name in a tall format.','In a shallow strip, the vertical stack can shrink both elements too far.','Inspect the two vertical centers. The bird stays above the word.','Create a stacked signature for tall panels. Preserve the asset geometry. Measure the centered gap and check the smallest application.','Fit the vertical and horizontal lockups into the same portrait box without stretching. Compare the name height.'],
      ['trailing-lockup','Trailing symbol','Moving the symbol to the end of the line can align it with a strong outer edge. The symbol itself keeps its orientation.','Reordering an existing signature can change its recognition and may conflict with an identity guide.','Compare the vertical edges of the pass and the trailing sun.','Prepare an approved trailing-symbol lockup as a separate asset. Preserve the symbol orientation and gap. Compare with the leading version.','Inspect the source order of the two parts, then verify the artwork itself has not been mirrored.']
    ],
    model(m,gap,h){
      const sample=lockup(seal(),letters(),gap,m,h/100);
      return {sample,name:'Tidelark lockup',label:'Two destination shapes',note:'Signature '+rnd(sample.w,1)+' × '+rnd(sample.h,1)+' units',value:'Internal gap '+gap};
    },
    draw(k,m){
      card(k,30,101,402,204);
      pane(k,m.sample,60,155,342,96);
      card(k,457,67,228,274);
      k.box(534,82,74,12,'#d7e5df',8);
      pane(k,m.sample,476,106,190,206);
      center(k,'Shallow sign',231,366);center(k,'Portrait pass',571,366);
    }
  });
  g.board({
    group:'Logo protection',question:'How much empty space should surround a logo?',start:'clear-space',
    selector:'Clearance rule',controls:['Symbol size/72 184 4/ units','Available gap/4 64 2/ units'],defaults:[124,28],
    links:[mit,name],
    heading:'Separate the mark from unrelated information',
    evidence:'MIT uses a letter in its own logo to set an exclusion area around the mark. Our study measures from the symbol box. A fixed allowance, a quarter of that box and a half-box isolation zone are alternative trial policies. The colored outline turns red when the neighboring block enters the chosen zone.',
    experiment:'Keep the gap at 28 units and grow the sun from 72 to 184. Compare the constant allowance with the proportional allowance. Record the first size at which the adjacent panel intrudes.',
    rows:[
      ['fixed-clearance','Fixed clearance','A fixed gutter reserves the same distance at every size. It can simplify repeated small placements on one grid.','The same allowance can become insignificant around a large mark.','The dotted boundary stays 24 units from the symbol box.','Reserve a fixed exclusion gutter at the target scale. Keep the artwork intact. Check a neighboring panel at both size limits.','Measure the distance from the asset box to the nearest other content at each supported size.'],
      ['clear-space','Proportional clear space','A gap derived from the symbol grows with the artwork, preserving a consistent amount of surrounding space.','External padding built into an exported file can be counted twice. Define where measurement starts.','Watch the outline turn red as the quarter-box line meets the neighboring panel.','Define an exclusion zone as a fraction of a documented feature. Preserve internal lockup spacing. Verify the nearest unrelated element stays outside it.','Inspect minimum, median and maximum artwork sizes with the measuring guides visible. Test one intentionally crowded placement.'],
      ['brand-isolation','Expanded isolation zone','Doubling the normal proportional allowance pushes a neighboring graphic farther away from the identity.','A wide reserve can force an unnecessary reduction in logo size on a compact pass.','Compare the space requested around the sun with the width of the neighboring block.','Reserve extra space between the identity and an unrelated graphic. Preserve the minimum readable artwork size. Flag slots too tight for both constraints.','Test the smallest slot with full content. Check whether a different lockup is needed before shrinking the artwork.']
    ],
    model(m,size,gap){
      const need=[24,size*.25,size*.5][m],delta=gap-need;
      return {sample:seal(),need,delta,name:'Tidelark symbol',label:'Dotted zone · required space',note:'Require '+need+' units',
        value:delta>=0?delta+' units spare':-delta+' units short'};
    },
    draw(k,m,mode,size,gap){
      const x=226-size/2,y=224-size/2,col=m.delta<0?red:sea;
      card(k,24,60,672,326);
      // A 0.82× display scale fits even the largest demonstration.
      k.c.save();k.c.translate(62,40);k.c.scale(.82,.82);
      k.box(x-m.need,y-m.need,size+2*m.need,size+2*m.need,'#e1efe9',3);
      m.sample.draw(k.c,x,y,size);
      k.box(x,y,size,size,null,0,'#83a699',1.3);
      k.box(x+size+gap,164,293,120,'#f1e8cf',6);
      k.word('Port services',x+size+gap+24,211,23,ink,700);
      k.word('Passenger information',x+size+gap+24,251,18,ink);
      k.c.save();k.c.setLineDash([7,5]);
      k.box(x-m.need,y-m.need,size+2*m.need,size+2*m.need,null,3,col,2.4);k.c.restore();
      bracket(k,x+size,x+size+gap,144,'',col);
      k.word('Gap '+gap,x+size+gap+10,149,20,col,700);
      k.c.restore();
    }
  });
  g.board({
    group:'Responsive identity',question:'Which logo should go in a narrow header or a browser tab?',start:'compact-signature',
    selector:'Asset',controls:['Box width/36 300 4/ px','Box height/28 96 4/ px'],defaults:[140,68],
    links:[mit,name],
    heading:'Change the information before scaling it away',
    evidence:'MIT publishes a distinct small mark and a favicon. Tidelark uses several original drawings. The ferry descriptor drops first, then the name, then one band and part of the detail in the bird. The slot is shown at two drawing units per simulated pixel. The sample strip below uses actual CSS widths.',
    experiment:'Compare the expanded and compact signatures at 140 px wide. Reduce width to 36 px and compare the standard symbol with its favicon. Decide which details are still doing work.',
    rows:[
      ['descriptor','Descriptor lockup','A separate service line tells a new visitor what the operator does without changing its name.','The smallest line often becomes unreadable first. A descriptor can be supplied as nearby real text instead.','Look for the word FERRY below the operator’s name.','Prepare a full signature with a short service descriptor. Preserve a clear hierarchy. Check the lower line at the smallest intended size.','Read both lines in a representative destination. Replace illegible small copy with separate text.'],
      ['compact-signature','Compact signature','Removing the descriptor frees height for the identifying word and symbol.','The bare name can be ambiguous when the surrounding page gives no context.','Track the name size as you reduce the box height.','Build a compact signature that omits the service line. Preserve the symbol and name. Verify the product category is clear in surrounding content.','Compare the full and compact versions at the exact breakpoint. Verify the operator’s name stays readable.'],
      ['standalone-sign','Symbol-only variant','The square symbol can fill a narrow slot that would squeeze the full name.','A standalone sign relies on recognition or a visible label elsewhere.','Notice when height begins to limit the symbol.','Use the approved symbol-only variant at narrow widths. Preserve the brand geometry. Check that the name is exposed elsewhere.','Measure symbol occupancy and verify that the application supplies the accessible name separately.'],
      ['favicon','Favicon master','A wider opening and one solid wave simplify the silhouette for a browser tab.','A simplified favicon may lose family resemblance. Test it among real tabs on both light and dark themes.','Compare the bird and sea details at 16 px below the board.','Draw a dedicated favicon with a simpler lower edge. Keep the recognizable wing. Verify the 16 and 32 pixel renders.','Inspect native-size samples on light and dark browser bars. Compare whether the reduced emblem still matches the full identity.']
    ],
    model(m,w,h){
      const sample=[mast(),lockup(),seal(),seal({bands:1,birdWidth:16,birdDepth:4.7})][m];
      const width=Math.min(w,h*sample.w/sample.h);
      return {sample,name:['Ferry descriptor','Compact signature','Standalone sign','Favicon'][m],label:'CSS slot simulation · 2×',
        note:'Mark width '+rnd(width,1)+' px',value:'Height '+rnd(width*sample.h/sample.w,1)+' px'};
    },
    draw(k,m,mode,w,h){
      card(k,24,68,672,271);
      k.box(24,68,672,38,'#d6e5e0',[10,10,0,0]);
      for(let i=0;i<3;i++)k.oval(48+i*17,87,4,4,['#bd502a','#dfa649','#4a8f83'][i]);
      k.box(118,78,531,18,'#fff',6);
      k.box(360-w,222-h,2*w,2*h,'#f5f6ef',1,'#86aaa0',1.5);
      pane(k,m.sample,360-w,222-h,2*w,2*h);
      bracket(k,360-w,360+w,354,w+' px available');
    }
  });
  g.board({
    group:'One-color artwork',question:'How can I keep the logo visible on a dark ticket?',
    selector:'Artwork',controls:['Surface/Paper,Sea,Indigo,Sun,Split','Mark width/80 230 10/ units'],defaults:[2,170],
    links:[mit,['University of Stirling · Color and reversed signatures','https://www.stir.ac.uk/brand-bank/co-branding/equal-brand-partner/']],
    heading:'Resolve the silhouette before choosing the inks',
    evidence:'MIT’s rules specify particular positive and reverse treatments for its own backgrounds. Tidelark’s palette is an independent example. The bird and the channels between waves are real openings in every variant. The white reverse assumes an available white ink, light substrate or luminous display. Check each production process separately.',
    experiment:'Place the three-color version on Indigo. Compare it with the white reverse, then try Paper. On the split surface, inspect each side of the silhouette independently.',
    rows:[
      ['color-mark','Full-color mark','A red sun and two distinct wave tones carry more identity cues than the silhouette alone.','A dark background can swallow the lowest band. More colors also add reproduction constraints.','Trace all three outside edges on the chosen surface.','Prepare the full-color mark on approved flat fields. Preserve the palette. Check the outline and internal openings on each.','Inspect each ink against its local background. Flag missing contour segments at small scale.'],
      ['single-ink','One-ink positive','A dark silhouette and transparent counters retain the construction when only one ink is available.','Adjacent regions that depended on hue alone would merge without a separating gap.','Find the two open channels between the waves.','Build the positive single-ink master with real counters. Preserve the complete contour. Verify it works on uncoated light stock.','Inspect separations for a single ink and test that the substrate shows through every opening.'],
      ['reverse-mark','Reversed logo','A light master puts the silhouette back in view against dark fields. Its counter still shows the surface.','It can disappear over bright patches. A reversed master cannot solve every mixed backdrop.','Follow the white wing boundary across the split surface.','Prepare a reversed version for dark backgrounds. Preserve the negative-space bird. Verify it over both uniform and uneven surfaces.','Check that all filled paths use the intended light treatment and all counters remain transparent.']
    ],
    model(m,surface,size){
      const sample=[seal(),mono(ink),mono('#ffffff')][m];
      return {sample,name:['Full palette','One ink','White reverse'][m],label:'Ticket sleeve',back:[light,sea,navy,glow,navy][surface],
        note:['Three artwork colors','One dark color','One light color'][m],value:'Width '+size};
    },
    draw(k,m,mode,surface,size){
      card(k,28,74,664,301,'#d9e3dd');
      const color=m.back;
      k.box(70,98,580,250,color,14);
      if(surface===4)k.box(360,98,290,250,light,[0,14,14,0]);
      m.sample.draw(k.c,360-size/2,223-size/2,size);
      k.box(104,131,25,5,glow);k.box(104,142,40,5,glow);
      for(let i=0;i<3;i++)k.oval(572+i*16,310,4,4,'#a5aca6');
    }
  });
  Object.assign(window.iconForms,{mono,initial,pier,ticket,mast,role,pair,motif,frame,architecture});
})();
