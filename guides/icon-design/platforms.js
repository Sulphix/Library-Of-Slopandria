// Distinguish the raw asset, a simulated consumer mask and a rendered proof.
// Device-specific clipping and parallax are labelled illustrations.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,navy,red,mint,blue,glow,light,art,rect,circle,raster,icon,seal,gull,
    card,guides,pane,bracket,rnd,center,field,mono}=window.iconForms;
  const spec=['W3C · Web app manifest, icon purposes and masks','https://www.w3.org/TR/appmanifest/'];
  const mask=['web.dev · Maskable icon safe zone','https://web.dev/articles/maskable-icon'];
  const adaptive=['Android Developers · Adaptive icon layers and dimensions','https://developer.android.com/develop/ui/compose/system/icon_design_adaptive'];
  const ios=['Apple · App icon composition','https://developer.apple.com/design/human-interface-guidelines/app-icons/'];
  const maskNames=['Circle','Rounded square','Smallest safe circle'];
  function preview(k,img,cx,cy,displaySize,r,ratio=1){
    const size=displaySize/ratio,half=displaySize/2;
    k.box(cx-half,cy-half,displaySize,displaySize,'#b3c4bd',r);
    const c=k.c;
    c.save();c.clip();img.draw(c,cx-size/2,cy-size/2,size);c.restore();
  }
  function backdrop(k,x,y,d){
    const n=18,s=d/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)
      k.box(x+i*s,y+j*s,s+.2,s+.2,(i+j)%2?'#fff':'#ebf2ed');
  }
  function plate(k){
    card(k,24,61,321,322);card(k,374,61,321,322);
  }
  function ring(k,x,y,r){
    k.c.save();k.c.setLineDash([6,4]);
    k.oval(x,y,r,r,null,red,2);
    k.c.restore();
  }
  function violation(asset,radius){
    const c=raster(asset,200),data=c.getContext('2d').getImageData(0,0,200,200).data;
    let total=0,lost=0;
    for(let i=0;i<40000;i++){
      const n=data[i*4+3];
      if(!n)continue;total+=n;
      const x=i%200-99.5,y=Math.floor(i/200)-99.5;
      if(x*x+y*y>(radius*2)**2)lost+=n;
    }
    return lost/total;
  }

  g.board({
    group:'Web app masks',question:'Why does my app icon get a border or lose a corner after installation?',start:'maskable-icon',
    selector:'Source format',controls:['Symbol box/70 118 2/%','System mask/Circle,Rounded square,Smallest safe circle'],defaults:[104,2],
    links:[spec,mask],
    heading:'Design the outside to be expendable',
    evidence:'The web manifest gives a maskable icon a centered safe circle with radius 40% of its shorter side. Keep required artwork inside it and extend the background to the edge. Transparent pixels may receive a solid fill. The first two previews impose the same test mask on unsuitable sources to expose the risk. The percentage samples the bird-and-sea mark only at 200 by 200 pixels.',
    experiment:'Choose Smallest safe circle. Reduce Symbol box until no essential ink falls outside the guide. Try Rounded square too. The system’s actual treatment depends on the device and manifest purpose.',
    rows:[
      ['transparent-icon','Transparent app artwork','An ordinary transparent icon leaves the page or launcher background visible between its parts.','Labeling this artwork maskable can expose a system-selected fill behind the holes. Here that fill is gray-green.','Compare checkerboard gaps on the left with the solid backing on the right.','Keep the transparent icon as a general asset. Provide a separate maskable source. Check transparent regions against the destination.','Verify manifest purposes and compare an ordinary transparent source with the installation preview on target platforms.'],
      ['baked-mask','Pre-masked icon','A rounded tile baked into the artwork commits to a silhouette before the consumer chooses one.','A second mask can leave an inset outline or cut across the first. The result depends on both shapes.','Compare the left corners with the gray-green slivers inside the rounded-square preview.','Inspect the icon for a baked plate or corner mask. Preserve the mark. Test a second host mask before approving the asset.','Switch between masks. Look for an unexpected second border, empty wedges or a reduced symbol.'],
      ['maskable-icon','Maskable icon safe zone','An edge-to-edge backing survives multiple launcher shapes. The central circle tells you where essential ink is guaranteed space.','The safe circle is smaller than the full box. Full bleed alone cannot protect an oversized mark.','Reduce Symbol box and watch the amount of ink beyond the dashed circle.','Create full-bleed maskable artwork. Keep essential details inside the centered safe circle. Verify the smallest allowed crop and declare its purpose.','Check a circle of radius 40% of the shorter dimension. Verify that only dispensable background falls outside.','PWA safe margin clipping web app manifest maskable icon']
    ],
    model(m,size,maskType){
      const offset=(100-size)/2;
      const symbol=art(100).add(seal(),offset,offset,size);
      const sample=art(100);
      if(m===1)sample.fill(rect(6,6,88,88,22),light);
      if(m===2)sample.fill(rect(0,0,100,100),light);
      sample.add(symbol);
      const lost=violation(symbol,40);
      return {sample,name:'Launcher source',label:maskNames[maskType],note:'Mark beyond safe circle',
        value:lost>0&&lost<.0005?'< 0.05%':rnd(100*lost,1)+'%',lost};
    },
    draw(k,m,mode,size,maskType){
      plate(k);center(k,'Source and safe zone',184,98);center(k,'Stress test',534,98);
      backdrop(k,60,117,248);m.sample.draw(k.c,60,117,248);ring(k,184,241,99.2);
      preview(k,m.sample,534,241,248,maskType===1?52:124,maskType===2?.8:1);
    }
  });

  g.board({
    group:'Android launcher layers',question:'How much space do I need around a moving adaptive icon?',start:'adaptive-layers',
    selector:'Layer plan',controls:['Mark box/48 84 2/ dp','Horizontal shift/-10 10/ dp','Preview mask/Circle,Rounded square'],defaults:[64,6,0],
    links:[adaptive,ios],
    heading:'Leave room for the launcher to move the art',
    evidence:'Android specifies 108 by 108 dp layers with a central 66 dp safe region and an outer reserve for effects. It supports a monochrome layer for theming. The preview uses a 72 dp illustrative mask, one lateral shift and a fixed example theme. It does not predict every launcher. The SVG contains the indicated source layer, without a platform mask or packaging.',
    experiment:'Switch between flattened and separate layers at the same shift. Follow the background stripe. Increase the mark until the outer arc reaches the preview edge. Check the actual launcher with its own mask.',
    rows:[
      ['flattened-app-icon','Flattened launcher artwork','Moving one combined plane keeps the emblem and background stripe welded together.','A single flattened image cannot move the foreground independently of its backing.','The pale stripe moves with the sun as you adjust Horizontal shift.','Build a flattened control for comparison. Preserve the positions of both components. Compare the same movement with separate layers.','Check that the foreground and background displacements are identical in the flattened control.'],
      ['adaptive-layers','Adaptive icon layers','Independent foreground and background artwork allows relative movement while the visible outline stays put.','A symbol can fit at rest and clip under a large shift. A missing full-bleed backing can expose empty space.','The pale stripe stays fixed as the foreground shifts. The left panel shows the unmasked source.','Prepare separate foreground and background layers. Preserve the central emblem. Check safe bounds and preview motion with device masks.','Inspect the source layer dimensions, center the essential artwork and verify the assembled adaptive icon on the intended launcher.'],
      ['themed-icon','Themed launcher layer','A separate single-color silhouette lets the launcher supply a matching color pair.','A meaning carried only by hue can vanish when the layer is tinted. Launcher settings and support vary.','Follow the open bird and wave slots after all colored paths share one tint.','Supply a dedicated monochrome launcher layer with separate counters. Keep the distinctive silhouette. Review it in several system themes.','Preview both the regular adaptive layers and the themed treatment. Check all openings at small size.']
    ],
    model(m,size,shift){
      const fg=art(108).add(m===2?mono(ink):seal(),54-size/2,54-size/2,size);
      const bg=art(108).fill(rect(0,0,108,108),m===2?navy:light);
      if(m!==2)bg.fill('M0 81L108 38V52L0 95Z',mint);
      const sample=m?fg:art(108).add(bg).add(fg);
      const moved=art(108);
      if(m===0)moved.add(sample,shift,0);
      else{
        const tint=m===2?art(108).add(mono('#bfeada'),54-size/2,54-size/2,size):fg;
        moved.add(bg).add(tint,shift,0);
      }
      return {sample,moved,name:['Flattened sample','Foreground layer','Monochrome layer'][m],label:'108 dp source · 72 dp preview',
        note:m===0?'One moving plane':'Independent foreground',value:'Shift '+shift+' dp'};
    },
    draw(k,m,mode,size,shift,maskType){
      plate(k);center(k,'Source · 66 dp guide',184,98);center(k,'Illustrative motion',534,98);
      backdrop(k,60,117,248);m.sample.draw(k.c,60,117,248);
      ring(k,184,241,33/108*248);
      preview(k,m.moved,534,241,238,maskType===1?56:119,72/108);
    }
  });

  g.board({
    group:'Monochrome masks',question:'Why did my notification symbol turn into a solid square?',start:'alpha-icon',
    selector:'Source alpha',controls:['Tint/Indigo,Red,Teal','Mark box/54 116 2/%'],defaults:[1,92],
    links:[spec,['MDN · Defining app icons','https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons']],
    heading:'Test only what the alpha channel carries',
    evidence:'For a web manifest monochrome icon, the client can discard color and use the alpha channel as a mask for a single fill. These previews recolor every path while preserving its alpha. The first source contains an opaque background. The further drawings expose the counter and optionally reduce the opacity of the lower bands.',
    experiment:'Compare an opaque backing with transparent counters. Switch tint and verify that the silhouette stays unchanged. Check whether a faded band remains readable.',
    rows:[
      ['opaque-mask','Opaque mask failure','A solid background fills the entire alpha channel. Recoloring it paints a single tile over the icon’s color differences.','Excellent contrast in the source image gives no protection if the consumer discards all color information.','The right image stays a solid square even as the left mark changes size.','Inspect the alpha channel of the supplied artwork. Preserve the original color version. Check whether a full opaque rectangle hides the intended silhouette.','Compare the original with a single-color silhouette. Check transparent and opaque corners explicitly.'],
      ['alpha-icon','Alpha silhouette','Transparent background and real cutouts let the intended figure survive a single solid tint.','Two opaque internal colors collapse into the same shape. Keep a gap wherever separation matters.','Look at the bird opening and the gaps between the three tinted bands.','Build a monochrome mask with transparent counters. Preserve the outside form. Preview it with contrasting light and dark tints.','Confirm that the alpha channel alone defines every required edge on two backings.'],
      ['partial-alpha','Partial alpha in a mask','Intermediate opacity can keep two bands distinct even after one tint replaces all source colors.','A translucent band depends on the backing and may become too faint to recognize.','Compare the lower waves with the full-strength top disc.','Use controlled alpha levels for secondary parts. Keep the essential silhouette fully opaque. Verify low-opacity detail on the intended surface.','Read the alpha values and verify the rendered result for multiple tints and backgrounds.']
    ],
    model(m,tint,size){
      const fg=seal();
      if(m===2){fg.paths[1].alpha=.65;fg.paths[2].alpha=.35}
      const sample=art(100);
      if(!m)sample.fill(rect(0,0,100,100),light);
      sample.add(fg,(100-size)/2,(100-size)/2,size);
      const colored=art(100).add(sample);
      for(const path of colored.paths)path.color=[ink,red,sea][tint];
      return {sample,colored,name:'Icon before tint',label:'Source vs tinted alpha',
        note:m===0?'Opaque background':'Transparent background',value:['Indigo','Red','Teal'][tint]+' tint'};
    },
    draw(k,m){
      plate(k);center(k,'Color source',184,98);center(k,'Alpha-only tint',534,98);
      backdrop(k,60,117,248);m.sample.draw(k.c,60,117,248);m.colored.draw(k.c,410,117,248);
    }
  });

  g.board({
    group:'Browser tab themes',question:'Can one SVG favicon adapt to light and dark tab bars?',start:'adaptive-favicon',
    selector:'Theme rule',controls:['Tab tint/Neutral,Blue,Green','Output width/12 36 2/ px'],defaults:[0,20],
    links:[['web.dev · Adaptive SVG favicon','https://web.dev/articles/building/an-adaptive-favicon'],
      ['MDN · Preferred color schemes in SVG','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-color-scheme'],
      ['MDN · Icon link selection','https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel']],
    heading:'Theme an asset and test its fallback',
    evidence:'An SVG can contain its own prefers-color-scheme query. The adaptive file exported here uses a dark default ink and changes its fill in a dark context. A browser can choose among icon resources according to format, size and media hints. These enlarged previews emulate two environments. Verify the actual tab, including any fallback favicon and cache behavior.',
    experiment:'Compare the fixed and adaptive SVG on the two bars. Download the adaptive sample and inspect its embedded media rule. Try the fallback separately in the host browser.',
    rows:[
      ['fixed-favicon','Fixed icon color','The same ink reaches each theme, which simplifies fallback handling when the backgrounds are similar.','A dark silhouette can disappear on a dark tab. A separate light background may be required.','Look at the icon on the lower tab and compare it with the top one.','Use the same icon file on both tab themes as a control. Preserve the geometry. Inspect the weaker backdrop at native size.','Check each target browser and verify color contrast on light, dark and tinted UI surfaces.'],
      ['favicon-plate','Self-contained favicon plate','A solid tile gives the silhouette a known neighboring color independent of the tab beneath.','The plate takes up some of a tiny canvas and can look out of place on either theme.','Inspect the external border and the smaller bird in both bars.','Place the emblem on a dedicated solid plate. Preserve internal contrast. Compare the minimum legible size and visible corners.','Verify the plate and symbol as a pair on both themes at native scale.'],
      ['adaptive-favicon','Adaptive SVG favicon','An embedded media rule swaps the fill when the browser presents a dark color scheme. The same paths can serve both themes.','The effective scheme of an embedded image may depend on the host. A browser can also fall back to another icon format.','Compare the fill of the same symbol in the two simulated tab bars.','Embed a dark-scheme fill override inside the SVG favicon. Preserve its default appearance and geometry. Verify both themes and the fallback.','Inspect the default paths and dark media rule. Test actual tabs in supported browsers, including a clean reload.']
    ],
    model(m,tint,size){
      const sample=art();
      if(m===1)sample.fill(rect(0,0,24,24,5),mint).add(mono(ink),2,2,20);
      else sample.add(mono(ink));
      const dark=art().add(sample);
      if(m===2){
        for(const p of sample.paths)p.dark='#ffda8b';
        for(const p of dark.paths)p.color='#ffda8b';
      }
      return {sample,dark,name:'Browser tab SVG',label:Math.min(5,Math.floor(124/size))+'× pixel enlargement',
        note:m===2?'Embedded theme rule':'Fixed palette',value:size+' px source'};
    },
    draw(k,m,mode,tint,size){
      for(const d of [0,1]){
        const y=65+d*162,bg=(d?['#1b2431','#142f43','#13392e']:['#fff','#e3edf8','#e3f7e8'])[tint];
        k.box(24,y,672,150,d?'#101622':'#d7e4df',12);
        k.box(39,y+15,384,120,bg,9);
        const bitmap=raster(d?m.dark:m.sample,size);
        k.c.save();k.c.imageSmoothingEnabled=false;k.c.drawImage(bitmap,62,y+75-size,2*size,2*size);k.c.restore();
        k.word('Tidelark · Passes',160,y+83,20,d?'#fff':ink,650);
        icon('cross',{color:d?mint:sea}).draw(k.c,372,y+61,28);
        k.box(449,y+12,225,126,bg,8);
        const z=size*Math.min(5,Math.floor(124/size));
        k.c.save();k.c.beginPath();k.c.rect(449,y+12,225,126);k.c.clip();
        k.c.imageSmoothingEnabled=false;k.c.drawImage(bitmap,562-z/2,y+75-z/2,z,z);k.c.restore();
      }
    }
  });
})();
