// Real stylesheets scoped independently to Before and After by the storefront.
(() => {
  const {study,css,mdn,art}=window.guide.shop;
  const sel=(title,key)=>mdn(title,'CSS/Reference/Selectors/%3A'+key);
  const vars=mdn('Custom properties','CSS/Guides/Cascading_variables/Using_custom_properties');
  const paint=['#14574c','#893821','#584083'];
  const name=['Pine','Clay','Indigo'];
  const option='Accent/'+name.join(',');
  const pot=`<div class="tile">${art()}<div><div class="sample-title">SMALL BATCH</div><h3>Iron slip</h3><span class="reserve">Reserve</span></div></div>`;
  const style=`& .tile{display:grid;grid-template-columns:32% minmax(0,1fr);align-items:center;gap:14px;padding:14px;background:#efe2ca;border-radius:6px}
    & .tile svg{width:128px}
    & .tile h3{margin-bottom:12px}
    & .tile .reserve{display:inline-block;font:600 16px/1.3 system-ui;border-radius:4px;padding:8px 14px}`;
  const parent=['.tile:has(input:checked)','.tile:has(+ .tile input:checked)','.tile:has(~ .tile input:checked)'];
  study({
    group:'Related elements',question:'How can checking one box also style its parent or an earlier card?',start:'has-parent',
    controls:['Start selected/First,Second,Third,Fourth',option],defaults:[2,0],
    links:[sel('Relational selectors','has'),sel('Checked state','checked'),mdn('Following siblings','CSS/Reference/Selectors/Subsequent-sibling_combinator')],
    heading:'The relative selector starts at the element being styled',
    evidence:'The browser evaluates each card as a possible match. A descendant query looks inside it. A plus sign checks the very next sibling. A tilde can reach any later sibling with the same parent. The browser updates the matches when the checked radio changes. The native control remains visible even when the decorative rule is unavailable.',
    experiment:'Use the arrow keys to move the radio dot. Compare the outlined cards. With card 3 selected, the three rules should mark card 3, card 2, or cards 1 and 2.',
    rows:[
      ['has-parent','Style the parent','A card can respond to a checked control inside it. The input state drives both the dot and the surrounding accent.','An overly broad descendant test can pick up unrelated controls deeper in the card.','Use arrows to move the radio and its colored frame.','Style the card containing a checked native control with a scoped has selector. Preserve a visible input. Verify the parent updates under keyboard and pointer input.'],
      ['has-next','Previous sibling','The browser can style a card whose immediate next sibling contains the checked radio.','An intervening element changes which sibling is next. The first card has no predecessor.','The frame should precede the selected radio by one position.','Style the item immediately before a selected step. Preserve DOM order. Test the first step, an inserted separator and a selection change.'],
      ['has-following','All earlier siblings','A card matches when any later sibling contains the checked choice. This can mark the steps before a current step.','Position alone cannot prove that a user completed those earlier steps.','Move to the final option and count the outlined cards.','Style earlier siblings relative to the selected step. Preserve the radio interaction. Verify the first and last choices and avoid inferring completion from position.']
    ],
    recipe:([m,,color])=>`${parent[m]} { outline: 3px solid ${paint[color]}; }`,
    page([m,checked,color],uid){
      return {
        html:`<div class="desk"><fieldset><legend class="sample-title">CHOOSE A GLAZE</legend>${['Pine','Clay','Mist','Ink'].map((n,i)=>`<label class="tile"><input type="radio" name="${uid}-color" ${i===checked?'checked':''}><b>${i+1}</b> · ${n}</label>`).join('')}</fieldset></div>`,
        css:`& fieldset{margin:0;padding:0;border:0;display:grid;gap:10px;min-width:0}
          & label.tile{padding:10px 12px;background:#efe2ca;border-radius:5px}
          & input{margin-inline-end:14px;accent-color:${paint[color]}}
          & ${parent[m]}{outline:3px solid ${paint[color]};--match:yes}`,
        unsupported:CSS.supports('selector(:has(input))')?'':'Your browser lacks relational selectors. The native radio group still works.',
        mount:({find,all,report})=>{
          const show=()=>{const cards=all('.tile'),matches=cards.filter(e=>getComputedStyle(e).getPropertyValue('--match').trim()==='yes');
            report('Selected '+find(':checked').nextElementSibling.textContent,'Outlined '+(matches.map(c=>c.querySelector('b').textContent).join(', ')||'none'))};
          all('input').forEach(input=>input.onchange=show);
          return show;
        }
      };
    }
  });
  const marked=['.row:nth-child(even)','.row:nth-child(even of :not([hidden]))','.row:nth-last-child(-n+2 of :not([hidden]))'];
  study({
    group:'Alternating list styles',question:'Why do adjacent rows get the same stripe after filtering?',start:'nth-visible',
    controls:['Hide row/Second,Third,Fourth,Fifth','Items/6 10'],defaults:[1,8],
    links:[sel('Matching positions in a subset','nth-child'),sel('Counting from the end','nth-last-child'),sel('Negating a selector','not')],
    heading:'Decide which siblings take part in the count',
    evidence:'A hidden element can keep its position in the DOM even without a rendered box. An of clause filters the siblings before numbering them. This sample filters the hidden attribute specifically. It cannot infer whether a row is concealed by other styles or clipped by its parent.',
    experiment:'Hide the third row. Compare the sequence around the gap, then add a row and inspect a count from the end. Use Show all to compare the same DOM without the hidden attribute.',
    rows:[
      ['nth-structural','DOM positions','A positional selector counts element siblings, including the row hidden by the filter.','The remaining visible rows may lose their alternating pattern.','Hide row 3 and look at the backgrounds of rows 2 and 4.','Stripe the list based on original DOM positions when that order matters. Preserve filtering. Compare the underlying positions and visible sequence.'],
      ['nth-visible','Filtered positions','The of clause selects the participating siblings first. Here only rows without the hidden attribute are counted.','This selector cannot detect every reason for invisibility. The filter must use the agreed state.','Hide row 3. Row 4 becomes the third visible item.','Count only rows without the hidden attribute when applying alternating stripes. Preserve original order. Test hiding several different rows and clearing the filter.'],
      ['nth-last','Count from the end','Starting at the last matching child selects a trailing group without knowing the total count.','Counting the wrong sibling set can include utility rows or footers.','Add one item and inspect which two visible rows are highlighted.','Mark the final two matching entries with nth-last-child. Keep auxiliary rows out of the count. Test short and filtered lists.']
    ],
    recipe:([m])=>`${marked[m]} { background: #d3e6dc; }`,
    page([m,skip,count]){
      return {
        html:`<div class="desk"><div class="sample-title">FIRING LOG</div><div class="log">${Array.from({length:count},(_,i)=>`<div class="row" ${i===skip+1?'hidden':''}><b>${i+1}</b><span>${['White slip','Terracotta','Sage','Sienna'][i%4]}</span></div>`).join('')}</div><button>Show all</button></div>`,
        css:`& .log{margin-bottom:12px}
          & .log .row{display:flex;gap:16px;align-items:center;padding:5px 12px;font-size:15px}
          & .row b{min-width:25px}
          & .log ${marked[m]}{background:#d3e6dc;--stripe:yes}`,
        unsupported:m&&!CSS.supports('selector(:nth-child(1 of div))')?'The browser does not support filtered sibling counting.':'',
        mount:({find,all,report})=>{
          const target=all('.row')[skip+1],btn=find('button');
          const show=()=>{const matched=all('.row:not([hidden])').filter(e=>getComputedStyle(e).getPropertyValue('--stripe').trim()==='yes');
            report('Rows in DOM '+count,'Visible '+(count-Number(target.hidden)),'Tinted '+(matched.map(e=>e.firstChild.textContent).join(', ')||'none'))};
          btn.onclick=()=>{target.hidden=!target.hidden;btn.textContent=target.hidden?'Show all':'Hide row '+(skip+2);show()};
          return show;
        }
      };
    }
  });
  const pseudo=[':where(.reserve, #special)',':is(.reserve, #special)','.reserve:not(#special)'];
  const competition=(m,tone,selector)=>{
    const rival=['span','.tile .reserve','span.reserve'][selector];
    return [[pseudo[m],paint[tone]],[rival,'#896225']];
  };
  study({
    group:'Specificity of selector lists',question:'Why does a selector with an unused ID still win?',start:'is-specificity',
    controls:[option,'Later selector/Type,Two classes,Type and class'],defaults:[2,1],
    links:[sel('Zero weight with where','where'),sel('Matches with is','is'),sel('Exclusion with not','not')],
    heading:'A selector list can carry the weight of an unused branch',
    evidence:'The special ID is deliberately absent. The functional pseudo-class is takes its most specific argument’s weight. Not also includes the weight of its argument. Where contributes no specificity. The later rule uses no ID. Both declarations share the same origin, layer and common sample scope.',
    experiment:'Use the two-class override. Switch from Where to Is without changing the branches and check the computed fill. Next try Not and locate the matching class outside the parentheses.',
    rows:[
      ['where-specificity','Where selector','Grouping conditions in where can match a precise target without adding to selector weight. Even a type selector can override it here.','A base style with no weight can be easier to override than intended.','Check which accent survives the later span rule.','Group the component’s low-priority defaults with where. Preserve the intended matching set. Inspect the computed fill when a simple theme rule follows.'],
      ['is-specificity','Is selector','The strongest argument gives the selector weight even if another branch is the one that matches this element.','Adding an ID to a convenience list can defeat ordinary class overrides.','No element uses the special ID. The earlier component rule still wins.','Audit selector lists using is. Keep their matches. Check how a high-weight argument affects theme overrides in another branch.'],
      ['not-specificity','Not selector','An exclusion condition can include ID weight even when that ID is absent. The matching outer class contributes as well.','Long exception lists can silently raise the cost of overriding a component.','Compare the exclusion with the later two-class selector.','Review negated selectors in the component. Preserve the excluded case. Verify both the matching set and the override weight with and without the ID exception.']
    ],
    recipe:v=>competition(...v).map(([selector,color])=>selector+' { --fill: '+color+'; }').join('\n'),
    page(v){
      return {
        html:'<div class="desk">'+pot+'<p class="shop-tip">Component · '+name[v[1]]+' · Later selector · '+competition(...v)[1][0]+'</p></div>',
        css:style+competition(...v).map(([selector,color])=>'& '+selector+'{--fill:'+color+'}').join('\n')+' & .tile .reserve{background:var(--fill);color:white}',
        mount:({find,report})=>()=>{const chosen=getComputedStyle(find('.reserve')).getPropertyValue('--fill').trim();report('Applied '+chosen,chosen==='#896225'?'Later rule wins':'Component wins')}
      };
    }
  });
  const states=['missing','valid','wrong type','typed'];
  const targets=['background-color','color','border-color'];
  const signature=(m,key,tone,backup,role)=>{
    const prop='--'+key;
    return [
      m===3?`@property ${prop} { syntax: "<color>"; inherits: false; initial-value: #584083; }`:'',
      m?`.reserve { ${prop}: ${m===1?paint[tone]:'14px'}; }`:'',
      `.reserve { ${targets[role]}: var(${prop}, ${paint[backup]}); }`
    ].filter(Boolean);
  };
  study({
    group:'Variable fallbacks',question:'Why did my CSS variable ignore its fallback color?',start:'invalid-variable',
    controls:['Provided value/Pine,Clay,Indigo','Fallback/Pine,Clay,Indigo','Where applied/Fill,Text,Border','Surface/Sand,Foam'],defaults:[0,1,0,0],
    inactive:([m])=>{
      const blocked={};
      if(m!==1)blocked[1]='Choose Defined variable to set a valid supplied color.';
      if(m!==0)blocked[2]='Choose Missing variable to test the fallback color.';
      return blocked;
    },
    links:[vars,mdn('Using var','CSS/Reference/Values/var'),mdn('Registering a custom property','CSS/Reference/At-rules/%40property')],
    heading:'A missing variable differs from a value with the wrong type',
    evidence:'When the unregistered custom property is absent, var can substitute the fallback. The token sequence 14px exists, but using it as a background color fails when the declaration is computed. A typed registration can reject the invalid value and supply its own initial color. The two dots show the chosen candidates even when they are unused.',
    experiment:'Set the fallback to Clay in Missing variable. Switch to a 14 px value. Compare the transparent fill with the registered property’s initial indigo. Change Where applied to Text and see which color the browser inherits.',
    rows:[
      ['var-fallback','Missing variable','A fallback in var supplies a replacement when the referenced custom property has no usable definition.','A defined value with the wrong type can pass substitution and fail later.','The label follows the fallback dot. Change that candidate alone.','Provide a color fallback for an absent custom property. Preserve explicit theme choices. Verify both an unset variable and a defined token of the wrong type.'],
      ['explicit-variable','Defined variable','A supplied custom value takes priority over the fallback. A theme can override a default without editing the component rule.','An inherited definition can make an expected fallback seem unreachable.','Change the supplied value. Compare its swatch with the fallback.','Read the component color from a defined variable. Preserve the fallback. Test which candidate is used locally and when a parent theme supplies the token.'],
      ['invalid-variable','Invalid after substitution','A value such as 14px can exist as an untyped variable. Substitution succeeds before the color property discovers the mismatch.','A var fallback does not validate the substituted result. A broken color can become transparent.','Look at the dashed edge of the swatch and the computed fill below.','Diagnose the invalid substituted color. Preserve correct theme values. Test a missing variable separately from a length supplied where a color is required.'],
      ['typed-variable','Registered property','A typed custom property can reject a length where a color is required. The initial color takes over in this example.','Registration has its own initial value and inheritance rules. Browsers without registration can behave differently.','Compare the applied indigo with the unused fallback color.','Register the token as a color with an explicit initial value. Preserve intentional inheritance behavior. Verify invalid input and a fallback path without registration.']
    ],
    recipe:([m,tone,b,role])=>signature(m,'fill',tone,b,role).join('\n'),
    page([m,tone,b,role,surface],uid){
      const prop=uid+'-ink';
      return {
        html:`<div class="desk"><div class="chips"><div><i style="background:${paint[tone]}"></i>Candidate · ${name[tone]}</div><div><i style="background:${paint[b]}"></i>Fallback · ${name[b]}</div></div><div class="fixture"><div class="sample-title">APPLIED ${targets[role].toUpperCase()}</div><div class="reserve">${role?'Clay 08':''}</div></div></div>`,
        css:`& .chips{display:flex;gap:10px 22px;flex-wrap:wrap;margin-bottom:16px;font-size:15px}
          & .chips i{display:inline-block;width:16px;height:16px;vertical-align:-2px;border-radius:50%;margin-right:7px}
          & .fixture{background:${surface?'#c5e1d8':'#efe2ca'};color:#322a26}
          & .reserve{height:74px;display:grid;place-items:center;font:700 26px/1.2 Georgia,serif;border-radius:5px;${role===2?'border:6px solid;':'outline:1px dashed #634b36;outline-offset:3px'} }`+
          signature(m,prop,tone,b,role).map(line=>(line.startsWith('@')?'':'& ')+line).join('\n'),
        unsupported:m===3&&!('registerProperty' in CSS)?'Registration may be unavailable. Inspect the computed fill below.':'',
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.reserve'));report('Input '+states[m],'Custom value '+(cs.getPropertyValue('--'+prop).trim()||'unset'),'Applied '+cs.getPropertyValue(targets[role]))}
      };
    }
  });

  const keywords=['inherit','initial','unset','revert'];
  const kw=n=>mdn('The '+n+' keyword','CSS/Reference/Values/'+n);
  study({
    group:'Resetting a style',question:'What is the difference between inherit, initial, unset and revert?',start:'unset-style',
    controls:['Parent ink/Pine,Clay,Indigo','Parent padding/4 32 2/ px'],defaults:[0,14],
    links:keywords.map(kw),
    heading:'Try one inherited property and one that stays local',
    evidence:'Ordinary text color inherits by default. Padding does not. Each keyword applies to both in the cream box. The sample also resets a strong element’s font weight, where browser styles often supply bold text. Revert rolls the current origin back and can expose a user or browser rule. No fixed browser font weight is assumed.',
    experiment:'Move the parent padding from 4 to 32. Inspect the cream panel’s own padding in each mode. Compare its text color with the parent, then check whether the word Reserved uses a browser-supplied weight.',
    rows:[
      ['force-inheritance','Inherit','The child takes a computed value from its parent, even for a property such as padding that usually stays local.','Inherited lengths can duplicate spacing at every nested level.','The cream panel’s padding follows the outer padding.','Use inherit on a property that must follow the direct parent. Preserve the surrounding component. Inspect computed spacing through two nested levels.'],
      ['initial-style','Initial value','Initial uses the property’s defined starting value. This can discard an inherited text color.','A property’s initial value need not match a browser stylesheet rule for a particular element.','Compare the child color with its parent and check the strong word.','Reset the chosen property to its initial value. Preserve unrelated declarations. Compare a semantic text element against its unstyled browser appearance.'],
      ['unset-style','Unset','Unset inherits by default for text color, while padding returns to its initial zero value.','A shorthand reset can have different effects across its component properties.','The child follows the parent ink but loses its own padding.','Use unset only for the properties that should return to normal inheritance behavior. Keep the parent styles. Check one inherited and one noninherited value.'],
      ['revert-style','Revert origin','Revert can expose an earlier user or browser style, such as a browser’s weight for strong text.','User styles and element defaults can differ across environments.','Compare Reserved with Initial value and read the measured weight.','Revert the author rule that hides a semantic default. Preserve user preferences. Verify the computed weight and padding with and without a custom stylesheet.']
    ],
    recipe:([m])=>`.child { color: ${keywords[m]}; padding: ${keywords[m]}; }
.child strong { font-weight: ${keywords[m]}; }`,
    page([m,tone,d]){
      const reset=keywords[m];
      return {
        html:`<div class="desk"><div class="outer">Parent<div class="child"><strong>Reserved</strong> · No. 8</div></div></div>`,
        css:`& .outer{background:#e8c597;color:${paint[tone]};padding:${d}px;font-weight:400}
          & .child{padding:10px;color:#672b12;background:#fffaf0;margin-top:8px;outline:1px dashed #7b6546}
          & .child strong{font-weight:300}
          & .child{color:${reset};padding:${reset}}
          & .child strong{font-weight:${reset}}`,
        mount:({find,report})=>()=>{const child=getComputedStyle(find('.child'));report('Inner padding '+child.paddingTop,'Text '+child.color,'Weight '+getComputedStyle(find('.child strong')).fontWeight)}
      };
    }
  });
  const ink=['#14574c','currentColor','inherit'];
  study({
    group:'Icon color',question:'Why does the text change color while its icon stays the same?',start:'current-color',
    controls:['Parent ink/Pine,Clay,Indigo','Label ink/Indigo,Pine,Clay'],defaults:[1,0],
    links:[mdn('Current color','CSS/Reference/Values/color_value'),css('The color property','color'),kw('inherit')],
    heading:'A property can follow a local color or an inherited value',
    evidence:'The outer box declares a border color. Its child overrides text color. An explicit color keeps the inner border constant, currentColor resolves to the child’s own text color, and inherit takes the parent’s computed border color. The small arrow uses that same border property for its two strokes.',
    experiment:'Compare the arrow and inner edge with the label text. Change the parent ink while keeping the label fixed. Then change only the label and watch which edges follow.',
    rows:[
      ['fixed-ink','Fixed ink','A direct color value leaves the border and arrow independent of the current text color.','A separate hard-coded color can become illegible after a theme change.','Change both inks. The inner edge stays pine.','Keep an independently meaningful icon color fixed. Preserve the label’s separate text treatment. Verify visibility and contrast in each supported theme.'],
      ['current-color','Current color','The currentColor keyword lets a border or stroke use the text color on the same element.','A status mark may need a different color or a second visible cue to keep its meaning.','The text, arrow and inner border change together.','Use currentColor on the icon and border when they share the label’s role. Preserve its shape. Check hover, focus and contrasting theme states.'],
      ['inherit-border','Inherited border color','Inheriting border color takes the parent’s computed border value, even when the child changes its own text.','A parent component may change the inherited edge without intending to change this icon.','The arrow follows the outer line independently of label ink.','Inherit the border color from the parent role. Keep label ink independent. Inspect the inherited color after a parent theme change.']
    ],
    recipe:([m])=>`.label { border-color: ${ink[m]}; }
.label i { border-color: inherit; }`,
    page([m,p,c]){
      return {
        html:`<div class="desk"><div class="wrap">Studio catalog<div class="inside">Open shelf<i aria-hidden="true"></i></div></div></div>`,
        css:`& .wrap{padding:18px;border:3px solid ${paint[p]};color:${paint[p]};font-weight:650}
          & .inside{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 20px;margin-top:10px;border:2px solid;border-color:${ink[m]};color:${paint[(c+2)%3]};border-radius:8px}
          & .inside i{height:13px;width:13px;border-style:solid;border-width:2px 2px 0 0;border-color:inherit;transform:rotate(45deg)}`,
        mount:({find,report})=>()=>{const cs=getComputedStyle(find('.inside'));report('Label '+cs.color,'Arrow '+getComputedStyle(find('i')).borderRightColor)}
      };
    }
  });
})();
