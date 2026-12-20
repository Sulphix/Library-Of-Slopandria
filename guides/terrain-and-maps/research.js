// Read by both the offline guide and the master skill. Source links live on each lesson.
window.lessonNotes = {
  "topographic-position-index": {
    note: "GDAL defines topographic position as center height minus the mean of surrounding pixels. A radius of one here uses the eight surrounding cells for an interior sample. Larger windows ask a different question about the same terrain.",
    experiment: "Set Window radius to one and pin the map. Increase the radius and look for a small rise that goes from orange to blue inside a larger valley.",
    verify: "Test a flat 3 by 3 patch, then raise only the center by one unit. The interior index should change from zero to one. Repeat with a larger window."
  },
  "terrain-ruggedness-index": {
    note: "GDAL offers the Riley and Wilson definitions of ruggedness. This lesson uses Riley’s root of summed squared differences. The default uses the eight adjacent cells. Increasing the stride moves those eight samples outward and skips the heights in between.",
    experiment: "At stride one, compare an even incline with a sharp crest. Change stride alone and see where larger height differences now occur.",
    verify: "At stride one, raising only the center of a flat 3 by 3 patch by one unit should give a Riley value of √8. Document the border policy."
  },
  "local-relief-range": {
    note: "GRASS r.neighbors defines local range as maximum minus minimum. An interior cell in a 3 by 3 window can have high range even if it is exactly at the local mean. A slope and a pit can share a range.",
    experiment: "Pin the smallest window. Increase Window radius while keeping Map contrast fixed. The range of a cell can grow or stay the same as the window expands.",
    verify: "Check a known minimum and maximum. Enlarging a centered window cannot lower its range if all the earlier samples remain included."
  },
  "focal-mean-smoothing": {
    note: "A moving average in GRASS r.neighbors gives each cell in an unweighted window the same influence. An isolated excess of nine height units in a flat 3 by 3 patch would lift the filtered center by one unit. That number is an example, separate from the illustrated seed.",
    experiment: "Set Window radius to one at full Filter strength. Compare the speckles and the thin ridge before switching to Median elevation filter with the same seed.",
    verify: "At full strength, a nine-unit spike in a flat 3 by 3 window should raise the output center by one unit. Check narrow ridges on real terrain too."
  },
  "median-elevation-filter": {
    note: "The median is the middle value of the ordered neighborhood. With eight identical heights and one spike in a 3 by 3 window, the fifth height still equals the flat surface. A real narrow feature can also occupy a minority of cells.",
    experiment: "At full Filter strength, compare radius one with radius three. Look for an isolated speck that vanishes and a genuine narrow landform that shrinks too.",
    verify: "At full strength the interior median of eight low cells and one high spike must equal the low height. Check how a narrow crest is affected."
  },
  "focal-minimum-filter": {
    note: "GRASS r.neighbors can replace each height with the minimum in the window. Including the center ensures that the selected height is no greater than the original. Blending partway toward that value preserves the same bound.",
    experiment: "Pin a full-strength small window. Increase Window radius and follow the edge of a channel. Check whether a ridge that separated two low areas survives.",
    verify: "Confirm no cell rises above its source value and a constant area remains unchanged. Check the boundary of a narrow channel."
  },
  "terrain-viewshed": {
    note: "A GRASS viewshed reports visibility from one observer to many target locations. This local approximation tests sampled rays over a height grid. A fixed target gains clearance along the line when the observer rises, unless an endpoint or obstruction also changes.",
    experiment: "Pin a low Eye height and increase it without moving the tower. Check for newly visible gold cells behind a ridge and verify that the near slope stays visible.",
    verify: "Test an unobstructed target, one behind a ridge and a line grazing the crest. Raising only the observer should preserve previously visible targets."
  },
  "directional-horizon": {
    note: "GRASS r.horizon measures the horizon angle along a direction. The steepest upward line of sight sets the threshold for direct light. The compass here measures bearing clockwise from north. Verify angle conventions when transferring a setting to another tool.",
    experiment: "Set Light bearing to 45° and pin a low Light altitude. Raise only the altitude and check where gold light reaches a valley floor.",
    verify: "Place a single ridge on a known bearing. Check direct light just above and below its elevation angle. Rotate the bearing and repeat."
  },
  "sky-view-factor": {
    note: "GRASS r.skyview uses horizon directions to estimate visible sky. This exercise averages the unobstructed solid angle per sampled bearing. A flat unobstructed horizon gives one. A 30° obstruction in every direction would leave half the upper hemisphere visible.",
    experiment: "Compare four directions with twenty-four at the same Search radius. Look for ridges missed by sparse rays. Then hold the direction count fixed and extend the radius.",
    verify: "Test an unobstructed horizon and a uniform 30° ring. For geometric solid angle the fractions are 1 and 0.5. Check convergence with more bearings."
  },
  "binary-tree-maze": {
    note: "In Jamis Buck’s binary tree maze each new connection goes toward a preferred corner. Every cell except the corner has one outgoing link, and each step reduces the distance to the corner. That gives connectivity with exactly one fewer link than cells.",
    experiment: "Keep the seed fixed and change Corner index. Locate the two long outer corridors, then adjust Vertical preference to see which interior passages change.",
    verify: "Across several seeds, check connectivity, a link count of cells minus one, and two full boundary corridors meeting at the preferred corner."
  },
  "sidewinder-maze": {
    note: "Jamis Buck’s Sidewinder finishes each horizontal run below the first row with a single connection to the row above. That makes a tree when the first row is connected. The exit can be anywhere along the run, including its right end.",
    experiment: "Raise Continue east to lengthen runs. Hold that setting while changing Rightmost exit. Trace one run and count its links to the row above.",
    verify: "Check the unbroken first row and exactly one upward link from each later run. Verify connectivity and a link count of cells minus one."
  },
  "recursive-division-maze": {
    note: "Buck describes recursive division as adding walls to open space. This implementation places one divider and one gap per split. When both sides have become trees, a single doorway connects them into a larger tree without adding a loop.",
    experiment: "Increase Central cut bias and follow a long wall to its single gap. Change Vertical wall chance with the same seed and look for a different orientation of the large partitions.",
    verify: "Record every split and its doorway. Check one connected component and exactly one fewer open link than cells after the final partition."
  }
};

// For the field studies, register a live before/after pair and its supporting
// note together. Only the model name and numeric settings go to the renderer.
const fieldPresets={}
function fieldChapter(family,title,lessons){
  const chapter={title,question:lessons[0].question,start:slug(lessons[0].term),items:[],number:chapters.length+1}
  chapters.push(chapter)
  for(const spec of lessons){
    const {mode,term,why,limit,request,question,links,controls,labels,cue,note,experiment,verify}=spec
    const id=slug(term),before='field.'+id+'.before',after='field.'+id
    const defaults=Object.fromEntries(controls.map(f=>[f[0],f[5]]))
    fieldPresets[before]={family,mode:spec.reference||mode,values:{...defaults,...spec.before}}
    fieldPresets[after]={family,mode,values:defaults}
    pairs[id]={kind:'Field study',a:before,b:after,left:labels[0],right:labels[1],cue}
    reliefControls[id]=controls
    const topic={term,question,pair:id,links:links.split(' '),why,watch:limit,prompt:request,id,chapter,index:topics.length}
    topics.push(topic);chapter.items.push(topic)
    window.lessonNotes[id]={note,experiment,verify}
  }
}
