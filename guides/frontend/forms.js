// Forms are local fixtures. Use native FormData and ValidityState, with no transport.
(() => {
  const {study,mdn}=window.guide.shop;
  const attr=(name)=>mdn('The '+name+' attribute','HTML/Reference/Attributes/'+name);
  const api=(name,path)=>mdn(name,'API/'+path);
  const formData=api('Form entries','FormData/FormData');
  const controls=`& form{margin:0;display:grid;gap:14px}
    & fieldset{border:0;padding:0;min-width:0;margin:0}
    & legend{margin:0 0 12px;font:700 14px/1.35 system-ui;color:#15574e}
    & .fields{display:flex;flex-wrap:wrap;gap:12px}
    & .fields>*{min-width:0;flex:1 1 124px}
    & .entry{display:block;width:100%;margin-top:5px;border:1px solid #977b61;border-radius:4px;padding:8px 10px;background:white;min-height:44px}
    & label{font-size:15px;font-weight:600}
    & .actions{display:flex;gap:8px;flex-wrap:wrap}
    & .result{padding:10px 12px;min-height:42px;font-size:15px;background:#d7e7dc;color:#133f35;border-radius:4px;overflow-wrap:anywhere}
    & .result[data-error="true"]{background:#ffdfc5;color:#783110}
    & .hint{font:14px/1.4 system-ui;color:#524731}
    & .choices{display:grid;gap:8px}
    & .choices label{background:#f3e7d4;padding:9px 10px;border-radius:5px;display:flex;align-items:center;gap:10px}
    & .choices input{accent-color:var(--green)}
    & .choices label:has(:checked){background:#d7e7dc}
    & .choices select{font-size:16px;border:1px solid #83674c;max-width:100%;padding:5px 8px;border-radius:4px;background:white}`;
  const result='<div class="result" role="status" aria-atomic="true"></div>';
  const safe=(form)=>{form.onsubmit=e=>e.preventDefault()};
  const data=(form,button)=>[...new FormData(form,button)].map(([k,v])=>k+'='+v).join(' · ')||'No entries';
  const display=(box,value,error=false)=>{if(box.textContent!==value)box.textContent=value;box.dataset.error=String(error)};
  const holder=['',' readonly',' disabled',' inert'];
  const modes=['Editable','Read only','Disabled','Inert'];
  const glaze=['Pine','Clay','Mist'];
  study({
    group:'Field participation',question:'Why did a disabled field disappear from my form data?',start:'disabled-field',
    controls:['Glaze/Pine,Clay,Mist','Name attribute/Present,Missing'],defaults:[0,0],
    links:[attr('disabled'),attr('readonly'),mdn('Inert subtrees','HTML/Reference/Global_attributes/inert'),formData],
    heading:'Focus, editing and submission are separate capabilities',
    evidence:'These are text inputs. Readonly still permits focus. Disabled excludes a control from the form entries. Inert suppresses interaction and removes the subtree from the accessibility tree, but does not itself disable the input for form submission. An unnamed input adds no name and value pair in any mode. The local readout comes from FormData.',
    experiment:'Press Tab from the first input. Compare where focus lands and whether you can edit the second input. Inspect the entries below. Remove the name and compare a read-only input with a disabled one again.',
    rows:[
      ['editable-field','Editable field','An enabled named text control normally accepts edits, takes focus and contributes its current value.','An absent name leaves the value out even when the input still looks editable.','Replace the glaze and inspect the submitted pair. Remove its name.','Give the editable field a stable name and associated label. Preserve its initial value. Verify typing, Tab order and the actual FormData entries.'],
      ['readonly-field','Read-only field','A read-only text input can receive focus and keep its submitted value while blocking edits.','Readonly is unavailable for many other control types. It provides no guarantee about what a client sends.','Try selecting the glaze text, then typing over it. Inspect the entries.','Keep the reference value selectable and included using a named read-only text control. Preserve the label and verify keyboard behavior and form entries.'],
      ['disabled-field','Disabled field','A disabled input is omitted from the form data and normally skipped by keyboard focus.','A visible default can look like it will be submitted when the browser actually omits it.','Glaze disappears from the entry list. Tab skips it as well.','Disable an irrelevant field. Preserve its visible explanation. Verify focus traversal and confirm that the receiving logic handles a missing value.'],
      ['inert-field','Inert field','Inert blocks interaction with the control while leaving the underlying form entry intact.','The field is also removed from the accessibility tree. Inert alone is unsuitable for excluding data from submission.','Tab skips the glaze, but the pair remains when the name is present.','Temporarily make an unavailable subtree inert. Keep required instructions outside. Check focus, assistive access, restored interaction and whether the form still includes its fields.']
    ],
    lang:'html',recipe:([m,g,n])=>`<input type="text"${n?'':' name="glaze"'} value="${glaze[g]}"${holder[m]}>`,
    page([m,g,n]){
      return {
        html:`<div class="desk"><div class="sample-title">LOCAL ORDER · ${modes[m].toUpperCase()}</div><form autocomplete="off">
          <div class="fields"><label>Batch<input class="entry" type="text" name="batch" value="L08"></label>
          <label>Glaze<input class="entry target" type="text" ${n?'':'name="glaze"'} value="${glaze[g]}"${holder[m]}></label></div>
          <div class="actions"><button type="button">Read form entries</button></div>${result}</form></div>`,
        css:controls+`& .target:is(:disabled,[inert]){color:#4b544d;background:#e6e2d9}
          & .target[readonly]{border-style:dashed}`,
        unsupported:m===3&&!('inert' in HTMLElement.prototype)?'This browser lacks inert support. The field may remain editable.':'',
        mount:({find,report})=>{
          const form=find('form'),target=find('.target'),out=find('.result');
          safe(form);
          const show=()=>{display(out,data(form));report(modes[m],target.name?'Named control':'No name','In data · '+(new FormData(form).has('glaze')?'yes':'no'))};
          form.oninput=show;find('button').onclick=show;return show
        }
      };
    }
  });
  const choiceAttrs=['checkbox','radio','multiple'];
  const choiceInputs=(m,start,count)=>{
    const selected=i=>m===1?i===start:i>=start;
    const values=glaze.concat('Cream','Ink').slice(0,count);
    if(m===2)return '<select name="glaze" multiple aria-label="Glazes" size="'+count+'">'+values.map((name,i)=>`<option${selected(i)?' selected':''}>${name}</option>`).join('')+'</select>';
    return values.map((name,i)=>`<label><input type="${choiceAttrs[m]}" name="glaze" value="${name}"${selected(i)?' checked':''}>${name}</label>`).join('');
  };
  study({
    group:'Repeated form values',question:'Why do I only get one of the checked options?',start:'repeated-checkbox',
    controls:['First selected/First,Second,Third','Choices/3 5'],defaults:[1,4],
    links:[formData,api('All entries for one name','FormData/getAll'),mdn('Checkbox submission','HTML/Reference/Elements/input/checkbox'),mdn('Radio groups','HTML/Reference/Elements/input/radio'),mdn('Multiple selection','HTML/Reference/Elements/select')],
    heading:'One name can produce several entries',
    evidence:'For this named control set, an unchecked checkbox contributes no pair. Multiple checked boxes can repeat the name, as can selected options in a multiple select. A radio group shares one choice. FormData.get reads the first entry while getAll returns an array. A plain object conversion can discard duplicates.',
    experiment:'Compare the first value with the complete list. Uncheck everything in the checkbox version. In the radio version move with the arrow keys. Use the platform’s multi-selection gesture in the list.',
    rows:[
      ['repeated-checkbox','Repeated checkboxes','Separate checked controls can each add a value under the same name. The first entry alone loses information.','An entirely unchecked group can be absent, rather than present as an empty string.','Watch the difference between get and getAll as choices change.','Use named checkboxes for independent choices. Keep all selected values through serialization. Verify no choices, one choice and several choices with getAll.'],
      ['radio-entry','One radio entry','Radios with the same grouping conditions represent one choice. Changing it replaces the previous selection in the form entries.','Accidentally sharing a radio name across separate questions can make them clear each other.','Move with the arrow keys. The data has at most one glaze value.','Collect one value through a labeled radio group. Preserve distinct groups with different names. Verify the selected value and keyboard operation.'],
      ['multiple-select','Multiple select','One list control can contribute several selected option values. The same field name is repeated for each one.','Selecting nonadjacent items can be difficult to discover and platform gestures vary.','Select several adjacent options and compare the number of entries.','Use a multiple select for a compact list when appropriate. Keep clear instructions and serialize every choice. Test keyboard and touch selection on the target platforms.']
    ],
    lang:'html',recipe:([m,start,count])=>choiceInputs(m,start,count).replaceAll('><label','>\n<label').replaceAll('><option','>\n<option'),
    page([m,start,n]){
      return {
        html:`<div class="desk"><form autocomplete="off"><fieldset><legend>Glaze selection</legend><div class="choices">${choiceInputs(m,start,n)}</div></fieldset>${result}</form></div>`,
        css:controls,
        mount:({find,report})=>{
          const form=find('form'),out=find('.result');safe(form);
          const show=()=>{const entries=new FormData(form),all=entries.getAll('glaze');display(out,'get → '+(entries.get('glaze')??'null')+' · getAll → ['+all.join(', ')+']');report(all.length+' selected','Field name · glaze')};
          form.onchange=show;return show
        }
      };
    }
  });
  const constraints=mdn('Browser validation','HTML/Guides/Constraint_validation');
  const validity=api('ValidityState flags','ValidityState');
  const numberModes=['min','max','step'];
  const numberRule=(m,b)=>m===2?`min="${b}" step="3"`:`${numberModes[m]}="${b}"`;
  function diagnose(input){
    const flags=['valueMissing','badInput','rangeUnderflow','rangeOverflow','stepMismatch','patternMismatch','tooShort','tooLong','typeMismatch','customError'];
    return flags.filter(k=>input.validity[k]).join(' + ')||'valid';
  }
  study({
    group:'Number constraints',question:'Why is a whole number rejected by my quantity field?',start:'step-base',
    controls:['Boundary/1 8','Starting count/0 18'],defaults:[4,6],
    links:[validity,attr('step'),attr('min'),attr('max'),constraints],
    heading:'The first valid step depends on the base',
    evidence:'The browser reports different reasons for crossing a minimum, crossing a maximum and missing a step. Here a specified minimum supplies the step base. With min 4 and step 3 the sequence starts at 4, 7, 10. Type numbers directly to inspect invalid states that a spinner might skip. These client-side hints do not enforce server rules.',
    experiment:'Use a boundary of 4 and count of 6. Switch the rule and read the validity flag. Try 3, 4 and 7. A value can violate more than one condition at the same time.',
    rows:[
      ['numeric-min','Minimum value','The browser marks numbers below the lower bound as underflow. The boundary itself can pass.','A minimum alone leaves the upper end unbounded. Empty fields need a separate required rule.','Enter one less than the boundary and then the boundary itself.','Set a minimum on the quantity input. Keep the correct step. Verify the lower neighbor, exact bound and blank field with the native validity flags.'],
      ['numeric-max','Maximum value','An upper limit marks larger values as overflow while allowing the boundary.','A limit on the numeric value is independent of the number of typed digits.','Type a two-digit number larger than the boundary and inspect rangeOverflow.','Set an upper bound without truncating typed digits. Preserve valid input. Check the exact maximum and the next step above it.'],
      ['step-base','Step base','A step of three permits whole increments from the specified minimum. A perfectly ordinary integer can fall between those stops.','Assuming every step sequence begins at zero gives the wrong accepted values for an offset minimum.','Keep count 6 and move the boundary from 4 to 3. The flag changes.','Define the quantity increment and its base together. Preserve manual typing and keyboard arrows. Verify values on, below and between valid stops.']
    ],
    lang:'html',recipe:([m,b])=>`<input type="number" required ${numberRule(m,b)}>`,
    page([m,b,n],uid){
      return {
        html:`<div class="desk"><form autocomplete="off"><label>Sample quantity<input class="entry" aria-describedby="${uid}-range" type="number" name="count" required value="${n}" ${numberRule(m,b)}></label>
          <p class="hint" id="${uid}-range">${m===2?'Starting at '+b+', increase by three.':m?'At most '+b+' whole items.':'At least '+b+' whole items.'}</p>
          <div class="actions"><button type="button">−1</button><button type="button">+1</button></div>${result}</form></div>`,
        css:controls,
        mount:({find,all,report})=>{
          const form=find('form'),input=find('input'),out=find('.result');safe(form);
          const show=()=>{const state=diagnose(input);display(out,'Browser flag · '+state,!input.validity.valid);report('Value '+(input.value||'blank'),'Boundary '+b,'Step '+(input.step||1))};
          all('button').forEach((btn,i)=>btn.onclick=()=>{input.value=String(Number(input.value)+(i?1:-1));show()});
          input.oninput=show;return show
        }
      };
    }
  });
  const textRules=['required','pattern="[A-Z]{2}[0-9]{2}"','required'];
  const catalog=['','AB','AB08','ZZ09'];
  study({
    group:'Code validation',question:'Why does a field still report an error after its value is fixed?',start:'custom-validity',
    controls:['Initial code/Blank,AB,AB08,ZZ09','Show hint/Brief,Example'],defaults:[1,1],
    links:[constraints,validity,attr('pattern'),api('Setting and clearing a message','HTMLInputElement/setCustomValidity')],
    heading:'Read the exact condition that failed',
    evidence:'Required checks for a missing value. A pattern checks the whole nonempty value and by itself permits an empty field. A custom message blocks validation for as long as it remains set. This example recomputes it after edits and clears it with an empty string when the rule passes. AB08 and ZZ09 are illustrative inventory entries.',
    experiment:'Try blank, AB, AB08 and AB09. Compare pattern validity with the local inventory check. After a custom error, type AB08 and check that the customError flag clears.',
    rows:[
      ['required-value','Required value','A required text input reports a missing value when empty. A nonempty string can pass without matching any business rule.','A string of spaces can satisfy a simple required text field.','Remove the code and then type one space. Check valueMissing.','Require a nonempty code without assuming format validity. Preserve the label and hint. Test blank, whitespace and a valid code separately.'],
      ['pattern-match','Whole-value pattern','The browser checks every character of a nonempty value against the pattern. Extra characters can invalidate an otherwise correct code.','A pattern alone leaves blank input valid. It also cannot tell whether a matching code exists.','Try AB08, XAB08 and blank in that order.','Add the full code pattern with a readable example. Keep the intended optional status. Test blank, extra characters, lowercase and a correct code.'],
      ['custom-validity','Custom validity','A custom validation message holds the field in an error state until the message is emptied. Rechecking on edit lets a correction succeed.','Leaving a stale message set can reject a valid value. The small inventory here is local and illustrative.','Try AB09 and correct it to AB08. The customError flag should clear.','Validate a custom rule and clear its message whenever the input satisfies it. Preserve native required checks. Test an error, a correction and a later invalid edit.']
    ],
    lang:'html',recipe:([m])=>m===2?'<input id="code" required>\n<script>\n  const field = document.getElementById("code");\n  field.oninput = () => field.setCustomValidity(\n    field.value && !["AB08","ZZ09"].includes(field.value)\n      ? "Unknown code" : "");\n</script>':'<input '+textRules[m]+'>',
    page([m,n,hint],uid){
      const what=['Any nonempty value.','Two uppercase letters, then two digits. Optional.','An existing code in the local inventory.'][m];
      return {
        html:`<div class="desk"><form autocomplete="off"><label>Sample code<input class="entry" aria-describedby="${uid}-rule" type="text" value="${catalog[n]}" ${textRules[m]}></label>
          <p class="hint" id="${uid}-rule">${what}${hint?' Try AB08 or ZZ09.':''}</p>${result}</form></div>`,
        css:controls,
        mount:({find,report})=>{
          const input=find('input'),out=find('.result');safe(find('form'));
          const show=()=>{
            if(m===2)input.setCustomValidity(input.value&&!catalog.slice(2).includes(input.value)?'Unknown local code':'');
            display(out,'Browser flag · '+diagnose(input),!input.validity.valid);
            report('Characters '+input.value.length,input.validity.valid?'Accepted':'Needs a correction')
          };
          input.oninput=show;return show
        }
      };
    }
  });

  const actions=['button','submit','reset','submit'];
  const actionTitle=['Check locally','Reserve','Restore default','Save draft'];
  const buttonCode=(m)=>`<button type="${actions[m]}" name="action" value="${m===3?'draft':'reserve'}"${m===3?' formnovalidate':''}>${actionTitle[m]}</button>`;
  study({
    group:'Form commands',question:'Why does an unrelated button submit the whole form?',start:'button-type',
    controls:['Start with/Blank,Changed text,Original text','Original batch/Eight,Nine,Ten'],defaults:[0,0],
    links:[mdn('Button commands','HTML/Reference/Elements/button'),api('The submitting control','SubmitEvent/submitter'),api('Restoring defaults','HTMLFormElement/reset'),constraints,formData],
    heading:'A click can trigger a second browser action',
    evidence:'The buttons are inside a form with a required field. A plain button runs only its handler. Submission normally checks constraints and carries the activated submitter’s name and value. A reset restores defaults, even after an unsaved edit. Formnovalidate on the draft submitter bypasses the normal browser checks for that activation. This page cancels every submission and displays only a local event trace.',
    experiment:'Try each command with the batch empty and again with changed text. Watch the sequence after click. Compare a draft submission with a normal one and reset a value you have edited yourself.',
    rows:[
      ['button-type','Plain button','A button with type button has no built-in submit or reset action. It can run a local check without trying to send the form.','A button inside a form can submit unexpectedly when its type is omitted.','Press Check locally and verify that no submit event appears.','Mark utility buttons with the explicit button type. Preserve the final submit action. Test keyboard activation and confirm that only intended controls submit.'],
      ['submitter','Submitter identity','A submit button requests validation and can supply its own name and value to the resulting entry list.','A failed constraint can prevent the submit event, so a click alone does not establish submission.','Press Reserve with the field empty. Type a batch and look for the action entry.','Read the actual submitter in the submit handler. Keep required validation. Test a valid button click, an invalid attempt and implicit keyboard submission.'],
      ['form-reset','Reset to defaults','A reset control restores the original defaults, which can differ from both blank and the most recently edited values.','A one-click reset can destroy work without a recovery path.','Change the text and compare its restored value with the original batch.','Restore the intended initial values with an explicit reset action. Preserve unrelated page state. Verify nonempty defaults and prevent accidental loss of work.'],
      ['draft-submit','Draft submission','A particular submit button can skip browser constraint validation for a draft. The final action can still require complete input.','A draft handler must anticipate incomplete fields. Bypassing browser checks does not make the data ready for final use.','Keep the batch blank and compare the two submit commands.','Allow an incomplete local draft using a distinct submitter. Keep normal completion checks on the final action. Test empty and complete drafts and confirm each destination.']
    ],
    lang:'html',recipe:([m])=>buttonCode(m),
    page([m,mode,original]){
      const base='L'+String(original+8).padStart(2,'0');
      return {
        html:`<div class="desk"><form autocomplete="off"><label>Batch · required<input type="text" class="entry" required name="batch" value="${base}"></label>
          <p class="hint">Original batch · ${base} · Nothing leaves this page.</p>
          <div class="actions">${buttonCode(m)}</div>${result}</form></div>`,
        css:controls,
        mount:({find,report})=>{
          const input=find('input'),form=find('form'),btn=find('button'),out=find('.result');
          input.value=['','NEW',base][mode];
          let events=['Ready'];
          const show=()=>{
            display(out,events.join(' → '),events.includes('invalid'));
            report('Type '+btn.type,'Current '+(input.value||'blank'),'Default '+input.defaultValue);
          };
          btn.onclick=()=>{events=['click'];if(!m)events.push('local check · '+diagnose(input));show()};
          form.onsubmit=e=>{e.preventDefault();events.push('submit',data(form,e.submitter||undefined));show()};
          form.onreset=()=>{events.push('reset');queueMicrotask(show)};
          input.oninvalid=e=>{e.preventDefault();events.push('invalid');show()};
          input.oninput=()=>{events=['Editing'];show()};
          return show;
        }
      };
    }
  });
})();
