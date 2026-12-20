// The labels and actions belong to this fictional ferry service. Buttons in
// the practice area operate only the adjacent controls on this board.
(() => {
  'use strict';
  const g=window.guide;
  const {ink,sea,navy,red,mint,blue,glow,light,art,rect,circle,raster,icon,seal,
    card,pane,bracket,mark,zoom,lineUp,rnd,center}=window.iconForms;
  const fluent=['Fluent 2 · System icons and modifiers','https://fluent2.microsoft.design/iconography/'];
  const gitlab=['GitLab Pajamas · Iconography','https://design.gitlab.com/product-foundations/iconography/'];
  const material=['Google Fonts · Material Symbols axes','https://developers.google.com/fonts/docs/material_symbols'];
  const apg=['W3C · Button design pattern','https://www.w3.org/WAI/ARIA/apg/patterns/button/'];
  const atl=['Atlassian · Accessibility and icon use','https://atlassian.design/components/icon/usage'];
  const alt=['W3C · Functional images','https://www.w3.org/WAI/tutorials/images/functional/'];
  const w3color=['W3C · Use of color','https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html'];
  const w3contrast=['W3C · Non-text contrast','https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html'];
  const w3math=['W3C · Contrast math','https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'];
  const mirrored=['Material Design 2 · Which elements mirror','https://m2.material.io/design/usability/bidirectionality.html'];
  // Embed internally generated paths. The button or its live caption provides
  // the accessible name, so the SVG itself stays out of the name calculation.
  function glyph(a){
    const svg=new DOMParser().parseFromString(a.svg(''), 'image/svg+xml').documentElement;
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    return document.importNode(svg,true);
  }
  window.iconForms.glyph=glyph;
  function action(root,{name,visual,handler,caption,pressed,explain}){
    let [button,info]=root.children;
    if(!button){
      button=document.createElement('button');
      button.type='button';
      info=document.createElement('small');
      root.append(button,info);
    }
    button.replaceChildren(glyph(visual));
    if(caption){
      button.removeAttribute('aria-label');
      button.append(document.createTextNode(caption));
    }else button.setAttribute('aria-label',name);
    if(pressed==null)button.removeAttribute('aria-pressed');
    else button.setAttribute('aria-pressed',String(!!pressed));
    button.onclick=handler;
    info.textContent=explain;
  }
  const nouns=['ticket','bag','box'];
  const verbs=['Add','Remove','Confirm'];
  const operators=['plus','cross','check'];
  function modify(mode,base,verb,r){
    const subject=icon(nouns[base],{detail:0}),sign=icon(operators[verb],{width:3.4,color:mode?'#fff':sea});
    const a=art();
    if(mode===2){
      const size=21-2*r;
      a.add(subject,.5,12-size/2,size);
    }else a.add(subject,0,0,22);
    const x=22.8-r,y=mode===2?12:22.8-r;
    if(mode){
      if(mode===1)a.fill(circle(x,y,r+1.15),'#fff');
      a.fill(circle(x,y,r),sea);
    }
    const d=r*(mode?1.54:2.45);
    return a.add(sign,x-d/2,y-d/2,d);
  }
  g.board({
    group:'Action modifiers',question:'How can I add a plus to an icon without losing the underlying object?',start:'badge-separation',
    selector:'Relationship',controls:['Subject/Ticket,Bag,Box','Action/Add,Remove,Confirm','Badge radius/3 6 0.25/ units'],defaults:[0,0,4.5],
    links:[fluent,gitlab],heading:'Separate the object and its operation',
    evidence:'In Fluent a filled modifier sits in the lower right. This guide compares that convention with a bare overlay and a separate glyph. A modifier changes the meaning of its host. A neighboring action may need its own label and hit area. If the combination is hard to parse, use words. The example uses a white separator on a white surface.',
    experiment:'Try Remove on the bag. Reduce the badge and inspect the tiny samples, then grow it until the host is hard to recognize. Compare an attached modifier and separate glyph.',
    rows:[
      ['bare-modifier','Bare modifier','A small second shape can add a verb while the larger object supplies the noun.','Where two strokes cross, the plus can look like part of the object or disappear against it.','Trace the lower edge of the subject through the modifier.','Prototype the action as a bare modifier. Preserve the subject silhouette. Check crossings against a separated version.','Name the subject and verb independently at the smallest size. Inspect every overlap.'],
      ['badge-separation','Separated badge','A solid disc with a pale rim keeps the verb readable over the subject’s edge.','A large disc can remove the feature that identifies the subject. A white rim is visible on dark surfaces.','Find the gap between the disc and the ticket edge.','Attach one filled action badge. Preserve the detail that identifies its host. Verify both parts over each supported background.','Check that a switch of background preserves the intended gap or plate. Reconsider size if the host becomes unrecognizable.','overlay icon little plus badge cutout modifier'],
      ['detached-action','Detached action','Separate space gives each part its own outline and prevents stroke collisions.','Two objects in one small cell get less room each. A detached sign can also look independently clickable.','Look at the host width available beside a larger verb.','Separate the action and object visually. Preserve a clear action label. Check whether people expect one target or two.','At actual size ask what each part will do and where to press. Check the focus order and target boundaries.']
    ],
    model(m,b,v,r){
      return {sample:modify(m,b,v,r),name:verbs[v]+' '+nouns[b],label:'One 24-unit cell',note:['Crossing strokes','Fixed white rim','Separate silhouettes'][m],value:'Radius '+r};
    },
    draw(k,m,mode,b,v,r){
      card(k);card(k,370,60);
      center(k,'Subject',187,102);center(k,m.name,533,102);
      icon(nouns[b],{detail:0}).draw(k.c,66,119,242);
      m.sample.draw(k.c,412,119,242);
    }
  });

  const heart='M12 20L4.1 12C-1 6.5 7 0 12 6.75C17 0 25 6.5 19.9 12Z';
  const flag='M5 21V4H19L15 9L19 14H5';
  const ribbon='M6 3H18V21L12 17L6 21Z';
  const marks=[heart,flag,ribbon],names=['Favorite','Flag','Bookmark'];
  function active(mark,mode,on,width){
    const a=art().line(marks[mark],width+(on&&mode===0?1.35:0),ink);
    if(on&&mode===1)a.fill(mark===1?'M5 4H19L15 9L19 14H5Z':marks[mark],ink);
    if(mode===2){
      const b=art().add(a,1,0,22);
      if(on)b.line('M5 22H19',2,ink);
      return b;
    }
    return a;
  }
  function toggleCard(k,x,drawing,selected){
    card(k,x,64,319,316);
    center(k,selected?'Selected':'Unselected',x+159.5,102);
    k.box(x+58,125,203,203,'#f1f5f4',34);
    pane(k,drawing,x+88,155,143);
    center(k,'aria-pressed = '+selected,x+159.5,360,245,16,sea);
  }
  g.board({
    group:'Selected icons',question:'How do I show which icons are selected without relying on a color change?',start:'filled-selection',
    selector:'Selected appearance',controls:['Toggle/Favorite,Flag,Bookmark','Base weight/1 3 0.25/ units','Live button/Unselected,Selected'],defaults:[0,1.75,1],
    links:[material,fluent,apg],heading:'Make the appearance agree with the button state',
    evidence:'Fluent uses filled variants for emphasis or selection. Material Symbols offers independent fill and weight axes. These custom drawings imitate the choices with explicit paths. A web toggle can expose its state with aria-pressed while retaining a stable name. Activate the live button below the samples with Space or Enter. Only this study’s setting changes.',
    experiment:'Toggle the live button and watch which sample gets the pointer. In the 16-pixel proof, compare a fine change in weight with a filled interior and a separate bar.',
    rows:[
      ['weight-selection','Weight change','Thicker edges can emphasize selection while retaining the same open interior.','A subtle increase may disappear at a small size or be mistaken for a different drawing style.','Compare the outline widths and the white space inside the heart.','Keep the same contour and thicken its selected outline. Preserve the button name and verify state changes by keyboard and at the smallest size.','Read the state on a single isolated button and next to its opposite. Check both with assistive technology.'],
      ['filled-selection','Filled selection','Filling an enclosed outline changes a large visible area without changing the icon’s identity.','A filled shape may mean importance in a different product. An open motif may need a deliberate redraw.','Change to Flag and check that only its cloth fills.','Pair a selected fill with a matching empty silhouette. Keep a stable button name. Verify the fill and pressed state switch together.','Check pointer, Enter and Space. Confirm the accessible pressed state and preview agree after restoring the page.','solid outline favorite toggle heart active icon'],
      ['selection-bar','Selection bar','A separate bar can indicate the current choice even when the object has little useful area to fill.','A bar needs dedicated space. It may read as a focus ring fragment if selection and keyboard focus look alike.','Compare the available icon area with and without room for the line.','Reserve space for a persistent selection indicator. Keep focus visually distinct. Verify keyboard travel leaves the selection cue on its owner.','Tab away after pressing the button. Confirm the cue remains, focus moves normally and the indicator has sufficient contrast.']
    ],
    model(m,t,w,on){
      const pair=[false,true].map(a=>active(t,m,a,w)),sample=pair[on],name=names[t]+' route';
      return {sample,pair,name,label:'Press the live button below',note:'Live · '+name,value:on?'Selected':'Unselected',
        practice:(root,set)=>action(root,{name,visual:sample,pressed:on,handler:()=>set(3,1-on),explain:'Toggle '+name+' via Enter, Space or click. Only the sample state changes.'})};
    },
    draw(k,m,mode,t,w,on){
      m.pair.forEach((v,i)=>toggleCard(k,27+i*346,v,!!i));
      const x=186.5+346*on;
      k.line([[x-12,112],[x,121],[x+12,112]],red,4);
      k.box(x-117,133,234,189,null,15,sea,2);
    }
  });

  function subscription(m,t,on){
    const names=['Departure alerts','Saved route','Favorite crossing'],label=names[t];
    const desc=[['Turn alerts on','Turn alerts off'],['Save route','Unsave route'],['Add to favorites','Remove from favorites']][t][on];
    const sample=t?active(t===1?2:0,1,!!on,1.8):icon('bell');
    if(!t&&on)sample.fill('M4 17H20L18 14V10A6 6 0 0 0 6 10V14Z');
    const name=m===2?desc:label,caption=m?name:'';
    const packed=m===2?'Action button':'Toggle button';
    return {sample,name,caption,packed,label:'Local example only',note:packed,value:on?'Now on':'Now off',
      practice:(root,set)=>action(root,{name,visual:sample,handler:()=>set(2,1-on),caption,pressed:m===2?null:on,
        explain:'Activate this example to change the setting. The SVG inside the button is hidden from assistive technology.'})};
  }
  g.board({
    group:'Accessible names',question:'Should a screen reader say bell or tell me what pressing the icon does?',
    selector:'Button semantics',controls:['Subject/Alerts,Saved route,Favorites','Current state/Off,On'],defaults:[0,0],
    links:[alt,atl,apg],heading:'Give the control one useful name',
    evidence:'W3C advises describing the action of a functional image. Atlassian separates standalone and redundant icons. In this example the button has an accessible name and its nested SVG is decorative. A stable name plus pressed state and a changing command name are two different patterns. Test the real accessibility tree and output in the intended language.',
    experiment:'Switch the state with Space on the local example. Compare which string changes on the board. Then use an accessibility inspector to examine the button name and pressed state.',
    rows:[
      ['icon-button-name','Icon-only name','A concise name on the button communicates the action even if the picture is invisible or ambiguous.','A hidden name alone cannot help sighted people who do not understand the icon. Add a visible label when needed.','The icon has no adjacent text. Read the name and state shown underneath it.','Give the icon-only toggle a localized functional name. Keep the SVG decorative. Verify the button exposes one name and the current pressed state.','Inspect the accessibility tree and keyboard activation. Ask a new user to predict the action from the visible interface.','aria label accessible action screen reader icon'],
      ['decorative-glyph','Redundant symbol','Visible button text can supply the accessible name. Hiding the duplicate symbol keeps the name short.','If the picture adds a warning or status missing from the text, hiding it can discard information.','Compare the visible wording and the name line.','Let visible text name the toggle. Preserve any extra status in the accessible output. Check that the graphic is not announced twice.','Read the control in sequence with neighboring controls. Check the text matches its name and the state is announced once.','decorative image aria hidden duplicate icon label alt text'],
      ['command-label','Changing command','A command button names the next action. When the current setting changes, the next action can change too.','A changing label may cause layout shifts. Mixing it with a pressed state can make the action hard to interpret.','Compare what the button offers to do with the current setting in the footer.','Name the command after the next operation. Preserve the current setting elsewhere. Verify the name updates after success and remains correct after failure.','Run the command twice. Check the offered action, current state and keyboard focus each time.']
    ],
    model:subscription,
    draw(k,m,mode,t,on){
      card(k,25,60,670,326);
      const w=m.caption?390:99,x=360-w/2;
      k.box(x,86,w,92,'#f3f6f5',15,ink,2);
      pane(k,m.sample,x+22,104,55);
      if(m.caption)center(k,m.caption,x+224,141,270,24);
      const lines=[['Button name',m.name],['Name from',m.caption?'Visible text':'aria-label'],['Pressed state',mode===2?'Not used':String(!!on)],['SVG','aria-hidden = true']];
      lines.forEach(([term,value],i)=>{
        const y=223+41*i;
        k.word(term,80,y,18,sea,600);k.word(value,300,y,21,ink,650,'left',350);
        if(i!==3)k.line([[80,y+12],[640,y+12]],'#dbe7e2',1);
      });
    }
  });
  const statuses=['On time','Delayed','Cancelled'];
  const statusColors=[sea,'#96510b',red];
  function status(mode,i,one){
    const color=one?ink:statusColors[i],a=art();
    const figure=[circle(12,12,10),'M12 1L23 21H1Z',rect(3,3,18,18,4)][mode?i:0];
    a.fill(figure,color);
    if(mode){
      if(i===1)a.line('M12 9V14M12 17.5V17.5',2.2,'#fff');
      else a.add(icon(i?'cross':'check',{width:3.2,color:'#fff'}),3,3,18);
    }
    return a;
  }
  g.board({
    group:'Status symbols',question:'Can people still tell which ferry is cancelled if all the dots print black?',start:'status-shapes',
    selector:'Encoding',controls:['Output/Full color,One ink','Inspect row/Fern Quay,North Bell,Rose Pier'],defaults:[0,1],
    links:[w3color,atl],heading:'Do the marks keep their meaning without hue?',
    evidence:'WCAG asks that color have a visible companion when it carries meaning. Distinct shapes can preserve differences, while text can make those differences explicit. One ink replaces every status color with the same ink. This tests that loss only. It does not simulate a person’s color vision. The three symbols are examples for this timetable.',
    experiment:'Hide the key and predict which departure is cancelled. Try One ink, then switch from identical dots to shapes and to direct labels. Repeat with unfamiliar readers.',
    rows:[
      ['status-hue','Color-only status','A learned palette can help distinguish rows when the colors are visible and their meanings are known.','Identical shapes lose all their status information in a single ink. A color key cannot restore a distinction that has vanished.','Switch to One ink. Compare the three status dots and their key.','Audit every state encoded only by color. Preserve the palette. Add another visible cue and verify the information survives in one ink.','Cover row names and compare just the marks. Confirm each status still has a visible distinction without color.'],
      ['status-shapes','Redundant status shapes','Different silhouettes and internal signs preserve distinctions when every mark uses the same ink.','A visible difference does not guarantee a shared meaning. The triangle may say warning without saying delayed.','Follow the outline and inner glyph for each departure.','Pair each status color with a distinct silhouette and internal sign. Keep route labels unchanged. Check identification in color and one ink.','Ask readers to match each row to the key in one ink. Separately ask for the meaning without the key.','colored dots red green color blind icon shape coding'],
      ['status-caption','Direct status label','A word beside the symbol explains the condition without requiring a lookup in a separate key.','Labels need room for translation. Truncating similar words may remove the distinguishing part.','Read only the departure row and ignore the key.','Place the localized condition next to its symbol. Preserve the compact shape cue. Verify wording, wrapping and accessible status at the narrowest width.','Hide the key and verify the exact condition can still be read. Check the same content in the accessibility tree.']
    ],
    model(m,one,row){
      const samples=[0,1,2].map(i=>status(m,i,one));
      return {sample:samples[row],samples,name:statuses[row]+' indicator',label:one?'Single-ink proof':'Color proof',note:'Inspecting '+['Fern Quay','North Bell','Rose Pier'][row],value:statuses[row]};
    },
    draw(k,m,mode,one,row){
      card(k,25,60,670,325);
      const routes=['Fern Quay','North Bell','Rose Pier'];
      routes.forEach((s,i)=>{
        const y=95+i*75;
        if(i===row)k.box(49,y-20,621,66,'#eef5f1',9,sea,1.5);
        k.word('0'+(7+i)+'.45',75,y+20,20,sea,650);
        k.word(s,182,y+20,24,ink,650);
        m.samples[i].draw(k.c,421,y-11,48);
        if(mode===2)k.word(statuses[i],484,y+20,22,ink,650);
      });
      k.line([[50,311],[670,311]],'#cfdfd8',1.5);
      m.samples.forEach((a,i)=>{
        a.draw(k.c,82+i*197,331,30);k.word(statuses[i],120+i*197,352,17,ink,650);
      });
    }
  });

  // Relative luminance of an opaque sRGB triplet and contrast before rounding.
  function luminance(hex){
    const linear=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
  }
  function ratio(a,b){
    const y=luminance(a),z=luminance(b);
    return (Math.max(y,z)+.05)/(Math.min(y,z)+.05);
  }
  Object.assign(window.iconForms,{luminance,ratio});
  const gray=n=>'#'+n.toString(16).padStart(2,'0').repeat(3);
  const readRatio=v=>v.toFixed(3)+'∶1';
  g.board({
    group:'Local contrast',question:'Why does half of my search icon vanish on a two-tone background?',start:'contrast-keyline',
    selector:'Backing',controls:['Icon gray/0 200 1/ of 255','Right background/0 230 1/ of 255'],defaults:[55,72],
    links:[w3contrast,w3math],heading:'Check the information people need to see',
    evidence:'WCAG 2.2 uses a 3 to 1 threshold for necessary non-text cues against adjacent colors, with exceptions including inactive controls. These opaque sRGB examples compare the main icon stroke to its immediate neighbor on each side before rounding. Text has separate criteria. Antialiasing can weaken fine edges. This is a local color calculation, not an accessibility audit.',
    experiment:'Set the icon gray equal to the right background and watch that half disappear. Add a white edge. Try icon gray 148, then 149 and compare the unrounded threshold result.',
    rows:[
      ['contrast-split','Split background','Checking the stroke against both adjacent colors reveals a weak section that a single background swatch can miss.','A worst-case number alone cannot tell whether the lost segment carries essential information. Here the handle sits on the right.','Inspect the handle and compare the two contrast figures.','Measure the required icon stroke against every adjacent region. Preserve the background. Verify the weakest essential segment at actual size.','Test all possible crops and interactive states. Compare the raw ratios to the relevant criterion before rounding.'],
      ['contrast-keyline','Contrast keyline','A narrow light outline around the stroke gives its dark center a known immediate neighbor across a changing image.','Very thin outlines can disappear when rasterized. A thick halo can close small counters.','Find the white edge of the handle, then check the smallest sample.','Add a narrow contrasting edge to the symbol. Preserve the open counter. Check the core stroke and actual raster over light, dark and split surfaces.','At intended display size inspect the continuous edge. Verify the core stroke against its backing before relying on it.','white halo outlines icon contrast on image busy background'],
      ['contrast-plate','Opaque backing plate','A solid panel controls the immediate background of the entire icon, including open spaces.','The panel obscures the picture underneath. If its boundary is required to identify the control, that edge needs a separate contrast check.','Compare the counter inside the magnifier and the area hidden behind it.','Put an opaque plate under the essential icon. Preserve nearby image content. Verify symbol contrast and any required edge or focus indicator independently.','Use variable image crops and check actual rendering. Distinguish the icon-to-plate measurement from the plate-to-page measurement.']
    ],
    model(m,fg,bg){
      const color=gray(fg),back=gray(bg),sample=art();
      if(m===1)sample.add(icon('search',{width:5,color:'#ffffff'}));
      if(m===2)sample.fill(rect(0,0,24,24,5),'#ffffff');
      sample.add(icon('search',{width:2.2,color}));
      const left=ratio(color,'#ffffff'),right=ratio(color,m?'#ffffff':back),minimum=Math.min(left,right);
      return {sample,back,left,right,minimum,name:'Search over split tones',label:'Core stroke vs neighbor',
        note:minimum>=3?'At least 3 to 1':'Below 3 to 1',value:'Weakest '+readRatio(minimum)};
    },
    draw(k,m,mode,fg,bg){
      card(k,25,60,670,326);
      k.box(49,83,320,280,'#ffffff',10,'#c7d7d1',1.1);
      k.box(209,83,160,280,m.back,[0,10,10,0]);
      m.sample.draw(k.c,89,103,240);
      [m.left,m.right].forEach((ratio,i)=>{
        const y=117+i*126;
        k.word(['Left · ','Right · '][i]+(mode?'white backing':i?'gray '+bg:'white'),405,y,18,sea,650);
        k.word(readRatio(ratio),405,y+42,29,ink,700);
        k.word(ratio>=3?'Meets 3 to 1':'Below 3 to 1',405,y+72,18,ratio>=3?sea:red,700);
      });
      k.line([[405,211],[654,211]],'#c8d6d1',1.4);
    }
  });

  function locale(m,w){
    const icons=[art().add(icon('arrow',{width:w}),24,0,-24,24),icon('clock',{width:w}),
      art().line('M6 3.5L20 12L6 20.5Z',w,ink)];
    const rtl=icons.map((a,i)=>m===1||m===2&&i===0?art().add(a,24,0,-24,24):a);
    return {icons,rtl};
  }
  g.board({
    group:'Reading direction',question:'Which icons should flip when I change the interface to right-to-left?',start:'selective-mirror',
    selector:'RTL policy',controls:['Inspect/Back,Clock,Play','Stroke/1 3 0.25/ units'],defaults:[0,2],
    links:[mirrored],heading:'Decide what each direction means',
    evidence:'Material Design 2 reverses logical navigation for right-to-left interfaces and retains familiar clock and playback directions. This board holds the example columns fixed to isolate glyph behavior. It follows one system. Check the target platform, locale and exact action, especially for media controls and directional objects in the physical world.',
    experiment:'Read the left-to-right Back arrow. In the lower row flip every symbol and read the clock, then try a rule that mirrors only logical navigation.',
    rows:[
      ['fixed-direction','Fixed orientation','Physical objects such as a clock can retain their familiar orientation while the surrounding text changes direction.','Applying this to every icon also leaves logical Back pointing the same way when the navigation order reverses.','Read the clock hands and then the Back arrow.','Keep the orientation of physical symbols. Preserve their meaning. Review each logical navigation icon separately under both layout directions.','Check a real translated screen. Confirm the configured back action matches its arrow and real-world objects have not been inverted.'],
      ['blanket-mirror','Blanket mirroring','Reflecting the whole set quickly reveals which drawings have a directional shape.','A clock can show a different time and a familiar playback triangle can reverse. Some asymmetric artwork must retain its orientation.','Follow the short clock hand after the flip.','Generate a reflected proof of the icon set. Keep originals intact. Flag changed times, media directions and other unintended reversals before implementation.','Compare each reflected mark with its actual function. Verify the final product does not mirror labels or brand artwork accidentally.'],
      ['selective-mirror','Selective mirroring','A direction rule per meaning can reverse logical Back while retaining the meaning of the clock and media symbols.','An arrow for a real turn can look identical to an arrow for navigation history. The glyph alone cannot pick the rule.','In the lower row check that Back changes but the two other drawings match.','Tag directional icons by function. Mirror logical navigation where appropriate. Preserve physical cues and verify playback conventions in both locales.','Check actual actions, labels, reading direction and keyboard order with people familiar with the target layout.','RTL bidirectional flip arrow localization right to left']
    ],
    model(m,t,w){
      const {icons,rtl}=locale(m,w);
      return {sample:rtl[t],icons,rtl,name:['Back','Clock','Play'][t]+' in RTL',label:'Columns fixed for inspection',note:['Keep all','Reverse all','Reverse navigation'][m],value:'Inspect '+['Back','Clock','Play'][t]};
    },
    draw(k,m,mode,t,w){
      card(k,25,60,670,325);
      const step=151;
      k.box(211+t*step,78,132,285,'#edf6f1',10,sea,1.3);
      ['Back','Clock','Play'].forEach((name,i)=>center(k,name,277+step*i,111,125,18));
      [m.icons,m.rtl].forEach((items,i)=>{
        const y=134+i*122;
        center(k,i?'Right to left':'Left to right',115,y+53,152,19,sea);
        items.forEach((a,j)=>a.draw(k.c,231+step*j,y,92));
      });
      k.line([[50,239],[665,239]],'#c9d8d0',1.4);
    }
  });
})();
