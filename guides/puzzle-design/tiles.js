(() => {
  'use strict';
  const q=window.quay;
  Object.assign(q.sources,{
    tile:["Weisstein · Polyominoes and permitted transformations","https://mathworld.wolfram.com/Polyomino.html"],
    knuth:["Knuth · Exact cover, branching and optional columns (PDF)","https://arxiv.org/pdf/cs/0011047"],
    checker:["Su et al. · Color imbalance in domino tilings","https://math.hmc.edu/funfacts/dominoes-on-a-chessboard-2/"],
    orb:["Lynn · Counting symmetry classes","https://xenon.stanford.edu/~blynn/polya/burnside.html"],
    play:["MathWorld · Polyomino tilings","https://mathworld.wolfram.com/PolyominoTiling.html"]
  });
  const panels='Tray/Wide rectangle,Cut corners,Hollow frame,Offset cuts//Keep twelve cells and change the edges and gaps.';
  const kits='Box of tiles/Two elbows and two pairs,Two tees and two pairs,Elbow bar and two pairs,Four corners,Six pairs,Two boxes and two pairs//Choose a stock totaling twelve cells.';
  const study=(key,config)=>q.series('mosaic',key,{controls:[kits,panels],defaults:[0,0],...config});
  study('turn',{
    group:'Turning a tile',question:'Can the same piece fit if I turn it over?',start:'reflect-tile',
    selector:'Moves',controls:['Feature tile/Elbow,Bend,Tee,Bar,Box//Add four two-cell tiles that always rotate.',panels],
    sources:'tile knuth',heading:'Count unique outlines before sliding them around',
    evidence:'A polyomino joins unit squares along edges. The feature tile can slide, turn or flip according to the rule. The small silhouettes show distinct orientations. Fits count legal starting positions for that tile. Tilings count complete panels including the four pairs. These are three different questions.',
    experiment:'Keep the Elbow and Wide rectangle. Slide, turn and flip to get 1, 4 and 8 forms, then read 7, 24 and 48 tilings. Switch to Box. Its outline stays the same through all turns and flips.',
    rows:[
      ['translate-tile','Translation only','Sliding the piece preserves which end has the foot. A fixed stencil can leave a gap that an otherwise identical turned piece would fill.','A visible motif or wood grain may constrain a piece even more than its outline does. These tiles have blank faces.','Inspect the one silhouette. Use Next preview to see how its fixed foot limits the opening.','Restrict the featured piece to translations. Keep the tray and other pieces unchanged. Verify every generated outline has the same offsets as the source and reject overhangs.','fixed orientation tile placement'],
      ['rotate-tile','Quarter turns','A quarter turn changes which gaps the long side can enter. Matching footprints after each turn prevents duplicate moves.','Turning a flat piece within the board cannot turn a left-handed elbow into a right-handed one. A square gains no new footprint.','Choose Bar. The four turn angles produce only two distinct outlines.','Generate quarter turns of the feature tile. Preserve handedness, normalize offsets and deduplicate. Check that the bar gives two forms and the elbow gives four.','rotation symmetry polyomino'],
      ['reflect-tile','Mirror reflection','Turning a tile over can reverse the bend. An elbow gains four mirror forms beyond the four it can reach face up.','A printed or glued tile may have only one usable face. Allowing a flip in the validator can accept a layout the player cannot build.','The rust silhouettes are additional forms found after flipping. Try Tee, whose mirror is already a turn.','Allow turning the feature piece over. Keep the other inventory fixed and merge matching footprints. Check that mirrors expand an elbow but add no forms to a tee.','free polyomino chirality handedness']
    ]
  });
  study('pivot',{
    group:'Branching on a square',question:'Why does targeting a cramped square cut down the search?',start:'tightest-cell',
    selector:'Next cell',sources:'knuth order',heading:'A choice removes every overlapping placement',
    evidence:'Each legal placement covers a set of cells and uses one piece. The numbers count placements touching each cell. The outline shows the next cell to cover. Every full tiling must use exactly one of its options. The program tries them all recursively, with ties in reading order. Calls include the start, dead ends and completed boards. The sets are small enough to use bit masks instead of Knuth’s linked lists.',
    experiment:'Keep two elbows, two pairs and the Wide rectangle. Compare 177, 385 and 139 calls for the same 44 tilings. At Most placements the first preview touches B2 but leaves no finish. Try the second.',
    rows:[
      ['first-cell','First open cell','Always taking the first empty square makes each tiling appear once. The player cannot produce duplicate solutions by filling unrelated gaps in a different order.','The first empty square may have plenty of choices while a later square has none. An orderly search can waste time.','The outline moves in reading order. Commit the first elbow and observe which placements disappear.','Branch on the first empty cell in row order. Preserve inventory and legal orientations. Check that no two paths produce the same unlabeled tile boundaries.','exact cover Algorithm X tiling search'],
      ['widest-cell','Most placements','Targeting a busy square exposes many locally legal previews. It helps a designer find attractive early moves that go nowhere.','The extra branching can bury a simple contradiction. The number of ways to touch a square can overstate how many useful choices there are.','Compare the option count at B2 with how many choices lead to a finish.','Highlight the open cell with the largest placement count. Keep the completion rules fixed. Replay every option and label choices that leave no solution.','local fit misleading legal placement'],
      ['tightest-cell','Fewest placements','A square with one candidate forces a placement. A square with none ends the branch. Checking the smallest available set first can reveal both early.','Recounting options costs time. Fewer recursive calls alone cannot establish a faster solver on every board.','Try Four corners on the Hollow frame. Every step has a single option.','Cover the cell with fewest compatible placements first, including zero. Keep all solutions and stable ties. Compare counts and search calls against a full row-order traversal.','minimum remaining values exact cover branching']
    ]
  });
  study('screen',{
    group:'Proving a tray impossible',question:'How can the tiles add up but still leave an unfillable gap?',start:'checkerboard-test',
    selector:'Early rejection',controls:[
      'Tile type/Pairs,Elbows,Bars,Bends//Take as many identical tiles as the total area allows.',
      'Cutout/Full square,One missing,Uneven colors,Tiny islands,Cut corners//Change the empty cells while retaining the same board size.'
    ],defaults:[0,2],sources:'checker tile knuth',
    heading:'A failed test can end a branch. A pass still needs a search.',
    evidence:'The selected test runs before branching at every incomplete position. The other two rows are shown for comparison. These stock pieces all cover equal numbers of both checker colors, and each occupies a single edge-connected region. Those properties justify the tests for this set of tiles. Try a tee and the color claim no longer applies.',
    experiment:'With Pairs on Uneven colors, twelve cells and six pairs pass the area check. The color check stops after one call. Switch to Tiny islands. Both colors now have six cells, yet two isolated cells cannot accept a pair.',
    rows:[
      ['tile-area','Area test','Every tile covers a fixed number of cells. If their total differs from the empty area, no amount of rearranging can fill the tray exactly.','A matching total says nothing about the shape of the remaining spaces. It also assumes every piece is required.','Choose One missing. The tray has fifteen cells and the stock leaves a shortfall.','Before placing tiles, compare the uncovered area with the sum of remaining required tile areas. Keep exact stock rules. Verify rejection of a shortfall and continued search on a match.'],
      ['checkerboard-test','Checkerboard balance','A pair covers one dark and one pale cell. An imbalance can survive every legal placement and prove that the final gap cannot close.','The proof depends on the permitted pieces. A tee can cover three cells of one color and one of the other. Balance alone cannot guarantee a tiling.','Read the plus and minus marks. Uneven colors gives five dark and seven pale cells.','Color the board alternately. Confirm each legal tile orientation is balanced before using the test. Preserve geometry and compare rejected cases against complete enumeration.','coloring invariant domino parity mutilated chessboard'],
      ['island-test','Connected regions','An edge-connected tile cannot span separate islands. With identical pieces, each island must contain a whole number of tile areas.','This divisibility rule assumes a single tile size. Even a divisible island may be too narrow or have the wrong bend.','Choose Tiny islands. The letters separate a group of ten from two single squares.','Flood-fill uncovered cells through shared edges. Preserve tile size and allowed turns. Reject a component with fractional tile capacity and verify that diagonal contact stays disconnected.','component pruning polyomino pocket']
    ]
  });
  study('stock',{
    group:'Defining a completed panel',question:'Which matters more, using all the tiles or covering the whole tray?',start:'exact-panel',
    selector:'Win condition',controls:[
      'Stock/Two elbows,Five pairs,Elbow bar and two pairs,Elbow bar and three pairs,Tee bend elbow and two pairs//Change the total and mix of pieces.',
      'Tray length/Two rows,Three rows,Four rows//Add or remove four cells per row.'
    ],defaults:[0,1],sources:'knuth play',
    heading:'Exactly once and at most once',
    evidence:'Knuth describes required and optional columns of a covering problem. Here a cell and a piece can each be used at most once. The win condition says which are required. The packing variant offers a Leave gap preview when there is room to skip the outlined cell. All counts treat identical pieces as interchangeable.',
    experiment:'Two elbows supply eight squares. On the three-row tray they admit 64 packings with gaps and no full covers. Try the elbow, bar and three pairs instead. Allowing a spare pair now gives 16 full covers.',
    rows:[
      ['exact-panel','Exact cover','A complete panel uses each required piece once and covers every open cell once. Surplus and shortfall both prevent a win.','Matching areas are necessary but the stock may have incompatible shapes. A generator still needs to check an actual tiling.','Set Two rows with two elbows. Both the pieces and all eight cells are used.','Encode each placement with its occupied squares and stock consumption. Require all cells and pieces exactly once. Verify both surplus and missing pieces invalidate an otherwise plausible finish.','tiling exact cover puzzle'],
      ['spare-tiles','Spare pieces','Extra tiles let the player choose an appropriate subset. A completely covered board is enough to finish.','Unlimited stock would change the puzzle again. A spare does not permit a second use of the same physical piece.','With fourteen cells in stock and a twelve-cell tray, follow Hint until a pair remains outside.','Make all cells required and each supplied piece optional. Keep the tray and inventory fixed. Check that a full panel with one spare wins and repeated use of a piece fails.','secondary constraints subset selection'],
      ['packing-gaps','Packing with gaps','Using every piece becomes the goal. The player can leave cells empty if there is enough room for the rest.','A hole and a blocked cell have different meanings. The hole is a decision and must be undoable. Neither may overlap a tile.','Cycle through previews until Leave gap appears. Commit it and compare the number of remaining packings.','Permit empty cells in a nonoverlapping packing. Keep all pieces mandatory. Verify a layout with spare cells, an illegal overlap, and undo of a deliberately skipped cell.','set packing remaining area']
    ]
  });
  study('match',{
    group:'Counting distinct tilings',question:'Is a mirrored finish really a second answer?',start:'mirror-equivalence',
    selector:'Count as distinct',defaults:[0,1],sources:'knuth orb tile',
    heading:'Declare what a player can distinguish',
    evidence:'The solver first enumerates tilings of a fixed tray. Numbering multiplies by the permutations of unused copies of each type. To merge board orientations it transforms the finished layouts and keeps one representative per group. Only symmetries preserving the cutout and the typed boundaries of already placed pieces are allowed. The raw preview count always ignores serial numbers and keeps the board fixed.',
    experiment:'Use two elbows and two pairs on Cut corners. The totals go from 16 numbered placements to 4 unnumbered layouts, 2 under turns and 1 under turns and reflections. A marked north edge would invalidate some of those merges.',
    rows:[
      ['numbered-stock','Numbered pieces','If identical-looking pieces carry serials, swapping them can create a new assignment. Two elbows and two pairs give four labelings for each geometry.','Counting hidden implementation identities can make a unique visible answer appear ambiguous. Give the player a reason to care about the labels.','Change to Six pairs. On Cut corners, each of eight layouts has 720 numberings.','Treat copies as distinct only when the player can identify them. Preserve geometry. Multiply by permutations of remaining serials and confirm a two-copy swap changes the assignment.','labeled permutations solution count'],
      ['identical-stock','Interchangeable pieces','Merging copies keeps only where the tile boundaries fall. Moving a pair from one box in the supply to another creates no new finish.','Tiles with matching outlines can still have different rules, markings or costs. Those differences must survive the merge.','Compare Copies merged with Numbered. Numbers printed on the board mark placement order for inspection.','Canonicalize each completed tiling by piece type and occupied cells. Keep meaningful markings distinct. Verify that swapping identical copies leaves the count unchanged.','unlabeled tile multisets duplicate solutions'],
      ['turn-equivalence','Board rotations','Rotating the whole tray may show the same arrangement from another seat. Grouping matching layouts avoids counting a change in viewpoint as a new solution.','Some finishes already match a rotated copy of themselves. Dividing every total by the number of turns gives the wrong answer.','On Wide rectangle with two elbows and two pairs, 44 layouts reduce to 25 under the valid turns.','Compare completed layouts under rotations that preserve the tray and clues. Keep mirrors separate. Verify grouping by canonical representatives including a self-symmetric layout.','rotational equivalence symmetry orbit'],
      ['mirror-equivalence','Board reflections','If the entire tray can be flipped, two handed versions of a finish may describe the same answer. The Cut corners example collapses to one group.','Readable lettering or a fixed front side can make the reflection meaningful. A flip of the whole board also differs from flipping a single tile during play.','Switch to Offset cuts. The asymmetric outline blocks the mirror merge.','Group solutions by rotations and reflections preserving the board and fixed pieces. Keep player-visible orientation constraints intact. Verify that an asymmetric cutout blocks an invalid merge.','dihedral symmetry equivalence class puzzle uniqueness']
    ]
  });
})();
