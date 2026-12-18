// Distances refer to the 960 × 648 illustration, not calibrated world units.
const layoutControls={
 square:[
  ['radius','Hex radius (px)',16,80,1,43,'Larger hexagons cover the island with fewer cells.'],
  ['rotation','Grid angle (°)',0,30,1,0,'Rotate the movement axes from pointy to flat tops.']
 ],
 vor:[
  ['count','Region sites',5,95,1,55,'More sites divide the same ground into smaller regions.'],
  ['axisCost','East–west cost',.2,3,.1,1,'Higher horizontal distance costs squeeze territories sideways.']
 ],
 'weighted-region-growth':[
  ['grade','Slope cost',0,12000,100,4800,'Steep steps cost more, so territories tend to stop at ridges.'],
  ['count','Competing sites',3,95,1,55,'More starting sites compete for the same map area.']
 ],
 lloyd:[
  ['passes','Relaxation passes',0,10,1,4,'More passes let the sites spread toward a more even pattern.'],
  ['fraction','Move toward center (%)',10,100,5,100,'Each pass moves sites farther toward their region centers.']
 ],
 dual:[
  ['count','Sites',5,95,1,55,'More sites produce a denser network of candidate links.'],
  ['span','Link limit (px)',40,400,10,400,'Allow longer links between neighbors. Short limits reveal isolated sites.']
 ],
 jitter:[
  ['jitterX','Horizontal jitter (%)',0,100,1,62,'Spread each point across more of its cell width.'],
  ['jitterY','Vertical jitter (%)',0,100,1,68,'Spread each point across more of its cell height.']
 ],
 space:[
  ['spacing','Minimum gap (px)',0,66,1,28,'Larger gaps reject more candidates and can reduce the final tree count.'],
  ['trees','Target trees',25,800,5,390,'Try to place more trees without breaking the spacing rule.']
 ],
 cluster:[
  ['groves','Grove centers',2,45,1,22,'Split the same tree budget among more groves.'],
  ['spread','Grove spread (%)',20,240,5,100,'Scatter trees farther from their parent site.']
 ],
 mask:[
  ['ceiling','Maximum height',.15,1.1,.01,.47,'Allow trees on higher ground.'],
  ['slope','Slope limit',.002,.08,.001,.024,'Allow steeper east–west changes in normalized height.']
 ],
 sites:[
  ['ceiling','Maximum height',.15,1.1,.01,.47,'Allow settlements farther uphill.'],
  ['spacing','Town spacing (px)',50,260,5,120,'Separate towns more widely. Fewer than twelve may fit.']
 ],
 route:[
  ['grade','Slope cost',0,16000,100,4800,'Discourage sharp climbs and descents.'],
  ['high','Highland cost',0,140,1,32,'Favor lower passes even when the approach is gentle.']
 ],
 'a-and-dijkstra':[
  ['estimate','Goal guidance (%)',0,100,5,0,'Orange shows explored ground. At zero Dijkstra spreads outward. At 100 A* prioritizes the goal.'],
  ['grade','Slope cost',0,16000,100,4800,'Steep slopes limit how directly the search can approach B.']
 ],
 town:[
  ['spokes','Radial streets',3,26,1,12,'More streets meet at the central hub.'],
  ['ringStep','Ring spacing (px)',36,200,2,88,'Wider gaps leave larger blocks between circular streets.']
 ],
 street:[
  ['bend','Follow river (%)',0,100,5,100,'Align north–south streets more closely with the river bends.'],
  ['crossStep','Cross street spacing (px)',45,180,5,90,'Wider intervals leave fewer east–west streets.']
 ],
 bridge:[
  ['crossings','Bridges',0,7,1,1,'Reconnect more east–west streets across the water.'],
  ['crossRow','Preferred row',1,7,1,4,'Move the first bridge south. With no crossings or all seven, this has no effect.']
 ],
 lots:[
  ['columns','Lots across',1,6,1,3,'More divisions leave each lot with less street frontage.'],
  ['rows','Lots deep',1,5,1,2,'More rows reduce plot depth and may landlock interior parcels.']
 ],
 house:[
  ['setback','Side setback (px)',0,11,1,3,'Reserve more empty space along the sides of each house.'],
  ['depth','Building depth (%)',20,110,5,100,'Extend footprints toward the backs of the lots.']
 ],
 label:[
  ['offset','Vertical separation (px)',0,88,2,42,'Move alternate names farther below their markers to clear collisions.'],
  ['size','Type size (px)',14,32,1,23,'Larger labels need more room around each anchor.']
 ],
 solid:[
  ['cavity','Cavern width (%)',20,170,5,100,'Widen the chamber while keeping the connecting tunnel in place.'],
  ['water','Water level (px)',0,328,4,164,'Higher water fills low parts of the cave first.']
 ],
 cave:[
  ['bore','Tunnel radius (px)',6,82,1,45,'Increase the clearance above and below the path.'],
  ['swing','Bend height (px)',0,155,5,95,'Increase the vertical excursion of the tunnel centerline.']
 ],
 'greedy-block-meshing':[
  ['runWidth','Maximum width (cells)',1,16,1,16,'Allow longer horizontal runs. Merging stops at a material change even if the limit is higher.'],
  ['runHeight','Maximum height (cells)',1,10,1,6,'Merge more rows when every face in the next row matches.']
 ],
 'marching-cubes':[
  ['sample','Sample size (px)',8,64,2,24,'Larger cells require fewer samples but can miss narrow openings.'],
  ['threshold','Surface threshold',-34,34,1,0,'A higher cutoff leaves less solid rock and opens up the tunnel.']
 ],
 voxel:[
  ['cell','Sample size (px)',2,32,1,3,'Wider samples turn the cave boundary into larger steps.'],
  ['clearance','Passage height (%)',15,165,5,100,'A taller tunnel survives coarser sampling more easily.']
 ]
}
