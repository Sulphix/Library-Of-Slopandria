(() => {
  'use strict';
  const g=window.guide;

  function activeSet(form,limit,stride){
    // 0 direct array, 1 packed scan, 2 packed IDs with a reverse index
    const dense=[],index=Array(limit).fill(null),log=[];
    let probes=0;
    for(let i=0;i<limit;i+=stride){
      if(form!==1)index[i]=form===0?i:dense.length;
      if(form!==0)dense.push(i);
    }
    function note(what){
      log.push([what,dense.slice(),form===1?[]:index.slice(),probes]);
    }
    note('Build the active set');
    const erase=stride;
    if(form===0)index[erase]=null;
    else{
      const k=form===1?dense.indexOf(erase):index[erase];
      const tail=dense.pop();
      if(form===2)index[erase]=null;
      if(k<dense.length){
        dense[k]=tail;
        if(form===2)index[tail]=k;
      }
    }
    note('Remove ID '+erase);
    for(let id=0;id<limit;id++){
      let found=false;
      if(form===1){
        for(const candidate of dense){
          probes++;
          if(candidate===id){found=true;break}
        }
      }else{
        probes++;
        const at=index[id];
        found=at!==null&&(form===0||dense[at]===id);
        if(form===2&&at!==null)probes++;
      }
      note('Lookup '+id+(found?' · present':' · absent'));
    }
    return log;
  }

  g.lab({
    group:'Indexing active objects',question:'How can I iterate a packed list and still find a robot by ID?',
    model:activeSet,axes:['Packed IDs','Index slots','Lookup reads'],art:'memory',
    selector:'Representation',controls:['ID range/7 12//IDs run from zero up to the range minus one.','Active stride/1 3//Keep every nth ID, beginning with zero.'],
    defaults:[10,2],refs:'swap sparseSet sparse',start:'sparse-set',
    heading:'One index for a key and another for iteration',
    evidence:'The sparse-set descriptions by Caini and Cox pair a sparse lookup with a dense list. Removing an entry may move the last one and requires a reverse-index repair. In this small example probes count explicit membership reads only. Construction, deletion, memory allocation and cache effects are excluded.',
    experiment:'Set ten IDs and stride two. After removal, look up eight. In sparse-set mode, ID eight has moved into packed position one. Confirm the reverse index also points there.',
    rows:[
      ['direct-slots','Direct-address table',
       'Using the ID as the slot gives every possible ID a place. A lookup needs one indexed read, including for a hole.',
       'A wide ID range leaves many unused places. Scanning every slot can cost more than walking only live entries.',
       'The lower row has one cell per possible ID, even when most are inactive.',
       'Prototype direct indexing for a bounded dense ID range. Keep an unambiguous empty marker and reject out-of-range keys.',
       'Check key zero, the highest key and several holes against a reference set. Compare storage as the range grows.'],
      ['packed-search','Linear membership scan',
       'A short packed list needs no reverse index. A successful lookup stops at the matching ID and a miss inspects every entry.',
       'Frequent searches through a large active list repeat many comparisons.',
       'Watch the count rise by the full live length on a missing ID.',
       'Use a packed array for a small active set. Preserve membership through removal and record the cost of absent keys.',
       'Look up the first, last and a missing ID after deletion. Compare results with a reference set and count comparisons.'],
      ['sparse-set','Sparse set',
       'A reverse index finds the position of an ID inside a packed array. The packed array stays convenient for iteration.',
       'Moving the last element without repairing its reverse entry corrupts future lookups. A large key range may need paging.',
       'Compare the old tail’s new position with its entry in the lower row.',
       'Store live IDs densely with a sparse reverse index. Preserve lookups and repair the moved ID during tail replacement.',
       'After every insert and removal, round-trip each live ID through both arrays. Verify missing and removed IDs fail membership.']
    ]
  });

  function ring(mode,size,extra){
    // Slots are fixed. One implementation leaves a gap, another stores count.
    const slots=Array(size).fill(null),out=[],trace=[];
    let head=0,tail=0,count=0;
    const mark=label=>trace.push([label,slots.slice(),[head,tail],count]);
    function write(id){
      if(mode===1&&(tail+1)%size===head||mode===2&&count===size){
        mark('Refuse '+id+' · full');
        return;
      }
      if(slots[tail]===null)count++;
      slots[tail]=id;
      tail=(tail+1)%size;
      mark('Write '+id);
    }
    function read(){
      if(mode===2?count===0:head===tail){mark('Reader says empty');return}
      out.push(slots[head]);slots[head]=null;
      head=(head+1)%size;count--;
      mark('Read '+out.at(-1));
    }
    for(let i=1;i<=size;i++)write(i);
    for(let j=1;j<=extra;j++){read();write(size+j)}
    for(let i=0;i<size;i++)read();
    return trace;
  }

  g.lab({
    group:'Circular queues',question:'Why does a completely full ring buffer suddenly look empty?',
    model:ring,axes:['Fixed slots','Read · write indices','Occupied slots'],art:'memory',
    selector:'Full state',controls:['Array length/3 8/ slots/Fill the ring once before alternating reads and writes.','Extra exchanges/1 6//Each exchange attempts one read followed by one write.'],
    defaults:[5,3],refs:'ring event',start:'ring-count',
    heading:'An equal pair of cursors needs a meaning',
    evidence:'A ring wraps its indices at the physical end. The Linux circular buffer documentation illustrates reserving an entry to distinguish empty from full. Dockside names the next read first and the next write second. Its first variant deliberately ignores fullness. The occupancy counter there serves only as a diagnostic. These are single-threaded examples.',
    experiment:'Fill a five-slot array. At the fifth write the ambiguous reader and the counted reader both show equal indices. Compare their very next read. The reserved-slot implementation accepted only four.',
    rows:[
      ['ring-ambiguity','Ambiguous ring cursors',
       'After one complete lap the write index meets the read index. A reader testing equality alone can mistake a full buffer for an empty one.',
       'An unchecked follow-up write can silently replace unread data. The diagnostic count makes this visible.',
       'Find the empty report while every slot still contains a number.',
       'Reproduce cursor ambiguity after a full lap. Keep the same array size and trace both indices and true occupancy.',
       'Fill exactly to the physical length, read once and repeat across wrap. Compare accepted and consumed IDs with a FIFO reference.'],
      ['ring-reserved','Reserved-slot ring',
       'Refusing a write that would make the cursors meet leaves one slot free. Equality can then mean empty without another field.',
       'An array of size N stores only N minus one entries. Callers need the usable capacity.',
       'Notice the last refused initial write and the moving gap during exchanges.',
       'Use a reserved slot to distinguish a full circular queue. Keep FIFO order and expose its usable capacity.',
       'Test empty, one below full, full and wraparound. Confirm the spare slot moves without losing an accepted item.'],
      ['ring-count','Counted ring buffer',
       'Tracking occupancy separately allows every slot to hold data. The count distinguishes an empty lap from a full one.',
       'Every successful read and write must maintain the count. Concurrent access would need additional synchronization.',
       'The cursors meet at full occupancy, but the next read still returns the oldest ID.',
       'Add an explicit occupancy count to a bounded single-threaded ring. Preserve all slots and reject writes when full.',
       'Run multiple laps with alternating reads and writes. Verify count bounds and compare the drained order with the accepted IDs.']
    ]
  });

  function nearby(policy,center,radius){
    // Point targets on a one-dimensional lane. Cells are four units wide.
    const points=[1,3,4,5,8,9,10,12,14,16,19,21];
    const bins=new Map(),log=[],examined=[],hits=[];
    for(const x of points){
      const key=Math.floor(x/4);
      if(!bins.has(key))bins.set(key,[]);
      bins.get(key).push(x);
    }
    const cells=[...bins.keys()].filter(k=>policy===0||
      (policy===1?k===Math.floor(center/4):
        k>=Math.floor((center-radius)/4)&&k<=Math.floor((center+radius)/4)));
    for(const k of cells){
      for(const x of bins.get(k)){
        examined.push(x);
        if(Math.abs(x-center)<=radius)hits.push(x);
      }
      log.push(['Cell '+k+' · range '+(center-radius)+' to '+(center+radius),
        examined.slice(),hits.slice(),examined.length]);
    }
    return log;
  }

  g.lab({
    group:'Spatial lookup',question:'Why can two nearby actors miss each other across a grid line?',
    model:nearby,axes:['Positions inspected','Exact hits','Candidates tested'],art:'fork',
    selector:'Candidate search',controls:['Center/4 17/ units/Target position along the lane.','Radius/1 4/ units/Include points on either endpoint.'],
    defaults:[8,3],refs:'spatial',start:'range-query',
    heading:'The broad phase must keep every possible hit',
    evidence:'Spatial partitioning groups objects by location. This one-dimensional grid uses cells four units wide. A query first selects cells and then checks exact point distances. We count those point checks only. Index construction, movement maintenance and cell enumeration are excluded.',
    experiment:'At center eight and radius three, compare positions five, eight, nine and ten. Searching only the current cell misses five. The intersected-cell query should recover the full scan’s hits with fewer candidate tests.',
    rows:[
      ['linear-range-scan','Full range scan',
       'Checking every point gives a simple reference answer. No cell boundary can hide a valid hit.',
       'The candidate count follows the whole scene even for a tiny search area.',
       'All twelve positions enter the upper row. Only in-range values appear below.',
       'Keep a full scan as the correctness reference for a proximity query. Preserve exact boundary and distance semantics.',
       'Check points at the center, both endpoints and just outside. Compare every indexed implementation against the same positions.'],
      ['single-cell-query','Single-cell query bug',
       'Looking only inside the actor’s own cell rejects a neighboring point before distance is even tested.',
       'Strict cell membership can be correct for tile rules, but it does not describe a continuous radius.',
       'With a target on a cell edge, check for missing positions just to the left.',
       'Reproduce missed neighbors across grid boundaries. Preserve the final distance predicate and inspect candidate selection.',
       'Slide a target past a boundary without changing relative distance. Compare with a full scan and identify the first false negative.'],
      ['range-query','Intersecting-cell query',
       'Visiting every cell touched by the search interval keeps possible neighbors on both sides. A final distance check removes extras.',
       'Large radii can approach a full scan. Extended objects may occupy multiple cells and need duplicate filtering.',
       'Compare the shorter candidate row and unchanged hit set against the full scan.',
       'Index point actors by cell and visit the cells intersecting each query. Preserve the exact final test and update membership on movement.',
       'Run boundary, corner and large-radius cases against a full scan. Require identical hit sets and no duplicates.']
    ]
  });
})();
