(() => {
const title="Web design & frontend aesthetics",description="Resize a working storefront. Test grids, color contrast, keyboard states and error recovery.";
const grid=['MDN · CSS grid layout','https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids'];
const tokens=['USWDS · Design tokens','https://designsystem.digital.gov/design-tokens/'];
const disclosure=['WAI · Disclosure pattern','https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/'];
const tracks=(b,e)=>e===2?'repeat(2,minmax(0,1fr))':'repeat('+(e?'auto-fill':'auto-fit')+',minmax(min(100%,'+b+'px),1fr))';
const width='Page width/280 900 10/ px/Simulated CSS width. Wide pages scale down to fit the preview.';
window.atlas({title,description,html:true,scope:'A local storefront made with live HTML and CSS. Width is measured inside the sample page. Scaled previews help compare layouts. Check real text size, keyboard access and zoom in your target browser.',chapters:[
['Responsive composition',[width,'Stack below/340 720 10/ px','Headline minimum/18 34/ px','Fluid slope/2 8 0.5/ cqi'],
[['MDN · Container queries','https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_size_and_style_queries'],['MDN · Responsive design','https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design']],
'Choose breakpoints from content','The hero responds to its own container. One cqi is one percent of the container’s inline size. A clamp keeps the heading between its minimum and 56 px. The query switches layout independently of type.','Resize across the breakpoint, then lower the type minimum to see when the fluid term takes over.',[
['container','Container breakpoint',[670,550,24,6],'A component can stack when its own slot gets narrow, even on a wide page.','A breakpoint chosen only from device labels can leave a crowded sidebar.','Move the width just below the breakpoint.','Switch the hero from two columns to one based on the parent width. Hold the browser width fixed and test the same component in the main column and a sidebar.'],
['fluid','Fluid typography',[520,440,20,7],'A bounded relative size lets the headline grow with its container while preserving readable limits.','At either clamp limit the size stops changing. Production type also needs zoom and user preference tests.','Watch the measured heading size and line break.','Scale the headline fluidly between a minimum and maximum size. Keep the text unchanged. Test a long title at both bounds and just before a line wraps.'],
['stack','Mobile stacking',[330,480,26,4],'Putting the image before the copy lets each use the full available width.','A tall illustration can push the primary action below the first screen.','Compare where the action lands when the image stacks.','Stack text and imagery on small screens. Preserve meaningful reading order. Check that the image gets shorter and the call to action remains reachable without horizontal scrolling.']]],
['Grid and flow',[width,'Track minimum/110 300 1/ px','Gap/4 40 2/ px','Track rule/Auto fit,Auto fill,Fixed two','Products/1 6'],
[grid,['W3C · Auto-fit and auto-fill','https://www.w3.org/TR/css-grid-1/#auto-repeat'],['MDN · Grid track syntax','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-columns']],
'Use the actual grid algorithm','A repeating minimum and a flexible maximum divide remaining width after gaps. Auto-fit collapses a column only when no product occupies or spans it anywhere in the grid. Auto-fill keeps a place for every column that fits. Fixed two uses minmax(0, 1fr) and ignores the adaptive minimum.','Set two products on a wide page and compare fit with fill. Add four more products.',[
['auto-fit','Auto-fit tracks',[690,168,18,0,2],'When the whole catalog has fewer products than available columns, auto-fit collapses the unused columns. The occupied ones share the space.','A short last row can still have a gap. A product higher up in the same column keeps that column open.','Start with two products at 690 px, then add three. Watch the space after the fifth card.','Use auto-fit with a minimum track width. Keep the gap and product count fixed. Widen a sparse row and check that empty tracks collapse so the cards can expand.'],
['auto-fill','Auto-fill tracks',[690,168,18,1,2],'Keeping empty tracks can preserve card size across sparse and full collections.','Unused columns leave blank space that can resemble missing content.','Look at the gap beyond the second product.','Use auto-fill to retain empty tracks in a sparse product grid. Keep the minimum and gap unchanged. Compare the first card against a full row at the same width.'],
['fixed-grid','Fixed track count',[690,168,18,2,2],'Declaring two equal tracks keeps a deliberate pairing even when three cards could fit. Each track can shrink to zero before its content is considered.','A small container can make the cards too narrow. The adaptive minimum is unused in this mode.','Narrow the viewport and compare with Auto fit. Check the names below the images.','Set two equal columns with minmax(0, 1fr). Keep source order intact. Check a long product name and switch to one column when the content needs more room.'],
['gutters','Gutters and wrapping',[610,176,26,0,5],'Every gap consumes available room. Increasing the gutter can move a whole item to the next row.','More whitespace can add rows faster than expected.','Increase gap until the first row loses an item.','Change only the grid gap. Preserve the minimum card width and item order. Test one pixel either side of the wrap threshold and verify that no card clips.']]],
['Design systems',['Accent/Pine,Clay,Indigo','Spacing unit/3 12/ px','Corner radius/0 32/ px','Heading face/Editorial,Plain','Theme/Light,Dark'],
[tokens,['USWDS · Spacing units','https://designsystem.digital.gov/design-tokens/spacing-units/']],
'Change a role once','The badge, title, action and surrounding panel share semantic variables. The spacing unit is multiplied for gutters and padding. Surface, text and accent need coordinated foreground colors.','Switch theme without changing the product. Locate every use of the accent and spacing variables.',[
['tokens','Semantic color tokens',[0,7,9,0,0],'A shared accent role updates badges and actions together. Theme-specific text colors preserve hierarchy.','Sharing one color across unrelated roles can make passive labels look clickable.','Find the accent in both the badge and action.','Define semantic tokens for surfaces, text and actions. Leave component structure intact. Remap the theme and check every use of each role for legibility.'],
['spacing','Spacing rhythm',[1,10,3,1,0],'Multiples of a common unit make the space inside related groups smaller than the space around them.','A large base unit consumes a narrow layout quickly.','Compare the gap around the card with the gap under its title.','Set component spacing from one shared scale. Keep type and content fixed. Change the base step and inspect both nested gaps and the outer margin.'],
['shape','Shape and voice',[2,6,26,0,1],'Repeating a radius and type treatment gives unrelated elements a family resemblance.','A radius near half the control height makes a rectangular action read as a pill.','Look at the action and outer image corners.','Coordinate type and corner radius across the storefront. Keep the layout fixed. Verify that the primary action is still distinguishable from passive surfaces.']]],
['Components and states',['Component/Save toggle,Disclosure,Exclusive choices','Initial state/Rest,Selected,Unavailable','Focus ring/1 6/ px','Control padding/6 20/ px'],
[disclosure,['WAI · Button pattern','https://www.w3.org/WAI/ARIA/apg/patterns/button/'],['WAI · Radio group pattern','https://www.w3.org/WAI/ARIA/apg/patterns/radio/']],
'Match semantics to state','A toggle reports pressed, a disclosure reports expanded and native radio buttons share one checked value. The disabled preset prevents activation. Keyboard focus and selection are separate states.','Use Tab to reach the example. Test Space on the toggle, Enter on the disclosure and arrows within the radio group.',[
['toggle','Pressed toggle',[0,0,3,12],'A stable button label and pressed state distinguish a persistent choice from a one-off command.','Color alone is an unreliable state signal.','Toggle Save and check the state readout.','Build a favorite toggle with a stable accessible name. Preserve keyboard focus after activation. Test Space and Enter and check that aria-pressed matches the visual state.'],
['disclosure','Progressive disclosure',[1,1,4,10],'A short summary can hide supplementary detail until requested.','Hiding essential buying information forces extra work.','Expand the care note and inspect the state.','Put optional care instructions in a disclosure. Keep price and purchase controls visible. Verify keyboard activation, aria-expanded and the hidden state of the details.'],
['radios','Exclusive variants',[2,0,3,10],'Native radio choices provide one selected size and familiar arrow-key movement.','Separate toggles would allow incompatible sizes to coexist.','Change size with the keyboard.','Use a labeled native radio group for product size. Keep the available sizes unchanged. Check arrow-key navigation and verify that only one choice is selected.']]]],
setup(st){
 const resize=()=>{
   const page=st.root.querySelector('.fs-page');
   if(page&&st.root.clientWidth){
     const width=st.root.clientWidth;
     page.style.zoom=page.hasAttribute('data-adapt')?1:Math.min(1,width/parseFloat(page.style.width));
     st.measure?.();
   }
 };
 const ro=new ResizeObserver(resize);ro.observe(st.root);
 st.resize=resize;
 return {
   update(changed){st.fresh=true;if(changed){st.ui={};st.measure=null;st.cancel?.()}},
   reset(){st.ui={};st.fresh=true;st.cancel?.()},
   deactivate(){st.cancel?.()},
   dispose(){ro.disconnect();st.cancel?.();st.root.onchange=null}
 }
},
paint(root,s,[a,b,d,e,f],t,st){
 if(!st.fresh)return;st.fresh=false;st.measure=null;st.cancel?.();st.cancel=null;
 const j=s.chapter,uid='fs-'+root.id,w=j<2?a:540,unit=j===2?b:7,r=j===2?d:10,dark=j===2&&f;
 const pic=(n=0)=>`<svg viewBox="0 0 220 170" role="img" aria-label="Glazed ceramic vessel">
 <rect width="220" height="170" fill="${['#e3cfb6','#c4d5ca','#c6d3db'][n%3]}"/>
 <circle cx="175" cy="33" r="77" fill="#ffffff38"/><ellipse cx="106" cy="144" rx="72" ry="9" fill="#40312832"/>
 <path d="M75 41H145Q128 66 155 82Q183 111 145 143H75Q37 111 65 82Q92 66 75 41" fill="${['#be6743','#24685f','#56558b'][n%3]}"/>
 <ellipse cx="110" cy="41" rx="35" ry="6" fill="#512d29"/><path d="M60 99Q109 119 160 99M60 109Q111 129 160 109" stroke="#fff4dd" stroke-width="4" fill="none"/></svg>`;
 const disabled=j===3&&b===2?'disabled':'';
 const key=j===3?a+'-'+b:'save';
 if(st.ui.key!==key)st.ui={key,pressed:j===3&&b===1};
 const on=st.ui.pressed;
 const buttons=j===3&&a===2?`<fieldset ${disabled}><legend>Size</legend>${['Small','Medium','Large'].map((size,i)=>`<label><input type="radio" name="${uid}" value="${size}" ${i===(st.ui.radio??+on)?'checked':''}>${size}</label>`).join('')}</fieldset>`:
 `<button ${disabled} ${j===3&&a===1?'aria-controls="'+uid+'-note" aria-expanded':'aria-pressed'}="${on}">${j===3&&a===1?'Care notes':'Save'}</button>
 <div id="${uid}-note" ${j===3&&a===1&&on?'':'hidden'}>Wash by hand and dry on a soft cloth.</div>`;
 const query=j===0?b:460;
 const cards=j===1?`<div class="fs-grid" style="gap:${d}px;grid-template-columns:${tracks(b,e)}">${Array.from({length:f},(_,i)=>`<div>${pic(i)}<strong>${['Dune','Grove','Mist'][i%3]} No. ${i+1}</strong></div>`).join('')}</div>`:
 `<div class="fs-hero">${pic()}<div class="fs-copy"><small>Stoneware · $42</small><h3>Quiet forms</h3><p>A hand-thrown vessel with a satin glaze.</p>${buttons}</div></div>`;
 root.innerHTML=`<style>
 #${uid}{width:${w}px;container-type:inline-size;margin:auto;color:${dark?'white':'#232921'};background:${dark?'#21272d':'#fffaf0'};font:16px/1.4 'Segoe UI',sans-serif;--unit:${unit}px;--radius:${r}px;--accent:${['#15574e','#92371e','#424491'][j===2?a:0]}}
 #${uid} .fs-hero{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:calc(3 * var(--unit));padding:calc(3 * var(--unit))}
 #${uid} .fs-grid{display:grid;padding:16px;overflow-wrap:anywhere}
 #${uid} svg{width:100%;height:auto;border-radius:var(--radius);display:block;margin-bottom:var(--unit)}
 #${uid} h3{font:650 ${j===0?'clamp('+d+'px,'+e+'cqi,56px)':'34px'}/1.06 ${j===2&&e?'system-ui':'Georgia'};text-transform:none;color:inherit;letter-spacing:-.03em;margin:calc(2 * var(--unit)) 0;overflow-wrap:anywhere}
 #${uid} small,#${uid} button{display:inline-block;background:var(--accent);border-radius:var(--radius);padding:var(--unit);font-weight:600;color:white;border:0}
 #${uid} button{padding:${j===3?e:unit*1.6}px 20px;margin-block:var(--unit)}
 #${uid} button:is([aria-pressed=true],[aria-expanded=true])::before{content:'✓ '}
 #${uid} button:hover:not(:disabled){filter:brightness(1.14)}
 #${uid} button:active:not(:disabled){transform:translateY(2px)}
 #${uid} :focus-visible{outline:${j===3?d:3}px solid #ca5c13;outline-offset:3px}
 #${uid} fieldset{display:flex;flex-wrap:wrap;border:0;gap:8px;padding:${j===3?e:10}px 0;min-width:0}
 #${uid} label{display:flex;align-items:center;gap:4px}
 #${uid} :disabled{opacity:.55}
 @container (width < ${query}px){#${uid} .fs-hero{grid-template-columns:1fr}}
 </style><div class="fs-page" id="${uid}" style="width:${w}px;${j>1?'max-width:100%':''}" ${j>1?'data-adapt':''}><div style="padding:16px 21px;border-bottom:1px solid #9996;letter-spacing:3px;font-weight:700">LOAM / 04</div>${cards}</div><div class="fs-read" role="status" style="background:#192e39;color:white;padding:13px;font:600 14px/1.5 system-ui"></div>`;
 st.resize();
 const find=q=>root.querySelector(q),btn=find('button'),read=()=>{
 const el=find('.fs-grid,.fs-hero'),cols=getComputedStyle(el).gridTemplateColumns.split(' ').filter(x=>parseFloat(x)>0).length;
 const page=find('.fs-page'),size=page.offsetWidth;
 const mode=j===3&&a===2?find(':checked').value:!btn?'':
   btn.hasAttribute('aria-expanded')?(btn.getAttribute('aria-expanded')==='true'?'Details open':'Details closed'):
   btn.getAttribute('aria-pressed')==='true'?'Saved':'Not saved';
 const info=[size+' CSS px',cols+' active column'+(cols===1?'':'s')];
 if(j===0){
   const heading=parseFloat(getComputedStyle(find('h3')).fontSize),target=size*e/100;
   info.push('Stack below '+b+' px','Heading '+heading.toFixed(1)+' px'+(target<=d?' · at minimum':target>=56?' · at maximum':' · fluid'),'Target '+target.toFixed(1)+' px');
 }
 if(j===1)info.push('Track '+parseFloat(getComputedStyle(el).gridTemplateColumns).toFixed(1)+' px',e===2?'Fixed pair':'Minimum '+b+' px');
 if(mode)info.push(disabled?'Unavailable':mode);
 if(j===3)info.push('Keyboard ring '+d+' px');
 if(+page.style.zoom<1)info.push('Scaled to '+Math.round(+page.style.zoom*100)+'%');
 find('.fs-read').textContent=info.join(' · ');
 };
 if(btn)btn.onclick=()=>{const attr=btn.hasAttribute('aria-expanded')?'aria-expanded':'aria-pressed';const next=btn.getAttribute(attr)!=='true';st.ui.pressed=next;btn.setAttribute(attr,next);if(attr==='aria-expanded')find('#'+uid+'-note').hidden=!next;read()};
 root.onchange=event=>{
   if(event.target.type==='radio')st.ui.radio=[...root.querySelectorAll('input[type=radio]')].indexOf(event.target);
   read();
 };
 st.measure=read;read();
}
});
for(const item of window.guide.items.filter(t=>t.group==='Grid and flow')){
 const [,b,d,e]=item.fields.map(f=>f[3]);
 item.code='```css\n.cards {\n  display: grid;\n  gap: '+d+'px;\n  grid-template-columns: '+tracks(b,e)+';\n}\n```';
}
})();
