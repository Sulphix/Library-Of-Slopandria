// Small, deterministic address traces. Each lookup is simulated in issue order.
(() => {
  'use strict';
  const g=window.guide;
  const {seq,sum,rate,part,track,result}=g.probes;
  const {min,max,floor}=Math;
  const mapping=['Cornell CS 3410 · Cache placement and replacement','https://www.cs.cornell.edu/courses/cs3410/2025sp/notes/caches.html'];
  const misses=['Berkeley CS 61C · Classify misses with a second cache','https://www-inst.eecs.berkeley.edu/~cs61c/sp21/pdfs/docs/discussions/disc09_sol.pdf#page=6'];
  const wisc='https://pages.cs.wisc.edu/~remzi/OSTEP/';
  const policy=['Arpaci-Dusseau and Arpaci-Dusseau · Replacement policies',wisc+'vm-beyondphys-policy.pdf'];
  const arch=['Cornell CS 5220 · Working with cache locality','https://www.cs.cornell.edu/courses/cs5220/2020fa/lec/2020-09-10-arch.html'];
  const share=['Linux kernel · False sharing','https://docs.kernel.org/kernel-hacking/false-sharing.html'];
  // Each set keeps older entries on the left. The ideal policy may look ahead.
  function lookups(keys,slots,ways,rule=0){
    const rows=seq(slots/ways,()=>[]);
    return keys.map((id,i)=>{
      const index=id%rows.length,set=rows[index];
      const position=set.indexOf(id),hit=position>=0;
      let victim;
      if(hit&&rule===0)set.splice(position,1);
      if(!hit&&set.length===ways){
        let remove=0;
        if(rule===2){
          const next=set.map(line=>{const x=keys.indexOf(line,i+1);return x<0?Infinity:x});
          remove=next.indexOf(max(...next));
        }
        victim=set.splice(remove,1)[0];
      }
      if(!hit||rule===0)set.push(id);
      return {id,index,hit,victim,set:set.slice()};
    });
  }
  const lane=(name,read,paint)=>track(name,read.map((x,i)=>{
    const info=paint(x,i);
    return info&&part(info[0],i,i+1,info[1],info[2],info[3]);
  }));
  function classify(keys,slots,ways){
    const trace=lookups(keys,slots,ways),shadow=lookups(keys,slots,slots);
    const seen=new Set(),counts=[0,0,0,0];
    trace.forEach((v,i)=>{
      v.type=v.hit?0:!seen.has(v.id)?1:shadow[i].hit?2:3;
      v.shadow=shadow[i].hit;
      counts[v.type]++;
      seen.add(v.id);
    });
    return {trace,counts};
  }
  const ids=a=>lane('Line ID',a,o=>['Read line '+o.id,(o.id%2)?4:5,''+o.id]);
  const status=a=>lane('Result',a,o=>o.hit?['Hit',0,'H']:['Fetch',2,'F']);
  const replaced=a=>lane('Replaced',a,o=>o.victim!==undefined&&['Evict '+o.victim,1,''+o.victim]);

  function placement(mode,exp,stride,laps){
    const slots=2**(exp+1),ways=[1,2,slots][mode];
    const keys=seq(laps*6,i=>stride*[0,1,0,2,1,0][i%6]);
    const {trace,counts}=classify(keys,slots,ways);
    return result('reads',keys.length,[
      ids(trace),lane('Chosen set',trace,o=>['Set '+o.index,3,''+o.index]),
      status(trace),replaced(trace)
    ],[['Hits',counts[0]+' of '+keys.length],['Sets × ways',(slots/ways)+' × '+ways],['Conflict misses',counts[2]]],
    ['Each line competes for exactly one slot.','Two slots in the chosen set can hold two rivals.',
      'A free slot anywhere can accept a new line.'][mode],{trace,counts});
  }
  g.lab('placement',placement,{
    group:'Cache placement',question:'Why does changing a stride fix a slowdown when the data already fits?',selector:'Address mapping',
    controls:['Slots/2,4,8,16','Stride/1 8/ lines','Passes/1 5'],defaults:[1,4,2],
    links:[mapping,misses],heading:'Which lines can coexist?',
    evidence:'The three lines repeat in the order A B A C B A. A line is a fixed block fetched together. Its number modulo the set count chooses a group of slots, and each miss replaces the least recently used resident in that group if full. The hardware index, hashing, replacement and hit latency vary. The comparison holds total capacity fixed.',
    experiment:'Select four slots and a stride of four lines. Compare each set number, then change stride to one. The direct mapping can now keep all three lines.',
    rows:[
      ['direct-map','Direct-mapped cache','A line has just one possible home. Repeated reads at a power-of-two spacing can displace one another while other slots sit empty.','Alternate placement and hashed indexing can change the pattern. A regular stride alone does not establish a conflict.','Look for alternating line IDs over the same set number.','Test whether array pitch causes repeated cache conflicts. Keep the data and access count equivalent. Compare address mapping and misses with a one-line change in pitch.'],
      ['set-associativity','Set associativity','Several slots per set let recently used lines with the same index coexist. The slot count per set is called the number of ways.','Increasing ways at fixed capacity also reduces the number of sets. Three active rivals still exceed a two-way set.','Find the first hit on a repeated line and the eviction when a third arrives.','Model which hot lines compete within a set. Preserve total capacity and access order. Confirm that the proposed layout reduces misses on the target cache.'],
      ['full-associativity','Fully associative cache','Any line can occupy any slot. A model with this freedom helps separate placement conflicts from a working set that genuinely needs more space.','Real hardware must locate a match and may use a different eviction rule. This is a diagnostic comparison.','Compare evictions with the same slot count and fewer possible homes.','Replay the same address trace through a fully associative reference. Preserve capacity, line width and replacement policy. Report which placement misses disappear and which remain.']
    ]
  });

  function causes(mode,slots,stream,rounds){
    const keys=seq(rounds,()=>[0,slots,0,slots,...seq(stream,i=>i+1+slots),0,slots]).flat();
    const {trace,counts}=classify(keys,slots,1);
    const names=['Hit','First touch','Placement','Capacity'];
    return result('reads',keys.length,[
      ids(trace),status(trace),lane('Any slot',trace,o=>o.shadow?['Hit in reference',0,'H']:['Miss in reference',5,'F']),
      lane('Selected',trace,o=>o.type===mode+1&&[names[o.type],[4,1,3][mode],['1','P','C'][mode]])
    ],[[names[mode+1],counts[mode+1]],['All fetches',keys.length-counts[0]],['Unique lines',counts[1]]],
    ['Blue marks the first access to each distinct line.','Gold marks misses that hit in the reference.',
      'Purple marks returning lines gone from both caches.'][mode],{trace,counts});
  }
  g.lab('causes',causes,{
    group:'Three kinds of cache miss',question:'Which missing data is expensive to fetch again?',selector:'Highlight',
    controls:['Slots/2 8','Other lines/1 9','Passes/1 3'],defaults:[4,5,1],
    links:[misses,mapping],heading:'Replay the references through two empty caches',
    evidence:'The first cache is direct mapped. The comparison cache can put a line anywhere and removes the least recently used line. Both see every reference in order, even hits. Count a first touch before looking at placement. Two addresses deliberately share an index, then a short scan tests how much history survives. Coherence and prefetch are excluded.',
    experiment:'Keep four slots, one pass and five other lines. The first seven distinct lines are cold, two revisits conflict and both final reads miss for capacity. Shorten the intervening scan.',
    rows:[
      ['compulsory-miss','Compulsory miss','An empty cache must bring in each distinct line on first use. Packing what the loop reads into fewer lines can reduce these compulsory fills.','A warm run may start with resident data. Prefetch can move the cost earlier without removing the transfer.','Each blue square marks a new ID, even on an otherwise empty cache.','Count unique lines on the first traversal. Preserve the visited objects and input order. Compare cold fills with warmed passes and total bytes moved.'],
      ['conflict-miss','Conflict miss','Two frequently reused lines can collide in one set. A hit in a same-size cache with unrestricted placement identifies the lost reuse.','A simultaneous miss in the reference points elsewhere. Increasing capacity can also change the mapping.','A red square directly above a green reference hit identifies a conflict.','Classify placement conflicts using a fully associative reference. Keep capacity fixed. Verify reduced conflicts with a small layout change and compare frame time.'],
      ['capacity-miss','Capacity miss','Enough distinct accesses between uses can evict a line even when every slot is available to it. Shorter reuse distances can keep the line resident.','The classification depends on the reference eviction rule. Sharing a cache with other work changes the effective capacity.','Purple appears only on a revisit after the comparison cache lost the line.','Trace the distinct lines touched between repeated reads. Preserve result order where required. Check capacity misses and elapsed time after splitting the working set into smaller blocks.']
    ]
  });

  function eviction(mode,slots,repeats){
    const keys=seq(repeats,()=>[1,2,3,4,1,2,5,1,2,3,4,5]).flat();
    const trace=lookups(keys,slots,slots,[1,0,2][mode]);
    const hits=trace.filter(x=>x.hit).length;
    return result('reads',keys.length,[
      ids(trace),status(trace),replaced(trace),
      lane('Resident set',trace,o=>['After read · '+o.set.join(' '),3,o.set.join('')])
    ],[['Misses',keys.length-hits],['Hit share',rate(hits,keys.length)],['Evictions',keys.length-hits-min(slots,5)]],
    ['A hit leaves its entry in arrival order.','Each reuse moves that ID to the recent end.',
      'Look ahead and evict a line whose next use is farthest away.'][mode],{trace,hits});
  }
  g.lab('eviction',eviction,{
    group:'Replacement policies',question:'How can adding a cache slot cause more reloads?',selector:'Victim choice',
    controls:['Slots/2 5','Passes/1 3'],defaults:[3,1],
    links:[policy,mapping],heading:'Count faults for exactly the same requests',
    evidence:'This classic page reference sequence illustrates Belady’s anomaly. Each equal-size page fits any free slot. On a miss with no free slot, one resident leaves. The same exercise applies to an application cache of equal-cost entries. Farther-future replacement sees the entire recorded sequence, with the first resident breaking ties.',
    experiment:'Use one pass. Increasing FIFO from three slots to four raises misses from nine to ten. Repeat with least recent use and the offline minimum.',
    rows:[
      ['fifo-eviction','FIFO eviction','The first page admitted leaves first. Adding space changes the order of later admissions and can increase misses on a particular trace.','The anomaly needs the right access sequence. A single example cannot predict an asset cache workload.','Watch which early arrivals are discarded even after a recent hit.','Replay a representative stream through arrival-order eviction. Preserve entry sizes and miss costs. Check for regressions as the cache budget increases.'],
      ['lru-eviction','Least recently used','Moving every hit to the recent end protects actively used pages. The least recently used resident leaves first.','A long scan can evict a useful set. Tracking true recency adds metadata and work on hits.','The resident order changes on a hit even without a new fill.','Prototype recency-based eviction for reusable assets. Preserve pinned assets and loading guarantees. Compare hit rate, update overhead and long-scan behavior.'],
      ['offline-min','Optimal offline eviction','Removing the page needed farthest in the future minimizes misses for this known sequence of equal-sized, equal-cost pages. It provides a lower bound.','Real future requests are usually unknown. Variable item sizes, transfer costs and deadlines change the optimization.','Trace the next appearance of each candidate at a full-cache miss.','Compute an offline minimum-miss reference from a recorded stream. Keep capacity and page sizes identical. Report the gap to the online policy and flag unequal costs.']
    ]
  });

  function packing(mode,actors,exp,offset){
    const words=4*2**exp;
    const addresses=seq(actors,i=>seq(2,j=>offset+[
      12*i+j,j*actors+i,48*floor(i/4)+4*j+i%4,2*i+j
    ][mode])).flat();
    const seen=new Set(),trace=addresses.map(word=>{
      const id=floor(word/words),hit=seen.has(id);
      seen.add(id);
      return {id,hit,word};
    });
    const fetched=seen.size*words*4;
    return result('loads',trace.length,[
      lane('Read field',trace,(o,i)=>[(i%2?'Y':'X')+' of actor '+floor(i/2)+' at byte '+4*o.word,i%2?3:4,(i%2?'Y':'X')+floor(i/2)]),
      ids(trace),lane('Within line',trace,o=>['Word '+o.word%words+' of '+words,5,''+(o.word%words),(o.word%words+1)/words]),
      lane('First touch',trace,o=>!o.hit&&['Fetch line '+o.id,1,'+'])
    ],[['Cold line bytes',fetched+' B'],['Bytes used',8*actors+' B'],['Useful share',rate(8*actors,fetched)]],
    ['Whole records leave ten fields unread per actor.','Each field occupies a separate contiguous array.',
      'Within each four-actor group, X comes before Y.','Keep the two hot fields together in their own array.'][mode],{trace,fetched});
  }
  g.lab('packing',packing,{
    group:'Useful bytes per line',question:'How much data do I fetch just to read two coordinates?',selector:'Data layout',
    controls:['Actors/4 16','Line size/16 B,32 B,64 B','Start offset/0 3/ words'],defaults:[10,0,0],
    links:[['Intel · Transform data layouts','https://www.intel.com/content/www/us/en/developer/articles/technical/memory-layout-transformations.html'],
      ['Intel · Vectorization guidelines','https://www.intel.com/content/www/us/en/docs/dpcpp-cpp-compiler/developer-guide-reference/2024-0/vectorization-programming-guidelines.html'],mapping],
    heading:'Compare the blocks touched by the same two reads',
    evidence:'Each actor has twelve four-byte fields. Read X then Y for each actor. Count every aligned line intersecting an access once, assuming no evictions. The field arrays abut in memory. Groups reserve four records even at the tail. Within-line height marks word position plus one. All four layouts carry the same logical fields.',
    experiment:'Set eight actors, a 16-byte line and zero offset. Reading 64 useful bytes requires 128 cold line bytes with whole records and 64 with grouped fields. Now offset the base by one word.',
    rows:[
      ['aos-line-use','Array of structures','Whole records keep all fields for one actor together. A loop reading two of twelve fields skips most of each record and can waste each fetched line.','When many fields of a single actor are needed together, proximity within the record is useful.','Follow the jumps in line ID between successive X reads.','Count line usage of the current array of records. Keep record identity and visits fixed. Measure unique line bytes for both full-object and coordinate-only passes.'],
      ['soa-line-use','Structure of arrays','Storing each field in a separate array gives a pass over many X coordinates consecutive addresses. Nearby reads reuse fetched lines.','A small set of randomly chosen complete actors may touch several separate arrays per actor.','X and Y form two line sequences that return to recently read addresses.','Separate dense coordinate arrays for the hot update. Keep indexing and all component values consistent. Compare useful line share, vectorization and time for full and sparse passes.'],
      ['aosoa-line-use','Blocked arrays (AoSoA)','Grouping a few actors per block keeps neighboring X values contiguous while limiting the gap to the same group of Y values.','Fixed-size groups may leave a partly empty tail. Choosing a group size depends on the consuming loops and hardware.','Every fourth actor ends a block. Check the line jump at the next X.','Prototype blocked structure-of-arrays storage. Keep tail elements safe and preserve entity mapping. Measure partially filled groups, locality and loop time for several group sizes.'],
      ['hot-cold-lines','Hot and cold splitting','Keeping only the frequently read pair in a compact record avoids fetching large unrelated fields. Adjacent pairs can share a line.','An extra lookup for the separated fields costs work when those fields also become hot.','Check whether consecutive actors share the same line across both coordinates.','Move infrequently read fields out of the update record. Preserve ownership and access to the cold data. Measure both the compact loop and occasional full-record reads.']
    ]
  });

  function order(mode,size,cache){
    const cells=[];
    for(let i=0;i<size*size;i++){
      const row=floor(i/size),col=i%size;
      const tile=floor(i/4),r=floor(tile/(size/2))*2+floor(i%4/2),c=(tile%(size/2))*2+i%2;
      cells.push([i,col*size+row,r*size+c][mode]);
    }
    const {trace,counts}=classify(cells.map(i=>floor(i/4)),cache,cache);
    return result('cells',trace.length,[
      lane('Row',trace,(_,i)=>['Row '+floor(cells[i]/size),4,''+floor(cells[i]/size),(floor(cells[i]/size)+1)/size]),
      lane('Column',trace,(_,i)=>['Column '+cells[i]%size,3,''+(cells[i]%size),(cells[i]%size+1)/size]),
      ids(trace),status(trace),
      lane('Slots used',trace,o=>[o.set.length+' of '+cache+' occupied',1,''+o.set.length,o.set.length/cache])
    ],[['Hit share',rate(counts[0],trace.length)],['Line fills',trace.length-counts[0]],['Repeat fills',counts[3]]],
    ['Finish a row before moving down.','Read down one column before moving right.',
      'Finish a two by two patch before the next patch.'][mode],{cells,counts});
  }
  g.lab('gridOrder',order,{
    group:'Locality in a grid',question:'Why does walking a grid sideways change its cost?',selector:'Traversal',
    controls:['Square side/4 10 2/ cells','Resident lines/1 10'],defaults:[8,3],
    links:[arch,mapping],heading:'Compare equal visits in different orders',
    evidence:'The square is stored one row after another, with four consecutive cells per line. The array starts on a line boundary. The cache accepts any line and evicts the least recently used one when full. A repeat fill means revisiting a previously seen line that has left the cache.',
    experiment:'On the 8 by 8 grid with three resident lines, compare 16 row-wise fills with 64 column-wise fills. Increase capacity to eight lines and inspect the second column.',
    rows:[
      ['spatial-locality','Spatial locality','Visiting adjacent cells in memory makes immediate use of neighbors brought in by the same cache line.','An algorithm may depend on the update order or use a different physical layout. Reordering it can change outputs.','A line ID stays fixed for a run of nearby cells.','Walk independent grid cells in memory order. Preserve neighbor dependencies and edge handling. Verify matching outputs and inspect line reuse at row boundaries.'],
      ['reuse-distance','Reuse distance','Reading a column visits other lines before returning to the next cell in the first row. The count of distinct intervening lines determines survival under least recent use.','Cache sets, prefetched data and competing threads can eject a line even sooner.','Watch the hit pattern change when capacity reaches the row count.','Count distinct cache lines between uses in a strided pass. Keep the same grid and visits. Compare predicted retention with measured misses as the grid grows.'],
      ['cache-blocking','Cache blocking','Finishing one small patch before starting another can keep reusable rows together. Blocking helps when several directions compete for locality.','A single contiguous scan already uses nearby data well. Tile edges and extra loops may add work.','Follow the two-row zigzag and check how many lines survive it.','Tile a multi-direction grid pass around a small working set. Retain the same boundary and ordering semantics. Check complete tile coverage, output equivalence and measured traffic.']
    ]
  });

  function translation(mode,streams,visits,slots){
    // One round per page across streams, then revisit the second half of each page.
    const coordinates=seq(streams*visits,i=>mode===1?[floor(i/visits),i%visits]:[i%streams,floor(i/streams)]);
    const ids=coordinates.map(([s,v])=>s*512+floor(v/2));
    const trace=lookups(ids.map(b=>mode===2?floor(b/512):b),slots,slots);
    const hits=trace.filter(x=>x.hit).length;
    return result('reads',trace.length,[
      lane('Region',trace,(_,i)=>['Region '+coordinates[i][0],coordinates[i][0]%2?4:3,''+coordinates[i][0]]),
      lane('4 KiB page',trace,(_,i)=>['Page '+ids[i],5,''+coordinates[i][1],(coordinates[i][1]+1)/visits]),
      lane('TLB',trace,o=>o.hit?['Cached translation',0,'H']:['Lookup translation',2,'M']),replaced(trace)
    ],[['TLB misses',trace.length-hits],['Entries × size',(mode===2?slots+' × 2 MiB':slots+' × 4 KiB')],['Distinct pages',new Set(trace.map(o=>o.id)).size]],
    ['Each region waits for the others before its next read.',
      'Pair the two reads on a page before leaving the region.',
      'A single large translation can cover several page offsets.'][mode],{trace,hits});
  }

  g.lab('translation',translation,{
    group:'Address translation',question:'Why does a sparse scan slow down despite reading very few bytes?',selector:'Page handling',
    controls:['Regions/2 8','Reads per region/2 8 2','Cached translations/1 8'],defaults:[4,6,3],
    links:[['Arpaci-Dusseau and Arpaci-Dusseau · Translation lookaside buffers',wisc+'vm-tlbs.pdf'],
      ['Linux kernel · Transparent huge pages','https://docs.kernel.org/admin-guide/mm/transhuge.html']],
    heading:'A cached address mapping is different from cached data',
    evidence:'Each region starts on its own 2 MiB boundary. Successive reads within it are 2 KiB apart. Bar height in the small-page lane shows progress inside the region. Count misses in a fully associative least-recently-used translation lookaside buffer (TLB). Both page sizes receive the same entry count for illustration. Pages are already resident, so there are no storage faults.',
    experiment:'At four regions, six reads each and three entries, compare round-robin with paired access. For the 2 MiB mapping, add a fourth entry and look for the transition from constant misses to four.',
    rows:[
      ['tlb-reach','TLB reach','Each cached mapping covers a range of virtual addresses. Rotating through more active pages than entries can cause repeated translation lookups.','A TLB miss can be handled by walking resident page tables. It does not imply a storage read or even a data-cache miss.','Find the small-page revisit after three other regions.','Measure translation misses on a sparse traversal. Keep resident data and visited objects identical. Distinguish page walks from page faults and data-cache misses.'],
      ['page-locality','Page-local ordering','Grouping independent work on the same virtual page lets the second operation reuse a translation immediately.','A required output order or scattered secondary data can erase this advantage. Sorting requests also costs work.','Check for a green hit on the second half of every 4 KiB page.','Group independent accesses by page. Preserve visible ordering and completion requirements. Check translation reuse, reordering cost and total runtime.'],
      ['huge-page-reach','Huge page coverage','One large mapping covers many nearby small-page offsets. If the translations fit, a region needs only one compulsory lookup here.','Page-size support and TLB capacities differ. Sparse mappings can waste memory, and allocation or compaction can add latency.','Raise cached translations to the region count and follow the first reuse.','Evaluate large pages on a dense long-lived allocation. Keep a supported fallback for small pages. Confirm actual page size, resident memory, translation misses and allocation stalls.']
    ]
  });

  function ownership(mode,writes,burst,spacing){
    const ops=[];
    for(let i=0;i<writes;i+=burst){
      for(const cpu of [0,1])for(let q=i;q<min(i+burst,writes);q++){
        const byte=(mode===0?0:mode===2?64:spacing)*cpu;
        ops.push({cpu,byte,local:mode===3,line:floor(byte/64)});
      }
    }
    if(mode===3)for(const cpu of [0,1])ops.push({cpu,byte:cpu*spacing,line:floor(cpu*spacing/64),local:false});
    const owners=new Map();let moves=0;
    for(const o of ops){
      if(o.local)continue;
      o.move=owners.has(o.line)&&owners.get(o.line)!==o.cpu;
      if(o.move)moves++;
      owners.set(o.line,o.cpu);
    }
    return result('steps',ops.length,[
      ...[0,1].map(i=>lane('Core '+i,ops,o=>o.cpu===i&&[o.local?'Private add':'Write at byte '+o.byte,i?4:3,o.local?'+':''+o.byte])),
      lane('Line zero',ops,o=>!o.local&&o.line===0&&['Owner core '+o.cpu,o.cpu?4:3,''+o.cpu]),
      lane('Line one',ops,o=>!o.local&&o.line===1&&['Owner core '+o.cpu,o.cpu?4:3,''+o.cpu]),
      lane('Handoff',ops,o=>o.move&&['Exclusive owner changed',2,'!'])
    ],[['Owner changes',moves],['Lines written',owners.size],['Shared writes',ops.filter(o=>!o.local).length]],
    ['Both cores update the same word.','Different words can still bounce one line between cores.',
      'Each core writes to a separate aligned line.','Accumulate locally and publish each total once.'][mode],{ops,moves});
  }
  g.lab('ownership',ownership,{
    group:'Cache line ownership',question:'Why do unrelated counters get slower when workers update them together?',selector:'Counter pattern',
    controls:['Updates per core/3 12','Writes in a turn/1 6','Counter spacing/4 64 4/ B'],defaults:[8,2,4],
    links:[share],heading:'Find shared lines before adding padding',
    evidence:'Two cores alternate bursts of ordered, correctly synchronized increments. Assume aligned 64-byte lines, a single writer per line at a time and no eviction. A handoff counts only a change between writers. Private sums use registers and publish once each. Compare the same final aggregate. This omits synchronization costs and does not model an actual coherence protocol.',
    experiment:'Use eight updates per core in turns of two. Both a shared counter and adjacent counters produce seven writer changes. Space the counters 64 bytes apart and inspect the handoff row.',
    rows:[
      ['true-sharing','True sharing','Several cores modifying the same value must coordinate. The written line can change owners every time the active writer changes.','Padding the same variable cannot remove dependence on its current value. Independent aggregation only works when intermediate values may differ.','Read the identical byte offsets on both cores.','Identify a frequently modified shared counter and its synchronization contract. Preserve required intermediate values. Compare writer changes and contention under the same arrival pattern.'],
      ['false-sharing','False sharing','Two independent variables can occupy one coherence line. A write to either may force the other core to reacquire that line.','Sharing read-only fields does not create this pattern. The target line size, offsets and simultaneous writers matter.','The offsets differ even when the red handoffs remain.','Check whether hot per-worker fields share a writable cache line. Keep the work and synchronization equivalent. Confirm field offsets and compare coherence traffic with separated storage.'],
      ['cache-line-padding','Cache line isolation','Moving independent writers onto separate aligned lines removes the ownership conflict in this model.','Alignment requires the right base address and stride. Extra space can reduce cache density and make aggregation slower.','The two writer colors now occupy different line rows.','Place hot independently writable counters on distinct target cache lines. Preserve field accessibility. Verify addresses, memory growth, update time and final reduction time.'],
      ['batched-publication','Local accumulation','A core can keep a private running sum and publish it once. That reduces the number of shared writes even if the final counters share a line.','Readers may require fresh values or exact event order. Local totals need a safe synchronization and reduction point.','Only the final two steps request shared ownership.','Batch counter updates into private per-worker totals. Preserve required reporting boundaries. Verify final sums and quantify delayed visibility and ownership traffic.']
    ]
  });

  function lead(mode,delay,distance,capacity){
    const calls=12;
    const queue=[],ready=new Set(),outcomes=[],fetches=[],evictions=[];
    for(let t=0;t<calls;t++){
      if(mode!==0){
        const requested=mode===2?seq(calls,i=>i).filter(()=>t===0):[t+distance].filter(x=>x<calls);
        for(const target of requested)queue.push({target,arrive:t+delay,start:t});
      }
      const arrived=queue.filter(x=>x.arrive===t);
      for(const x of arrived){
        if(x.target<t)continue;
        ready.add(x.target);
        if(ready.size>capacity){
          const evicted=ready.values().next().value;
          ready.delete(evicted);evictions.push(evicted);
        }
      }
      const hit=ready.delete(t);
      const future=queue.find(x=>x.target===t);
      const saved=hit?delay:future&&future.arrive>t?delay-(future.arrive-t):0;
      outcomes.push({hit,saved,pending:!hit&&!!future&&future.arrive>t,evicted:evictions.includes(t),fetch:future});
      if(!hit&&(!future||future.arrive<=t))fetches.push(t);
    }
    const requests=queue.length+fetches.length;
    return result('uses',calls,[
      lane('Prefetch at',outcomes,(o,i)=>o.fetch&&['Request item '+i+' at tick '+o.fetch.start,4,''+o.fetch.start]),
      lane('Due at',outcomes,(_,i)=>['Use at tick '+i,5,''+i]),
      lane('At use',outcomes,o=>o.hit?['Ready',0,'Hit']:o.evicted?['Evicted',2,'Out']:o.pending?['Still in flight',1,'Late']:['No prefetch',5,'Cold']),
      lane('Wait',outcomes,o=>o.saved<delay&&['Remaining delay '+(delay-o.saved),2,''+(delay-o.saved),(delay-o.saved)/delay])
    ],[['Ready at use',outcomes.filter(o=>o.hit).length+' of '+calls],['Sum of waits',sum(outcomes.map(o=>delay-o.saved))+' ticks'],['Reads issued',requests]],
    ['Each use starts its own request.','The request must arrive before use and stay resident.',
      'An early bulk request can evict data before its turn.'][mode],{outcomes,requests});
  }

  g.lab('lead',lead,{
    group:'Prefetch distance',question:'Can asking for data earlier make a loop do more work?',selector:'Fetch policy',
    controls:['Read delay/1 6/ ticks','Look ahead/1 10/ uses','Ready buffer/1 12/ items'],defaults:[3,5,2],
    links:[['Intel · Choosing a prefetch distance','https://www.intel.com/content/www/us/en/developer/articles/technical/qcd-performance-optimization-with-hbm.html'],
      ['Intel · Optimization manual on data prefetching','https://cdrdv2-public.intel.com/671488/248966-Software-Optimization-Manual-V1-048.pdf#page=305']],
    heading:'Separate arrival, use and eviction',
    evidence:'Twelve independent consumers each need one distinct item at ticks 0 through 11. Each read takes a fixed delay. Consumers join in-flight reads. Early arrivals enter a FIFO buffer before that tick’s consumer runs, leave on use and must be reread if evicted. Bulk requests arrive in item order. The sum of waits can overlap. Request bandwidth and contention are omitted.',
    experiment:'Set three ticks of delay and two buffer slots. Looking three uses ahead yields nine ready items. Looking five ahead starts evicting items before their use. Increase the buffer to three.',
    rows:[
      ['demand-read','Demand fetch','Waiting until use avoids unused speculative requests. Each consumer then sees the full read delay unless the item is already available.','Many small waits can accumulate on a dependent path. Other independent work may hide some latency.','Every wait has the same height when all reads start on demand.','Record first-use reads in the critical pass. Preserve visible output and input sequence. Measure which requests actually block dependent work and which overlap it.'],
      ['prefetch-lead','Rolling prefetch','A predictable access stream lets each step request data for a later step. The lead must cover the transfer without exhausting room for early arrivals.','Unpredictable addresses, hardware prefetch or a busy memory system can make extra hints redundant or harmful.','Gold requests are still in flight. Red evictions require a second fetch.','Test rolling prefetch on a predictable traversal. Preserve valid bounds and data order. Compare several lead distances, traffic and elapsed time against hardware prefetch alone.'],
      ['prefetch-pollution','Prefetch pollution','Issuing an entire batch early can displace earlier arrivals from a limited buffer. A later consumer may issue the same read again.','A small batch that fits may be appropriate. Real hardware limits outstanding traffic and may discard hints.','Compare total reads issued with twelve actual consumers.','Trace speculative reads through first use and eviction. Preserve correctness on a missed hint. Verify how many items were evicted unused, fetched twice or delivered late.']
    ]
  });

  function placementNuma(mode,pages,split,remote){
    const ops=seq(pages,i=>{
      const core=i<floor(pages*split/100)?0:1;
      const home=[0,i%2,core][mode];
      return {core,home,cost:home===core?1:remote};
    });
    let total=0;
    for(const o of ops){o.from=total;total+=o.cost;o.until=total}
    const laneHome=(name,key)=>track(name,ops.map((o,i)=>part('Page '+i+' on node '+o[key],o.from,o.until,o[key]?3:4,''+o[key])));
    const distant=ops.filter(o=>o.core!==o.home).length;
    return result('cost units',total,[
      laneHome('Reader','core'),laneHome('Page home','home'),
      track('Access',ops.map(o=>part(o.home===o.core?'Local':'Remote',o.from,o.until,o.home===o.core?0:2,o.home===o.core?'L':'R')))
    ],[['Remote reads',distant],['Node 0 pages',ops.filter(o=>!o.home).length],['Sum of costs',total]],
    ['Node zero initializes the entire allocation.','The page home alternates even across one reader’s chunk.',
      'Future owners initialize their own pages.'][mode],{ops,total,distant});
  }
  g.lab('numa',placementNuma,{
    group:'Memory locality across sockets',question:'Why does initialization on one thread affect workers on another socket?',selector:'Page placement',
    controls:['Pages/6 20 2','First reader share/20 80 10/%','Remote access cost/2 6/ units'],defaults:[12,50,3],
    links:[['Linux kernel · NUMA memory policy','https://docs.kernel.org/admin-guide/mm/numa_memory_policy.html']],
    heading:'Locate the page and its main reader',
    evidence:'In this two-node NUMA example, each page is read once by one worker. Node zero reads the first share rounded down, and node one reads the rest. Local reads cost one illustrative unit. Width adds costs in address order without modeling concurrency. Assume stable CPU placement, successful local allocation on first write and no later migration.',
    experiment:'Use twelve pages, a 50% split and remote cost three. A single initializer leaves six remote reads. Interleaving spreads the allocation across nodes but still has six remote reads here. Check placement by the eventual owner.',
    rows:[
      ['numa-local','Single-node placement','Memory allocated by one initializer can reside near that initializer. Workers on another node then cross a link to read it.','Actual placement depends on policy, allocation time, available local memory and migration. A different socket does not guarantee a slow read.','Look at the mismatched colors for the second half of the pages.','Map worker CPUs and resident page locations for a large allocation. Preserve workload partitioning. Check local and remote traffic with matched and mismatched initializers.'],
      ['numa-interleave','Page interleaving','Alternating page homes can distribute traffic across memory controllers when readers share a large region. Some reads will still be remote.','An even page count says little about traffic distribution if only a few pages are hot. Dedicated partitions may favor local placement.','Watch page-home colors alternate while each reader stays on its own node.','Evaluate interleaved allocation for a shared read-heavy buffer. Retain the same logical access pattern. Compare controller load, remote reads and end-to-end throughput.'],
      ['numa-first-touch','Parallel first touch','Under a local allocation policy, letting each future worker first write its own pages can put those pages near the later reads.','Thread migration, changing ownership, shared pages and exhausted local memory weaken that match.','The reader and page-home rows have identical colors.','Initialize each stable partition on its consuming node under the target allocation policy. Preserve initialization semantics. Inspect page placement and remeasure locality after work redistribution.']
    ]
  });
  const prior=g.inactive;
  g.inactive=(s,v)=>{
    const off=prior?.(s,v)||{};
    if(s.lab==='ownership'&&(v[0]===0||v[0]===2))off[3]=v[0]===0?'One shared counter has a single address.':'Separate lines use a fixed stride of 64 bytes.';
    if(s.lab==='lead'){
      if(v[0]!==1)off[2]='Only a rolling request has an adjustable lead.';
      if(v[0]===0)off[3]='No data is prefetched into the ready buffer.';
    }
    if(s.lab==='numa'&&v[0]===2)off[3]='All pages in this placement are local.';
    return off;
  };
})();
