// Two directly playable boards. The trace stores cell numbers so a change
// of scoring or compaction rules can replay the very same coordinates.
(() => {
  'use strict';
  const g=window.guide;
  const {board,range,sum,alphabet,signed,random,shuffle,book,elements,tone,milk,mint,peach,faded,sand,stone}=g.table;
  const connected=['NetworkX · Connected components of an undirected graph','https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.connected_components.html'];
  const geometry={cols:5,rows:5,x:57,y:75,size:62};
  const cells=range(25,i=>alphabet(i%5)+(1+Math.floor(i/5)));
  const neighbors=i=>[i%5>0?i-1:-1,i%5<4?i+1:-1,i-5,i+5].filter(n=>n>=0&&n<25);
  function groups(arr){
    const used=new Set(),parts=[];
    arr.forEach((v,i)=>{
      if(!v||used.has(i))return;
      const area=[i];used.add(i);
      for(const here of area)for(const j of neighbors(here)){
        if(arr[j]===v&&!used.has(j)){area.push(j);used.add(j)}
      }
      parts.push(area);
    });
    return parts;
  }
  function frame(k,selection,paint){
    const {x,y,size}=geometry;
    range(5,i=>{
      k.center(alphabet(i),x+(i+.5)*size,y-8,15,stone);
      k.center(i+1,x-17,y+(i+.5)*size+5,16,stone);
    });
    k.box(x-4,y-4,318,318,'#dee4da',7);
    cells.forEach((_,i)=>paint(i,x+size*(i%5),y+size*Math.floor(i/5),size));
    if(selection>=0){
      const left=x+size*(selection%5),top=y+size*Math.floor(selection/5);
      k.box(left,top,size,size,null,k.ink,6,6);
      k.box(left,top,size,size,null,k.gold,6,3);
    }
  }
  function measures(arr){
    const parts=groups(arr);
    const degrees=arr.map((v,i)=>v?sum(neighbors(i).map(j=>arr[j])):0);
    const edges=sum(degrees)/2,count=sum(arr);
    const single=parts.filter(p=>p.length===1).length,big=Math.max(0,...parts.map(p=>p.length));
    return {parts,degrees,values:[edges,single,big,4*count-2*edges]};
  }
  g.patchMeasures=measures;
  const metrics=['Links','Isolated','Largest','Boundary'];
  const starts=[[6,7,17,18],[0,4,20,24],[6,7,11,12]];
  const legal=(r,v,i)=>!r.fixed.includes(i)&&(r.cells[i]||r.left>0);
  board({
    group:'Scoring a placement',question:'Should pieces earn more for touching or spreading out?',start:'big-region',selector:'Score by',
    controls:['Start/Two groups,Corners,Block','Spare pieces/2 7'],defaults:[0,5],
    links:[connected,['MathWorld · Independent vertex sets','https://mathworld.wolfram.com/IndependentVertexSet.html'],
      ['BoardGameGeek · Building connected routes and networks','https://boardgamegeek.com/boardgamemechanic/2081']],
    heading:'The layout stays the same while the scoring objective changes',
    evidence:'Tap a cell or focus the board and use arrows and Enter. Four pieces marked with dots are fixed. Toggle any other piece. Only shared sides connect. Each occupied square brings four boundary edges, but each shared edge removes two from the total. The boundary includes holes. Scores are illustrations of different objectives on the same board.',
    experiment:'In Two groups, place C3. Links increase from two to four, the largest group grows from two to five and boundary stays at twelve. Undo, then compare placing A1.',
    rows:[
      ['adjacency-bonus','Adjacency bonus','Each shared edge counts once. Filling a gap beside several neighbors can be more valuable than extending a chain.','Counting from both ends of a link by mistake doubles the reward. Compact clusters can also dominate.','Place C3 and count its two new links.','Score one point per distinct side contact. Preserve the starting pieces. Test a diagonal, a bridge and a two-by-two block with four contacts.'],
      ['isolation-score','Rewarding isolation','A piece scores only when it has no occupied neighbor. Another placement can remove an existing point.','A board crowded with fixed pieces may leave few places that can score.','Place A1, then B1. Watch the outline disappear from the isolated piece.','Count pieces with no occupied side neighbor. Preserve the board. Verify a new adjacent token removes isolation and undo restores it.'],
      ['big-region','Largest connected group','One bridging piece can merge two separate groups. The biggest connected total can jump by much more than one.','Two substantial groups can contribute no more than one if the scoring ignores smaller regions.','Place C3 between the two initial pairs and inspect the combined size.','Reward the size of the largest side-connected component. Keep the piece budget fixed. Test a bridge and its removal, including two equally large components.'],
      ['perimeter-score','Exposed perimeter','Scoring exposed edges favors branching or separated placements. A piece enclosed on all four sides can reduce the score.','The same boundary count can come from very different shapes. Specify whether enclosed holes count.','Compare the amber edges after placing a bridge and an isolated piece.','Count exposed edges, including internal holes and exterior borders. Preserve the occupied cells. Verify four edges for one square and six for an adjacent pair.']
    ],
    rules:{
      grid:{...geometry,verb:'Toggle piece'},labels:cells,
      init:([,index,n])=>({fixed:starts[index],left:n,cells:cells.map((_,i)=>+starts[index].includes(i))}),
      locked:(r,v,i)=>!legal(r,v,i),
      describe:(r,[m])=>metrics[m]+' '+measures(r.cells).values[m]+'. Spare pieces '+r.left,
      cell:(r,v,i)=>r.fixed.includes(i)?'Fixed':r.cells[i]?'Remove':'Place',
      step(r,v,i){r.cells[i]=1-r.cells[i];r.left+=r.cells[i]?-1:1;return cells[i]+(r.cells[i]?' placed':' removed')}
    },
    paint(k,r,v,st){
      const {word,center,line,box,oval,label,foot,ink,teal,gold}=k,[m,,spares]=v;
      const {parts,values,degrees}=measures(r.cells);
      frame(k,st.cursor,(i,x,y,s)=>{
        const id=parts.findIndex(p=>p.includes(i)),here=!!r.cells[i],highlight=here&&m===2&&parts[id].length===values[2];
        box(x+1.5,y+1.5,s-3,s-3,here?m===2?tone[id%tone.length]:teal:milk,4);
        if(!here)return;
        if(m===0){
          if(i%5<4&&r.cells[i+1])line([[x+29,y+31],[x+61,y+31]],gold,6);
          if(i%5>0&&r.cells[i-1])line([[x-1,y+31],[x+31,y+31]],gold,6);
          if(r.cells[i+5])line([[x+31,y+31],[x+31,y+61]],gold,6);
          if(r.cells[i-5])line([[x+31,y-1],[x+31,y+31]],gold,6);
        }
        if(m===1&&!degrees[i])oval(x+31,y+31,23,23,null,gold,5);
        if(highlight)center(parts[id].length,x+31,y+40,26,milk);
        if(r.fixed.includes(i))oval(x+12,y+12,4,4,milk);
        if(m===3){
          if(!r.cells[i-5])line([[x+4,y+4],[x+58,y+4]],gold,5);
          if(!r.cells[i+5])line([[x+4,y+58],[x+58,y+58]],gold,5);
          if(i%5===0||!r.cells[i-1])line([[x+4,y+4],[x+4,y+58]],gold,5);
          if(i%5===4||!r.cells[i+1])line([[x+58,y+4],[x+58,y+58]],gold,5);
        }
      });
      label('Score the same shape',398,91,19,ink);
      metrics.forEach((name,j)=>{
        const y=114+j*52;
        box(396,y,289,44,j===m?ink:milk,6);
        label(name,411,y+29,18,j===m?milk:stone);
        word(values[j],661,y+29,20,j===m?milk:ink,710,'right');
      });
      range(spares,j=>oval(410+39*j,359,13,13,j<r.left?teal:faded));
      foot('Tap a cell or use arrows and Enter','Spare  '+r.left+' of '+spares);
    }
  });

  // One tap removes one orthogonally connected shoal. Only the current
  // changes between runs: anchored, down toward the seabed, or toward shore.
  function settle(arr,m){
    if(!m)return arr.slice();
    const out=Array(25).fill(0);
    for(let i=0;i<5;i++){
      const index=j=>m===1?i+(4-j)*5:i*5+j;
      const values=range(5,j=>arr[index(j)]).filter(Boolean);
      values.forEach((val,j)=>out[index(j)]=val);
    }
    return out;
  }
  g.tide={settle,groups};
  const shells=['','●','▲','◆'];
  const shoal=(arr,i)=>groups(arr).find(p=>p.includes(i))||[];
  function remove(arr,group,m){
    return settle(arr.map((value,i)=>group.includes(i)?0:value),m);
  }
  board({
    group:'After pieces leave',question:'Why does clearing one cluster make a new group appear?',start:'falling-pieces',selector:'Current',
    controls:['Collect at least/2 5/ pieces','Cove seed/1 99'],defaults:[3,17],
    links:[connected,['Phaser · Gravity, detection and board updates','https://phaser.io/tutorials/game-mechanics/match-3'],
      ['Demaine and colleagues · Adjacency and removal rules (PDF)','https://erikdemaine.org/papers/Clickomania_MOVES2015/paper.pdf#page=1']],
    heading:'Keep removal separate from settling',
    evidence:'This original cove uses three kinds of shell and four collections. Tap a group of matching shapes linked by shared sides. The marked group previews one possible collection. With a keyboard, focus the cove, use arrows to inspect a cell and press Enter to collect it. Settling moves the remaining shells without changing their order within a row or column. No new shells spawn.',
    experiment:'Collect from C3. Replay that coordinate with each current. Count the shells removed and compare which clusters become legal. Undo and raise the minimum to five before a second collection.',
    rows:[
      ['static-gaps','Persistent gaps','When collected pieces leave permanent holes, removing one group cannot bring two surviving groups into contact.','A few small remnants can leave the board without another legal collection.','Look at the exact holes left by the gold group in the preview.','Remove the selected connected group without moving anything else. Preserve the starting board. Verify remaining coordinates and count disconnected groups.'],
      ['falling-pieces','Column gravity','Packing each column downward can bring formerly separated pieces together, creating a new opportunity after the original removal.','Reordering surviving pieces or checking for a match halfway through settling changes which next moves exist.','Compare the cells directly above the highlighted shells with the small preview.','After removing a connected group, compact each column toward the bottom. Keep survivor order and create no pieces. Test multiple gaps and a fully empty column.'],
      ['sideways-settle','Sideways compaction','Moving pieces toward shore instead of the bottom changes which rows can create new contacts after a collection.','A move that worked with downward gravity may no longer be legal at the same coordinate on the next turn.','Track the shells to the right of a highlighted gap.','Compact surviving pieces toward the left edge after each collection. Preserve order within each row. Check edge cases and verify no piece changes rows.']
    ],
    rules:{
      grid:{...geometry,verb:'Collect'},labels:cells,
      init:([,,seed])=>{
        const next=random(Math.imul(42721,seed));
        const layout=range(25,()=>1+Math.floor(next()*3));
        for(const i of [6,7,12,17,18])layout[i]=1;
        return {layout,taken:0};
      },
      locked:(r,[,k],i)=>r.n===4||shoal(r.layout,i).length<k,
      describe:(r,[,k])=>'Collected '+r.taken+'. Legal groups '+(r.n===4?0:groups(r.layout).filter(p=>p.length>=k).length),
      cell:(r,v,i)=>r.layout[i]?['','Circle','Triangle','Diamond'][r.layout[i]]+' group of '+shoal(r.layout,i).length:'Empty',
      step(r,[m],i){const part=shoal(r.layout,i);r.taken+=part.length;r.layout=remove(r.layout,part,m);return 'Collected '+part.length+' from '+cells[i]}
    },
    paint(k,r,[m,limit],st){
      const {word,center,box,oval,label,foot,ink,teal,gold}=k;
      const parts=groups(r.layout).filter(p=>p.length>=limit);
      const at=st.cursor>=0?st.cursor:r.n===0?12:parts[0]?.[0];
      const marked=r.n===4?[]:parts.find(p=>p.includes(at))||[];
      const next=remove(r.layout,marked,m),count=groups(next).filter(p=>p.length>=limit).length;
      frame(k,st.cursor,(i,x,y,s)=>{
        const val=r.layout[i],selected=marked.includes(i);
        box(x+2,y+2,s-4,s-4,val?selected?gold:milk:'#d6e4e6',8);
        if(val)center(shells[val],x+31,y+42,30,tone[val-1]);
      });
      if(r.n===4||!parts.length){
        center('Trip complete',527,176,24,ink);
        center(r.n===4?'Four collections made':'No legal groups remain',527,221,18,stone);
      }else if(!marked.length){
        center('No collection here',527,182,21,ink);
        center('Find '+limit+' or more linked shells',527,218,17,stone);
      }else{
        center('After taking '+marked.length,528,94,19,ink);
        next.forEach((val,i)=>{
          const x=427+i%5*41,y=111+Math.floor(i/5)*41;
          box(x,y,38,38,val?milk:'#d6e4e6',4);
          if(val)center(shells[val],x+19,y+26,21,tone[val-1]);
        });
        center(r.n===3?'Last collection':count+' groups left to collect',528,344,17,stone);
      }
      center(['Anchored','Current  ↓','Current  ←'][m]+'    ·    Need '+limit,528,376,17,ink);
      foot('Collected  '+r.taken+' of 25','Moves  '+r.n+' of 4');
    }
  });
})();
