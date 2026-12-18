// Waymark is an original, fictional app. Every preview has independent, temporary state.
(() => {
  'use strict';
  const sources = {};
  function reference(base, publisher, paths, suffix = '/') {
    for (const [key, title] of Object.entries(paths)) {
      sources[key] = [publisher + ' · ' + title, base + key + suffix];
    }
  }
  const uswds = 'https://designsystem.digital.gov/';
  reference(uswds + 'components/', 'USWDS', {
    card:'Cards', collection:'Collections', table:'Tables', tag:'Tags', icon:'Icons', button:'Buttons',
    'button-group':'Button groups', header:'Headers', search:'Search', pagination:'Pagination',
    'step-indicator':'Step indicator', alert:'Alerts', breadcrumb:'Breadcrumbs', accordion:'Accordions',
    typography:'Typography'
  });
  reference(uswds + 'utilities/', 'USWDS', {
    'layout-grid':'Layout grid', flex:'Flexbox', border:'Borders', shadow:'Shadows', 'text-styles':'Text styles'
  });
  reference(uswds + 'design-tokens/', 'USWDS', {
    'spacing-units':'Spacing units', 'typesetting/measure':'Measure', 'typesetting/line-height':'Line height',
    'typesetting/overview':'Using type', 'color/overview':'Using color'
  });
  const gov = 'https://design-system.service.gov.uk/';
  reference(gov + 'components/', 'GOV.UK', {
    radios:'Radios', checkboxes:'Checkboxes', 'text-input':'Text input', 'character-count':'Character count',
    select:'Select', 'error-summary':'Error summary', 'error-message':'Error message', details:'Details',
    'summary-list':'Summary list', 'inset-text':'Inset text', 'notification-banner':'Notification banner'
  });
  reference(gov + 'patterns/', 'GOV.UK', {
    'check-answers':'Check answers', 'confirmation-pages':'Confirmation pages',
    'question-pages':'Question pages', validation:'Validation'
  });
  const wai = 'https://www.w3.org/WAI/';
  reference(wai + 'tutorials/', 'W3C', {
    'forms/labels':'Labeling controls', 'forms/instructions':'Instructions', 'forms/grouping':'Grouping controls',
    'forms/notifications':'User notification','page-structure/headings':'Heading structure','menus/structure':'Menus'
  });
  reference(wai + 'ARIA/apg/patterns/', 'W3C', {
    tabs:'Tabs', disclosure:'Disclosure'
  });
  sources.toggle = ['W3C · Toggle buttons', wai + 'ARIA/apg/patterns/button/'];
  reference(wai + 'WCAG22/Understanding/', 'WCAG 2.2', {
    'contrast-minimum':'Text contrast', 'non-text-contrast':'Non-text contrast', 'use-of-color':'Use of color',
    reflow:'Reflow', 'resize-text':'Resize text', 'text-spacing':'Text spacing', 'target-size-minimum':'Target size',
    'focus-visible':'Focus visible', 'focus-order':'Focus order', 'multiple-ways':'Multiple ways',
    'status-messages':'Status messages', 'consistent-navigation':'Consistent navigation',
    'error-prevention-all':'Error prevention', 'animation-from-interactions':'Animation from interactions'
  }, '.html');
  reference('https://www.carbondesignsystem.com/building-blocks/core/patterns/', 'Carbon', {
    filtering:'Filtering', 'empty-states':'Empty states', loading:'Loading', notifications:'Notifications'
  }, '');
  const mdn = 'https://developer.mozilla.org/en-US/docs/Web/';
  reference(mdn + 'CSS/Reference/Properties/', 'MDN', {
    'object-fit':'Object fit', 'object-position':'Object position', 'text-wrap':'Text wrapping'
  }, '');
  sources.container = ['MDN · Container queries', mdn + 'CSS/Guides/Containment/Container_queries'];
  sources.progress = ['MDN · Progress', mdn + 'HTML/Reference/Elements/progress'];

  // One definition per knob keeps labels, units and ranges consistent across lessons.
  const knobs = {}, defaults = {};
  function range(key,label,min,max,start,hint,unit='px',step=1,choices) {
    knobs[key]=[label,min,max,start,step,unit,hint,choices];
    defaults[key]=start;
  }
  function options(key,label,start,hint,...choices) {
    range(key,label,0,choices.length-1,start,hint,'',1,choices);
  }
  function flag(key,label,start,hint) {
    options(key,label,start,hint,'Off','On');
  }
  options('layout','Collection',0,'Show the same walks in a different structure.','Cards','List','Table');
  range('cell','Card minimum',145,390,210,'Cards wrap below this width.','px',5);
  range('gap','Item gap',2,32,14,'Separate cards, rows or table records.','px',2);
  range('pad','Inner space',4,26,14,'Change the room around each item’s text.','px',2);
  range('inset','Page margin',4,46,22,'Move all content in from the frame.','px',2);
  range('width','Frame width',55,100,100,'Narrow the simulated screen inside this window.','%',5);
  range('height','Picture height',48,188,112,'Give the scene more vertical space.','px',4);
  range('thumb','Thumbnail',0,114,78,'Reserve space for a small illustration.','px',6);
  options('density','Card detail',1,'Choose what to show before opening a walk.','Title only','Key facts','With summary');
  options('metrics','Facts',0,'Pick the first comparison people can make.','Distance first','Duration first','Region first');
  flag('stripes','Row stripes',1,'Alternate backgrounds across records.');
  flag('align','Numbers at right',1,'Align numeric values to one edge.');
  options('crop','Image fit',0,'Fill the box or keep the complete image.','Cover','Contain','Stretch');
  range('anchor','Focal height',0,100,52,'Move the crop from sky to foreground.','%',2);
  range('hero','Lead picture',56,240,136,'Trade illustration space for text.','px',4);

  range('heading','Heading size',18,48,30,'Scale the page title.','px',2);
  options('face','Title typeface',0,'Change the character of the headlines.','Serif','Sans serif','Monospace');
  options('weight','Title weight',1,'Raise the emphasis on headings.','Regular','Bold');
  range('body','Reading size',12,24,16,'Scale the trail description.','px');
  range('leading','Line height',110,210,155,'Set the line box relative to the type size.','%',5);
  range('measure','Line length',18,72,48,'Limit text width using the width of the zero glyph.','ch',2);
  range('tracking','Letter spacing',0,3,0,'Add space between letters.','px',0.25);
  range('wordSpace','Word spacing',0,8,0,'Open the gaps between words.');
  range('para','Paragraph gap',0,36,14,'Separate consecutive thoughts.','px',2);
  options('titleWrap','Heading wrap',1,'Change where a long title breaks.','Natural','Balanced');
  range('titleWidth','Title measure',11,30,22,'Narrow the heading independently.','ch');
  options('copy','Title length',0,'Test the same layout with longer copy.','Short','Descriptive','Long');
  options('alignment','Text alignment',0,'Move the whole reading block.','Left','Center','Right');
  flag('eyebrow','Section label',1,'Keep a small context label above the title.');
  options('tone','Accent family',0,'Recolor the active items and primary action.','Pine','Cobalt','Brick','Plum');
  options('paper','Surface tint',0,'Recolor the main canvas.','Parchment','White','Mist','Rose');
  range('shade','Text gray',22,185,69,'Larger numbers make lighter text on white.','');
  range('stroke','Control gray',35,215,95,'Compare control outlines against white.','',5);
  range('line','Line width',1,4,1,'Thicken the outline of each field.');
  range('radius','Corner radius',0,28,12,'Round the edges of cards and buttons.','px',2);
  range('outline','Card border',0,4,1,'Separate cards from the page.');
  range('shadow','Shadow depth',0,16,2,'Raise cards with a soft shadow.','px',2);
  options('badge','Difficulty cue',1,'Change how the route level is marked.','Plain words','Tinted label','Bars and words');
  options('badgeLocation','Label position',0,'Move the difficulty label to another surface.','On image','In text');
  options('symbols','Save button',1,'Change the bookmark control.','Symbol','Symbol and text','Text');
  range('iconSize','Icon size',12,30,18,'Resize the visible bookmark.','px',2);
  range('hit','Button height',26,58,38,'Enlarge the minimum button box.','px',2);
  range('actionsGap','Action gap',2,28,10,'Separate neighboring controls.','px',2);
  options('buttons','Action order',0,'Change reading and keyboard order together.','Plan first','Save first','Stacked');
  options('primary','Primary action',0,'Choose which action receives a solid fill.','Plan','Save','Both','Neither');
  options('verb','Plan label',1,'Vary how specific the action sounds.','Start','Plan walk','Create a walking plan');
  range('ring','Focus width',1,6,3,'Thicken the outline around keyboard focus.');
  range('offset','Focus offset',0,6,2,'Move the focus line away from the button.');
  options('ringTone','Focus color',0,'Compare different rings against the surface.','Blue','Ink','Orange');
  options('nav','Navigation',0,'Choose how the three main areas appear.','Top row','Below brand','Menu');
  options('current','Current section',0,'Change the active marker.','Filled','Underline','Dot');
  options('names','Section names',0,'Make the destinations more explicit.','Brief','Descriptive');
  options('section','Starting area',0,'Move between key sections of the app.','Explore','Saved','Plan');
  options('crumb','Return path',1,'Show one step back or the location hierarchy.','Back action','Breadcrumbs','Detailed trail');
  options('details','Route information',0,'Switch how the three sections are exposed.','All visible','Accordions','Tabs');
  options('chapter','First section',0,'Open a specific part of the guide.','Overview','Getting there','Field notes');
  flag('exclusive','Single opening',0,'Close a previous disclosure when opening another.');
  flag('summary','Key facts',1,'Keep distance and time visible above the sections.');
  options('facts','Summary format',0,'Group the same facts differently.','Inline','Tiles','Stacked');
  options('callout','Note treatment',1,'Change how an optional route note stands out.','Plain','Inset','Box');
  flag('extra','Show route note',1,'Include an additional wayfinding hint.');

  options('term','Sample query',0,'Start with a typed search, then edit it yourself.','Blank','Pine','Coast','Glacier');
  options('scope','Search in',1,'Choose which parts of each record can match.','Route name','Name and region','All route text');
  options('searchMode','Search timing',0,'Choose when new text changes the list.','As you type','On submit');
  options('level','Difficulty',0,'Start with a single difficulty or all levels.','All','Easy','Moderate','Hard');
  options('filters','Filter control',1,'Expose the filter values or fold them away.','Dropdown','Buttons');
  flag('counts','Option counts',1,'Show how many matching walks sit behind each choice.');
  options('sort','Order by',0,'Compare ordering rules on the same results.','Featured','Shortest','Quickest','Name A–Z');
  range('pageSize','Per page',1,6,4,'Split the six routes into batches.',' walks');
  options('paging','Page controls',0,'Move between batches or reveal more at once.','Page links','Load more');
  options('emptyCopy','Explanation',1,'Compare a generic empty message with a reason.','Brief','Specific');
  flag('emptyArt','Empty illustration',1,'Include the mountain illustration.');
  options('emptyAction','Next step label',1,'Explain where the action leads.','Explore','Browse walks','Find a walk to save');
  options('recover','Recovery action',0,'Choose a way to leave the empty state.','Clear search','Browse all','Try Pine');
  flag('resetFilters','Reset button',1,'Offer one action to remove all constraints.');

  options('label','Field label',1,'Choose how clearly the field states its purpose.','Name','Walk name','Name this walk (required)');
  options('help','Hint placement',1,'Place instructions relative to the name field.','Below','Above','Placeholder');
  range('inputWidth','Input width',10,42,30,'Size the name field in character units.','ch',2);
  range('fieldGap','Group gap',6,32,16,'Separate related groups of inputs.','px',2);
  options('choice','Start time control',0,'Pick exactly one departure window.','Radios','Dropdown');
  options('choiceLayout','Options layout',0,'Stack the visible alternatives or line them up.','Inline','Stacked');
  options('time','Initial time',0,'Set the sample departure.','Morning','Midday','Evening');
  options('extras','Packed items',1,'Preselect a sample checklist.','None','Map','All');
  flag('groupBox','Group border',1,'Draw a boundary around related fields.');
  range('maxNotes','Note budget',20,120,70,'Set the limit for the optional trail note.',' characters',10);
  range('rows','Note height',1,5,2,'Show one or more lines of notes.',' lines');
  options('counter','Counter',0,'Count the same text in two ways.','Remaining','Used');
  options('error','Invalid example',0,'Switch between sample mistakes.','Missing name','Long note','Both');
  options('message','Error copy',1,'Compare vague and repair-oriented wording.','Generic','Specific');
  flag('errorTop','Error summary',1,'List links to the affected fields above the form.');
  options('step','Plan stage',0,'Jump to a stage of the sample plan.','Details','Review','Done');
  options('steps','Progress display',1,'Show where the visitor is in the flow.','Step count','Labeled steps','Bar');
  options('review','Answer layout',0,'Change how labels line up with answers.','Rows','Stacked');
  options('edit','Correction path',1,'Offer a single edit action or individual shortcuts.','Whole form','Each answer');
  options('success','Receipt',1,'Choose the confirmation detail.','Brief','Plan details');
  flag('next','Next action',1,'Offer another way forward after completion.');
  options('feedback','Save feedback',1,'Move the feedback relative to its cause.','Button only','Inline notice','Sticky notice');
  flag('undo','Undo',1,'Allow reversal from the feedback itself.');
  options('saved','Initial action',0,'Preview a save or a removal.','Saved','Removed');
  options('notice','Message type',0,'Change what happened and which response fits.','Update','Interruption','Recovered');
  flag('dismiss','Dismiss',1,'Add a way to close the message.');
  options('noticeTone','Notice shape',1,'Change how visible the message is.','Plain','Accent strip','Tinted');
  options('wait','Loading view',1,'Set what the app shows while it waits.','Message','Placeholder cards','Progress');
  range('progress','Simulated progress',0,100,40,'Show the known share of a sample load.','%',5);
  range('duration','Load duration',1,8,3,'Choose the duration for the next local replay.',' s');

  const items = [];
  let group;
  function lesson(id,title,refs,screen,keys,preset,why,watch,limit,prompt) {
    keys = keys.split(' ');
    const fields = keys.map(key => {
      const field=knobs[key].slice();
      field[3] = preset[key] ?? defaults[key];
      return field;
    });
    items.push({id,title,refs,group,screen,keys,preset,fields,why,watch,limit,prompt});
  }

  group='Layout & density';
  lesson('cards','Card grid','card layout-grid','browse','cell gap density',{cell:185},
    'Each walk reads as one choice. A card binds an image, a name and a few facts into an entry point for more detail.',
    'Adjust the minimum card width and watch how many walks fit in each row.',
    'Cards make side-by-side numeric comparisons harder when labels wrap differently.',
    'Group each walk into a card. Keep the route order and verify that long names wrap before the cards drop to one column.');
  lesson('list','Compact list','collection card','browse','thumb gap pad',{layout:1,gap:6,pad:8},
    'Rows fit more names in a glance. Repeating the same starting edge lets the eye scan down the collection.',
    'Shrink the thumbnails to zero and scan the route names from top to bottom.',
    'Removing images makes visually remembered places harder to find.',
    'Convert the route gallery to compact rows. Preserve the save controls and check that all titles start at the same horizontal position.');
  lesson('table','Comparison table','table','browse','stripes align pad',{layout:2,pad:10},
    'Distances line up under one header. A table organizes records by shared attributes so comparison can happen down a column.',
    'Sort by distance using the km header. Follow the shortest walk across its row.',
    'Narrow tables force a decision about which attributes deserve a column.',
    'Align walks in a sortable table. Preserve route names and check that sorting by time moves each complete record together.');
  lesson('padding','Padding and gutters','spacing-units layout-grid','browse','pad gap inset',{},
    'The same space can separate different things. Padding sits inside a card, a gutter separates cards, and the margin here frames the entire collection.',
    'Move just Inner space, then Item gap. Watch the border relative to the title.',
    'Excess spacing can push the second choice below the visible area.',
    'Increase space inside each card. Keep the gaps between cards fixed and verify that the title moves away from its own border.');
  lesson('density','Information density','collection typography','browse','density height pad',{density:2},
    'Each extra line answers a question before a click. Information density describes how much content fits into the available space.',
    'Decide between two walks under an hour. Compare Title only with Key facts.',
    'A dense view can still require extra clicks if it shows the wrong facts.',
    'Show time and distance in every preview. Keep the route order and verify that a short walk can be chosen without opening a detail page.');
  lesson('reflow','Responsive reflow','reflow container layout-grid','browse','width cell inset',{cell:195},
    'When available width shrinks, cards move to a new line. Reflow lets a reader continue by scrolling in one direction.',
    'Narrow the frame and watch the view controls and cards wrap at different points.',
    'This resizes a component. Also test browser zoom, large text and a real narrow viewport.',
    'Let route cards stack as the available width narrows. Preserve all actions and check at 320 CSS pixels that users can read without panning sideways.');
  lesson('image-fit','Image fit and focal point','object-fit object-position','detail','crop hero anchor',{hero:88},
    'A banner can fill its box by clipping the picture, show it all with spare space, or change its proportions. The focal position controls which part survives a crop.',
    'Keep Cover selected. Slide Focal height until the sun or the foreground disappears.',
    'Focal position has no effect on an axis where the picture already fits.',
    'Fill the banner without distortion. Keep the sun in view and check that it stays circular at wide and narrow widths.');
  lesson('facts','Summary grouping','summary-list collection','detail','facts metrics actionsGap',{facts:1},
    'The same facts can read like a sentence, a set of tiles or a short index. Grouping changes how quickly a reader can pair each value with its label.',
    'Find the duration, then move it ahead of the distance and try the stacked view.',
    'Separate tiles use height and may imply equal priority for unequal facts.',
    'Group walk facts by label and value. Keep the units and verify that the duration can be found before reading the description.');

  group='Reading & type';
  lesson('hierarchy','Visual hierarchy','typography page-structure/headings','browse','heading weight eyebrow',{},
    'The title attracts attention before the route names. Size and weight signal importance, while heading levels describe the underlying structure.',
    'Reduce Heading size and weight until the page title competes with the first card.',
    'Larger type alone does not give a heading its semantic level.',
    'Make the page title the strongest heading. Preserve semantic order and check that the title is distinct from individual route names.');
  lesson('typeface','Typeface and scale','typesetting/overview typography','detail','face heading body',{},
    'The same title occupies different widths in different fonts. Letter shapes and proportions affect apparent size even at the same pixel setting.',
    'Change Title typeface and compare the lowercase letters with the body copy.',
    'System fonts differ by device. A fallback can change a line break.',
    'Set route titles in a serif with plain sans-serif descriptions. Keep the wording and check for wrapping on two operating systems.');
  lesson('leading','Line height','typesetting/line-height text-spacing','reading','leading body para',{},
    'Extra space between baselines helps the eye return to the start of the next line. Paragraph spacing marks a larger change of thought.',
    'Compare the space inside the description with the gap before the second paragraph.',
    'Very loose lines can make a paragraph look like separate items.',
    'Increase line height for long descriptions. Keep paragraph spacing distinct and check that adjacent lines remain easy to follow.');
  lesson('measure','Measure · line length','typesetting/measure typography','reading','measure body alignment',{},
    'A narrower text column shortens the return journey from line end to line start. Measure is the width available to each line.',
    'Read the first paragraph at both extremes. Notice where the frame itself limits width.',
    'A width in ch uses the zero glyph as a reference. Actual character counts vary.',
    'Limit the reading column while leaving the banner wide. Preserve type size and check that each line is comfortable to follow back to the left edge.');
  lesson('text-spacing','Text spacing resilience','text-spacing resize-text','reading','tracking wordSpace leading',{tracking:1,wordSpace:2},
    'Spaced-out letters and words take more room. Flexible containers can grow when readers override the default typography.',
    'Increase both kinds of spacing. Scroll through the description and check for clipping.',
    'These controls sample a few overrides. They cannot establish accessibility conformance.',
    'Let descriptions expand when words and letters are spaced farther apart. Keep every line visible and check for clipped text and overlapping controls.');
  lesson('wrapping','Balanced headings','text-wrap reflow','detail','copy titleWrap titleWidth',{copy:2,titleWidth:17,hero:80},
    'One short word can end up alone on the last line. Balanced wrapping asks the browser to distribute words more evenly across a short heading.',
    'Select Long and vary Title measure by one character to compare line endings.',
    'If the title already fits on one line, both modes can look identical.',
    'Balance the lines of long walk names. Keep the complete wording and verify no forced line breaks disrupt a wider screen.');
  lesson('text-zoom','Text enlargement','resize-text reflow','reading','body width leading',{body:22,width:80},
    'Larger text creates more lines. A flexible text block gives those lines real space so the next control moves down with them.',
    'Narrow the frame, increase Reading size and scroll to the actions after the description.',
    'This enlarges a text sample. Full browser zoom affects other components too.',
    'Allow enlarged route descriptions to wrap naturally. Keep all actions available and check with text scaled to twice its original size.');

  group='Color & surfaces';
  lesson('palette','Accent and surface roles','color/overview button','detail','tone paper primary',{},
    'A shared accent connects the selected section and the main action. A surface color supports the content behind them.',
    'Change Accent family and trace every place that changes with it.',
    'An accent used everywhere stops distinguishing the next step.',
    'Use one shared accent for the active section and primary action. Keep the route illustrations unchanged and verify all primary actions update together.');
  lesson('contrast','Text contrast','contrast-minimum','contrast','shade body leading',{},
    'Pale text loses definition on white. Contrast compares relative luminance. WCAG AA generally calls for at least 4.5 to 1 for normal text and 3 to 1 for large text.',
    'Lighten the sample until its calculated ratio drops below 4.5 to 1.',
    'The ratio covers only the opaque gray sample on white. Font weight and size also affect readability.',
    'Darken regular body copy on white. Preserve the background and check the actual color pair meets at least 4.5 to 1.');
  lesson('control-contrast','Control boundaries','non-text-contrast forms/labels','boundary','stroke line inputWidth',{},
    'A field can disappear into a white surface even when its label is clear. An essential boundary generally needs 3 to 1 contrast against adjacent colors under WCAG AA.',
    'Make the line thicker and compare the ratio. Then darken the actual outline color.',
    'Thickness changes visibility but leaves the color ratio untouched. Other cues may already identify a component.',
    'Darken the input boundary on white. Keep the field dimensions fixed and verify the essential border reaches at least 3 to 1 contrast.');
  lesson('shape','Corner radius','border card','browse','radius outline gap',{},
    'Repeated corners make related objects feel consistent. The corner radius controls how quickly straight edges curve into each other.',
    'Increase the curve and watch both cards and buttons, especially short controls.',
    'A large radius can crowd content near the corners.',
    'Repeat the card corner treatment on related controls. Keep the inner spacing and verify the corners never touch text or clip the picture.');
  lesson('elevation','Surface elevation','shadow border','browse','shadow outline paper',{shadow:8,outline:0},
    'A shadow suggests separation between layers. A border can establish an edge without suggesting height.',
    'Remove the shadow on white, then add a border and compare how the cards separate.',
    'Deep shadows compete with neighboring content and can imply interactivity.',
    'Give previews subtle separation from the page. Preserve their size and verify each edge remains visible when shadows are turned off.');
  lesson('tags','Difficulty labels','tag use-of-color','browse','badge badgeLocation density',{badge:2},
    'A colored patch makes a route level easy to spot. Words and a count of bars keep the meaning available without hue.',
    'Compare Easy with Hard. Move the labels into the text and read them without relying on color.',
    'A label that resembles a button can invite clicks even when it only describes an item.',
    'Label route difficulty with text and a second visual cue. Keep the same levels and verify they remain distinct in grayscale.');
  lesson('icons','Icon and label','icon forms/labels','browse','symbols iconSize hit',{},
    'A bookmark takes little space. A visible verb explains the action to someone who has never seen this symbol.',
    'Try saving a walk with just the symbol, then add its label.',
    'An accessible name supports assistive technology. It does not explain an unfamiliar icon to everyone looking at it.',
    'Pair the bookmark with a short visible label. Preserve the route-specific accessible name and check that a first-time visitor can identify the action.');

  group='Navigation & structure';
  lesson('navigation','Primary navigation','header menus/structure','browse','nav names current',{},
    'The main destinations explain what the app contains. Hiding them in a menu saves space but adds a step to every switch.',
    'Find Saved, open a walk, then return to Explore. Repeat with the menu.',
    'A small set of stable destinations often fits without hiding them.',
    'Expose the main destinations in a consistent order. Keep the section names and verify Saved is reachable from every screen.');
  lesson('current','Current location','consistent-navigation menus/structure use-of-color','browse','section current tone',{section:1},
    'A persistent marker answers “Where am I?” while the other choices stay in their familiar places.',
    'Move from Saved to Plan. Compare the dot with the underline and the filled marker.',
    'The active section and keyboard focus can be on different buttons.',
    'Mark the current section visually and semantically. Keep navigation order fixed and check that keyboard focus can move independently.');
  lesson('breadcrumbs','Breadcrumbs','breadcrumb','detail','crumb names copy',{crumb:2},
    'A path through the hierarchy gives the visitor a way to move up. A Back action instead follows the route they took to get here.',
    'Open the region from the breadcrumb, then choose a walk and compare with Back action.',
    'A short app may need only a return button. Here the region opens a filtered collection.',
    'Show a route’s parent collection and region. Preserve the route title and verify that selecting the region opens its other walks.');
  lesson('tabs','Tabs','tabs','detail','chapter summary hero',{details:2,hero:84},
    'One panel remains visible while neighboring headings stay in reach. Tabs work best for peer sections people visit independently.',
    'Focus a tab and use Left, Right, Home or End. Tab again to enter its panel.',
    'Comparing two sections requires switching back and forth.',
    'Place peer route sections in an accessible tab set. Preserve their labels and verify arrow-key selection and focus on the active panel.');
  lesson('accordion','Accordion','accordion disclosure','detail','chapter exclusive summary',{details:1,hero:72},
    'Each heading can reveal its own content. An accordion allows readers to choose what stays on screen as they explore.',
    'Open Field notes, then open Overview. Compare with Single opening enabled.',
    'A collapsed section can hide essential details that everyone needs.',
    'Make supporting route sections collapsible. Keep the main facts visible and check that opening a second section can leave the first available.');
  lesson('disclosure','Progressive disclosure','details accordion tabs','detail','details summary chapter',{hero:60,details:1},
    'Important facts stay near the title. Supporting details wait behind a choice, reducing the amount a visitor must scan at first.',
    'Find the journey time before opening anything, then find the arrival instructions.',
    'Hidden content costs an extra action and may be missed during a quick scan.',
    'Show duration and distance up front. Keep arrival instructions one action away and verify both tasks with a keyboard.');
  lesson('inset','Inset guidance','inset-text details','reading','extra callout para',{para:10},
    'A change in edge or background sets a supporting note apart from the main instructions. Inset text gives that interruption a visible boundary.',
    'Switch the note between plain text, an inset and a box. Read the surrounding lines.',
    'Frequent callouts interrupt the reading path and dilute truly important messages.',
    'Set apart one optional route hint. Keep the description intact and verify that skipping the hint still leaves a complete account.');

  group='Finding a walk';
  lesson('search','Search scope','search multiple-ways','find','term scope searchMode',{term:2,scope:1},
    'A query can match different parts of a record. Searching the region as well as the name helps when visitors remember a place but forget the title.',
    'Try Coast in the search box. Switch between name-only and regional matches.',
    'Widening the search can return results that seem unrelated without a visible reason.',
    'Search route names and regions. Preserve the visible query and check that Coast finds walks whose title does not contain that word.');
  lesson('filter','Faceted filtering','filtering select','find','level filters counts',{level:1},
    'A filter narrows the available set. The choices describe a shared attribute, so visitors can browse without knowing a route name.',
    'Switch from Easy to Hard, then compare the buttons with a dropdown.',
    'Exposed choices consume width. A dropdown hides the alternatives until opened.',
    'Let visitors filter walks by difficulty. Keep route order stable and verify that All restores all six walks.');
  lesson('filter-counts','Result counts','filtering status-messages','find','term counts level',{term:1},
    'Counts beside each option predict what remains after a choice. Here they follow the search text before the difficulty filter is applied.',
    'Clear Pine and watch each count. Pick a level with no matches and recover.',
    'Counts can mislead if their scope is unclear or the underlying data is stale.',
    'Show difficulty counts for the current search. Keep zero-result choices visible and verify each count matches its resulting list.');
  lesson('sort','Sorting and ranking','table select','find','sort layout metrics',{layout:1,pad:8,thumb:66,sort:1},
    'Sorting changes order while filtering changes membership. A route can be quick without being the shortest.',
    'Compare Shortest with Quickest. Check whether the same walk leads both lists.',
    'A ranking needs a clear rule. Featured here uses an authored order.',
    'Offer separate time and distance sorts. Preserve current filters and verify that sorting leaves the result count unchanged.');
  lesson('pagination','Pagination','pagination','find','pageSize paging layout',{pageSize:2,layout:1,pad:6,thumb:48},
    'A page replaces one batch with another. Load more keeps the first results in place and appends the next group.',
    'Scroll to the page controls. Visit the second page, then try Load more.',
    'Long appended lists make jumping back to a known position more difficult.',
    'Split the six results into predictable batches. Keep the sort order and verify each walk occurs exactly once across all pages.');
  lesson('no-results','No results','empty-states search','find','recover emptyCopy emptyArt',{term:3},
    'An empty result needs a reason and a way out. Echoing the query lets a visitor spot a typo before abandoning the search.',
    'Try the recovery action for Glacier, then type another term that has no matches.',
    'A failed load needs a retry path. Presenting it as an empty search blames the query.',
    'Explain when a query matches no routes. Preserve what was typed and verify that one action restores useful options.');
  lesson('clear-filters','Clearing filters','filtering button','find','resetFilters term level',{term:2,level:2},
    'Active constraints explain why the list is short. One reset action can remove several constraints without forcing a visitor to retrace each choice.',
    'Check the active query and level, then clear both in a single action.',
    'Clear all should leave unrelated settings such as the sort order alone.',
    'Offer a clear-all action for search and filters. Keep the current sort and verify the full list returns in the same order.');

  group='Actions & accessibility';
  lesson('priority','Primary action','button button-group','detail','primary verb buttons',{hero:88},
    'The strongest fill suggests a next step. A primary action gets emphasis while secondary actions remain available.',
    'Look at the first action you notice. Change the emphasis without changing the order.',
    'Two equally prominent actions force the reader to choose based on wording alone.',
    'Make planning the clear primary action. Keep Save available and verify a quick glance identifies the next step.');
  lesson('order','Action and focus order','focus-order button-group','detail','buttons actionsGap verb',{hero:84},
    'Meaningful focus order lets a keyboard user follow the same sequence visible on screen. This example rearranges the controls in the document.',
    'Tab through Plan and Save, change their order, then repeat with Shift+Tab.',
    'Visual position alone can differ from keyboard order if only styling changes.',
    'Keep reading and keyboard order aligned as actions wrap. Preserve their behavior and check each layout using Tab and Shift+Tab.');
  lesson('targets','Pointer target size','target-size-minimum icon','browse','hit iconSize actionsGap',{symbols:0},
    'The clickable box can be larger than its icon. WCAG 2.2 AA generally uses a minimum of 24 by 24 CSS pixels, with exceptions including sufficient spacing.',
    'Shrink the bookmark icon and enlarge its button. Click the space around the mark.',
    'A minimum criterion is a starting point. Check real devices and adjacent targets.',
    'Enlarge each bookmark’s clickable area independently of the icon. Keep neighboring controls separate and verify the target size on a narrow phone.');
  lesson('focus','Keyboard focus','focus-visible non-text-contrast','focus','ring offset ringTone',{},
    'A focus ring marks where the next key press will act. A gap can help it remain distinct from the filled button.',
    'The outlined sample previews the ring. Tab to a real control and compare its outline.',
    'A single background cannot prove a focus style works on every surface.',
    'Give every interactive element a clear keyboard outline. Keep the active marker distinct and verify focus stays visible over light and dark controls.');
  lesson('toggle','Toggle state','toggle use-of-color','detail','symbols hit tone',{hero:92},
    'A bookmark button has two states. Its pressed value exposes the state to assistive technology while the changing mark confirms it visually.',
    'Press Save twice. Compare the bookmark fill and the count beside Saved.',
    'A pressed toggle should keep a stable accessible name. Its state supplies the change.',
    'Make Save a two-state bookmark with a stable accessible name. Preserve the route and check that two activations return the count to its starting value.');
  lesson('undo','Undo and recovery','notifications error-prevention-all','savedNotice','undo saved feedback',{saved:1},
    'Immediate reversal makes a low-risk change easy to recover from. Undo restores the previous bookmark state without a confirmation step.',
    'Undo the sample removal and verify the bookmark returns to the Saved collection.',
    'A brief notice cannot be the only safeguard for an irreversible decision.',
    'Offer Undo after removing a bookmark. Preserve other saved routes and verify the item returns exactly once.');
  lesson('status','Status messages','status-messages notifications','savedNotice','feedback saved dismiss',{feedback:2},
    'A visible response confirms that a change took effect. A status region can also announce it without taking keyboard focus.',
    'Save and remove the walk. Scroll to compare an inline message with a sticky one.',
    'Sticky notices can cover nearby controls. This one stays until dismissed or replaced.',
    'Confirm a save without shifting focus. Keep the bookmark operable and verify that its status can be announced without moving to the notice.');

  group='Forms & validation';
  lesson('labels','Labels and hints','forms/labels forms/instructions text-input','plan','label help inputWidth',{},
    'A persistent label identifies the field after typing begins. Hints give a concrete example or explain the expected format.',
    'Delete the sample walk name and type your own. Which guidance survives?',
    'Placeholder text disappears once a value is present. Keep essential instructions outside the field.',
    'Give the plan name a persistent label and separate example. Preserve the entry and check that guidance remains available after typing.');
  lesson('grouping','Form grouping','forms/grouping question-pages','plan','groupBox fieldGap choiceLayout',{},
    'A shared heading explains what a set of choices answers. Space and borders reinforce the group established by the fieldset and legend.',
    'Compare the departure and packing choices with the borders removed.',
    'Adding a box around every single input can make a short form feel fragmented.',
    'Group plan inputs by question. Keep departure and packing distinct and verify each group has a meaningful accessible label.');
  lesson('radio','Single choice','radios select','plan','choice time choiceLayout',{},
    'Radio buttons expose mutually exclusive options. A dropdown can express the same restriction while hiding the alternatives.',
    'Choose a new start time. Check that selecting it clears the previous one.',
    'A dropdown saves space but makes comparison harder. Option layout only affects visible groups.',
    'Offer a single departure choice. Preserve all three windows and verify only one can remain selected with keyboard controls.');
  lesson('checkbox','Multiple choice','checkboxes forms/grouping','plan','extras choiceLayout groupBox',{},
    'Checkboxes let several choices coexist. Each mark answers an independent yes-or-no question.',
    'Check Map and Water, uncheck just Map, then review the plan.',
    'If choosing one option should clear another, a single-choice group may be clearer.',
    'Use independent checkboxes for the packing list. Keep the options grouped and verify any subset, including none, can be reviewed.');
  lesson('character-count','Character counter','character-count forms/instructions','notes','maxNotes rows counter',{},
    'A counter makes the remaining space visible while a person writes. A soft limit lets them paste first and trim afterward.',
    'Lower the budget below the note length, then shorten the text one character at a time.',
    'The demo counts Unicode code points. A combined emoji can use several.',
    'Show remaining space for the optional note. Keep pasted text intact and verify an overlong draft can be corrected before review.');
  lesson('errors','Inline validation','error-message validation','invalid','error message errorTop',{errorTop:0,error:2},
    'An inline error attaches a problem to the field that needs attention. A repair instruction helps the writer take the next step.',
    'Compare both messages for a missing name. Fix the sample fields and choose Review plan.',
    'A generic message forces the visitor to infer the rule. The weak version is included for comparison.',
    'Explain each validation failure beside its input. Preserve the rest of the draft and verify an invalid name can be repaired on the same screen.');
  lesson('summary-errors','Error summary','error-summary forms/notifications','invalid','errorTop error message',{error:2},
    'A summary gathers errors above a form. Each entry leads directly to its field so a reader can reach the problem without hunting.',
    'Select the note error at the top and check where keyboard focus lands.',
    'The summary and field messages must agree. Update both after validation.',
    'Summarize invalid answers and link each message to its field. Keep the draft and verify both errors can be fixed from the keyboard.');

  group='Progress & feedback';
  lesson('steps','Step indicator','step-indicator progress','plan','step steps tone',{},
    'A step indicator answers where you are in a known sequence. Labels also reveal what comes next.',
    'Move from Details to Review and back using the app, then try a different indicator.',
    'A count can mislead when the path branches or its length is unknown.',
    'Show the current stage in the three-step planner. Preserve the draft and verify editing from Review returns to the correct stage.');
  lesson('review','Review before saving','check-answers summary-list','review','review edit steps',{},
    'A review screen turns a set of inputs into a readable summary. A nearby Edit action shortens the route back to a specific answer.',
    'Change the departure from Review and verify that the other answers survive.',
    'An extra review step may slow down a trivial, reversible action.',
    'Summarize each answer before saving a plan. Keep existing values during edits and verify a single answer can be changed without retyping the rest.');
  lesson('confirmation','Completion screen','confirmation-pages forms/notifications','success','success next steps',{},
    'A receipt answers whether the action finished, what was recorded and what is possible next.',
    'Compare the short receipt with the full plan, then return to the walks.',
    'Plans exist only inside this demonstration. A production receipt should state where to retrieve them.',
    'Confirm the plan and repeat the essential details. Keep its title and verify a clear next action returns to the collection.');
  lesson('empty','First-use empty state','empty-states','savedEmpty','emptyArt emptyCopy emptyAction',{},
    'An empty collection can explain how to fill it. A first-use state tells a new visitor why the area exists and how to get started.',
    'Go to Explore, save a route and return to Saved to replace the empty state.',
    'A new collection and an unsuccessful search need different recovery actions.',
    'Explain how to add the first bookmark. Preserve the main navigation and verify the explanation disappears after one successful save.');
  lesson('banner','Notice and retry','alert notification-banner','notice','notice noticeTone dismiss',{},
    'A notice can explain a change near the affected content. An interruption also needs a way to resume the task.',
    'Choose Interruption and try Retry. Watch the message and list recover together.',
    'The failure is simulated. A real retry must check whether the operation actually succeeded.',
    'Distinguish a route update from a failed refresh. Preserve the last visible results and verify retry replaces the failure with a confirmed outcome.');
  lesson('loading','Skeleton loading','loading animation-from-interactions','loading','wait duration cell',{},
    'A skeleton is a temporary outline of incoming content. Matching the final layout gives the visitor a preview of where the cards will appear.',
    'Compare Message with Placeholder cards. Replay the local load and watch the space reserved for results.',
    'The delay is simulated. A placeholder cannot make the underlying work faster.',
    'Reserve the card layout during loading. Keep the title and navigation usable and check that the first row stays in place when results arrive.');
  lesson('progress','Determinate progress','progress loading','loading','progress duration wait',{wait:2},
    'A filled bar describes a known share of work. An indeterminate message only promises that something is in progress.',
    'Move Simulated progress, then replay the sample. Compare the bar with a simple message.',
    'The preview advances linearly on a local timer. Only show a percentage when the work can be measured.',
    'Use measured progress when the total is known. Keep navigation available and verify completion replaces the indicator with the results.');

  const routes = [
    // Name, region, distance in km, minutes, level, landscape, two paragraphs.
    ['Sunset Ridge','West Coast',4.8,85,2,0,
      'A ribbon of grass follows the cliff edge above tiny coves. The last rise opens onto a long view of the lighthouse across the bay.',
      'After the stone wall, the path bends past a patch of pink flowers. Look back for a second view of the headland.'],
    ['Pine Lake','Highlands',3.2,45,1,1,
      'Walk among tall pines to a small lake beneath a pair of snowy peaks. In calm weather the reflection divides the view almost perfectly in two.',
      'A wooden boardwalk follows the reed beds. At the far shore a small platform faces the peaks.'],
    ['Fern Hollow','River Valley',2.4,55,1,2,
      'A shaded loop follows the brook through ferns and mossy boulders. Listen for water spilling over the old mill stones.',
      'The return path passes an orchard with an open view toward the river.'],
    ['Ember Pass','Highlands',9.7,210,3,3,
      'Orange stone gives way to a high pass above a deep blue valley. The trail bends between two rust-colored pillars.',
      'Look toward the opposite slope for the shape of the old quarry.'],
    ['Windward Point','West Coast',7.1,120,3,4,
      'Low dunes give way to a steep promontory with offshore stacks. Sea birds gather on the ledges below the point.',
      'The return crosses the headland beside a broken line of stone walls.'],
    ['Alder Bend','River Valley',5.9,75,2,5,
      'A riverside track winds past pale alder trunks. The longest bend opens onto fields and a distant railway viaduct.',
      'A smaller loop crosses the meadow before returning to the bridge.']
  ];
  const levels=['All','Easy','Moderate','Hard'];
  const times=['Morning','Midday','Evening'];
  const packing=['Map','Water','Camera'];
  const accents=['#155747','#264ba2','#973916','#763e76'];
  const papers=['#f6f5ee','#fff','#edf3f8','#fbf1ed'];
  // Original layered landscapes. Use an intrinsic ratio so object-fit can demonstrate cropping.
  function landscape(index) {
    const [sky,sun,far,mid,water,land,front] = [
      ['#f5ba88','#ffedb2','#d9805c','#974e4a','#649e9e','#496256','#223f3a'],
      ['#aadbe2','#fff5c8','#7199ac','#3f6b7b','#61b9bb','#2e6960','#133d3d'],
      ['#d4dfb8','#fff3b7','#97b290','#648a68','#86bfa8','#426d4e','#163b32'],
      ['#fab77c','#fff4ba','#cd7050','#884641','#775568','#653539','#402434'],
      ['#c5c6e7','#fce0d4','#9788ad','#61597b','#799cad','#495b68','#293146'],
      ['#f1deb1','#fefad7','#b5a866','#8a884c','#82ac9e','#5b713b','#27432e']
    ][index];
    const coast=index===0||index===4;
    let shapes='';
    function path(d,fill){shapes+='<path d="'+d+'" fill="'+fill+'"/>'}
    function tree(x,y,s,color) {
      shapes+='<path fill="'+color+'" transform="translate('+x+' '+y+') scale('+s+')" d="M0 -48L-8 -29H-5L-12 -14H-7L-16 0H16L7 -14H12L5 -29H8Z"/>';
    }
    const sunX=[206,92,190,108,90,207][index];
    shapes+='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+sun+'"/></linearGradient></defs>';
    shapes+='<rect width="300" height="115" fill="url(#sky)"/><circle cx="'+sunX+'" cy="64" r="22" fill="'+sun+'"/>';
    path('M17 51h67l-9-3H59l-11-6H35zm188 23h86l-13-5h-21l-10-6h-16z',sun);
    if(coast){
      path('M0 94L38 86L80 96L116 90L161 95L207 88L300 78V123H0Z',far);
      path('M300 88L266 85L243 89L224 99L188 101L152 112H300Z',mid);
    }else{
      path('M0 87L53 64L85 77L126 32L157 60L186 44L261 88L300 75V121H0Z',far);
      if(index===1)path('M93 68L126 32L157 60L186 44L218 63L189 56L179 64L173 57L158 72L140 57L130 62L123 49Z','#f3f5e7');
      path('M0 65L74 96L104 81L139 91L165 85L182 90L254 60L300 53V121H0Z',mid);
    }
    path('M0 103H300V180H0Z',water);
    for(let i=0;i<38;i++){
      const x=(i*47+index*17)%300, y=105+i*19%45;
      shapes+='<path d="M'+x+' '+y+'h'+(3+i*11%25)+'" stroke="'+(i%3?sky:front)+'" opacity=".34"/>';
    }
    for(let i=0;i<6;i++)path('M'+(sunX-19+i%3*7)+' '+(107+4*i)+'h'+(36-3*i)+'l-6 1.7h-27Z',sun);
    path('M0 61L39 74L72 88L126 91L139 105L169 111L99 117L84 130L0 145Z',land);
    if(coast){
      path('M94 91L97 62H106L109 91Z','#fff2ca');
      path('M96 72H107L108 80H95ZM94 60L102 52L110 60Z','#c04932');
      path('M95 60H108V66H95ZM94 64H109V67H94Z',front);
      path('M98 61H105V64H98Z',sun);
      path('M145 51Q151 48 155 53Q159 49 166 51Q160 51 155 55Q150 51 145 51M166 42Q170 40 173 44Q176 40 180 42L173 46Z',front);
    }else{
      for(let i=0;i<10;i++)tree(6+i*11,83+i*1.6,.33+(i*7%11)*.065,land);
    }
    path('M300 111L264 119L218 123L187 143L132 150L102 180H300Z',land);
    path('M0 111L29 123L51 125L78 136L141 151L218 147L251 132L300 129V180H0Z',front);
    if(index!==3)for(let i=0;i<5;i++)tree(237+i*16,147-i*2,.55+((index+1)*7+i*13)%18*.07,front);
    path('M0 150Q85 138 106 155Q117 165 186 159Q157 175 0 180Z',mid);
    path('M4 175Q47 152 116 157Q130 158 95 161Q67 162 47 175Z',sky);
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180" viewBox="0 0 300 180" preserveAspectRatio="none">'+shapes+'</svg>');
  }
  const images=routes.map(r=>landscape(r[5]));
  const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const img = (i,h,extra='') => '<img class="wm-img '+extra+'" alt="" src="'+images[i]+'" style="height:'+h+'px">';
  const mountain = '<svg aria-hidden="true" width="30" height="28" viewBox="0 0 30 28"><path d="M1 22L10 6 16 15 21 9 29 22Z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="19" cy="5" r="3" fill="currentColor"/></svg>';
  const badgeIcon = fill => '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8"><path d="M4 2h12v16l-6-4-6 4Z"/></svg>';
  const choiceLabels=(key)=>knobs[key][7];
  const formatMins=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':'');
  let serial=0;

  function mount(root, tools, initial, initialValues) {
    const uid = 'wm'+(++serial)+'-';
    const find = sel => root.querySelector(sel);
    const button=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-wm="${action}" ${attrs}>${body}</button>`;
    const select=(key,names,selected,label)=>`<select aria-label="${label}" data-key="${key}">${names.map((name,i)=>`<option value="${i}" ${i===selected?'selected':''}>${name}</option>`).join('')}</select>`;
    const heading=(title,tag)=>`${o.eyebrow&&tag?`<div class="wm-kicker">${tag}</div>`:''}<h2 tabindex="-1" class="wm-title">${title}</h2>`;
    let item, settings, o, state, timer;
    function cancel() {clearInterval(timer);timer=null}
    function start() {
      cancel();
      o={...settings};
      let screen=item.screen;
      if(screen==='browse')screen=['browse','saved','plan'][o.section];
      if(screen==='review')o.step=1;
      if(screen==='success')o.step=2;
      if(screen==='savedEmpty')screen='saved';
      if(screen==='savedNotice')screen='detail';
      state={
        screen,origin:'browse',walk:0,menu:false,saved:new Set(item.screen==='savedEmpty'?[]:[1,3]),
        input:'',query:'',page:0,open:new Set([o.chapter]),chapter:o.chapter,
        name:'Sunday on the coast',note:'Meet at the old gate by the trail sign.',time:o.time,
        pack:packing.map((_,i)=>o.extras===2||(o.extras===1&&i===0)),
        errors:{},notice:item.screen==='notice'?o.notice:null,feedback:null,
        percent:o.progress,scroll:0
      };
      if(item.screen==='savedNotice'){
        if(!o.saved)state.saved.add(0);
        state.feedback={i:0,on:!o.saved};
      }
      if(screen==='invalid'){
        state.name=o.error===1?state.name:'';
        if(o.error>0)state.note='Meet at the old gate near the sign by the trail, then walk to the viewpoint together.';
        state.errors=validate();
      }
      state.input=state.query=o.term?choiceLabels('term')[o.term]:'';
      state.plannedWalk=state.walk;
      render(true);
    }
    function set(next,values) {
      const current={...defaults,...next.preset};
      next.keys.forEach((key,i)=>current[key]=Number(values[i]));
      const changed=next.keys.filter(key=>settings?.[key]!==current[key]);
      const first=next!==item;
      item=next;
      settings=current;
      if(first||changed.some(key=>['section','saved','error','notice','step'].includes(key)))return start();
      for(const key of changed)o[key]=current[key];
      if(changed.includes('term'))state.input=state.query=o.term?choiceLabels('term')[o.term]:'';
      if(changed.includes('chapter')||changed.includes('exclusive')){
        state.chapter=o.chapter;
        state.open=new Set([o.chapter]);
      }
      if(changed.includes('time'))state.time=o.time;
      if(changed.includes('extras'))state.pack=packing.map((_,i)=>o.extras===2||(o.extras===1&&i===0));
      if(changed.includes('progress')||changed.includes('wait')){
        cancel();state.percent=o.progress;
      }
      if(changed.includes('message')&&Object.keys(state.errors).length)state.errors=validate();
      if(changed.includes('searchMode')&&!o.searchMode)state.query=state.input;
      if(changed.some(key=>['pageSize','term','level','scope','sort','paging'].includes(key)))state.page=0;
      render();
    }

    function mast() {
      const selected=['plan','review','success','invalid','notes','boundary'].includes(state.screen)?2:
        state.screen==='saved'||(state.screen==='detail'&&state.origin==='saved')?1:0;
      const names=o.names?['All walks','Saved walks','My plan']:['Explore','Saved','Plan'];
      const controls=['browse','saved','plan'].map((key,i)=>button('goto-'+key,names[i]+(i===1?' ('+state.saved.size+')':''),'wm-navitem',i===selected?'aria-current="page"':'')).join('');
      return `<div class="wm-mast wm-nav-${o.nav} wm-current-${o.current}">
        <div class="wm-wordmark">${mountain}Waymark</div>
        ${o.nav===2?button('menu',state.menu?'Close':'Menu ☰','wm-menu',`aria-expanded="${state.menu}"`):''}
        ${o.nav!==2||state.menu?`<div role="navigation" aria-label="Waymark" class="wm-nav">${controls}</div>`:''}
      </div>`;
    }
    function save(i,primary=false,compact=false) {
      const on=state.saved.has(i);
      return button('save-'+i,(compact||o.symbols!==2?badgeIcon(on):'')+(!compact&&o.symbols?'Save':''),
        'wm-save'+(primary?' wm-fill':''),`aria-label="Save ${routes[i][0]}" aria-pressed="${on}" title="${on?'Remove bookmark':'Save walk'}"`);
    }
    function feedback() {
      const f=state.feedback;
      if(!f||!o.feedback)return '';
      return `<div class="wm-feedback ${o.feedback===2?'wm-floating':''}">
        <strong>${routes[f.i][0]} ${f.on?'saved':'removed'}</strong>
        ${o.undo?button('undo','Undo'):''}${o.dismiss?button('closeFeedback','Dismiss','wm-text'):''}
      </div>`;
    }
    function planLabel(){return choiceLabels('verb')[o.verb]}
    function empty(saved) {
      const reason=saved?'No saved walks yet':`No walks found${state.query?' for “'+esc(state.query)+'”':''}`;
      const hint=saved?'Select Save on any walk to build a shortlist.':'Try another word or clear the difficulty filter.';
      return `<div class="wm-empty">${o.emptyArt?img(1,106):''}
        <h2 tabindex="-1" class="wm-title">${o.emptyCopy?reason:'Nothing here'}</h2>
        ${o.emptyCopy?'<p>'+hint+'</p>':''}
        ${saved?button('goto-browse',choiceLabels('emptyAction')[o.emptyAction],'wm-fill'):
          button('recover',choiceLabels('recover')[o.recover],'wm-fill')}
      </div>`;
    }
    function results(omitLevel=false) {
      const q=state.query.trim().toLowerCase();
      const matching=routes.map((_,i)=>i).filter(i=>{
        const r=routes[i];
        if(state.screen==='saved')return state.saved.has(i);
        const text=[r[0],o.scope?r[1]:'',o.scope===2?r.slice(6).join(' '):''].join(' ');
        return (!o.level||omitLevel||o.level===r[4])&&text.toLowerCase().includes(q);
      });
      if(o.sort)matching.sort((a,b)=>o.sort===3?routes[a][0].localeCompare(routes[b][0]):routes[a][o.sort+1]-routes[b][o.sort+1]);
      return matching;
    }
    function filters() {
      const all=results(true);
      const opts=levels.map((x,i)=>x+(o.counts?' ('+all.filter(j=>!i||routes[j][4]===i).length+')':''));
      return `<form class="wm-search" role="search" aria-label="Walk finder">
        <input data-key="search" aria-label="Search walks" type="search" placeholder="Search ${['names','names or regions','all route text'][o.scope]}" value="${esc(state.input)}">
        ${o.searchMode?'<button class="wm-fill" type="submit">Search</button>':''}
        ${o.resetFilters?button('clear','Clear all','wm-text'):''}
        </form><div class="wm-filters">${o.filters?opts.map((x,i)=>button('level-'+i,x,'',`aria-pressed="${o.level===i}"`)).join(''):select('level',opts,o.level,'Difficulty')}
        ${select('sort',choiceLabels('sort'),o.sort,'Order by')}</div>`;
    }
    function data(i) {
      const [,region,km,min]=routes[i];
      const facts=[['Distance',km.toFixed(1)+' km'],['Time',formatMins(min)],['Region',region]];
      facts.unshift(...facts.splice(o.metrics,1));
      return facts;
    }
    function card(i) {
      const [name,region,,,difficulty]=routes[i];
      const summary=o.density?`<div class="wm-data">${data(i).slice(0,2).map(f=>f[1]).join(' · ')}</div>`:'';
      const badge=`<span class="wm-badge wm-badge-${o.badge} wm-level-${difficulty}">${o.badge===2?'<span aria-hidden="true">'+'▮'.repeat(difficulty)+'</span> ':''}${levels[difficulty]}</span>`;
      const row=o.layout===1;
      const compact=!row && item.group==='Layout & density';
      return `<li class="wm-card ${row?'wm-list':''} ${compact?'wm-tile':''}">
        ${row?(o.thumb?img(i,o.thumb,'wm-thumb'):''):`<div class="wm-picture">${img(i,o.height)}${o.badgeLocation?'':badge}</div>`}
        <div class="wm-inner">
          <div class="wm-cardtop">${row||o.badgeLocation?badge:o.metrics===2?formatMins(routes[i][3]):region}</div>
          ${button('open-'+i,name,'wm-name')}
          ${summary}${o.density===2?'<div class="wm-description">'+routes[i][6].split('.')[0]+'.</div>':''}
        </div>
        <div class="wm-saver">${save(i,false,compact)}${item.id==='targets'?button('open-'+i,'View walk'):''}</div>
      </li>`;
    }
    function table(ids) {
      const th=(title,i)=>`<th scope="col" ${o.sort===i?'aria-sort="ascending"':''}>${button('sort-'+i,title+(o.sort===i?' ↑':''),'wm-text')}</th>`;
      return `<table aria-label="Walk comparison" class="${o.stripes?'wm-striped':''} ${o.align?'wm-right':''}">
        <thead><tr>${th('Walk',3)}${th('km',1)}${th('min',2)}<th scope="col">Save</th></tr></thead>
        <tbody>${ids.map(i=>`<tr><th scope="row">${button('open-'+i,routes[i][0],'wm-text')}</th><td>${routes[i][2].toFixed(1)}</td><td>${routes[i][3]}</td><td>${save(i)}</td></tr>`).join('')}</tbody></table>`;
    }
    function browse() {
      const showFilters=state.screen==='find';
      const saved=state.screen==='saved';
      const all=results(), total=all.length;
      const size=showFilters?o.pageSize:6;
      const pages=Math.ceil(total/size);
      state.page=Math.max(0,Math.min(state.page,pages-1));
      const ids=all.slice(o.paging?0:size*state.page,size*(state.page+1));
      const pagination=pages<=1?'':`<div class="wm-pages" role="group" aria-label="Pages">${o.paging?
        (ids.length<total?button('more','Load more'):'All walks shown'):
        Array.from({length:pages},(_,i)=>button('page-'+i,String(i+1),'',i===state.page?'aria-current="page"':'')).join('')}</div>`;
      const names=['Find a walk','Find your next coastal walk','Discover walks along the western headlands'];
      const gallery=item.group==='Layout & density'&&!showFilters;
      return `<div class="${gallery?'wm-gallery':'wm-browse-head'}">
        ${heading(saved?'Saved walks':names[o.copy],gallery?'':saved?'Your shortlist':'Trail collection')}
        ${state.notice!==null?notice():''}
        ${showFilters?filters():''}
        <div class="wm-results">
          <strong>${total} walk${total===1?'':'s'}${pages>1&&!o.paging?' · Page '+(state.page+1)+' of '+pages:''}</strong>
          <div class="wm-layout">${['Cards','List','Table'].map((name,i)=>button('layout-'+i,name,'',`aria-pressed="${o.layout===i}"`)).join('')}</div>
        </div>
        </div>
        ${feedback()}
        ${!total?empty(saved):o.layout===2?table(ids):`<ul class="wm-items ${o.layout?'wm-rows':''}">${ids.map(card).join('')}</ul>`}
        ${pagination}`;
    }
    function actions() {
      const plan=button('plan',planLabel(),o.primary===0||o.primary===2?'wm-fill':'');
      const bookmark=save(state.walk,o.primary===1||o.primary===2);
      return `<div class="wm-actions ${o.buttons===2?'wm-stack':''}">${o.buttons===1?bookmark+plan:plan+bookmark}</div>`;
    }
    function reading(i) {
      const r=routes[i];
      return `<div class="wm-copy"><p>${r[6]}</p>
        ${o.extra?`<p class="wm-note wm-note-${o.callout}"><b>Look for</b> the painted marker at the first bend.</p>`:''}
        <p>${r[7]}</p></div>`;
    }
    function chapters(i) {
      const titles=choiceLabels('chapter');
      const body=[reading(i),`<p>Start at the ${routes[i][1]} visitor shelter. The path begins behind the wooden sign.</p>`,
        '<p>The sketch shows the character of the walk. These places and directions are fictional.</p>'];
      if(o.details===2){
        return `<div role="tablist" aria-label="Walk guide" class="wm-tabs">
          ${titles.map((t,j)=>button('tab-'+j,t,'',`id="${uid}tab${j}" role="tab" aria-selected="${state.chapter===j}" aria-controls="${uid}panel${j}" tabindex="${state.chapter===j?0:-1}"`)).join('')}
          </div>${body.map((text,j)=>`<div role="tabpanel" class="wm-section" id="${uid}panel${j}" aria-labelledby="${uid}tab${j}" tabindex="0" ${state.chapter===j?'':'hidden'}>${text}</div>`).join('')}`;
      }
      const hint=o.details===1?'<p class="wm-muted">'+(o.exclusive?'Open one section at a time.':'You can open several sections together.')+'</p>':'';
      return hint+titles.map((t,j)=>{
        const open=!o.details||state.open.has(j);
        return `<div class="wm-section"><h3>${o.details?button('accordion-'+j,t+(open?' −':' +'),'wm-fold',`aria-expanded="${open}" aria-controls="${uid}panel${j}"`):t}</h3>
          <div id="${uid}panel${j}" ${open?'':'hidden'}>${body[j]}</div></div>`;
      }).join('');
    }
    function detail() {
      const i=state.walk,[name,region]=routes[i];
      if(state.screen==='reading')return heading(name,'Walk notes')+reading(i)+actions()+feedback();
      const titles=[name,name+' and the western cliffs',name+' and the lighthouse above the western cliffs'];
      const parent=state.origin==='saved'?'Saved':o.names?'All walks':'Explore';
      const crumbs=o.crumb?button('back',parent,'wm-text')+' / '+(o.crumb===2?button('region',region,'wm-text')+' / ':'')+name:button('back','← Back','wm-text');
      const facts=`<dl class="wm-facts wm-facts-${o.facts}">${data(i).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
      return `<div class="wm-trail">${crumbs}</div>${img(i,o.hero,'wm-hero')}
        ${heading(titles[o.copy],region+' · '+levels[routes[i][4]])}
        ${o.summary?facts:''}
        ${actions()}${feedback()}${chapters(i)}`;
    }

    function contrast() {
      const field=state.screen==='boundary';
      const gray=field?o.stroke:o.shade;
      const ratio=1.05/(Math.pow((gray/255+.055)/1.055,2.4)+.05);
      // Regular text is large at 18pt (24 CSS px). Never round before comparison.
      const required=field||o.body>=24?3:4.5;
      const kind=field?'essential outline':o.body>=24?'large text':'normal text';
      return `${heading(field?'Field boundary':'Reading contrast','White surface')}
        <div class="wm-meter"><strong>${ratio.toFixed(2)} to 1</strong>
        <span>${field?'Outline':'Text'} gray · ${gray} of 255</span></div>
        <p class="wm-muted">${ratio>=required?'Meets':'Below'} the WCAG AA contrast threshold for ${kind} (${required} to 1). The displayed ratio is rounded.</p>
        <div class="wm-sample">${field?nameField():`<p style="color:rgb(${gray} ${gray} ${gray})" class="wm-copy">${routes[0][6]}</p>`}</div>
        <p class="wm-muted">The ratio compares only the ${field?'outline':'paragraph'} above with its white background.</p>`;
    }
    function focusSample() {
      return heading('Where will Tab go?','Keyboard focus')+
        '<div class="wm-sample"><span class="wm-outline">Focus preview</span></div>'+
        '<p>Use Tab to move through the real controls below. Use Shift+Tab to return.</p>'+actions()+feedback();
    }
    function stepper() {
      const n=o.step+1,names=choiceLabels('step');
      if(!o.steps)return `<strong>Step ${n} of 3 · ${names[n-1]}</strong>`;
      if(o.steps===2)return `<label>Step ${n} of 3<progress value="${n}" max="3"></progress></label>`;
      return `<ol class="wm-steps">${names.map((name,i)=>`<li ${i===n-1?'aria-current="step"':''} class="${i<n?'wm-done':''}">${i+1} · ${name}</li>`).join('')}</ol>`;
    }
    function countText() {
      const length=Array.from(state.note).length;
      return length>o.maxNotes?`${length-o.maxNotes} over the limit`:
        o.counter?`${length} of ${o.maxNotes} characters`:`${o.maxNotes-length} characters left`;
    }
    function validate() {
      const errors={};
      if(!state.name.trim())errors.name=o.message?'Enter a name for your walk.':'Invalid name.';
      if(Array.from(state.note).length>o.maxNotes)errors.note=o.message?`Shorten the note to ${o.maxNotes} characters or fewer.`:'Invalid note.';
      return errors;
    }
    function error(key) {
      return state.errors[key]?`<span class="wm-error" id="${uid}error-${key}">${state.errors[key]}</span>`:'';
    }
    function nameField() {
      const hint='For example, Sunday on the coast';
      const line=`<span id="${uid}hint" class="wm-muted">${hint}</span>`;
      const ids=[o.help!==2&&uid+'hint',state.errors.name&&uid+'error-name'].filter(Boolean).join(' ');
      return `<div class="wm-field">
        <label for="${uid}name">${choiceLabels('label')[o.label]}</label>
        ${o.help===1?line:''}${error('name')}
        <input id="${uid}name" type="text" data-key="name" required value="${esc(state.name)}"
          aria-invalid="${!!state.errors.name}" ${ids?'aria-describedby="'+ids+'"':''}
          placeholder="${o.help===2?hint:''}" style="width:${o.inputWidth}ch">
        ${!o.help?line:''}
      </div>`;
    }
    function noteField() {
      return `<div class="wm-field">
        <label for="${uid}note">Trail note (optional)</label>${error('note')}
        <textarea id="${uid}note" data-key="note" rows="${o.rows}" aria-invalid="${!!state.errors.note}" aria-describedby="${uid}count ${state.errors.note?uid+'error-note':''}">${esc(state.note)}</textarea>
        <span class="wm-muted" id="${uid}count" data-count>${countText()}</span>
      </div>`;
    }
    function groupFields(pack) {
      const key=pack?'pack':'time',label=pack?'Pack for the walk':'Start time',options=pack?packing:times;
      const controls=options.map((name,i)=>`<label>
        <input type="${pack?'checkbox':'radio'}" data-key="${key}" value="${i}" id="${uid}${key}${i}"
          name="${uid}${key}" ${(pack?state.pack[i]:state.time===i)?'checked':''}>${name}</label>`).join('');
      return `<fieldset class="${o.groupBox?'wm-box':''}"><legend>${label}</legend>
        <div class="wm-choice ${o.choiceLayout?'wm-stack':''}">${!pack&&o.choice?select('time',times,state.time,label):controls}</div></fieldset>`;
    }
    function answers(editable) {
      const answers=[
        ['name','Walk name',state.name],
        ['time','Start time',times[state.time]],
        ['pack','Packing',packing.filter((_,i)=>state.pack[i]).join(', ')||'Nothing selected'],
        ['note','Trail note',state.note||'No note']
      ];
      return `<dl class="wm-review ${o.review?'wm-vertical':''}">${answers.map(([key,label,value])=>`<div><dt>${label}</dt>
        <dd>${esc(value)}</dd>${editable&&o.edit?button('edit-'+key,'Edit','wm-text',`aria-label="Edit ${label}"`):''}</div>`).join('')}</dl>`;
    }
    function planner() {
      const title=['Plan a walk','Check your plan','Walk planned'][o.step];
      const top=heading(title,routes[state.walk][0])+stepper();
      if(o.step===2)return top+`<p class="wm-receipt">✓ ${esc(state.name)} is ready in this demo.</p>
        ${o.success?answers(false):''}<p>Nothing was sent. The plan lasts only in this example.</p>
        <div class="wm-actions">${o.next?button('goto-browse','Browse walks','wm-fill'):''}${button('edit-name','Edit plan')}</div>`;
      if(o.step===1)return top+answers(true)+`<div class="wm-actions">${button('finish','Save plan','wm-fill')}
        ${!o.edit?button('edit-name','Edit answers'):''}</div>`;
      const err=Object.entries(state.errors);
      const short=state.screen==='notes';
      return top+`<form class="wm-plan" novalidate>
        ${err.length&&o.errorTop?`<div class="wm-errorbox" tabindex="-1" role="alert">
          <strong>Check your answers</strong>
          ${err.map(([key,msg])=>button('error-'+key,msg,'wm-text')).join('')}</div>`:''}
        ${short?noteField():''}
        ${nameField()}
        ${state.screen==='invalid'?noteField():''}
        ${groupFields(false)}${groupFields(true)}
        ${!short&&state.screen!=='invalid'?noteField():''}
        <div class="wm-actions"><button type="submit" class="wm-fill">Review plan</button>${button('open-'+state.walk,'View walk','wm-text')}</div>
      </form>`;
    }
    function notice() {
      const titles=['Collection updated','Refresh interrupted','Refresh complete'];
      const messages=['Two routes have new notes.','Showing the last six walks. Try again to refresh the list.','All six walks are up to date.'];
      return `<div class="wm-alert wm-alert-${o.noticeTone} ${state.notice===1?'wm-warning':''}">
        <strong>${titles[state.notice]}</strong><p>${messages[state.notice]}</p>
        ${state.notice===1?button('retry','Retry','wm-fill'):''}
        ${o.dismiss?button('dismiss','Dismiss','wm-text'):''}
      </div>`;
    }
    function loading() {
      const done=state.percent>=100;
      const intro=`<div class="wm-results">
        <strong>${done?'6 walks':o.wait===2?'Loading '+state.percent+'%':'Loading walks…'}</strong>
        ${button('replay','Replay · '+o.duration+' s','wm-fill')}
        ${!done?button('skip','Finish now','wm-text'):''}</div>`;
      const skeleton=`<ul class="wm-items" aria-hidden="true">${Array.from({length:6},()=>`<li class="wm-skeleton">
        <div style="height:${o.height}px"></div><i></i><i></i></li>`).join('')}</ul>`;
      const bar=`<progress max="100" value="${state.percent}" aria-label="Walk loading progress"></progress>`;
      return heading('Find a walk','Trail collection')+intro+(done?
        `<ul class="wm-items">${routes.map((_,i)=>card(i)).join('')}</ul>`:
        o.wait===1?skeleton:o.wait===2?bar:'<p>Preparing your collection.</p>');
    }
    function scenario() {
      switch(state.screen) {
        case 'detail':case 'reading':return detail();
        case 'focus':return focusSample();
        case 'contrast':case 'boundary':return contrast();
        case 'review':case 'success':case 'invalid':case 'notes':case 'plan':return planner();
        case 'loading':return loading();
        default:return browse();
      }
    }
    function focus(selector) {
      const target=find(selector);
      if(!target)return;
      target.focus({preventScroll:true});
      const box=find('.wm');
      const b=box.getBoundingClientRect(),t=target.getBoundingClientRect();
      if(t.top<b.top+10||t.bottom>b.bottom-10)box.scrollTop+=t.top-b.top-18;
    }
    function render(top=false,selector=null) {
      const old=find('.wm');
      const scroll=top?0:old?.scrollTop||0;
      const vars={
        accent:accents[o.tone],paper:papers[o.paper],gap:o.gap+'px',pad:o.pad+'px',inset:o.inset+'px',cell:o.cell+'px',
        heading:o.heading+'px',titleWidth:o.titleWidth+'ch',weight:o.weight?700:400,
        face:['Georgia,serif','system-ui,sans-serif','monospace'][o.face],wrap:o.titleWrap?'balance':'wrap',
        body:o.body+'px',leading:o.leading/100,measure:o.measure+'ch',para:o.para+'px',
        tracking:o.tracking+'px',wordSpace:o.wordSpace+'px',align:['left','center','right'][o.alignment],
        radius:o.radius+'px',outline:o.outline+'px',shadow:o.shadow+'px',hit:o.hit+'px',icon:o.iconSize+'px',
        buttons:o.actionsGap+'px',crop:['cover','contain','fill'][o.crop],anchor:o.anchor+'%',thumb:o.thumb+'px',
        ring:o.ring+'px',offset:o.offset+'px',ringTone:['#1542ad','#202220','#af4303'][o.ringTone],
        line:o.line+'px',stroke:`rgb(${o.stroke} ${o.stroke} ${o.stroke})`,fieldGap:o.fieldGap+'px'
      };
      const styles=Object.entries(vars).map(([k,v])=>'--wm-'+k+':'+v).join(';');
      const pane=find('.wm-pane');
      pane.innerHTML=`<div class="wm" tabindex="0" role="region" aria-label="Waymark, interactive example" style="width:${o.width}%;${styles}">
        ${mast()}<div class="wm-content">${scenario()}</div></div>`;
      find('.wm').scrollTop=scroll;
      if(selector)focus(selector);
    }
    function announce(text){find('.wm-live').textContent=text}
    function navigate(screen,selector='.wm-title') {
      cancel();
      state.screen=screen;state.menu=false;state.feedback=null;
      render(true,selector);
    }
    function updateList(selector) {
      state.page=0;
      render(false,selector);
      const n=results().length;
      announce(n===1?'1 walk':n+' walks');
    }
    function saveAction(i) {
      const on=!state.saved.has(i);
      if(on)state.saved.add(i);else state.saved.delete(i);
      state.feedback={i,on};
      render();
      const sel=`[data-wm="save-${i}"]`;
      focus(find(sel)?sel:find('[data-wm="undo"]')?'[data-wm="undo"]':'.wm-title');
      announce(routes[i][0]+(on?' saved':' removed'));
    }
    function edit(key) {
      o.step=0;
      state.screen='plan';
      render(true,`[data-key="${key}"]`);
    }
    function replay() {
      cancel();
      const t=performance.now(),duration=1000*o.duration;
      state.percent=0;
      render(false,'[data-wm="replay"]');
      timer=setInterval(()=>{
        state.percent=Math.min(100,Math.floor(100*(performance.now()-t)/duration));
        const active=document.activeElement?.dataset?.wm;
        if(state.percent===100) {
          cancel();render(false,active==='replay'||active==='skip'?'[data-wm="replay"]':null);
          announce('Six walks loaded');
        }else if(o.wait===2){
          find('progress').value=state.percent;
          find('.wm-results strong').textContent='Loading '+state.percent+'%';
        }
      },50);
    }

    function clearQuery() {
      state.query=state.input='';
      o.level=0;
      state.page=0;
    }
    function click(event) {
      const btn=event.target.closest('button[data-wm]');
      if(!btn){
        // The illustration and the labeled route button share one keyboard stop.
        if(event.target.closest('.wm-picture,.wm-thumb'))event.target.closest('.wm-card').querySelector('.wm-name').click();
        return;
      }
      const key=btn.dataset.wm;
      const [action,arg]=key.split('-'),n=Number(arg);
      const again=`[data-wm="${key}"]`;
      switch(action){
        case 'menu':state.menu=!state.menu;render(false,again);break;
        case 'goto':
          if(arg==='browse'){
            clearQuery();navigate('find');
          }else if(arg==='plan'){
            state.walk=state.plannedWalk;
            if(state.screen!=='plan'&&o.step!==2)o.step=0;
            navigate('plan');
          }else navigate('saved');
          break;
        case 'open':
          if(['browse','saved','find','loading','notice'].includes(state.screen)){
            state.origin=state.screen;
            state.scroll=find('.wm').scrollTop;
          }
          state.walk=n;
          navigate('detail');break;
        case 'back':{
          navigate(state.origin,null);
          find('.wm').scrollTop=state.scroll;
          const previous=`[data-wm="open-${state.walk}"]`;
          focus(find(previous)?previous:'.wm-title');
          break;
        }
        case 'region':
          clearQuery();o.scope=1;state.query=state.input=routes[state.walk][1];navigate('find');break;
        case 'plan':
          if(state.walk!==state.plannedWalk){
            state.plannedWalk=state.walk;state.name=routes[state.walk][0]+' outing';state.errors={};
          }
          o.step=0;navigate('plan');break;
        case 'save':saveAction(n);break;
        case 'undo':{
          const {i,on}=state.feedback;
          if(on)state.saved.delete(i);else state.saved.add(i);
          state.feedback=null;
          render();
          const selector=`[data-wm="save-${i}"]`;
          focus(find(selector)?selector:'.wm-title');announce('Bookmark change undone');break;
        }
        case 'closeFeedback':
          state.feedback=null;render(false,'.wm-title');break;
        case 'level':o.level=n;updateList(again);break;
        case 'layout':o.layout=n;render(false,again);break;
        case 'sort':o.sort=n;updateList(again);break;
        case 'clear':clearQuery();updateList('[data-key="search"]');break;
        case 'recover':
          clearQuery();
          if(o.recover===2)state.input=state.query='Pine';
          if(o.recover===1)navigate('browse');else updateList('[data-key="search"]');
          break;
        case 'page':state.page=n;render(true,'.wm-title');announce('Page '+(n+1));break;
        case 'more':{
          const first=results()[(state.page+1)*o.pageSize];
          state.page++;render(false,`[data-wm="open-${first}"]`);break;
        }
        case 'accordion':{
          if(state.open.has(n))state.open.delete(n);
          else {if(o.exclusive)state.open.clear();state.open.add(n)}
          render(false,again);break;
        }
        case 'tab':state.chapter=n;render(false,again);break;
        case 'error':focus(`[data-key="${arg}"]`);break;
        case 'edit':edit(arg);break;
        case 'finish':o.step=2;navigate('success');break;
        case 'dismiss':state.notice=null;render(false,'.wm-title');break;
        case 'retry':state.notice=2;render(false,'.wm-title');announce('Refresh complete');break;
        case 'replay':replay();break;
        case 'skip':cancel();state.percent=100;render(false,'[data-wm="replay"]');announce('Six walks loaded');break;
      }
    }
    function keydown(event) {
      if(event.key==='Escape'&&state.menu){
        state.menu=false;event.stopPropagation();render(false,'[data-wm="menu"]');return;
      }
      if(event.target.getAttribute('role')!=='tab')return;
      const index={ArrowLeft:(state.chapter+2)%3,ArrowRight:(state.chapter+1)%3,Home:0,End:2}[event.key];
      if(index===undefined)return;
      event.preventDefault();state.chapter=index;render(false,`[data-wm="tab-${index}"]`);
    }
    function input(event) {
      const field=event.target,key=field.dataset.key,value=field.value;
      if(key==='search'){
        state.input=value;
        if(!o.searchMode&&!event.isComposing){
          const pos=field.selectionStart;
          state.query=value;updateList('[data-key="search"]');
          find('[data-key="search"]').setSelectionRange(pos,pos);
        }
      } else if(key==='name')state.name=value;
      else if(key==='note'){
        state.note=value;find('[data-count]').textContent=countText();
      }else if(key==='time')state.time=Number(value);
      else if(key==='pack')state.pack[Number(value)]=field.checked;
    }
    function change(event) {
      const key=event.target.dataset.key;
      if(key==='sort'||key==='level'){
        o[key]=Number(event.target.value);
        updateList(`[data-key="${key}"]`);
      }
    }
    function submit(event) {
      event.preventDefault();
      if(event.target.classList.contains('wm-search')){
        state.query=state.input;updateList('[data-key="search"]');
      }else{
        state.errors=validate();
        const errors=Object.keys(state.errors);
        if(errors.length)render(true,o.errorTop?'.wm-errorbox':`[data-key="${errors[0]}"]`);
        else {o.step=1;navigate('review')}
      }
    }

    root.innerHTML='<div class="wm-pane"></div><div class="wm-live" role="status" aria-atomic="true"></div>';
    const listeners={click,input,change,submit,keydown};
    for(const [event,callback] of Object.entries(listeners))root.addEventListener(event,callback);
    set(initial,initialValues);
    return {
      set, draw(){}, reset:start,
      dispose(){
        cancel();
        for(const [event,callback] of Object.entries(listeners))root.removeEventListener(event,callback);
        root.replaceChildren();
      }
    };
  }
  window.guide={
    title:'UI & UX design',noun:'patterns',
    intro:'Use Waymark, a fictional walk finder. Open a route, save it, or build a sample plan. Scroll inside the preview for more. Restart restores the sample. All entries stay in this example and disappear on restart or topic change.',
    description:'A working trail browser with six illustrated walks, bookmarks and a local plan form.',
    sources,items,mount,mountain,
    pairs:[
      ['cards','list','Cards or a compact list?','Compare how much each walk tells you with how many titles fit.'],
      ['list','table','Find the shortest walk','Move the divider across the numbers. Which view lets you compare the same property across walks?'],
      ['tabs','accordion','Tabs or accordion?','Try opening several sections on the right. Tabs show one at a time.'],
      ['errors','summary-errors','Where is the error?','Compare what happens after an invalid submission. Use the summary to jump to a field.'],
      ['review','confirmation','Review or receipt?','Look at the actions. One screen asks for a decision, the other confirms the outcome.'],
      ['loading','progress','Wait or track progress?','Compare a placeholder with an explicit fraction of known work.'],
      ['no-results','empty','Two kinds of empty','An empty query result needs different guidance from an empty collection.']
    ]
  };
})();

