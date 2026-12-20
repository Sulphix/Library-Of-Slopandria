// Real CSS transforms and 3D rendering contexts. Dashed borders mark layout space.
(() => {
  const {study,css,px,art}=window.guide.shop;
  const transform=css('Transform order and coordinate spaces','transform');
  const origin=css('Transform origin','transform-origin');
  const perspective=css('Perspective distance','perspective');
  const projection=css('Vanishing point','perspective-origin');
  const depth=css('Flattening a group','transform-style');
  const board=`& .space{height:282px;position:relative;background:#e6e9dc;overflow:hidden;border-radius:7px;isolation:isolate}
    & .box{position:absolute;width:124px;height:80px;left:calc(50% - 62px);top:calc(50% - 40px);outline:2px dashed #7b6546}
    & .moving,& .print{width:100%;height:100%;background:#16574d;color:white;border-radius:6px;display:grid;place-items:center;align-content:center;font:650 19px/1.3 Georgia,serif;text-align:center}
    & .moving{background:#16574de8}
    & .print:nth-child(even){background:#e2af7a;color:#522d19}
    & .print svg{display:block;width:84px}
    & .pivot{position:absolute;width:14px;height:14px;border:2px solid #fffaf0;border-radius:50%;background:#a33d18;transform:translate(-50%,-50%)}`;
  const tile='<div class="box"><div class="moving">Studio 04</div></div>';
  function center(el,node,page){
    const r=el.getBoundingClientRect(),base=node.getBoundingClientRect(),z=+page.style.zoom||1;
    return 'Center shift · right '+px((r.left+r.width/2-base.left-base.width/2)/z)+' · down '+px((r.top+r.height/2-base.top-base.height/2)/z)
  }
  const combine=(m,x,r)=>m?`rotate(${r}deg) translateX(${x}px)`:`translateX(${x}px) rotate(${r}deg)`;
  study({
    group:'Transform order',question:'Why does translating a rotated card send it diagonally?',
    controls:['Movement/16 88 4/ px','Turn/-40 40 2/°'],defaults:[76,30],
    links:[transform,origin],
    heading:'The local coordinate system changes along the list',
    evidence:'Each transform changes the coordinates used by the functions that follow it. Starting with rotate therefore turns the axis used by translateX. Equivalently, when tracing individual points in the original axes, the rightmost function acts first. The dashed placeholder remains fixed because the transform affects visual rendering after normal layout.',
    experiment:'Set the turn to 30° and movement to 76 px. Compare the center shift. One mode moves the center straight right. In the rotated frame it also travels about 38 px down. Set the angle to zero to check that the versions then agree.',
    rows:[
      ['translate-rotate','Translate then rotate','A translation followed by rotation in the new frame moves the center along the unturned horizontal axis in this example.','The visible edges can extend beyond the reserved layout space even when the center lands correctly.','Measure the downward center shift while changing the angle.','Translate along the original axis and rotate about the moved center. Preserve the pivot and layout slot. Verify the center and corners at several angles.'],
      ['rotate-translate','Rotate then translate','Turning the local axes first makes the next horizontal translation travel along a tilted line.','Increasing translation now also changes vertical position unless the angle is horizontal.','Switch to a negative angle and see the center rise.','Move the card along its rotated direction. Keep the rotation center fixed. Check both signs of the angle and verify the resulting displacement.']
    ],
    recipe:v=>`.card { transform: ${combine(...v)}; }`,
    page(v){
      return {w:464,html:`<div class="desk"><div class="space">${tile}</div></div>`,
        css:board+`& .space{background:linear-gradient(transparent calc(50% - 1px),#779481 calc(50% - 1px) calc(50% + 1px),transparent calc(50% + 1px)),#e6e9dc}
          & .moving{transform:${combine(...v)}}`,
        mount:({find,page,report})=>()=>report(center(find('.moving'),find('.box'),page))
      };
    }
  });
  const points=['50% 50%','0% 50%','100% 100%'];
  study({
    group:'Pivots',question:'How do I make the tag swing from its edge instead of spinning in place?',start:'edge-pivot',
    controls:['Rotation/-34 34 2/°','Scale/70 114 2/%'],defaults:[22,96],
    links:[origin,transform],
    heading:'Rotation and scaling share a fixed point',
    evidence:'The orange mark is the transform origin measured from the card’s box. Moving the origin changes the apparent path without changing the layout coordinates. The center readout comes from the transformed bounding rectangle. For this symmetric rectangle it coincides with the transformed center.',
    experiment:'Compare the three origins at the same rotation. Set rotation to zero and reduce scale to 70%. Check which point still touches the orange mark.',
    rows:[
      ['center-pivot','Center pivot','Rotating around the midpoint keeps this rectangle’s center stationary as all four corners move.','A central pivot can look detached from a visible hinge or attachment.','The orange marker stays in the middle as the tag turns.','Rotate and scale the card around its center. Preserve normal layout. Verify that its center stays fixed as dimensions change.'],
      ['edge-pivot','Edge pivot','A point halfway down the left edge stays still, so the far edge moves through a longer arc.','The physical left edge may be wrong for a mirrored control.','The midpoint of the left edge stays on the orange dot.','Place the transform origin at the intended hinge edge. Preserve the untransformed slot. Test both directions of rotation and check for clipped corners.'],
      ['corner-pivot','Corner pivot','A bottom corner stays attached while the opposite corner moves most. Shrinking also pulls the card toward that point.','A large rotation can reach neighboring controls, particularly after scaling up.','Watch the lower-right corner at 70% scale.','Anchor the transform to the chosen corner. Preserve the baseline dimensions. Verify the pivot and check surrounding content at both rotation extremes.']
    ],
    recipe:([m,r,s])=>`.tag { transform-origin: ${points[m]}; transform: rotate(${r}deg) scale(${s/100}); }`,
    page([m,r,s]){
      const [x,y]=points[m].split(' ');
      return {w:460,html:`<div class="desk"><div class="space">${tile.replace('</div></div>','</div><i class="pivot"></i></div>')}</div></div>`,
        css:board+`& .space{height:340px}
          & .pivot{left:${x};top:${y}}& .moving{transform-origin:${points[m]};transform:rotate(${r}deg) scale(${s/100})}`,
        mount:({find,page,report})=>()=>report('Pivot '+points[m],center(find('.moving'),find('.box'),page))
      };
    }
  });
  const camera=(m,d,t)=>[
    `.room { perspective: ${d}px; }
.card { transform: rotateY(${t}deg); }`,
    `.card { transform: perspective(${d}px) rotateY(${t}deg); }`,
    `.room { perspective: ${d}px; perspective-origin: 28% 22%; }
.card { transform: rotateY(${t}deg); }`
  ][m];
  study({
    group:'Perspective on cards',question:'Why do adjacent tilted cards look like they belong to different rooms?',
    controls:['Viewing distance/280 1080 20/ px','Turn/8 64 2/°'],defaults:[400,46],
    links:[perspective,projection,transform],
    heading:'One vanishing point or one per card',
    evidence:'The perspective property on a parent uses one perspective origin for its children. The transform function on each card can instead give each its own local projection. A smaller positive distance exaggerates the effect of depth. The last technique moves the shared vanishing point above and to the left of center.',
    experiment:'At 400 px compare the top and bottom edges of both cards and read their projected widths. Switch to a local perspective then move the shared vanishing point. Increase the distance until the differences narrow.',
    rows:[
      ['shared-perspective','Shared perspective','A parent projects both rotated cards from a common viewpoint. Their positions in the row affect the projected result.','Independent card transforms can still flatten nested children before projection.','Compare the projected widths of the two identical cards.','Give the row a shared perspective. Preserve both card rotations. Verify that the apparent depth and vanishing point agree across the group.'],
      ['local-perspective','Local perspective','A perspective function in each transform gives equal cards their own centered treatment here, even at opposite sides of the row.','Parallel cards can appear inconsistent as parts of the same three-dimensional scene.','Both cards repeat the same projected shape.','Apply a local perspective to each independent preview. Keep its transform origin centered. Compare two positions and verify the same local silhouette.'],
      ['perspective-origin','Shifted viewpoint','Moving the parent’s perspective origin changes the projection of depth for every child without altering their layout.','A strong off-center point can exaggerate distortion at the far side of the row.','Look at the upper and lower edges and compare them with Shared perspective.','Move the shared perspective origin to the intended viewing position. Preserve the cards’ actual rotations. Check both ends of a wide row.']
    ],
    recipe:v=>camera(...v),
    page(v){
      const rules=camera(...v).split('\n').map(s=>'& '+s).join('\n');
      return {w:520,html:`<div class="desk"><div class="space room"><div class="print card">${art()}Clay</div><div class="print card">${art(1)}Pine</div></div></div>`,
        css:board+`& .space.room{display:flex;align-items:center;justify-content:center;gap:46px}
          & .room .card{width:136px;height:154px}`+rules,
        mount:({all,page,report})=>()=>report('Projected widths '+all('.card').map(el=>px(el.getBoundingClientRect().width/(+page.style.zoom||1))).join(' / '))
      };
    }
  });
  const layer=['flat','preserve-3d','preserve-3d'];
  study({
    group:'Depth through nested elements',question:'Why do my 3D layers go flat when I add opacity?',start:'preserve-depth',
    controls:['Parent turn/12 64 2/°','View distance/360 840 20/ px'],defaults:[40,460],
    links:[depth,perspective,css('Group opacity','opacity')],
    heading:'A nested group may flatten before its own transform',
    evidence:'The stack and its offset label are descendants of a perspective container. A 56 px translation toward the viewer can project to one side as the parent turns. Preserve-3d allows the child to keep that depth. Grouping operations such as opacity below one can force flattening even if the declared transform style still says preserve-3d.',
    experiment:'Turn the panel to 40°. Compare the center of the cream tag with its dotted slot. Now set grouped opacity to 0.9 using the third mode. Check the measured displacement rather than relying only on the declared style.',
    rows:[
      ['flat-transform','Flat descendants','The nested children are rendered together on the parent’s plane. Turning the parent then tilts the combined result.','A child’s apparent depth may disappear even when its transform contains a Z translation.','The tag remains inside its dotted slot as the panel turns.','Flatten the child artwork into a single plane where intended. Preserve the parent rotation. Verify that an offset decoration does not float away from its slot.'],
      ['preserve-depth','Preserve 3D','Preserving the shared space lets the child’s forward translation remain visible through the parent’s rotation.','An intermediate wrapper can interrupt the depth relationship. Check every nonleaf layer in the chain.','The tag moves sideways relative to its original position.','Preserve 3D through the required wrappers. Keep the perspective on the ancestor. Verify the projected offset at shallow and steep turns.'],
      ['forced-flattening','Opacity flattens depth','A partly transparent group needs a combined picture. That grouping can force the descendants onto one plane before the parent transforms.','Inspecting the specified transform style alone can miss this forced flattening.','Compare the tag position with Preserve 3D while the rule still requests it.','Trace grouping properties on the 3D subtree. Preserve the required opacity by moving it to individual surfaces where appropriate. Verify depth before and after the change.']
    ],
    recipe:([m,t,d])=>`.room { perspective: ${d}px; }
.stack {
  transform: rotateY(${t}deg);
  transform-style: ${layer[m]};
  opacity: ${m===2?.9:1};
}
.tag { transform: translateZ(56px); }`,
    page([m,t,d]){
      return {w:470,html:'<div class="desk"><div class="space"><div class="stack"><div class="slot"><div class="lift">Batch 08</div></div></div></div></div>',
        css:board+`& .space{perspective:${d}px;display:grid;place-items:center}
          & .stack{width:240px;height:152px;background:#1a6356;border-radius:8px;display:grid;place-items:center;transform:rotateY(${t}deg);transform-style:${layer[m]};opacity:${m===2?.9:1}}
          & .slot{outline:2px dashed #dfece7;outline-offset:3px;transform-style:preserve-3d}
          & .lift{font-weight:650;color:#513117;transform:translateZ(56px);background:#ffd399;border-radius:4px;padding:12px 20px}`,
        mount:({page,find,report})=>()=>report(center(find('.lift'),find('.slot'),page))
      };
    }
  });
  study({
    group:'Turning a card over',question:'Why is the text mirrored on the back of a flipping card?',
    controls:['Rotation/0 180 2/°','Card width/120 220 4/ px'],defaults:[140,176],
    links:[css('Back face visibility','backface-visibility'),depth,perspective],
    heading:'A back face is the reverse of a surface',
    evidence:'A rotating single surface shows its reversed side by default. Hiding that back face can remove it entirely after the midpoint. A second surface, already turned 180°, then faces forward and can carry its own content. The sample contains decorative text only. Production controls need focus and accessibility state that follows the visible side.',
    experiment:'Start at 0°, then turn slowly through 90° and continue to 180°. Compare the mirrored text, the missing surface and the distinct reverse face.',
    rows:[
      ['mirrored-face','Visible reverse','A single surface retains its back face when turned past edge-on. Its content appears mirrored.','Mirrored text cannot serve as legible reverse-side information.','Turn to 180° and inspect the word Clay.','Leave the reverse visible only for a suitable decorative surface. Preserve the turn. Verify the front and back at the two endpoint angles.'],
      ['hide-backface','Hidden reverse','Hiding the back of a rotating surface prevents the reversed image from painting.','Without a second face the card disappears for part of its turn. Hidden paint alone is insufficient to manage interactive content.','The single card vanishes once it faces away.','Hide reversed artwork on a turning surface. Keep controls accessible only in their intended state. Inspect the midpoint and the exact edge-on frame.'],
      ['two-sided-card','Independent reverse','Two opposing faces can exchange visibility as the shared wrapper turns. Each visible face has readable text.','A flattened wrapper or a focusable hidden side can undermine the effect.','Turn past 90° and look for the separate Pine label.','Build two opposed card faces with hidden backs. Preserve wrapper dimensions and the shared turn. Verify text orientation, focus order and reduced-motion behavior.']
    ],
    recipe:([m,t])=>`.rotor { transform-style: preserve-3d; transform: rotateY(${t}deg); }
.face { backface-visibility: ${m?'hidden':'visible'}; }`+(m===2?'\n.back { transform: rotateY(180deg); }':''),
    page([m,t,w]){
      return {w:440,html:`<div class="desk"><div class="space"><div class="rotor"><div class="print">${art()}Clay</div>${m===2?`<div class="print back">${art(1)}Pine</div>`:''}</div></div></div>`,
        css:board+`& .space{perspective:500px;display:grid;place-items:center}
          & .rotor{width:${w}px;height:158px;position:relative;transform-style:preserve-3d;transform:rotateY(${t}deg)}
          & .rotor .print{position:absolute;inset:0;backface-visibility:${m?'hidden':'visible'}}
          & .back{transform:rotateY(180deg)}`,
        mount:({report})=>()=>report('Turn '+t+'°',t===90?'Edge-on':t<90?'Front':['Mirrored','No painted face','Back'][m])
      };
    }
  });
})();
