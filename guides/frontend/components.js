// Native browser behavior. Opening an overlay is always an explicit action.
(() => {
  const {study,css,mdn,art}=window.guide.shop;
  const details=mdn('Details and grouped disclosures','HTML/Reference/Elements/details');
  const inert=mdn('Interaction with inert content','HTML/Reference/Global_attributes/inert');
  const controls=`& .commands{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
    & .trace{padding:10px 12px;background:#d7e7dc;color:#12473d;margin-top:12px;border-radius:4px;font:600 15px/1.5 system-ui;overflow-wrap:anywhere}
    & .trace:empty{display:none}
    & .ghost{background:transparent;color:var(--green);border:1px solid #90ab9d}
    & .note-field{display:block;width:100%;margin-top:5px;border:1px solid #977b61;border-radius:4px;padding:8px 10px;background:white;min-height:44px}
    & .node{padding:12px;background:#efe2ca;border-radius:6px;min-width:0}`;
  const trace='<div class="trace"></div>';
  const entries=['Making','Glazes','Care','Delivery'];
  const notes=['Wheel thrown in two passes and trimmed by hand.','A soft satin green over a pale clay body.','Rinse with a soft sponge and leave to dry.','Collect at the studio on Saturday afternoon.'];
  function disclosureAttrs(m,current,i,name){
    const attrs=[m===1?'name="'+name+'"':'',i===current?'open':m===2?'open="false"':''].filter(Boolean);
    return attrs.length?' '+attrs.join(' '):'';
  }
  study({
    group:'Native disclosures',question:'Why does a details section open even when I set open to false?',
    controls:['Marked open/Making,Glazes,Care','Sections/3 4'],defaults:[1,3],
    links:[details,mdn('Summary control','HTML/Reference/Elements/summary'),['MDN · Boolean attributes','https://developer.mozilla.org/en-US/docs/Glossary/Boolean/HTML']],
    heading:'Presence of an attribute and membership in a group',
    evidence:'The open attribute is boolean. Writing the text false still leaves it present. This third example deliberately shows that markup error. Removing the attribute closes the section. A shared, nonempty name groups native details elements so opening one closes an open peer in browsers that implement the grouping feature.',
    experiment:'Open two summaries using Tab and Enter. Inspect which stay open. Compare with the false-text example and read the actual attributes below the list. Reset example restores the starting markup.',
    rows:[
      ['independent-details','Independent details','Each native summary controls its own content. Separate sections can remain open for comparison.','Long expanded content can push later headings a long way down the page.','Open Making and Care and compare the two visible answers.','Use independent details elements with concise summaries. Keep related answers comparable. Verify keyboard activation and that two sections can remain open.'],
      ['exclusive-details','Grouped details','Sharing the same group name lets the browser close a previously expanded section when another opens.','A forced choice prevents side-by-side reading, and older browsers may ignore the group.','Open a second summary and watch the first one close.','Group only mutually exclusive details elements with a unique shared name. Preserve native keyboard behavior. Test another disclosure group on the same page.'],
      ['boolean-attribute','Boolean attribute presence','A boolean HTML attribute acts through its presence. Even the string false leaves open present and the section expanded.','Serializing a false flag as text can expose content that was meant to start collapsed.','Every section starts open. Close one and look at the attribute readout.','Render the open attribute only for an expanded section. Preserve the summary. Inspect the DOM for actual attribute absence when the value is false.']
    ],
    lang:'html',recipe:([m,n,count])=>entries.slice(0,count).map((label,i)=>`<details${disclosureAttrs(m,n,i,'pottery')}><summary>${label}</summary>…</details>`).join('\n'),
    page([m,n,count],uid){
      return {
        html:`<div class="desk"><div class="sample-title">POTTERY NOTES</div>${entries.slice(0,count).map((label,i)=>`<details${disclosureAttrs(m,n,i,uid+'-group')}><summary>${label}</summary><p>${notes[i]}</p></details>`).join('')}${trace}</div>`,
        css:controls+`& details{border-radius:4px;background:#efe2ca;margin-bottom:8px}
          & details summary{color:#154c44;padding:11px 15px;justify-content:start;font-size:16px}
          & details[open] summary{background:#d7e3d8}
          & details p{padding:12px 16px}`,
        unsupported:m===1&&!('name' in document.createElement('details'))?'This browser may leave native groups independent.':'',
        mount:({all,find,report})=>{
          const items=all('details');
          const show=()=>{
            find('.trace').textContent=items.map(d=>d.hasAttribute('open')?'open="'+d.getAttribute('open')+'"':'absent').join(' · ');
            report('Expanded '+items.filter(d=>d.open).length,'Sections '+items.length)
          };
          items.forEach(el=>el.ontoggle=show);return show
        }
      };
    }
  });
  const visibility=['display: none','visibility: hidden','opacity: 0',''];
  const hideRules=['Removed box','Invisible box','Transparent box','Inert region'];
  study({
    group:'Hiding a component',question:'Why can I still Tab to an invisible button?',start:'transparent-control',
    controls:['Reserve area/96 168 6/ px','Starting state/Away,Available'],defaults:[120,0],
    inactive:([m,,visible])=>m===0&&!visible?{1:'No box is drawn. Switch Starting state to Available to adjust the restored panel height.'}:{},
    links:[css('Display','display'),css('Visibility','visibility'),css('Opacity','opacity'),inert],
    heading:'The layout, paint and interaction states can differ',
    evidence:'Display none removes the subtree’s layout boxes. Visibility hidden preserves the space while hiding this subtree. At zero opacity a button can still be active and focusable. The demonstration restores opacity on focus to keep the example usable. Inert suppresses interaction and assistive access, but leaves the region painted. A dashed boundary makes the reserved area easier to see.',
    experiment:'Starting in Away, Tab from the preceding button toward the next one. Notice when the hidden control becomes visible on focus. Switch between the techniques and compare the panel height. Use Restore to make all controls available.',
    rows:[
      ['display-none','Remove the box','Display none removes the panel’s layout space along with the controls in it. The next button moves up.','Removing a focused control without planning a new focus destination can disorient keyboard users.','Watch the space between the first and last controls disappear.','Remove the unavailable panel from the layout. Preserve a clear route to reopen it. Verify the surrounding layout and focus after hiding and restoring it.'],
      ['visibility-hidden','Keep empty space','Visibility hidden keeps the element’s box in layout while the control here is unavailable.','A descendant can explicitly restore visibility. Large blank gaps can look like missing content.','The middle area stays the same height while Tab skips the reserve action.','Hide the control while preserving its slot. Check descendant visibility, keyboard order and layout stability when it reappears.'],
      ['transparent-control','Transparent control','Opacity changes the painted result. A fully transparent control can remain focusable and clickable.','An invisible target can take an unintended click. The lesson reveals it on keyboard focus as a safeguard.','Press Tab from Restore while the region is transparent. The reserve action reappears on focus.','Audit zero-opacity controls for hidden interaction. Preserve the intended fade. Remove focus and pointer access while unavailable, then verify both after restoration.'],
      ['inert-region','Inert region','An inert wrapper can leave a panel visible while its contents cannot receive ordinary interaction or focus.','It also hides that subtree from assistive technology. Important instructions must remain accessible elsewhere.','The center action stays painted but Tab skips it.','Disable a temporary region with inert and show a readable reason outside. Keep a working recovery control. Verify keyboard and pointer access after restoration.']
    ],
    lang:'html',recipe:([m,,visible])=>`<div${visible?'':m===3?' inert':' style="'+visibility[m]+'"'}>…</div>`,
    page([m,h,visible]){
      return {
        html:`<div class="desk"><div class="sample-title">${hideRules[m].toUpperCase()}</div><button class="toggle"></button>
        <div class="slot stripe"><div class="panel-row"><button>Reserve</button></div></div><button class="next ghost">Next item</button>${trace}</div>`,
        css:controls+`& .slot{margin:12px 0;outline:1px dashed #75634d}
          & .panel-row{display:grid;place-items:center;min-height:${h}px;background:#e8c89b}
          & .panel-row.away{${visibility[m]}}
          & .panel-row.away:focus-within{opacity:1}
          & .panel-row[inert]{opacity:.64}`,
        unsupported:m===3&&!('inert' in HTMLElement.prototype)?'This browser lacks inert support. The middle action may remain available.':'',
        mount:({find,report})=>{
          const row=find('.panel-row'),toggle=find('.toggle'),action=find('.panel-row button'),detail=find('.trace');
          const show=()=>{const cs=getComputedStyle(row);
            report('Panel height '+row.offsetHeight+' px','Opacity '+cs.opacity,'Visibility '+cs.visibility,row.hasAttribute('inert')?'Inert':'')};
          const update=()=>{
            row.toggleAttribute('inert',!visible&&m===3);row.classList.toggle('away',!visible);
            toggle.textContent=visible?'Put away':'Restore';
            detail.textContent=visible?'All controls available.':m===2?'Tab reveals the transparent action.':'The middle action is unavailable.';
            show()
          };
          toggle.onclick=()=>{visible=!visible;update()};
          action.onfocus=action.onblur=show;action.onclick=()=>{detail.textContent='Reserve received a click.'};
          find('.next').onclick=()=>{detail.textContent='Next item received a click.'};
          update();return show;
        }
      };
    }
  });
  const popover=mdn('Popover states','HTML/Reference/Global_attributes/popover');
  const overlayStates=['Auto popover','Manual popover','Nonmodal dialog','Modal dialog'];
  const heading=['Care instructions','Delivery details','Studio visit'];
  const content=[notes[2],notes[3],'Bring your sample number to the front desk.'];
  study({
    group:'Native overlays',question:'Which overlay should close when I click outside?',start:'auto-popover',
    controls:['Contents/Care,Pickup,Visit','Panel width/200 440 20/ px'],defaults:[0,320],
    links:[popover,mdn('Using popovers','API/Popover_API/Using'),mdn('Native dialog','HTML/Reference/Elements/dialog')],
    heading:'Dismissal and modality are separate choices',
    evidence:'A declarative auto popover can close on an outside click or Escape. A manual popover stays open until explicitly dismissed. A nonmodal dialog leaves the page interactive. Calling showModal puts the dialog in the top layer and makes the rest of this document inert. Each overlay includes a reachable close control. Only After can open a live overlay.',
    experiment:'Open the panel, then try Outside action and Escape. Open it again with Enter, use Tab and close it explicitly. In the modal case verify that Outside action cannot run behind it. The card outline is a size preview.',
    rows:[
      ['auto-popover','Auto popover','A native auto popover can show supplemental content above the layout and dismiss it when attention moves outside.','Light dismissal can lose context if a long task depends on staying open.','Open with Enter and press Escape. Then open again and click Outside action.','Use an auto popover for brief supplemental content. Preserve its invoker. Verify light dismissal, keyboard order, Escape and focus return.'],
      ['manual-popover','Manual popover','A manual popover can stay in the top layer during interaction elsewhere until a control explicitly hides it.','Without an obvious close action the panel can linger over important content.','An outside click changes the count without closing the popover. Use the close button.','Use a manual popover for persistent nonblocking content. Keep an accessible explicit close action. Verify outside clicks and keyboard dismissal through the control.'],
      ['nonmodal-dialog','Nonmodal dialog','Showing a dialog nonmodally allows interaction with both the panel and the surrounding page.','Its placement and stacking can depend on ordinary ancestors. It can cover the controls people need.','The panel appears in the sample and the outside action still works.','Open the auxiliary panel with a nonmodal dialog. Preserve access to the page and a close control. Verify the focus route and layering within scrollable ancestors.'],
      ['modal-dialog','Modal dialog','A modal dialog keeps activity inside it until the user finishes or dismisses it. The browser excludes the rest of the document from interaction.','Unnecessary modality interrupts unrelated work. Closing must return people to a sensible place.','Try to Tab to the outside action while the modal is open. Then close with Escape.','Use showModal for a blocking choice. Keep an accessible title, close route and safe initial focus. Test Tab, Escape and focus after closing.']
    ],
    lang:'html',recipe:([m])=>m<2?`<button popovertarget="info">Open</button>
<div id="info" popover="${m?'manual':'auto'}">
  <button popovertarget="info" popovertargetaction="hide">Close</button>
</div>`:`<dialog id="info" aria-label="Details">
  <form method="dialog"><button>Close</button></form>
</dialog>
<!-- Open on request with document.getElementById("info").${m===2?'show':'showModal'}() -->`,
    page([m,n,width],uid,ui,before){
      const pop=m<2,key=uid+'-info',kind=pop?'div':'dialog';
      const supported=pop?'showPopover' in HTMLElement.prototype:typeof HTMLDialogElement!=='undefined'&&'showModal' in HTMLDialogElement.prototype;
      return {
        html:`<div class="desk"><div class="sample-title">${overlayStates[m].toUpperCase()}</div>
            <div class="ghost-panel"><b>${heading[n]}</b><p>${content[n]}</p></div>
            <div class="commands"><button class="open" ${pop?'popovertarget="'+key+'"':''}>Open panel</button><button class="outside ghost">Outside action</button></div>
            <${kind} class="surface" id="${key}" ${pop?'popover="'+(m?'manual':'auto')+'" role="group"':''} aria-label="${heading[n]}" ${supported?'':'hidden'}>
              <h3>${heading[n]}</h3><p>${content[n]}</p><button class="close" ${pop?'popovertarget="'+key+'" popovertargetaction="hide"':''}>Close panel</button>
            </${kind}>${trace}</div>`,
        css:controls+`& .desk .surface,& .ghost-panel{width:${width}px;max-width:100%;box-sizing:border-box;padding:16px;background:#fff9ed;color:#173e35;border:1px solid #9a7a5a;border-radius:8px}
          & .ghost-panel{border-style:dashed;background:#f2e3ca}
          & .surface{font:16px/1.5 system-ui}
          & .surface:modal::backdrop{background:#122c38a6}
          & .surface p,& .ghost-panel p{margin-block:8px}
          & .desk .surface{${m===2?'position:relative;margin:10px auto':'margin:auto;position:fixed;inset:0;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);overflow:auto'};box-shadow:0 10px 28px #08161a25}
          & .surface .close{margin-top:8px}`,
        unsupported:supported?'':'The requested overlay API is unavailable. Open shows inline details instead.',
        mount:({find,report})=>{
          let count=0;
          const trigger=find('.open'),panel=find('.surface'),close=find('.close'),detail=find('.trace');
          const opened=()=>supported?pop?panel.matches(':popover-open'):panel.open:!panel.hidden;
          const show=()=>{
            const message=(opened()?'Panel open':'Panel closed')+' · outside actions '+count;
            if(detail.textContent!==message)detail.textContent=message;
            report(overlayStates[m],'Preview '+find('.ghost-panel').offsetWidth+' px')
          };
          if(before)return show;
          if(!supported){
            trigger.onclick=()=>{panel.hidden=false;show()};close.onclick=()=>{panel.hidden=true;trigger.focus();show()};
          }else if(!pop){
            trigger.onclick=()=>{if(!panel.open){m===2?panel.show():panel.showModal();show()}};
            close.onclick=()=>panel.close();panel.onclose=show
          }else panel.ontoggle=show;
          panel.onkeydown=e=>{if(e.key==='Escape')e.stopPropagation()};
          find('.outside').onclick=()=>{count++;show()};
          return {measure:show,cancel:()=>{
            panel.onclose=panel.ontoggle=null;
            if(supported&&opened())pop?panel.hidePopover():panel.close();
          }}
        }
      };
    }
  });
})();
