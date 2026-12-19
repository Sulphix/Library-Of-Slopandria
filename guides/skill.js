// One offline exporter for all guide engines. Read the current lesson and controls
// on demand so the preview, clipboard and file all share the same snapshot.
(() => {
  'use strict';
  const checks = {
    'art-direction':'Render the same composition under the same lighting. Compare the focal subject and the background at normal viewing size.',
    architecture:'Inspect the same building from the front and an oblique angle. Check how the change affects the silhouette, openings and adjoining surfaces.',
    'ui-ux':'Repeat the same task with keyboard and pointer. Check focus, feedback and recovery on narrow and wide layouts.',
    'game-ai':'Replay the same encounter from identical starting conditions. Trace the decisions and test a change in the agent’s observations.',
    combat:'Replay the same inputs at normal speed and frame by frame. Check when the player can read the action, respond and recover.',
    'character-design':'Compare the character at the intended viewing distance and in a second pose. Check the silhouette and how forms overlap.',
    economy:'Run the same player behavior through both versions over the same time span. Compare resource balances, bottlenecks and progression milestones.',
    typography:'Use identical copy at the target size. Check reading order, wrapping and legibility with longer text.',
    interiors:'Compare the same eye-level views. Check sight lines and the path through the room at the intended scale.',
    narrative:'Replay a shared sequence of choices, then change one decision. Check the resulting dialogue, state changes and later consequences.',
    'terrain-and-maps':'Compare the same extent and seed, then try another seed. Check whether the intended feature survives and whether routes and boundaries still work.',
    'game-development':'Reproduce the same scene or input sequence. Compare the result under the same conditions and measure any relevant runtime cost.'
  };
  // Both the browser and the offline lookup use this definition of a lesson.
  function reference(guide, topic, instructions=topic.prompt) {
    return {
      title:topic.title||topic.term, why:topic.why, limit:topic.limit||topic.watch,
      apply:instructions.trim()||topic.prompt, check:topic.verify||checks[guide]||topic.watch,
      watch:topic.cue||(topic.limit&&topic.watch)||'',
      sources:(topic.refs||[]).map(([label,url])=>'- ['+label+'](<'+url+'>)').join('\n')
    };
  }
  function card(item,link) {
    return ['# '+item.title, '## Why\n'+item.why, '## Limit\n'+item.limit,
      '## Apply\n'+item.apply, '## Check\n'+item.check, link].filter(Boolean).join('\n\n')+'\n';
  }
  function build(guide, topic, instructions, settings) {
    const ref=reference(guide,topic,instructions);
    const slug = (guide+'-'+topic.id).toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const name = slug.slice(0,63).replace(/-$/,'');
    const title = ref.title;
    const group = topic.group || topic.area || topic.chapter.title;
    const domain=guide.replaceAll('-',' ').replace('ui ux','UI/UX').replace('game ai','game AI');
    const description = ('Use for '+domain+' tasks that call for applying, tuning or reviewing '+title+
      ' ('+group+'). '+topic.why.split(/(?<=[.!?])\s/)[0]).replace(/[<>]/g,'');
    const lines = [
      '---', 'name: '+name, 'description: '+JSON.stringify(description), '---', '',
      '# '+title, '', '## Decide when to use it', '', topic.why, '',
      '## Apply it', '',
      'Identify the equivalent of the example in the user’s project and capture a baseline. Adapt the instructions to the actual subject, tools and constraints.',
      '', ref.apply
    ];
    if (settings) lines.push('', '## Reference settings', '',
      'Translate these guide values to the project’s units and available controls. Use the intended effect to judge the match.', '', settings);
    lines.push('', '## Verify the result', '', ref.check);
    const cue=ref.watch;
    if (cue) lines.push('', '### Comparison cue from the example', '', cue);
    lines.push('', '## Limits and tradeoffs', '', ref.limit);
    if (ref.sources) lines.push('', '## Further reading', '',ref.sources);
    return {name, text:lines.join('\n')+'\n'};
  }
  // Only install the reviewed Markdown snapshot. The user picks a project root
  // on each install, and the browser owns the folder permission prompt.
  async function install(root, skill, replace) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill.name) || skill.name.length>63)
      throw new Error('Invalid skill name.');
    if (root.name==='.agents') throw new Error('Choose the project folder above .agents.');
    let dir=root;
    for (const part of ['.agents','skills',skill.name])
      dir=await dir.getDirectoryHandle(part,{create:true});
    let file;
    try { file=await dir.getFileHandle('SKILL.md'); }
    catch(e) { if(e.name!=='NotFoundError')throw e; }
    if (file) {
      const current=await file.getFile();
      if (current.size<1024*1024 && await current.text()===skill.text) return 'Already installed';
      if (!replace()) return 'Existing skill kept';
    } else {
      file=await dir.getFileHandle('SKILL.md',{create:true});
    }
    const stream=await file.createWritable({mode:'exclusive'});
    try {
      await stream.write(skill.text);
      await stream.close();
    } catch(e) {
      await stream.abort().catch(()=>{});
      throw e;
    }
    if (await (await file.getFile()).text()!==skill.text)
      throw new Error('The saved file did not match the preview. Check SKILL.md before using it.');
    return 'Installed';
  }
  function bind(read) {
    const get = id=>document.getElementById(id);
    const dialog = document.createElement('dialog');
    dialog.className='vr-dialog vr-skill';
    dialog.setAttribute('aria-labelledby','skill-heading');
    dialog.innerHTML=`
      <div class="skill-row"><h2 id="skill-heading">Use this skill</h2><button autofocus>Close</button></div>
      <label class="skill-format">Format
        <select id="skill-format">
          <option value="full">Full skill (SKILL.md)</option>
          <option value="compact">Compact skill (SKILL.md)</option>
          <option value="quick">Quick reference (.md)</option>
        </select>
      </label>
      <p id="skill-note" hidden></p>
      <p id="skill-help">Choose your project’s root folder when prompted. The guide will create <code id="skill-path"></code>. In Codex, type <code id="skill-command"></code> and describe what to change.</p>
      <textarea aria-label="SKILL.md preview" readonly spellcheck="false"></textarea>
      <div class="skill-row"><button id="skill-install">Install in project</button><button id="skill-copy">Copy SKILL.md</button><button id="skill-save">Download SKILL.md</button></div>
      <span role="status"></span>`;
    document.body.append(dialog);
    const preview=dialog.querySelector('textarea'), status=dialog.querySelector('[role=status]');
    const installButton=get('skill-install');
    const format=get('skill-format');
    let selected,versions;
    if (typeof window.showDirectoryPicker!=='function') {
      installButton.hidden=true;
      get('skill-help').firstChild.textContent='Open this guide in desktop Chrome or Edge for direct installation. Alternatively, save the file at ';
    }
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    window.addEventListener('hashchange',()=>dialog.close());
    function update(){
      const quick=format.value==='quick';
      selected=versions[format.value];
      const label=quick?'reference':'SKILL.md';
      get('skill-copy').textContent='Copy '+label;
      get('skill-save').textContent='Download '+label;
      get('skill-help').hidden=quick;
      get('skill-note').hidden=format.value==='full';
      get('skill-note').textContent=quick?'A short Markdown card for chat. Includes your draft and omits controls and sources.':
        'Short instructions for Codex. When settings are included, long control lists keep key values and edits. Use Full skill for every active value and source.';
      installButton.hidden=quick||typeof window.showDirectoryPicker!=='function';
      preview.setAttribute('aria-label',label+' preview');
      preview.value=selected.text;
      preview.scrollTop=0;
      status.textContent='';
    }
    format.onchange=update;
    get('copy').onclick=()=>{
      const {topic,settings,brief}=read();
      const include=get('attach') || get('include');
      const withSettings=include.checked && !get('include').hidden;
      const guide=get('vr-bar').dataset.guide, draft=get('request').value;
      const skill=build(guide,topic,draft,withSettings ? settings : '');
      const ref=reference(guide,topic,draft);
      const path='guides/'+guide+'/index.html#'+topic.id;
      const quick=card(ref,path);
      const values=withSettings&&(brief||settings);
      const compact=skill.text.slice(0,skill.text.indexOf('\n# '))+'\n'+card(ref)+
        (values?'\n## Reference settings\n'+values+'\n':'')+'\n'+path+'\n';
      versions={full:skill,compact:{name:skill.name,text:compact},quick:{name:skill.name,text:quick}};
      format.value='full';
      update();
      get('skill-path').textContent='.agents/skills/'+skill.name+'/SKILL.md';
      get('skill-command').textContent='$'+skill.name;
      dialog.showModal();
      preview.scrollTop=0;
    };
    installButton.onclick=async()=>{
      if(format.value==='quick')return;
      const snapshot=selected;
      installButton.disabled=true;
      const report=msg=>{if(snapshot===selected)status.textContent=msg};
      report('Choose the project folder and allow writing.');
      try {
        const root=await window.showDirectoryPicker({id:'guide-project',mode:'readwrite'});
        if(!dialog.open || snapshot!==selected)return;
        const path=root.name+'/'+get('skill-path').textContent;
        report('Installing in '+root.name+'…');
        const result=await install(root,snapshot,()=>window.confirm('Replace the existing skill at '+path+' with this preview?'));
        report(result+' · '+path);
      } catch(e) {
        const messages={
          AbortError:'Installation canceled. Choose a project folder that the browser can access.',
          NotAllowedError:'Write access was denied. Choose the project folder again and allow writing.',
          SecurityError:'Open the guide directly in desktop Chrome or Edge and allow folder access.',
          TypeMismatchError:'A file or folder is blocking the skill path. Check the destination and try again.',
          NoModificationAllowedError:'The file is locked. Close other editors and retry.'
        };
        report(messages[e.name]||'Installation failed. '+e.message);
      } finally {installButton.disabled=false}
    };
    get('skill-copy').onclick=async()=>{
      const copied=format.value==='quick'?'Reference copied':'Skill copied';
      try {
        await navigator.clipboard.writeText(preview.value);
        status.textContent=copied;
      } catch {
        preview.focus();
        preview.select();
        status.textContent='Press Ctrl+C or ⌘C to copy the selected text.';
        try { if (document.execCommand('copy')) status.textContent=copied; } catch {}
      }
    };
    get('skill-save').onclick=()=>{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([preview.value],{type:'text/markdown;charset=utf-8'}));
      const quick=format.value==='quick';
      link.download=quick?selected.name+'.md':'SKILL.md';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      status.textContent=quick?'Markdown reference saved.':'Keep the filename SKILL.md in the folder shown above.';
    };
  }
  window.guideSkill={bind,build,reference,card,checks};
})();
