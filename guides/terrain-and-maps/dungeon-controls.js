// Slider values are expressed in the units shown in the interface.
const dungeonControls=(()=>{
 const floorRate=['floorRate','Initial floor (%)',35,70,0.2,48.4,'More open cells give neighboring pockets a better chance of merging.']
 const passage=['passage','Passage width (cells)',1,7,2,1,'Wider links leave more room to turn and may join nearby corridors.']
 const walls=['walls','Wall probability (%)',20,42,1,32,'More walls usually mean more blocked routes. Watch the sample count.']
 const ports=rate=>[
   ['eastWest','East–west links (%)',0,100,1,rate,'Raise this to open more horizontal paths at tile edges.'],
   ['northSouth','North–south links (%)',0,100,1,rate,'Raise this to open more vertical paths at tile edges.']
 ]
 return {
   walk:[
     ['steps','Digging steps',100,12500,100,3500,'More steps extend the same path. Revisiting a tile adds no floor.'],
     ['straight','Keep direction (%)',0,95,5,0,'The digger continues straight more often before picking another direction.']
   ],
   ca:[['passes','Smoothing passes',0,20,1,5,'Repeated votes round the walls and can close thin links.'],floorRate],
   connect:[
     ['join','Pockets to join (%)',0,100,5,100,'Connect more pockets to the largest one, starting with the biggest.'],
     ['cut','Tunnel width (cells)',1,5,2,1,'A wider cut opens more rock around each connector.']
   ],
   component:[
     ['clearance','Player width (cells)',1,5,2,1,'A wider square player needs more space around its center. Narrow connections disappear.'],
     floorRate
   ],
   maze:[
     ['frontier','Random frontier (%)',0,100,5,100,'Choose a random active cell more often instead of extending the newest branch.'],
     ['horizontal','Horizontal preference (%)',0,100,5,0,'Favor east–west passages whenever a horizontal step is possible.']
   ],
   'kruskal-and-wilson-mazes':[
     ['horizontalWeight','Horizontal edge weight',0.25,4,0.25,1,'At 1 each available neighbor is equally likely. Higher weights favor horizontal steps.'],
     ['rootColumn','Root column',1,39,1,20,'Move the initial tree cell eastward. A different root changes this seeded walk.']
   ],
   braid:[['openings','Shortcut chance (%)',0,100,5,100,'Open more eligible dead ends by cutting into a neighboring passage.']],
   bsp:[
     ['splitWidth','Split at width (cells)',16,48,1,21,'A larger cutoff allows wider rooms before another vertical split.'],
     ['splitHeight','Split at height (cells)',15,36,1,17,'A larger cutoff allows taller rooms before another horizontal split.']
   ],
   tree:[
     ['roomWidth','Room width (cells)',6,12,1,10,'Expand rooms sideways without moving their centers.'],
     ['roomHeight','Room height (cells)',5,11,1,9,'Expand rooms vertically and shorten the exposed passages.']
   ],
   loop:[['links','Extra links',0,4,1,2,'Each extra connection gives the room graph another possible loop.'],passage],
   wide:[['passage',passage[1],1,7,2,3,passage[6]],['roomWidth','Room width (cells)',6,12,1,10,'Check how the passage meets the walls as rooms widen.']],
   key:[
     ['keyRoom','Key room',1,5,1,2,'Move K from the left branches through the center to the right branches.'],
     ['gate','Locked passage',1,3,1,2,'Move L farther along the route from S to E. Check whether K is reachable first.']
   ],
   goal:[
     ['star','Reward room',1,5,1,3,'Move the star across the map and compare path lengths from A and B.'],
     ['links','Extra links',0,4,1,0,'Shortcuts can change travel times even when the star stays put.']
   ],
   tile:[['matching','Enforced matches (%)',0,100,5,100,'More neighbors share a decision, preventing mismatched paths at tile seams.'],...ports(51)],
   'wave-function-collapse':[
     ['decisions','Collapse decisions',1,96,1,96,'Advance through the same choices. Numbers show how many tiles still fit each undecided cell.'],
     ['portWeight','Open edge weight',0.25,3,0.25,1,'Higher values favor tiles with more open sides. A weight of 1 gives every side equal odds.'],
     ['junctionWeight','Junction weight',0.25,4,0.25,1.5,'Raise the relative chance of a three-way or four-way junction.']
   ],
   weight:ports(77),
   stats:[walls,['budget','Candidate budget',24,500,4,500,'Test more candidates to estimate the pass rate. The panel shows up to 24 successes.']],
   select:[
     ['minimum','Minimum steps',26,40,2,30,'Reject maps where the shortest route takes fewer steps.'],
     walls
   ]
 }
})()

Object.assign(dungeonControls,{
 binaryMaze:[
   ['verticalBias','Vertical preference (%)',0,100,5,55,'Choose the vertical direction more often where both directions are available.'],
   ['corner','Corner index',0,3,1,0,'0 top left, 1 top right, 2 bottom right, 3 bottom left.']
 ],
 sideMaze:[
   ['runChance','Continue east (%)',0,100,5,65,'Increase the chance of extending a horizontal run before connecting north.'],
   ['exitBias','Rightmost exit (%)',0,100,5,20,'Sometimes choose the last cell in the run instead of a uniform position.']
 ],
 divideMaze:[
   ['splitBias','Vertical wall chance (%)',0,100,5,50,'Choose the wall orientation when both dimensions allow a split.'],
   ['centralCut','Central cut bias (%)',0,100,5,45,'Move the wall position toward the middle without moving the doorway rule.']
 ]
})
