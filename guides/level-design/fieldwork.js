// Optional hands-on walk. Each crossing is one step along a real link in the
// chart. Both the autoplay and keyboard versions call the same reveal rules.
(() => {
  'use strict';
  const g=window.guide,L=g.port,{family,mix}=L;
  const dirs=[['North','↑',-15],['West','←',-1],['East','→',1],['South','↓',15]];
  const keys=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'];
  const tile=(x,y)=>x+15*y,col=a=>a%15,row=a=>Math.floor(a/15);
  const center=a=>[59+43*col(a),74+40*row(a)];
  function path(...turns){
    const p=[turns[0]];
    for(const to of turns.slice(1)){
      const from=p.at(-1),d=to-from,step=col(from)===col(to)?15:1;
      if(step===1&&row(from)!==row(to))throw Error('Diagonal dock');
      for(let j=step;j<=Math.abs(d);j+=step)p.push(from+Math.sign(d)*j);
    }
    return p;
  }
  function chart(routes){
    const tiles=new Map();
    for(const part of routes){
      for(const a of part)if(!tiles.has(a))tiles.set(a,new Set());
      for(let i=1;i<part.length;i++){
        tiles.get(part[i-1]).add(part[i]);tiles.get(part[i]).add(part[i-1]);
      }
    }
    return tiles;
  }
  function catchment(tiles,start,limit){
    const set=new Set([start]);
    let ring=[start];
    for(let i=0;i<limit;i++){
      const more=[];
      for(const a of ring)for(const b of tiles.get(a))if(!set.has(b)){
        set.add(b);more.push(b);
      }
      ring=more;
      if(!ring.length)break;
    }
    return set;
  }
  // Visitors may use a keyboard without diverting arrow keys from ordinary
  // guide controls. Changing a parameter returns to the authored replay.
  L.walkTools=state=>{
    const rowBox=document.createElement('div'),action=document.createElement('button');
    const status=document.createElement('span'),pad=document.createElement('div');
    rowBox.className='level-walk';rowBox.hidden=true;
    action.type='button';action.textContent='Walk it yourself';
    action.title='Use direction buttons or arrow keys to explore this dock';
    status.setAttribute('role','status');
    pad.setAttribute('role','group');pad.setAttribute('aria-label','Walk one tile');
    pad.hidden=true;
    rowBox.append(action,pad,status);state.tools.append(rowBox);
    let current=null,comparing=false,disposed=false;
    const controller=new AbortController();
    const arrows=dirs.map(([name,icon,delta])=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=icon;
      b.setAttribute('aria-label','Walk '+name.toLowerCase());b.title=name;
      b.addEventListener('click',()=>step(delta));pad.append(b);
      return b;
    });
    function update(){
      rowBox.hidden=!current?.trail||comparing;
      const seq=state.manual;
      action.textContent=seq?'Back to replay':'Walk it yourself';
      action.setAttribute('aria-pressed',String(!!seq));pad.hidden=!seq;
      status.textContent=seq?describe(seq):'';
      if(seq){
        const open=current.exits(seq);
        dirs.forEach(([, ,delta],i)=>arrows[i].setAttribute('aria-disabled',String(!open.has(seq.at(-1)+delta))));
      }
      state.redraw();
    }
    function describe(seq){
      const p=seq.at(-1),out=dirs.filter(([, ,d])=>current.exits(seq).has(p+d)).map(([n])=>n.toLowerCase());
      return 'Step '+(seq.length-1)+'. '+current.inspect(seq).note+' Open ways · '+out.join(', ')+'.';
    }
    function step(delta){
      const s=state.manual;
      if(!s)return;
      const dest=s.at(-1)+delta;
      if(current.exits(s).has(dest))s.push(dest);
      update();
    }
    function clear(){
      if(disposed||!state.manual)return;
      state.manual=null;update();
    }
    function start(seq){
      const cursor=document.getElementById('scrub');
      if(cursor){cursor.value='0';cursor.dispatchEvent(new Event('input',{bubbles:true}))}
      state.manual=seq;update();
    }
    action.onclick=()=>state.manual?clear():start([current.trail[0]]);
    rowBox.onkeydown=e=>{
      const i=keys.indexOf(e.key);
      if(!state.manual||i<0||e.altKey||e.ctrlKey||e.metaKey)return;
      e.preventDefault();step(dirs[i][2]);
    };
    for(const name of ['play','advance','home','scrub'])
      document.getElementById(name)?.addEventListener(name==='scrub'?'input':'click',clear,{signal:controller.signal});
    return {
      update(model){
        if(!model.trail&&!current?.trail)return;
        if(current!==model)state.manual=null;
        current=model;update();
      },
      reset:clear,
      comparison(open){
        comparing=open;
        if(current?.trail){if(open)state.manual=null;update()}
      },
      saveView(){
        if(state.manual)return {item:state.item.id,route:state.manual};
      },
      restoreView(view,here){
        const seq=view?.route;
        if(!here||!current?.trail||view?.item!==state.item.id||comparing||
          !Array.isArray(seq)||seq[0]!==current.trail[0])return;
        const proof=[seq[0]];
        for(const id of seq.slice(1)){
          if(!current.exits(proof).has(id))return;
          proof.push(id);
        }
        start(proof);
      },
      detail(){
        return state.manual?' Your walk · '+describe(state.manual):'';
      },
      dispose(){disposed=true;controller.abort()}
    };
  };

  function depot(k,a){
    const [x,y]=center(a);
    k.box(x-13,y-5,26,17,'#e1cc91',1,k.ink,1.6);
    k.box(x-6,y,12,12,k.ink,1);
    k.line([[x-17,y-5],[x,y-15],[x+17,y-5],[x-17,y-5]],k.ink,1.8,k.rust);
  }
  function chartDraw(k,map,f,v,manual){
    const {trail,tiles,flag,tip}=map;
    const atStep=(trail.length-1)*f;
    const before=Math.floor(atStep),seq=manual||trail.slice(0,Math.round(atStep)+1);
    const info=map.inspect(seq),pos=manual?seq.at(-1):trail[before],next=manual?pos:trail[before+1]??pos;
    k.sea();
    const light=info.live,charted=info.remember;
    for(const a of tiles.keys())if(charted.has(a)){
      const [x,y]=center(a),seen=light.has(a);
      k.plate(x-20.5,y-18,41,36,seen?'#f0d39a':'#618b91',seen?'#b57b4e':'#184752');
      if(!seen)k.line([[x-8,y+7],[x+8,y-7]],'#d9ede348',2);
    }
    for(const a of tiles.keys())if(charted.has(a)){
      const [x,y]=center(a);
      for(const b of tiles.get(a))if(a<b&&charted.has(b)){
        const [u,w]=center(b);
        k.line([[x,y],[u,w]],light.has(a)&&light.has(b)?'#c58b54':'#87ada9',3.3);
      }
    }
    for(const a of new Set(seq))if(charted.has(a)){
      const [x,y]=center(a);k.oval(x,y,4.4,4.4,k.teal,'#ecf6dd',1);
    }
    if(charted.has(flag))k.flag(...center(flag));
    map.decorate(k,seq,info);
    const [px,py]=center(pos),[nx,ny]=center(next),[lx,ly]=center(manual?seq.at(-2)??pos:trail[before-1]??pos);
    if(manual){
      for(const a of map.exits(seq)){
        const [x,y]=center(a);
        k.arrow([px,py],[x,y],'#153847',6,.48);
      }
    }
    const blend=manual?0:atStep-before;
    k.runner(mix(px,nx,blend),mix(py,ny,blend),Math.atan2(ny-ly,nx-lx),k.fire,10);
    k.badge(115,327,(manual?'Your walk · ':'Replay · ')+(seq.length-1)+(manual?(seq.length===2?' step':' steps'):' / '+(trail.length-1)));
    k.badge(582,info.inlet?184:327,info.tag,k.teal,'white',206);
  }
  const curiosity=['Gómez-Maureira et al. · Curiosity and level design patterns','https://doi.org/10.1145/3474698'];
  const secrets=['Yacht Club Games · Making a secret path look optional','https://www.yachtclubgames.com/blog/specter-of-torment-level-design-deep-dive-5-of-5/'];
  const status=(id,end)=>id===end?'Flag reached. ':'';
  family({
    group:'Curiosity and exploration',selector:'Invitation',
    question:'What would make someone leave the main path just to look around?',
    controls:['Fork position/2 6/ steps/Move the first turn along the straight quay.','Length above quay/3 6/ steps/Change the horizontal arm of the side pier.','Replay route/Go straight,Inspect the pier'],
    defaults:[4,5,1],refs:'way types',links:[curiosity],
    heading:'Give the side road a question of its own',
    evidence:'Gómez-Maureira and colleagues studied four patterns with 254 participants in a 3D game. Exploration varied with the design, explicit goals and incentives. The docks adapt their four ideas. The counter measures route length. It cannot say which route a person would take. Compare the same trip with a deadline and with free time in your own playtest.',
    experiment:'Switch between a direct replay and a visit. Choose Walk it yourself and move with the direction buttons or arrow keys. Blue dots mark visited tiles. Turn off Compare to walk freely.',
    rows:[
      ['lookout-point','Extreme point','A climb promises a better view. Here the beacon at the highest point uncovers an inlet below, giving the detour a practical payoff.','The journey can feel wasted if the view repeats information available at the start. Give players another way to discover essential routes.','Visit the high beacon, then look below the main pier. A local visit to the inlet also charts it.','Use a reachable high point to reveal an optional destination. Preserve a clear low route to the exit.','Capture the view before and after the climb. Ask players to point out a newly visible route and verify they can reach it from below.','vantage point peak tower prospect overlook curiosity reward'],
      ['hidden-view','Resolving an obstruction','A visible trail disappears into mist. Each step into it reveals more of the dock, so the player can answer what lies beyond.','A completely hidden entrance removes the clue. A mandatory blind jump can turn a mystery into a penalty.','The mist retreats as the courier explores. Compare the short visible approach with the full pier.','Let a trace of a side route disappear around a screen. Keep a safe way to advance and return.','Check the first clue at normal play height. Verify the player can see the next safe landing before committing.','mist unknown obscured corner mysterious path'],
      ['out-of-place','Out-of-place element','A single strange object interrupts a repeated pattern. The difference gives the player a concrete reason to inspect this end of the pier.','When every object is exceptional, the contrast disappears. A bright ornament can also be mistaken for an objective.','Find the crystalline package among ordinary crates. It disappears when inspected.','Establish a recognizable prop family and vary one member to draw attention to an optional interaction. Keep main objective markers distinct.','Show the scene before interaction. Ask which prop stands out and what interaction the player expects.','oddity anomaly environmental clue anomalous prop'],
      ['connection-mystery','Spatial connection','Two stairways climb toward the same warehouse. Following the upper walk answers whether the far stairs lead back to the main quay.','A map that already shows the whole connection removes this particular discovery. Irreversible routes raise the cost of checking.','The warehouse hides the middle until the courier enters. Count the steps saved by returning on the far stairs.','Show both ends of a plausible connection and hide the middle until approached. Preserve the known route.','Walk both ways. Confirm the connection lands where its landmarks predict and measure the return cost against backtracking.','interconnected paths loop shortcut connectivity hidden connection']
    ],
    build([m,b,e,visit]){
      const start=tile(0,4),fork=tile(b,4),turn=tile(b,1),tip=tile(b+e,1);
      const flag=tile(14,4),base=tile(b+e,4),bonus=tile(b+e,6),inner=bonus-2;
      const arm=path(fork,turn,tip),main=path(start,flag),extra=path(base,bonus,inner);
      const tiles=chart([main,arm,...(m===3?[path(tip,base)]:m===0?[extra]:[])]);
      const trail=visit?path(start,fork,turn,tip,...(m===3?[base]:[turn,fork]),flag):main;
      const pier=arm.slice(4),all=new Set(tiles.keys());
      function inspect(seq){
        const remember=new Set(all),pos=seq.at(-1),visited=seq.includes(tip);
        const inlet=visited||seq.some(p=>extra.slice(1).includes(p)),across=pier.some(p=>seq.includes(p));
        if(m===0&&!inlet)for(const p of extra.slice(1))remember.delete(p);
        if(m===1){
          const known=new Set(seq.flatMap(p=>[...nearby.get(p)]));
          for(const p of pier)if(!known.has(p))remember.delete(p);
        }
        if(m===3&&!across)for(const p of pier.slice(0,-1))remember.delete(p);
        const tag=[
          inlet?'Inlet charted':'Lookout above',
          remember.has(tip)?'End in sight':'End in mist',
          visited?'Found the gem':'One strange parcel',
          across?'Stairs connected':'Where do they lead?'
        ][m];
        return {live:remember,remember,visited,tag,across,inlet,note:status(pos,flag)+tag+'.'};
      }
      const nearby=new Map([...all].map(a=>[a,catchment(tiles,a,2)]));
      const key=trail.length-1+' steps on replay',value=(trail.length-main.length)+' extra vs straight';
      return {context:'An optional destination',trail,tiles,flag,tip,exits:seq=>tiles.get(seq.at(-1)),inspect,key,value,
        summary:key+'. '+value+'. The flag is always reachable along the straight quay.',
        marks:[['Depart',0],['Fork',b/(trail.length-1)],[visit?'Side pier':'Pass by',(b+e+(visit?3:0))/(trail.length-1)],['Exit',1]],
        focus:visit?(b+2)/(trail.length-1):.49,cue:'Orange · courier',units:'Mint dots · visited',
        decorate(k,seq,info){
          const [x,y]=center(tip);
          if(m===0){
            k.tower(x,y+5,k.fire,.78);
            if(info.inlet)k.jewel(...center(inner));
            else k.line([[x-12,252],[x,261],[x+12,252]],k.yellow,3);
            k.badge(x+71,88,'Lookout');
          }
          if(m===1){
            if(info.remember.has(tip)&&!info.visited)k.jewel(x,y);
            for(const a of pier)if(!info.remember.has(a)){
              const [tx,ty]=center(a);
              for(let i=0;i<5;i++)k.oval(tx+19*Math.sin(i+tx),ty+11*Math.cos(i),18,13,'#c7e9e9a1');
            }
          }
          if(m===2){
            for(const a of pier){
              const [tx,ty]=center(a);
              if(a!==tip)k.crate(tx-10,ty-10,20,20);
              else if(!info.visited){k.oval(tx,ty,16,16,'#fcfff3cc');k.jewel(tx,ty,'#1a8b81',12)}
            }
          }
          if(m===3){
            for(const a of [fork-15,base-15])k.arrow(center(a+15),center(a-15),k.teal,9);
            if(!info.across)for(const a of pier.slice(0,-1))depot(k,a);
          }
        }};
    },draw:chartDraw
  });
  family({
    group:'Fog and map memory',selector:'Map rule',
    question:'How do I keep explored ground on the map without revealing enemy positions?',start:'survey-memory',
    controls:['Scouting range/1 5/ steps/Reveal docks reachable within this many links.','West stairs/2 7/ steps/Position of the first way up to the north pier.','Replay route/Along quay,Behind warehouses'],
    defaults:[2,4,1],refs:'way',links:[
      ['Battle for Wesnoth · Fog of war and unit visibility','https://wiki.wesnoth.org/Fog_of_war'],
      ['Roguelike Tutorials · Visible and explored tiles','https://www.rogueliketutorials.com/tutorials/tcod/v2/part-4/']],
    heading:'Separate knowledge of the floor from knowledge of the present',
    evidence:'The Roguelike Tutorials example stores visible and previously explored terrain separately. Wesnoth documents a movement-based visibility rule for units. Here a scout sees along dock links, even around a corner, for a fixed number of steps. A patrol travels one tile per step along the lower quay. Only a live tile can display the patrol. A dim tile describes the layout alone.',
    experiment:'Set the range to one and walk east until the patrol appears. Take the stairs and look back. Inspect the missing patrol, dim ground and unknown water separately.',
    rows:[
      ['live-fog','Live visibility only','Dropping every tile outside the current scouting range makes each turn a fresh view. The player has to remember the route unaided.','The same darkness covers known and unknown ground. This can punish a return trip or a break between play sessions.','Look behind the courier. Even the docks just crossed disappear as they leave range.','Render only currently sensed cells in an optional low-information mode. Preserve the same underlying terrain and routes.','Step back and forth across a boundary. Check that unseen locations and moving units leave the live layer at the intended tick.','fog of war temporary vision conceal terrain'],
      ['footprint-memory','Visited tiles','Keeping only tiles the player has entered draws a trail home. Seeing a fork does not claim that its branches were explored.','Remembering just the footsteps loses useful context. A player may overlook a previously spotted side room.','A dim trail records the exact walk. Compare a tile looked down from the fork with a tile actually visited.','Persist visited walkable cells as a separate layer. Keep near misses and glimpses distinct from entry.','Pass a doorway without entering, leave view and return. Confirm only occupied tiles count as visited.','breadcrumbs visited squares exploration log tracks'],
      ['survey-memory','Explored terrain','The map retains the union of terrain seen so far. Live information fades when the scout leaves, while the shape of the branch remains available.','Previously seen geometry can become stale after a door closes or a bridge moves. Decide how changes reach the map.','A dim tile without a dot was surveyed but never stepped on. A patrol can vanish from that same tile.','Track current sight and previously surveyed cells independently. Preserve static geometry while hiding unsensed actors.','Watch a patrol cross into charted fog. Confirm its live marker disappears and the remembered route persists after save and reload.','shroud fog of war line of sight explored terrain map reveal persistent knowledge'],
      ['known-plan','Known floor plan','Showing the floor plan from the outset moves uncertainty to the people using it. Routes can be planned before entering sight range.','The chart spoils a hidden room if it contains every secret. Omit genuinely unknown areas until the player earns that information.','At departure the whole dock is charted, but the patrol still has to enter range.','Give the player a trusted floor plan while keeping moving actors on an independently updated visibility layer. Preserve secret geometry where appropriate.','Inspect the map before visiting the area, after a patrol passes and after it leaves. Verify static and live information separately.','precharted map static floorplan unknown units fog']
    ],
    build([m,r,b,detour]){
      const start=tile(0,5),fork=tile(b,5),turn=tile(b,2),tip=tile(12,2),base=tile(12,5),flag=tile(14,5);
      const direct=path(start,flag),upper=path(start,fork,turn,tip,base,flag);
      const tiles=chart([direct,upper]),trail=detour?upper:direct;
      const all=new Set(tiles.keys()),nearby=new Map([...all].map(a=>[a,catchment(tiles,a,r)]));
      function inspect(seq){
        const p=seq.at(-1),live=nearby.get(p);
        let remember=live;
        if(m===1)remember=new Set([...live,...seq]);
        if(m===2)remember=new Set([...new Set(seq)].flatMap(a=>[...nearby.get(a)]));
        if(m===3)remember=all;
        const guard=tile(4+Math.abs(7-((seq.length+1)%14)),5),sees=live.has(guard);
        return {live,remember,guard,sees,tag:sees?'Patrol in view':'Patrol unseen',
          note:status(p,flag)+remember.size+' of '+all.size+' tiles charted. '+(sees?'Patrol in view.':'Patrol unseen.')};
      }
      const log=trail.map((_,i)=>inspect(trail.slice(0,i+1)));
      const known=log.at(-1).remember.size,seen=log.filter(a=>a.sees).length;
      const key='At exit · '+known+' / '+all.size+' charted',value='Patrol seen on '+seen+' / '+trail.length;
      const first=log.findIndex(o=>o.sees);
      return {context:'Knowledge over time',trail,tiles,flag,tip,exits:seq=>tiles.get(seq.at(-1)),inspect,key,value,
        summary:key+'. '+value+' replay positions, including the start. Only bright tiles show a live patrol.',
        marks:[['Depart',0],['Stairs',b/(trail.length-1)],...(first>0?[['Spot patrol',first/(trail.length-1)]]:[]),['Exit',1]],
        focus:.58,cue:'Warm · visible now',units:'Slate · remembered floor',
        decorate(k,seq,info){
          k.badge(127,83,info.live.size+' in range');
          k.badge(585,83,info.remember.size+' / '+all.size+' charted');
          if(info.sees){
            const [x,y]=center(info.guard);
            k.oval(x,y,16,16,'#f28a76',k.ink,1.7);
            k.oval(x,y,11,6,'#fdeccc',k.ink,1.8);
            k.oval(x,y,4.5,4.5,k.ink);
          }
        }};
    },draw:chartDraw
  });
  family({
    group:'Secrets and commitment',selector:'Route clue',
    question:'How do I make a secret look optional before the player misses it?',
    controls:['Fork position/2 6/ steps','Side room width/2 7/ steps/Change the walk from the room entrance to the crystal.','Replay route/Skip treasure,Collect treasure'],
    defaults:[4,4,1],refs:'route gates',links:[secrets],
    heading:'Make the choice readable before it closes',
    evidence:'Yacht Club Games describes teaching a language for optional routes through direction, breakable walls, short bonus rooms and one-way transitions. Here the upper pier always holds a bonus. The gold arrows identify onward travel. A striped drop, when present, prevents reversing across one link. Walking into a cracked panel opens it. The five-tile view in the short-room example is a model choice.',
    experiment:'Walk manually and test both directions. Try skipping the gem, then reverse after the stripe. For a short-room test, compare widths four and six while paused at the entrance.',
    rows:[
      ['side-secret','Off-axis secret','The main route continues in the direction the player already knows. A sharp turn makes the optional route feel like a deliberate departure.','After several contradictory forks, direction stops predicting the main path. A turn alone cannot guarantee understanding.','Compare the repeated right-pointing arrows with the entrance above the fork.','Establish the main travel direction before introducing a side room at a clear angle. Preserve an easy return.','Pause before every fork and ask fresh players which way continues. Record reversals on the wrong branch.','optional side room off axis path main line'],
      ['breakable-secret','Breakable secret wall','A repeated crack pattern teaches players that a solid-looking panel might open. A small visual clue survives even when the passage is hidden.','Marking permanent walls the same way sends players into empty searches. Without a safe example, the clue may look like damage decoration.','Step north into the split panel to clear it. The room remains open on the way back.','Introduce a consistent breakable surface in a safe area, then reuse it to conceal optional rooms. Preserve ordinary wall behavior.','Try the intended action on a marked wall, a similar unmarked wall and a previously opened passage. Inspect persistence on return.','cracked surface secret passage destructible block weak wall'],
      ['bonus-room-depth','One-screen bonus room','If the reward and the end wall fit in view from the entrance, players can price the detour before walking it.','A small display or a shifted camera can hide the end. A sprawling secret needs a different clue about how far it goes.','Pause at Room entry. Five tiles fit in the dashed frame. Increase width beyond four and the gem moves out of that view.','Frame a short optional room so its end and reward are readable on entry. Preserve the exit behind the player.','Check entry on the narrowest supported view and the widest. Measure steps before the end becomes visible in each.','compact bonus room one screen optional dead end scroll reveal'],
      ['last-chance','Last chance to explore','A visible one-way threshold tells the player when exploration of the previous area will end. It gives the side room a clear deadline.','A transition that looks reversible can strand unfinished business. Missing mandatory items must never make the next area impossible.','Take the main path past the stripe, then try walking west. The gem stays optional even after the choice closes.','Expose an upcoming irreversible transition before the final side room. Preserve access to everything needed for completion.','Cross once with and once without the bonus. Verify the return rule is visible in advance and both saves can finish.','missable collectible point of no return irreversible threshold']
    ],
    build([m,b,e,visit]){
      const start=tile(0,5),fork=tile(b,5),turn=tile(b,2),tip=tile(b+e,2),flag=tile(14,5);
      const arm=path(fork,turn,tip),main=path(start,flag),tiles=chart([arm,main]);
      const trail=visit?path(start,fork,turn,tip,turn,fork,flag):main;
      const all=new Set(tiles.keys()),lock=fork+2,panel=fork-15;
      const exits=seq=>{
        const p=seq.at(-1),options=new Set(tiles.get(p));
        if(m===3&&p===lock)options.delete(lock-1);
        return options;
      };
      function inspect(seq){
        const p=seq.at(-1),opened=seq.includes(panel),got=seq.includes(tip),gone=m===3&&seq.includes(lock);
        const remember=new Set(all);
        if(m===1&&!opened)for(const a of arm.slice(2))remember.delete(a);
        const n=Math.max(0,Math.min(e,col(p)-b)),inView=row(p)===2&&e-n<5;
        const tag=got?'Treasure secured':gone?'Left behind':m===1&&!opened?'Sealed panel':
          m===2&&row(p)===2?(inView?'Gem in frame':'Gem offscreen'):'Room available';
        return {live:remember,remember,opened,got,gone,n,inView,tag,note:status(p,flag)+tag+'.'+(p===fork&&m===1&&!opened?' Walk north to open.':'')};
      }
      const key='Optional trip · '+(6+2*e)+' extra steps';
      const value=['Right leads onward','Push to open',e<5?'End visible on entry':(e-4)+(e===5?' step until visible':' steps until visible'),'Drop after step '+(b+1)][m];
      return {context:'An optional room',tiles,flag,tip,trail,exits,inspect,key,value,
        summary:key+'. '+value+'. The replay '+(visit?'collects the gem':'stays on the main pier')+' and reaches the flag in '+(trail.length-1)+' steps.',
        marks:[['Depart',0],['Fork',b/(trail.length-1)],...(visit?[['Room entry',(b+3)/(trail.length-1)],['Gem',(b+3+e)/(trail.length-1)]]:[]),['Exit',1]],
        focus:(b+(visit&&m===2?3:0))/(trail.length-1),cue:'Arrow · onward travel',units:'Diamond · bonus',
        decorate(k,seq,info){
          for(let a=start+1;a<flag;a++){
            if(a!==fork&&!(m===3&&a===lock))k.arrow(center(a-1),center(a),k.teal,6,.55);
          }
          if(info.remember.has(tip)&&!info.got)k.jewel(...center(tip));
          if(m===1&&!info.opened){
            const [x,y]=center(panel);
            k.box(x-19,y-17,38,33,'#674c45',3,'#211d25',2);
            k.line([[x+2,y-17],[x-8,y-5],[x+6,y-2],[x-3,y+8],[x+3,y+16]],k.yellow,3);
            k.badge(x+94,y,'Press north');
          }
          if(m===2){
            const [x,y]=center(turn+info.n);
            const left=Math.min(x,center(tip)[0]-172);
            const edge=info.n<=Math.max(e-4,0)?x:left;
            k.c.save();k.c.setLineDash([6,3]);
            k.box(edge-24,y-31,220,62,null,6,k.yellow,2.4);k.c.restore();
            k.badge(edge+86,y-47,'Five-tile view');
          }
          if(m===3){
            const [x,y]=center(lock);
            for(let i=0;i<5;i++)k.box(x-25,y-18+i*7,8,7,i%2?k.ink:k.rust);
            k.arrow([x-25,y],[x+21,y],k.rust,11);
            k.badge(x,y-48,'One way',k.rust);
          }
        }};
    },draw:chartDraw
  });
  L.fieldwork={tile,path,chart,catchment};
})();
