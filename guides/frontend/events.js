// Event dispatch, local state and simulated completion order use the same fixtures
// before and after each change. Never inject text from the practice inputs as HTML.
(() => {
  const {study,mdn}=window.guide.shop;
  const api=(name,path)=>mdn(name,'API/'+path);
  const listener=api('Registering event listeners','EventTarget/addEventListener');
  const current=api('Current listener target','Event/currentTarget');
  const panel=`& .track{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    & .trace{display:block;background:#d7e7dc;color:#12473d;margin-top:12px;padding:12px 14px;min-height:44px;font:600 15px/1.5 system-ui;overflow-wrap:anywhere;border-radius:4px}
    & .utility{color:var(--green);background:transparent;border:1px solid #90ab9d}
    & .trail{margin-top:14px;display:grid;gap:7px;min-width:0}
    & .trail div{padding:10px 12px;border-radius:5px;background:#efe2ca}
    & .trail strong{color:#174f46}
    & .trail div.picked{background:#d7e7dc}
    & .trail label{display:flex;align-items:center;gap:12px}
    & .trail input{padding:7px 10px;width:132px;border-radius:4px;border:1px solid #93846d;margin-inline-start:auto}`;
  const trace='<div class="trace"></div>';
  const endings=['','stopPropagation','stopImmediatePropagation','preventDefault'];
  const capture=api('Event phase','Event/eventPhase');
  study({
    group:'Click propagation',question:'Why does a checkbox still toggle when I stop the click from bubbling?',start:'stop-propagation',
    controls:['Start checked/No,Yes','Ancestor depth/1 3'],defaults:[0,2],
    links:[listener,capture,api('Stopping propagation','Event/stopPropagation'),api('Stopping immediate propagation','Event/stopImmediatePropagation'),api('Preventing an action','Event/preventDefault')],
    heading:'A click follows a route and can also have a default action',
    evidence:'The enclosing nodes listen once on the way down and again on the way up. The checkbox has two ordinary click handlers. Its first handler can stop the outward route, stop the next handler as well, or cancel the checkbox activation. The automatic first click is local. The displayed value is read after dispatch finishes.',
    experiment:'Reset example to replay the same first click. Compare which modes allow listener B and the outer return path. Use Space on the checkbox and identify which mode restores its previous checked value.',
    rows:[
      ['event-propagation','Capture and bubble','A bubbling click reaches capturing ancestors before the target, then travels outward to the ordinary ancestor listeners.','Some events do not bubble. The event type and boundary of the tree matter.','Read the downward arrows before target A and the reverse sequence after B.','Trace a click through capturing, target and bubbling listeners. Preserve normal activation. Verify listener order and final control state for keyboard and pointer input.'],
      ['stop-propagation','Stop propagation','The first target listener stops further propagation. The next listener on that target still runs and the browser can still toggle the box.','Stopping the route can also silence useful parent handlers such as a delegated interaction.','Look for B and the missing return arrows, then inspect the checkmark.','Stop propagation only at the intended boundary. Keep native activation. Check another listener on the same target and a handler on the parent.'],
      ['stop-immediate','Stop immediate propagation','The first listener can prevent later listeners on that target from running as well as stopping the outward route.','Other features attached to the same element can silently stop working.','Look for the missing B. Compare the checkbox with Stop propagation.','Use immediate cancellation only where one listener owns the event. Preserve any necessary default behavior. Verify both same-target and ancestor listeners.'],
      ['prevent-default','Prevent default','Canceling a cancelable checkbox click can undo the checkmark change while the handlers still receive the event.','Passive listeners and noncancelable events cannot suppress default behavior this way.','The return arrows survive but the checkmark returns to its starting state.','Prevent only the intended browser action for a cancelable event. Keep propagation available. Verify the final state after dispatch for click and Space.']
    ],
    lang:'js',recipe:([m])=>`box.addEventListener("click", event => {
  ${m?'event.'+endings[m]+'();':'console.log(event.eventPhase);'}
});
box.addEventListener("click", () => console.log("B"));`,
    page([m,checked,depth]){
      const names=['Shelf','Card','Row'].slice(0,depth);
      const html=names.reduceRight((s,name)=>`<div class="level" data-label="${name}"><b>${name}</b>${s}</div>`,`<div class="check"><input aria-label="Gift wrap" type="checkbox" ${checked?'checked':''}><span>Gift wrap</span></div>`);
      return {
        html:`<div class="desk"><div class="sample-title">LOCAL FIRST CLICK · START ${checked?'CHECKED':'UNCHECKED'}</div>${html}${trace}<p class="shop-tip">Press Space on the checkbox to run the listeners again.</p></div>`,
        css:panel+`& .level{padding:6px 12px 12px;background:#efe2ca;border:1px solid #bcaa8f;border-radius:5px}
          & .level b{display:block;margin-bottom:4px;font-size:13px;color:#594b33}
          & .level .level{background:#fffaf0}& .level .level .level{background:#efe2ca}
          & .check{display:flex;align-items:center;gap:10px;padding:10px;background:white;border-radius:4px}
          & .check input{width:24px;height:24px;flex-shrink:0;cursor:pointer}`,
        mount:({find,all,report})=>{
          const nodes=all('.level'),input=find('input'),out=find('.trace');
          let events=[];
          const show=()=>{
            const order=events.join(' → ');
            if(out.textContent!==order)out.textContent=order;
            report('Started '+(checked?'checked':'unchecked'),'Now '+(input.checked?'checked':'unchecked'),'Listeners '+events.length);
          };
          nodes.forEach((node,i)=>{
            node.addEventListener('click',e=>{
              if(e.target!==input)return;
              if(!i){events=[];queueMicrotask(show)}
              events.push(node.dataset.label+' ↓')
            },true);
            node.addEventListener('click',e=>{if(e.target===input)events.push(node.dataset.label+' ↑')})
          });
          input.addEventListener('click',e=>{events.push('A');if(m)e[endings[m]]()});
          input.addEventListener('click',()=>events.push('B'));
          input.click();
          return show
        }
      };
    }
  });
  const targets=['event.target','event.currentTarget','event.target.closest("button")'];
  const names=['Cup','Vase','Bowl','Dish','Plate'];
  study({
    group:'Delegated controls',question:'Why does clicking an icon do something different from clicking the rest of the button?',start:'closest-control',
    controls:['Test target/Button,Inner label,Inner mark','Products/2 5'],defaults:[2,3],
    links:[listener,current,api('Finding the nearest matching control','Element/closest'),api('Dispatch target','Event/target')],
    heading:'Find the intended control inside a single parent listener',
    evidence:'The shelf has one click listener. The event target can be text’s containing span, a mark or the button itself. CurrentTarget is the shelf handling the event. A closest lookup can recover the button. The example verifies the match belongs to the shelf before using its product name. Adding a product installs no new click listener.',
    experiment:'Compare the three test targets on the first button. Then add an item and press its button with the keyboard. Click directly on the small diamond. The trace names the event target and resolved product.',
    rows:[
      ['event-target','Direct target','Event target identifies the node where dispatch began. A child mark can therefore receive the click instead of the button element.','Reading a product attribute only from the target can fail for nested markup.','The automatic diamond click reaches an I element without a product attribute.','Inspect event target for clicks on the button and each child. Preserve the markup. Check keyboard activation and avoid assuming every target owns the product ID.'],
      ['current-target','Listener target','CurrentTarget identifies the element whose listener is running. It stays the shelf for every product in this delegated version.','The parent alone cannot tell which child product was activated. The value is not available later outside the handler.','The listener stays on DIV for both an inner label and a new product.','Read currentTarget during dispatch to identify the listener boundary. Preserve delegation. Test nested clicks and distinguish the container from the chosen item.'],
      ['closest-control','Closest matching control','Walking from the target to a containing button recovers the intended action for clicks on the label or mark.','An unbounded search can climb to an unrelated ancestor when there is no local match.','The product name now survives all three test targets. Add another item and test it.','Delegate product actions to the shelf. Resolve the closest button from the event target, guard containment and preserve keyboard use. Verify sub-elements and newly inserted products.']
    ],
    lang:'js',recipe:([m])=>`shelf.addEventListener("click", event => {
  const node = ${targets[m]};
  if (node && shelf.contains(node)) console.log(node.dataset.product);
});`,
    page([m,who,n]){
      const product=(name)=>`<button data-product="${name}"><span>${name}</span> <i aria-hidden="true">◆</i></button>`;
      return {
        html:`<div class="desk"><div class="sample-title">PRODUCT SHELF</div><div class="shelf track">${names.slice(0,n).map(product).join('')}</div>
          ${trace}<button class="add utility" style="margin-top:12px">Add a product</button></div>`,
        css:panel+`& .shelf i{font-style:normal;color:#ffcb8e}
          & .shelf button{padding:12px 15px}`,
        mount:({find,report})=>{
          const shelf=find('.shelf'),add=find('.add'),out=find('.trace');
          let nodeTag='',resolved='';
          const show=()=>report('Target '+nodeTag,'Listener DIV','Matched '+resolved);
          shelf.onclick=e=>{
            const node=m===0?e.target:m===1?e.currentTarget:e.target.closest('button');
            nodeTag=e.target.tagName;resolved=node&&shelf.contains(node)&&node.dataset.product||'none';
            out.textContent='Target '+nodeTag+' → '+(node?.tagName||'no node')+' → '+resolved;show()
          };
          add.onclick=()=>{
            const count=shelf.children.length;
            shelf.insertAdjacentHTML('beforeend',product('New '+(count+1)));
            if(count>=7)add.disabled=true;
            out.textContent='Added product '+(count+1)+'. Try its diamond.'
          };
          find(['.shelf button','.shelf span','.shelf i'][who]).click();
          return show
        }
      };
    }
  });
  const orderings=[[2,1,0],[1,2,0],[2,0,1]];
  const methods=['Reuse slots','Move keyed rows','Rebuild rows'];
  study({
    group:'List identity',question:'Why did my draft move to the wrong product when I sorted the list?',start:'stable-keys',
    controls:['Reorder/Reverse,First to end,Last to front','Draft starts on/Cup,Vase,Bowl'],defaults:[0,0],
    links:[api('Moving existing nodes','Node/appendChild'),api('Replacing children','Element/replaceChildren'),['React · Lists and stable keys','https://react.dev/learn/rendering-lists'],['React · Preserving and resetting state','https://react.dev/learn/preserving-and-resetting-state']],
    heading:'Which thing owns the typed text?',
    evidence:'Each unsaved note lives on a text input. Reusing the same nodes by position changes their labels but leaves their values in place. Moving nodes identified by a product key keeps the value with its owner. Building fresh inputs clears the draft. The local example operates on DOM nodes directly. The React references describe the related identity rule for components.',
    experiment:'The first reorder has already run. Check whether Wrap carefully stayed on the requested product. Restore original order, type a second note, then reorder again. Compare text ownership, loss and keyboard focus.',
    rows:[
      ['index-reuse','Reuse by position','A row reused for a different product can keep its old input value because the DOM node never changed.','A draft can silently become attached to the wrong item after sorting or insertion.','Compare the original draft label above with the highlighted owner below.','Reproduce the reorder using position-based identity. Preserve unsaved input. Verify the actual product associated with each note before choosing a stable key.'],
      ['stable-keys','Move keyed rows','Using a stable product identifier lets a renderer find and move each existing row. Its input keeps the local draft.','Duplicate or changing keys break identity. Moving a node can still affect focus and selection.','The text travels with its named product when the order changes.','Use stable unique product identities to reconcile rows. Preserve unsaved edits. Verify sort, insertion and removal and check focus separately.'],
      ['remount-list','Rebuild the rows','Replacing the rows with newly constructed inputs resets their local state. That can be intentional for a genuinely new record.','Uncontrolled drafts disappear if the list is rebuilt during an ordinary sort.','The draft is gone even though all product names are still present.','Recreate an editing subtree only when its identity really changes. Preserve any required draft outside it. Verify the intended reset and an ordinary reorder separately.']
    ],
    lang:'js',recipe:([m])=>[
      'order.forEach((id, i) => relabel(list.children[i], id));',
      'for (const id of order) list.appendChild(rowById.get(id));',
      'list.replaceChildren(...order.map(createRow));'
    ][m],
    page([m,sort,start]){
      return {
        html:`<div class="desk"><div class="sample-title">DRAFT STARTED ON ${names[start].toUpperCase()}</div><div class="track"><button>Restore original order</button><button>Reorder</button></div><div class="trail"></div>${trace}</div>`,
        css:panel,
        mount:({find,all,report})=>{
          const list=find('.trail'),out=find('.trace'),original=[0,1,2];
          function relabel(row,i){row.querySelector('b').textContent=names[i];row.dataset.id=i}
          function create(i){
            const row=document.createElement('div');
            row.innerHTML='<label><b></b><input type="text" autocomplete="off" placeholder="Local note" maxlength="24"></label>';
            relabel(row,i);return row
          }
          const byId=original.map(create);
          list.append(...byId);
          byId[start].querySelector('input').value='Wrap carefully';
          const show=()=>{
            const owners=[];
            for(const row of list.children){
              const value=row.querySelector('input').value;
              if(value)owners.push(names[+row.dataset.id]);
              row.classList.toggle('picked',!!value)
            }
            const message='Notes now on '+(owners.join(' and ')||'no product');
            if(message!==out.textContent)out.textContent=message;
            report(methods[m],owners.length+' drafts')
          };
          const change=order=>{
            if(m===0)order.forEach((id,i)=>relabel(list.children[i],id));
            else if(m===1)order.forEach(id=>list.appendChild(byId[id]));
            else list.replaceChildren(...order.map(create));
            show()
          };
          list.oninput=show;all('button').forEach((btn,i)=>btn.onclick=()=>change(i?orderings[sort]:original));
          change(orderings[sort]);return show
        }
      };
    }
  });

  const states=['Commit by finish time','Ignore stale responses','Cancel the earlier task'];
  const first=['Pine','Clay'];
  function story(m,a,b){
    const events=[{name:first[0],at:0,kind:'requested'}];
    if(a<=100)events.push({name:first[0],at:a,kind:'shown'});
    events.push({name:first[1],at:100,kind:'requested'});
    if(m===2&&a>100)events.push({name:first[0],at:100,kind:'canceled'});
    else if(a>100)events.push({name:first[0],at:a,kind:m===1?'ignored':'shown'});
    events.push({name:first[1],at:b+100,kind:'shown'});
    return events.sort((a,b)=>a.at-b.at)
  }
  study({
    group:'Results out of order',question:'Why do old search results replace what I just typed?',start:'ignore-stale',
    controls:['Pine delay/50 1600 50/ ms','Clay delay/150 1150 100/ ms'],defaults:[1000,350],
    links:[['React · Cleaning up effects and responses','https://react.dev/learn/synchronizing-with-effects'],api('Canceling a timeout','Window/clearTimeout'),api('Aborting supported work','AbortController/abort')],
    heading:'Completion order can disagree with the latest request',
    evidence:'Pine starts first. A local timer starts Clay 100 ms later. A stale completion can replace a newer result if every response writes to the same display. A generation counter can ignore it. Canceling the older timer also stops its work here. A real request needs cancellation support, error handling and protection against work that has already completed. Times are scheduled examples with the earlier timer first for ties. Browser timers may run late.',
    experiment:'Replay the default schedule. Clay should finish first after 450 ms. Inspect the final display in each mode. Then reduce the Pine delay to 50 ms so it completes before Clay starts. No request goes online.',
    rows:[
      ['response-race','Completion order','Writing every response as it arrives lets the slowest completion decide what stays visible.','A slow old response can overwrite the newest choice with unrelated results.','The final query is Clay. Watch what replaces it when Pine arrives.','Reproduce two overlapping requests with controlled delays. Preserve the query text. Reverse completion order and check for mismatched results.'],
      ['ignore-stale','Ignore stale responses','Recording which request is current lets the display reject a later response from an earlier request.','Ignored work can still consume resources. Errors and loading indicators also need ownership checks.','Pine completes but its event says ignored. Clay remains displayed.','Guard result and error updates by the latest request identity. Preserve the newest query. Test reversed responses and a stale failure.'],
      ['cancel-earlier','Cancel earlier work','When a later query supersedes the first, canceling pending work can prevent an obsolete callback.','A cancellation request may arrive after an operation has already completed. External effects need their own guarantees.','Pine disappears from the finish queue at 100 ms. Replay and observe the shorter timeline.','Cancel superseded work when supported. Keep an identity guard for late callbacks. Test cancellation before completion and a response that has already resolved.']
    ],
    lang:'js',recipe:([m])=>[
      'const result = await load(query);\nrender(result);',
      'const id = ++current;\nconst result = await load(query);\nif (id === current) render(result);',
      'clearTimeout(pending);\npending = setTimeout(showLatest, delay);'
    ][m],
    page([m,a,b],uid,ui,before){
      return {
        html:`<div class="desk"><div class="sample-title">${states[m].toUpperCase()} · LOCAL TIMERS</div>
          <div class="track"><button>Replay</button><b class="query"></b></div><div class="trail"></div>${trace}</div>`,
        css:panel+`& .trail div{font-variant-numeric:tabular-nums;padding:7px 12px}
          & .trail div[data-kind=shown]{background:#d7e7dc;color:#12473d}
          & .trail div[data-kind=ignored],& .trail div[data-kind=canceled]{background:#f4c888;color:#563213}`,
        mount:({find,report})=>{
          const button=find('button'),trail=find('.trail'),query=find('.query'),out=find('.trace');
          const timers=new Set();
          const clear=()=>{timers.forEach(clearTimeout);timers.clear()};
          let current='',shown='';
          const show=()=>{
            const message='Displayed · '+(shown||'waiting');
            if(out.textContent!==message)out.textContent=message;
            report('Selected '+current,'Displayed '+(shown||'waiting'),button.disabled?'Replaying':'Complete')
          };
          const add=(name,at,kind)=>{
            if(kind==='requested'){current=name;query.textContent='Search · '+current}
            if(kind==='shown')shown=name;
            const row=document.createElement('div');row.dataset.kind=kind;row.textContent=at+' ms · '+name+' '+kind;trail.append(row);show()
          };
          const later=(ms,fn)=>{
            const id=setTimeout(()=>{timers.delete(id);fn();if(!timers.size){button.disabled=false;show()}},ms);
            timers.add(id);return id
          };
          for(const event of story(m,a,b))add(event.name,event.at,event.kind);
          if(!before)button.onclick=()=>{
            clear();button.disabled=true;shown='';trail.replaceChildren();add('Pine',0,'requested');
            const prior=later(a,()=>add('Pine',a,m===1&&current!=='Pine'?'ignored':'shown'));
            later(100,()=>{
              add('Clay',100,'requested');
              if(m===2&&timers.has(prior)){clearTimeout(prior);timers.delete(prior);add('Pine',100,'canceled')}
              later(b,()=>add('Clay',100+b,'shown'))
            });
          };
          return {measure:show,cancel:clear}
        }
      };
    }
  });
  const encapsulation=['Light DOM','Shadow root','Exposed part'];
  const componentColor=['#14574c','#883521','#584083'];
  const componentCss=m=>[
    '.card .tag { background: var(--theme); }',
    '.card .tag { background: var(--theme); }\n/* This rule cannot reach a node in the shadow tree. */',
    '.card::part(badge) { background: var(--theme); }'
  ][m];
  study({
    group:'Component boundaries',question:'Why can I see the element in the inspector but my stylesheet misses it?',start:'shadow-boundary',
    controls:['Page accent/Pine,Clay,Indigo','Component scale/14 24 2/ px'],defaults:[0,18],
    links:[mdn('Shadow DOM','API/Web_components/Using_shadow_DOM'),mdn('Styling a named part','CSS/Reference/Selectors/%3A%3Apart'),mdn('Shadow host','CSS/Reference/Selectors/%3Ahost')],
    heading:'A selector stops at a shadow boundary',
    evidence:'The same label appears in ordinary light DOM or inside an open shadow root. A document descendant selector cannot reach a label inside that root. The host can still pass inherited custom properties. In the third version the component exposes a part named badge, allowing the outer rule to style that one piece.',
    experiment:'Change the page accent. The frame always follows it. Compare the internal label across the three examples, then change the component scale to test inherited custom properties.',
    rows:[
      ['light-dom','Ordinary descendants','A descendant selector can match the internal label when it is in the same document tree as the card.','A broad page rule can leak into many unrelated components.','The inner label and the outer edge take the same accent.','Scope the component rule to its ordinary DOM descendants. Preserve the sample theme. Check both the intended label and a similarly named element in a sibling.'],
      ['shadow-boundary','Shadow boundary','A shadow root separates its inner selectors from outside descendant rules. Inherited custom properties can still cross through the host.','An open shadow root permits script access. It does not grant ordinary page selectors access to internal nodes.','Change Page accent and Component scale independently. The internal label keeps its local background.','Identify the component’s shadow boundary. Preserve internal selectors. Verify that inherited theme values reach the host while unrelated page rules stay outside.'],
      ['shadow-part','Exposed part','The component can expose one named element with a part attribute. An outer part selector can target that element.','Exposed part names become a public styling contract. Renaming them can break host themes.','The inner label now follows the edge color through the named part.','Expose the intended label as a named part. Keep other internals private. Verify that external style changes affect only the exposed element.']
    ],
    recipe:([m])=>componentCss(m),
    page([m,tone,size]){
      return {
        html:`<div class="desk"><div class="sample-title">${encapsulation[m].toUpperCase()}</div><div class="card"></div>${trace}</div>`,
        css:panel+`& .card{--theme:${componentColor[tone]};--scale:${size}px;padding:20px;border:3px solid var(--theme);border-radius:8px}
          & .card .tag{background:var(--theme);font-size:var(--scale);padding:8px 14px;display:inline-block;color:white;border-radius:4px}
          & .card::part(badge){background:var(--theme)}`,
        unsupported:m&&!('attachShadow' in Element.prototype)?'Shadow DOM is unavailable. The example shows an ordinary descendant.':'',
        mount:({find,report})=>{
          const host=find('.card');
          const root=m&&host.attachShadow?host.attachShadow({mode:'open'}):host;
          if(root!==host)root.innerHTML='<style>.tag{font:650 var(--scale)/1.3 system-ui;background:#47565c;padding:8px 14px;display:inline-block;color:white;border-radius:4px}</style>';
          const tag=document.createElement('span');tag.className='tag';if(m===2)tag.setAttribute('part','badge');tag.textContent='New collection';root.append(tag);
          return ()=>{
            const cs=getComputedStyle(tag),message='Label '+cs.backgroundColor+' · '+cs.fontSize;
            if(find('.trace').textContent!==message)find('.trace').textContent=message;
            report('Host '+getComputedStyle(host).borderTopColor,'Document sees label · '+(host.querySelector('.tag')?'yes':'no'))
          }
        }
      };
    }
  });
})();
