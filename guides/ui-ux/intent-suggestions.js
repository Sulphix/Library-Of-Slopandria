// Two independent decisions. A ranking score is not a probability.
(() => {
  'use strict';
  const g=window.guide;
  const mixed=['Horvitz · Principles of Mixed-Initiative User Interfaces, CHI 1999','https://erichorvitz.com/chi99horvitz.pdf'];
  const hai=['Amershi et al. · Guidelines for Human-AI Interaction, CHI 2019','https://www.microsoft.com/en-us/research/wp-content/uploads/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf'];
  g.intent({
    id:'adaptive-shortcuts',title:'Adaptive shortcuts · next action',
    why:'Planning a trip and following a trail can call for different tools. This menu ranks commands using past choices and the current task. A separate shortcut lets the prediction change while familiar controls stay in place.',
    watch:'Switch between planning and walking. Choose the same tool several times, then raise the weight of recent actions. Watch the winner change.',
    limit:'Changing the location of a familiar command can slow a practiced user down. A promoted item can also attract clicks just because it is visible. This score measures past use, not the probability of a future choice.',
    prompt:'Add one optional shortcut above a stable command list. Rank using relevant recent choices, keep every command reachable in its original position, allow personalization to be disabled and avoid storing sensitive context. Compare time, wrong selections and shortcut churn against a fixed layout.',
    refs:[['Findlater & McGrenere · A comparison of static, adaptive, and adaptable menus, CHI 2004','https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf'],mixed,hai],
    note:['Learn a pattern without moving the menu','Findlater and McGrenere found a static split menu faster than the adaptive menu in their study. Here a separate shortcut duplicates one command. Each choice gets a vote, multiplied by the context weight if the tasks match. Each newer choice discounts all older votes. Ties follow the fixed command order. The formula and history are illustrative.','Limit history to four choices. Alternate Map and Weather. Compare shortcut changes with no discount and with a large discount. Try the same sequence with a fixed shortcut.'],
    fields:[
      ['Shortcut',0,1,1,1,'','Keep Map fixed or promote the highest score.',['Fixed','Adaptive']],
      ['History length',1,12,8,1,'','Number of latest actions included.'],
      ['Recent emphasis',0,90,20,5,'%','Discount applied to older evidence at each step.'],
      ['Matching task',1,6,3,1,'×','Multiply votes from the current task.']
    ],mount:make(true)
  });
  g.intent({
    id:'suggestion-threshold',title:'When to suggest · confidence and cost',
    why:'A weather shortcut can save a few seconds or get in the way. Weigh the chance it helps against the cost of a wrong guess. When the expected gain is zero or lower, the interface stays quiet and keeps Weather available.',
    watch:'Raise the cost of interrupting someone. The threshold moves right. Try dismissing the suggestion, then choose Weather directly.',
    limit:'The chance of needing Weather is an assumed input. A ranking score cannot be used as a probability without calibration. Benefits and costs vary by task. High confidence alone never grants permission to take an action.',
    prompt:'Offer a dismissible suggestion only when its expected benefit exceeds the cost of being wrong. Show why it appeared, preserve explicit controls and keyboard focus, and honor dismissal. Use calibrated estimates, test interruptions and missed opportunities separately and never automatically commit a guessed action.',
    refs:[mixed,hai],
    note:['Separate prediction from intervention','Horvitz describes deciding whether to help under uncertainty. This simplified example values silence at zero. With probability p, benefit B if right and cost C if wrong, the expected gain is p × B − (1 − p) × C. The break-even probability is C / (B + C). All example probabilities and times are fictional.','Try 60% likelihood with a 4 second benefit and a 6 second cost. At that tie the suggestion stays hidden. Raise the likelihood, dismiss the offer and check that changing cost does not bring it back until the next task.'],
    fields:[
      ['Chance of needing Weather',0,100,70,5,'%','Assumed probability for a fictional user.'],
      ['Time saved if right',1,12,4,1,' s','Benefit of the shortcut on a successful guess.'],
      ['Time lost if wrong',1,12,3,1,' s','Cost of noticing and ignoring a distraction.']
    ],mount:make(false)
  });
  function make(rank){
    return ({root,values})=>{
      const names=['Map','Weather','Elevation'];
      const tasks=['Planning','Walking'];
      const seed=[[1,0],[0,2],[0,2],[1,0],[0,1],[0,2],[1,0],[0,1],[1,0],[0,2],[1,0],[0,1]];
      let task=0,history=seed.slice(),chosen=-1,hidden=false,running=false,timer,step=0,top=0;
      root.innerHTML=`<div class="ix-suggest">
        <div class="ix-board">
          <div class="is-title"><b>Coast trail</b><span>Sample trip</span></div>
          <div class="is-options">${rank?tasks.map((n,i)=>`<button data-task="${i}">${n}</button>`).join(''):'<button data-new>Next task</button><span>Trip forecast</span>'}</div>
          <div class="is-offer"><button data-offer></button><button data-dismiss>Dismiss</button><span></span></div>
          <div class="is-options">${names.map((n,i)=>`<button data-tool="${i}">${n}</button>`).join('')}</div>
          <p role="status"></p>
        </div>
        <div class="ix-debug"></div>
        <small>${rank?'Choose a tool to add a vote. Restart restores the sample history.':'Replay steps through fictional tasks with different likelihoods. No action runs automatically.'}</small>
      </div>`;
      const find=q=>root.querySelector(q),debug=find('.ix-debug'),offer=find('[data-offer]'),dismiss=find('[data-dismiss]'),status=find('[role=status]'),empty=find('.is-offer span');
      const bar=(label,level,value,threshold='')=>`<div class="is-bar"><span>${label}</span><div><i style="width:${level}%"></i>${threshold}</div><b>${value}</b></div>`;
      const sequence=[.25,.5,1,1.3,.7];
      function draw(){
        let show=true;
        const prefix=running?'Replay '+(step+1)+'/5 · ':'';
        if(rank){
          const [auto,n,decay,mult]=values,recent=history.slice(-n),scores=[0,0,0];
          recent.slice().reverse().forEach(([t,i],age)=>scores[i]+=(t===task?mult:1)*(1-decay/100)**age);
          const peak=Math.max(...scores);
          top=auto?scores.indexOf(peak):0;
          root.querySelectorAll('[data-task]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===task)));
          offer.textContent=(auto?'Suggested · ':'Fixed · ')+names[top];
          debug.innerHTML=`<b>Weighted votes · ${recent.length} choices</b>${scores.map((v,i)=>bar(names[i],100*v/peak,v.toFixed(2))).join('')}
            <small>${decay}% discount · ${mult}× for ${tasks[task]} · Latest first</small>
            <div class="is-history">${recent.slice().reverse().map(([t,i])=>`<span class="${t===task?'match':''}">${tasks[t][0]} · ${names[i]}</span>`).join('')}</div>`;
        }else{
          const [chance,benefit,cost]=values;
          const pct=running?Math.min(100,Math.round(chance*sequence[step])):chance;
          const threshold=100*cost/(benefit+cost),gain=(pct*benefit-(100-pct)*cost)/100;
          top=1;show=gain>0&&!hidden;
          offer.textContent='Check weather';
          empty.textContent=hidden?'Suggestion dismissed':'No suggestion';
          debug.innerHTML=`<b>${hidden?'Dismissal respected':show?'Suggest Weather':'Stay quiet'} · ${gain>0?'+':''}${gain.toFixed(2)} s expected</b>
            ${bar('Chance',pct,pct+'%',`<em style="left:${threshold}%"></em>`)}
            <p>Orange line · break-even ${threshold.toFixed(1)}%</p>
            <p>${pct}% × ${benefit} s saved − ${100-pct}% × ${cost} s lost</p>`;
        }
        offer.hidden=!show;dismiss.hidden=rank||!show;empty.hidden=show;
        status.textContent=prefix+(chosen<0?'Choose any tool':names[chosen]+' selected');
      }
      function stop(){clearTimeout(timer);running=false}
      function use(i){
        stop();chosen=i;
        if(rank)history=[...history,[task,i]].slice(-12);
        draw();
      }
      root.querySelectorAll('[data-tool]').forEach((b,i)=>b.onclick=()=>use(i));
      root.querySelectorAll('[data-task]').forEach((b,i)=>b.onclick=()=>{stop();task=i;chosen=-1;draw()});
      offer.onclick=()=>use(top);
      dismiss.onclick=()=>{stop();hidden=true;draw();find('[data-new]').focus({preventScroll:true})};
      if(!rank)find('[data-new]').onclick=()=>{stop();hidden=false;chosen=-1;draw()};
      function replay(){
        stop();running=true;step=0;hidden=false;chosen=-1;history=seed.slice();
        function tick(){
          if(step===5){running=false;draw();return}
          if(rank){
            [task,chosen]=[[1,0],[1,0],[0,2],[0,2],[0,2]][step];
            history=[...history,[task,chosen]].slice(-12);
          }
          draw();timer=setTimeout(()=>{step++;tick()},900);
        }
        tick();
      }
      draw();
      return {update(v){values=v;draw()},replay,dispose:stop};
    };
  }
  g.intentCSS(`
    .ix-suggest .ix-board{padding:clamp(10px,4cqw,20px)}
    .ix-suggest :is(.is-title,.is-options,.is-offer,.is-history){display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    .ix-suggest .is-title{justify-content:space-between;margin-bottom:12px}
    .ix-suggest .is-title b{font:700 21px Georgia,serif}
    .ix-suggest .is-title span,.ix-suggest .is-options span{font-size:12px}
    .ix-suggest .is-offer{background:#e8f4ee;padding:10px;border-radius:8px;margin:12px 0;min-height:56px}
    .ix-suggest [data-offer]{background:#155747;color:white}
    .ix-suggest .ix-debug{margin:14px 0;font-size:13px;font-variant-numeric:tabular-nums}
    .ix-suggest .is-bar{display:grid;grid-template-columns:66px 1fr 44px;gap:10px;align-items:center;margin:8px 0}
    .ix-suggest .is-bar div{background:#dce4e1;position:relative}
    .ix-suggest .is-bar i{display:block;height:10px;background:#6451d8}
    .ix-suggest .is-bar em{position:absolute;height:22px;width:3px;top:-6px;background:#c45412}
    .ix-suggest .is-history{margin-top:5px;font-size:11px}
    .ix-suggest .is-history span{padding:2px 6px;border-radius:5px;background:#e1e9e6}
    .ix-suggest .is-history .match{background:#e6dfff;color:#422b95}
    .ix-suggest small{display:block;margin-top:8px}
  `);
})();
