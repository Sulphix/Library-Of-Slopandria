// Register pointer experiments using the same metadata as the other Waymark
// lessons. Registration also runs in Node when building the offline library.
(() => {
  'use strict';
  const g=window.guide;
  const synonyms={
    'safety-cones':'safe triangle safety triangle corridor menu aim hover tunnel safe polygon',
    'hover-intent':'dwell velocity deliberate activation hoverIntent',
    'cursor-trajectory':'cursor trajectory prediction direction extrapolation endpoint menu aim',
    'hover-delays':'dwell timer delay debounce flyout submenu',
    'magnetic-buttons':'magnetism magnetic attraction pointer proximity',
    'forgiving-hitboxes':'hit slop hitSlop target expansion touch target',
    'press-retention':'press retention offset cancel release tolerance',
    'bubble-cursor':'nearest target dynamic activation area',
    'drag-hysteresis':'touch slop threshold jitter dead zone',
    'smart-snapping':'alignment guides snap distance capture release',
    'edge-resistance':'rubber banding overscroll elasticity',
    'fitts-law':"Fitts’s law Fitts' law pointing target acquisition",
    'steering-law':'tunnel navigation path constraints',
    'predictive-ink':'stylus motion prediction pointer events input latency',
    'axis-lock':'directional locking swipe gesture recognition scroll intent',
    'adaptive-shortcuts':'adaptive split menu personalization context next action frequency recency recommendations',
    'suggestion-threshold':'mixed initiative confidence abstention uncertainty cost benefit human AI proactive suggestions'
  };
  const paths=[
    ['safety-cones','cursor-trajectory','hover-intent','hover-delays','steering-law'],
    ['magnetic-buttons','forgiving-hitboxes','press-retention','bubble-cursor','fitts-law'],
    ['drag-hysteresis','smart-snapping','edge-resistance','axis-lock','predictive-ink'],
    ['adaptive-shortcuts','suggestion-threshold','cursor-trajectory','predictive-ink']
  ];
  g.pairs.push(
    ['hover-delays','hover-intent','Timer or intent?','Replay both menu examples. Does slowing down matter as much as simply staying inside?'],
    ['safety-cones','cursor-trajectory','Position or direction?','Compare the protected region with the predicted destination. Try a turn away from the submenu.'],
    ['magnetic-buttons','forgiving-hitboxes','Movement or a larger target?','Check where a press succeeds when only the face moves, then compare the hit region.'],
    ['forgiving-hitboxes','bubble-cursor','Fixed or adaptive targets?','Compare a fixed margin with a boundary that moves as other targets get closer.'],
    ['drag-hysteresis','smart-snapping','Drag start or snap capture?','Watch when the object starts moving and when it attaches to a guide.'],
    ['fitts-law','steering-law','Point or steer?','Try the same distance and width. A narrow path constrains the whole movement. A target constrains its end.'],
    ['adaptive-shortcuts','suggestion-threshold','What to offer, and when?','Compare the top-ranked action with the decision to offer help. A winner in a ranking can still be a poor guess.']
  );
  g.intentCSS=css=>{
    if(typeof document==='undefined')return;
    const sheet=document.createElement('style');
    sheet.textContent=css;
    document.head.append(sheet);
  };
  g.intent=({id,title,why,watch,limit,prompt,fields,refs,note,mount,aliases='',group='Interaction & intent',neighbors,check})=>{
    const keys=refs.map((pair,i)=>{
      const key='ix-'+id+'-'+i;
      g.sources[key]=pair;
      return key;
    });
    const [heading,evidence,task]=note;
    const related=neighbors||paths.find(path=>path.includes(id))?.filter(other=>other!==id);
    g.items.push({
      id,title,why,watch,limit,prompt,group,intent:mount,related,
      aliases:['interaction design predictive user intent debug overlay',synonyms[id],aliases].join(' '),
      fields:[...fields,['Debug overlay',0,1,1,1,'','Show geometry and measurements for inspection during development.',['Off','On']]],
      refs:keys.join(' '), verify:check||task+' Test the intended action and a near miss. A predicted movement alone must never confirm an action.'
    });
    g.studies.push([id,heading,keys.join(' '),evidence,task]);
  };
  if(typeof document==='undefined')return;

  const get=id=>document.getElementById(id);
  const controls=get('ix-actions'),debug=get('ix-overlay'),replay=get('ix-replay');
  const views=new Map();
  debug.onclick=()=>{
    const field=get('fields').querySelector('[aria-label="Debug overlay"]');
    if(!field)return;
    field.value=field.value==='1'?'0':'1';
    field.dispatchEvent(new Event('input',{bubbles:true}));
  };
  replay.onclick=()=>{
    // Both views start on the same event, even when the divider clips one.
    for(const [root,controller] of views)if(!root.hidden)controller.replay();
  };
  const original=g.mount;
  g.mount=(root,tools,initial,initialValues,...rest)=>{
    const before=root.id==='before',uid='intent-'+root.id+'-';
    let active,values,demo,classic;
    function discard(){
      views.delete(root);
      demo?.dispose();
      demo=null;
      if(!before)controls.hidden=true;
    }
    function create(){
      discard();
      root.innerHTML='<section class="ix-stage" aria-label="Interaction experiment">'+
        '<div class="ix-head"><b>'+g.mountain+'Waymark</b><span>Interaction lab</span></div>'+
        '<div class="ix-demo"></div></section>';
      const board=root.querySelector('.ix-demo');
      board.classList.toggle('ix-clean',!values.at(-1));
      demo=active.intent({root:board,values:values.slice(0,-1),before,uid});
      views.set(root,demo);
      if(!before){
        controls.hidden=false;
        debug.setAttribute('aria-pressed',String(!!values.at(-1)));
      }
    }
    function set(item,next){
      if(!item.intent){
        if(demo)discard();
        active=null;
        classic??=original(root,tools,item,next,...rest);
        classic.set(item,next);
        return;
      }
      if(classic){classic.dispose();classic=null}
      const rebuild=active!==item||!demo;
      const changed=!rebuild && next.slice(0,-1).some((n,i)=>n!==values[i]);
      active=item;
      values=next.slice();
      if(rebuild)return create();
      if(changed)demo.update(values.slice(0,-1));
      root.querySelector('.ix-demo').classList.toggle('ix-clean',!values.at(-1));
      if(!before)debug.setAttribute('aria-pressed',String(!!values.at(-1)));
    }
    return {
      set,draw(){},reset(){if(active)create();else classic?.reset()},
      deactivate(){if(demo){discard();active=null;root.replaceChildren()}},
      dispose(){discard();classic?.dispose();root.replaceChildren()}
    };
  };
})();
