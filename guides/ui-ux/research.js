// Each note names its source keys separately from the proposed experiment.
(()=>{
const guide=window.guide;
guide.scope="Waymark is a working sample, with no user study behind its defaults. The tasks below distinguish WCAG requirements, design-system advice and hypotheses worth testing with real people. A successful demonstration covers one state of one interface. It cannot certify accessibility.";
Object.assign(guide.sources,{
  "timing": [
    "GOV.UK Service Manual · Usability benchmarking",
    "https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service"
  ],
  "hrt": [
    "Google Research · HEART and user-centered metrics",
    "https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/"
  ],
  "usertest": [
    "GOV.UK Service Manual · Moderated usability tests",
    "https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing"
  ],
  "metric": [
    "GOV.UK Service Manual · Measuring completion",
    "https://www.gov.uk/service-manual/measuring-success/measuring-completion-rate"
  ],
  "wcag": [
    "W3C · Focus Not Obscured (Minimum)",
    "https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum"
  ],
  "errorui": [
    "W3C · Error Identification",
    "https://www.w3.org/WAI/WCAG22/Understanding/error-identification"
  ],
  "colorux": [
    "WebAIM · Contrast checker",
    "https://webaim.org/resources/contrastchecker/"
  ]
});
guide.studies=[
  ["cards list table facts","Test a task before choosing a layout","timing table","A table helps when the reader compares one attribute across records. A card can put visual recognition first. A fair test needs a question with a verifiable answer, such as which walk takes the least time.","Use the same routes in two layouts. Record correct answers, time and wrong turns separately. Vary which version people see first to reduce practice effects."],
  ["padding density shape elevation","Separate grouping from visual taste","usertest spacing-units","A border, shadow or gap can suggest which action belongs to which item. The grouping is a hypothesis until someone uses it. Leading questions about how much they like the design can hide mistakes.","Ask someone to save a particular walk without naming a button. Watch which control they reach for first. Then change just one grouping cue."],
  ["reflow text-zoom","Reflow and text enlargement are different checks","reflow resize-text","For ordinary vertically scrolling content, WCAG 2.2 AA tests reflow at a width equivalent to 320 CSS pixels. The separate text criterion concerns resizing to 200% without losing content or functionality. Some intrinsically two-dimensional content has exceptions.","Narrow the frame and look for clipped actions. Then restore the width and double the reading size from 12 to 24. These controls demonstrate both stresses without performing a full browser zoom test."],
  ["image-fit wrapping","What gets lost when content changes?","object-fit object-position text-wrap","A crop changes the visible part of an image. Wrapping changes the distribution of words. Neither can decide which detail carries the meaning of the content.","Try a narrow picture and check whether the lighthouse survives. Then test the longest title. Include the worst crop and longest real label in the prompt."],
  ["hierarchy typeface leading measure","What does the unit measure?","typesetting/measure page-structure/headings","The ch unit follows the width of the font’s zero glyph. A 48ch measure can contain a different number of characters in each proportional font. Likewise, a prominent title can still have the wrong heading level.","Count the words in one line before and after a size change. Check heading order independently from its visual weight."],
  ["text-spacing","The four spacing overrides","text-spacing","WCAG 1.4.12 tests whether content survives a reader’s changes. The stress values are 1.5 times the font size for line height, twice the size after paragraphs, 0.12em letter spacing and 0.16em word spacing. They are not required defaults.","For a 16px sample try 150% leading, 2px letter and 3px word spacing. Also test a 32px paragraph gap in a real page. The preview exposes only three adjustments."],
  ["contrast control-contrast","Check the threshold before rounding","contrast-minimum non-text-contrast colorux","Contrast uses relative luminance rather than the distance between two gray values. Compare the unrounded ratio with the applicable minimum. A value of 4.499 falls short of 4.5 even when a display rounds it up.","At 16px on white, switch Text gray between 118 and 119. For the essential field boundary, compare 145 and 150. Inspect the change in the live test result."],
  ["palette tags icons","Can the state survive without color?","use-of-color forms/labels","Color can reinforce meaning. A second visual cue, such as a label or shape, carries it when hues are hard to distinguish. An accessible name also matters when someone cannot see the icon at all.","Cover the colored marker, read the remaining words and identify the difficulty. Then check whether Save still has an understandable name with the visible label removed."],
  ["navigation current breadcrumbs","Test a destination without naming it","usertest consistent-navigation","A task such as finding a previously saved walk tests the visitor’s vocabulary. Asking them to click Saved tests whether they can follow an instruction. Navigation consistency helps once the visitor has learned the location.","Open a trail from Saved and compare going up a level with retracing your steps. Record the first destination selected without prompting."],
  ["tabs accordion disclosure inset","Can people compare two sections?","tabs accordion details","Tabs switch between peers in one area. Independently expandable sections can leave two answers visible. WAI’s tab pattern uses arrow keys inside the tab set, while disclosure buttons use ordinary button activation.","Find a route detail and a travel instruction. Count how many switches you need to compare them. Test the same steps without a pointer."],
  ["search filter filter-counts sort","Separate relevance from ordering","filtering search","A name-only search can reject a valid place name. An empty result can therefore mean a mismatch in vocabulary, an active filter or a genuinely empty set. Sorting alone should preserve membership.","Search for Coast. Compare the result count with region matching on and off. Keep the query fixed, change the ordering and check that the same records remain."],
  ["pagination no-results clear-filters empty","Recovering a missing result","empty-states pagination","A person may have nothing saved, have filtered everything out or have navigated beyond the relevant results. Each state calls for a different recovery action.","Try an impossible query, clear it and then open Saved. Check which action restores the collection and whether the previous page number still makes sense."],
  ["priority order focus","Tab order, visible focus and obscured focus","focus-order focus-visible wcag","These are three separate questions. Does the sequence make sense, can the active control be identified, and is it hidden by author-created content? The WCAG 2.2 AA minimum for obscuration requires that the component is not entirely covered.","Use Tab and Shift+Tab through a narrow preview. Check the first and last controls near scrolling boundaries, then repeat with the comparison closed."],
  ["targets","The exception is geometric","target-size-minimum","For WCAG 2.2 AA, a target below 24 by 24 CSS pixels can qualify through spacing. Center a 24px diameter circle on its bounding box. It must avoid other targets and the corresponding circles of other undersized targets. Other exceptions exist.","Shrink the icon without changing the button height and click the surrounding padding. Inspect the interactive box before deciding whether a spacing exception is relevant."],
  ["toggle undo status banner","What counts as success?","hrt status-messages toggle","Google’s HEART framework links goals with observable signals and metrics. Counting taps on Save could reward accidental activations. One proposed measure here is the fraction of attempts ending with the intended route saved.","Save an item, undo the action and check Saved. Track the final state separately from clicks. Verify that feedback does not pull focus away from the task."],
  ["labels grouping radio checkbox","One answer or several?","forms/grouping radios checkboxes","A group label provides a question shared by several choices. The selection rule belongs to the data. A departure time is one answer, whereas a packing list can contain several independent answers.","Change the time twice and then select two supplies. Review the plan and check that only the second time and both supplies remain."],
  ["character-count errors summary-errors","Identify a problem and give a repair path","errorui error-summary error-message","Identifying an error in text and giving a useful correction are separate jobs. GOV.UK pairs an error summary with matching messages at the fields. The summary link must take the reader to the relevant input.","Start with both errors. Fix just the name, resubmit and check that the note remains intact. Follow its error link and confirm keyboard focus."],
  ["steps review confirmation","Define the end of the journey","metric check-answers confirmation-pages","A review page is still an opportunity to edit. A confirmation records that the action finished. Counting review visits as completions can hide people who abandon the final step.","Decide what starts an attempt and what counts as completion. Follow an edit back to review. Count the journey once, including any corrections."],
  ["loading progress","An estimate needs evidence","progress loading","A progress element with a known value represents completed work against a total. A skeleton can reserve space without estimating completion. Waymark’s replay measures simulated time and knows its own duration in advance.","Run a short and a long replay. For a real request, identify the work unit and how the total becomes known before asking for a percentage."]
];
})();
