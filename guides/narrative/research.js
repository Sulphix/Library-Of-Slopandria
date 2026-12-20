(()=>{
 const g=window.guide;
 g.scope='The Last Crossing uses its own small decision graph. The linked writing guides and engine documentation explain patterns and give alternatives. All scores, tie rules, wording and outcome checks belong to this story. Undo and parameter changes replay choices. The two sides can stop at different scenes.';
 Object.assign(g.sources,{
  perspective:['University of Tübingen · Focalisation','https://uni-tuebingen.de/en/233930'],
  unreliable:['Living Handbook of Narratology · Unreliability','https://www-archiv.fdm.uni-hamburg.de/lhn/node/66.html'],
  irony:['UTS · Suspense and dramatic irony','https://opus.lib.uts.edu.au/bitstream/10453/127923/2/02whole.pdf#page=45'],
  actionroll:['Blades in the Dark · Action roll','https://bladesinthedark.com/action-roll'],
  clocks:['Blades in the Dark · Progress clocks','https://bladesinthedark.com/progress-clocks'],
  planning:['Blades in the Dark · Flashbacks','https://bladesinthedark.com/planning-engagement'],
  "ink": [
    "inkle · Branches, gathers and visits",
    "https://www.inklestudios.com/ink/web-tutorial/"
  ],
  "manual": [
    "inkle · Writing with ink",
    "https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md"
  ],
  "flow": [
    "Yarn Spinner · Control flow",
    "https://docs.yarnspinner.dev/write-yarn-scripts/scripting-fundamentals/flow-control"
  ],
  "options": [
    "Yarn Spinner · Options",
    "https://docs.yarnspinner.dev/write-yarn-scripts/scripting-fundamentals/options"
  ],
  "groups": [
    "Yarn Spinner · Line groups",
    "https://docs.yarnspinner.dev/write-yarn-scripts/scripting-fundamentals/line-groups"
  ],
  "salience": [
    "Yarn Spinner · Saliency strategies",
    "https://docs.yarnspinner.dev/write-yarn-scripts/advanced-scripting/saliency"
  ],
  "primer": [
    "Yarn Spinner · Storylets and saliency",
    "https://docs.yarnspinner.dev/write-yarn-scripts/advanced-scripting/storylets-and-saliency-a-primer"
  ],
  "variables": [
    "Yarn Spinner · Variable storage",
    "https://docs.yarnspinner.dev/components/variable-storage/variable-storage"
  ],
  "functions": [
    "Yarn Spinner · Functions",
    "https://docs.yarnspinner.dev/write-yarn-scripts/scripting-fundamentals/functions"
  ],
  "intent": [
    "Choice of Games · Intentional choices",
    "https://www.choiceofgames.com/2016/12/how-to-write-intentional-choices/"
  ],
  "mistakes": [
    "Choice of Games · Common mistakes",
    "https://www.choiceofgames.com/2011/12/4-common-mistakes-in-interactive-novels/"
  ],
  "end": [
    "Choice of Games · Victory design",
    "https://www.choiceofgames.com/2016/11/end-game-and-victory-design/"
  ],
  "delayed": [
    "Choice of Games · Delayed branching",
    "https://www.choiceofgames.com/2011/07/by-the-numbers-how-to-write-a-long-interactive-novel-that-doesnt-suck/"
  ],
  "test": [
    "Choice of Games · Automated testing",
    "https://www.choiceofgames.com/make-your-own-games/testing-choicescript-games-automatically/"
  ],
  "conversation": [
    "Emily Short · Conversation as gameplay",
    "https://emshort.blog/2019/01/20/conversation-as-gameplay-talk/"
  ],
  "expression": [
    "Emily Short · Dialogue expressiveness",
    "https://emshort.blog/2023/11/22/dialogue-expressiveness-in-mask-of-the-rose/"
  ],
  "story": [
    "Emily Short · Storylets",
    "https://emshort.blog/2019/11/29/storylets-you-want-them/"
  ],
  "structure": [
    "Emily Short · Quality, salience and waypoints",
    "https://emshort.blog/2016/04/12/beyond-branching-quality-based-and-salience-based-narrative-structures/"
  ]
});
 const specific={feedback:'conversation',foldback:'manual',hub:'flow',voice:'expression',forecast:'intent',callback:'ink',promise:'variables',locked:'options',reaction:'expression',salience:'salience',ties:'salience',visits:'functions',barks:'groups',repeatable:'story',budget:'manual',testing:'test',epilogue:'delayed'};
 for(const item of g.items)item.refs=specific[item.id]||item.refs;
 function split(ids,title,keys,why,task){
   const moved=ids.split(' ');
   const index=g.studies.findIndex(row=>row[0].split(' ').includes(moved[0]));
   const row=g.studies[index];
   row[0]=row[0].split(' ').filter(id=>!moved.includes(id)).join(' ');
   g.studies.splice(index+1,0,[ids,title,keys,why,task]);
 }
 split('hub breadth','How wide is the decision space?','options structure flow',
   'A choice menu exposes the actions available now. A hub can reuse the same location and conditionally remove actions on return. Counting visible buttons at the start therefore misses much of the decision space.',
   'Set the errand limit to two and keep each job unique. Salvage, return and count the remaining jobs. Allow repeats and compare the total route count with the same opening.');
 split('forecast feedback','Before the click or after it?','intent mistakes options',
   'A preview explains a cost before commitment. Acknowledgment confirms what changed after selection. The preview here can reveal the trust cost of a bluff, while an in-character acknowledgment lets the pilot communicate doubt without a number.',
   'Ask someone to predict the trust change before bluffing. Show the calculations, try again, then change only the acknowledgment after the choice. Record which information changed their prediction.');
 split('flag promise','When does a fact become an obligation?','manual variables flow',
   'A chart flag records possession. An oath stores one of several mutually exclusive commitments. The rule that checks it is independent. A hard oath closes conflicting preferred actions. A soft oath deducts two trust on breach. Emergency fallback stays available.',
   'Promise to keep the light, set oil to two and warn Mara. Continue to departure. Compare all three commitment policies and inspect trust after choosing the ferry under the penalty policy.');
 split('locked fallback','How does the player recover from a closed door?','options flow intent',
   'An unavailable choice can communicate missing information, but a player still needs a legal action. The ferry always provides exactly one fallback. Its outcome is independent of the two gated choices.',
   'Keep trust below the gate and skip salvage. Hide locked actions. Switch to the explicit requirement labels and verify that the same actions are legal. Choose the skiff fallback and see who gets home.');
 split('reputation reaction','Whose opinion controls access?','conversation expression delayed',
   'The pilot’s response uses private trust or respect. The launch rule can instead use reputation multiplied by an influence coefficient. In the additive version, that weighted reputation modifies the personal score only for the launch test.',
   'Ask for the chart, skip jobs and set reputation to two with influence one. Compare the launch under the additive and stand-alone rules. Personal trust stays at two.');
 split('visits barks','Which greeting takes precedence?','groups salience functions',
   'A visit count selects a line for first arrival, first return or a later return. In this example a rumour takes precedence over visits only under the most specific rule. This is a fixed policy authored for Mara.',
   'Set earlier visits to two. Add the broken-beacon rumour, then switch to a greeting chosen by visits. Compare the information the player receives before the first choice.');
 split('budget deadline','Does exactly zero count as too late?','flow story',
   'A job can start when its full cost fits the remaining clock. The close-errands rule permits departure at zero. The force-fallback rule forbids both preferred actions at zero. Overtime permits a negative clock but retains the job limit.',
   'Warn Mara, start with two hours, and spend two on the repair. Continue to departure. Cycle through each policy and look at the ferry option.');
 split('repeatable resource','Can one loop fund the objective?','story manual structure',
   'The wreck can yield more than one tin per visit. A repeatable job can turn time into inventory. This loop is bounded by the errand count, the hours left and the unlock hour. The beacon consumes the stated price on success.',
   'Start Resource gates at zero oil, set the price to three and the salvage bonus to three. Visit the wreck and light the beacon. Inspect oil at the ending, then reduce the bonus by one.');
 split('testing','Can a route count predict player behavior?','test end',
   'The explorer enumerates legal choices in every order. It counts the same ending twice if two different sequences reach it. No weight is assigned to how attractive each decision might be. Automated coverage can expose a missing path but cannot tell you whether the story feels fair.',
   'Keep the job limit at zero, required trust at eight and oil at zero. Only shelter remains. Lower the gate to four and check which opening now permits a ferry ending. Inspect its shortest path.');
})();
