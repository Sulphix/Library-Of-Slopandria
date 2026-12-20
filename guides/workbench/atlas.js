// Compact topic format shared by the illustrated studios. This module
// also runs without a DOM for search indexing, field validation and skill export.
(() => {
  function field(spec,value){
    const [label,range,unit='',hint='']=spec.split('/');
    const choices=range.includes(',')?range.split(','):null;
    const [lo,hi,step=1]=choices?[0,choices.length-1]:range.split(' ').map(Number);
    return [label,lo,hi,value,step,unit,hint,choices];
  }
  window.atlas=({title,description,scope,animated=false,chapters,paint,setup,html=false})=>{
    const g=window.guide={title,description,scope,animated,html,noun:'studies',items:[],studies:[],pairs:[],sources:{},
      intro:description+' Choose Set as Before, change one setting and drag the divider. Show both views keeps the two examples side by side or stacked.'};
    g.format=(field,value)=>{
      const unit=field[5];
      if(field[7])return field[7][value];
      if(unit===' frame')return 'Frame '+value;
      if(Math.abs(value)===1&&/^ (?:frames|bits|sends|beats|semitones|turns|steps|spaces|levels|rounds|rooms|grains|items|letters)$/.test(unit))
        return value+unit.slice(0,-1);
      return value+unit;
    };
    // A selector may demonstrate a sibling technique without overwriting
    // that lesson's saved sliders. Explanations and exports follow the preview.
    g.preview=(item,v=item.values)=>item.variants?.map(id=>g.items.find(t=>t.id===id))
        .find(t=>t?.fields[0][3]===v[0]) || item;
    // A broad phrase can point to the lesson that gives the best first example.
    // Other matches still appear, including uses of the same term in other fields.
    g.keywords=(entries,starts={})=>{
      for(const [id,phrase] of Object.entries(starts)){
        const item=g.items.find(s=>s.id===id);
        item.entry=phrase;
        if(!item.aliases?.includes(phrase))item.aliases=[item.aliases,phrase].filter(Boolean).join(' ');
      }
      for(const [ids,words] of entries)for(const id of ids.split(' ')){
        const item=g.items.find(s=>s.id===id);
        const rest=item.entry?words.replace(item.entry,'').trim():words;
        item.aliases=[item.aliases,rest].filter(Boolean).join(' ');
      }
    };
    g.questions=entries=>{
      g.problems=entries.map(([id,question])=>{
        const item=g.items.find(s=>s.id===id);
        item.aliases=[item.aliases,question].filter(Boolean).join(' ');
        return {item,question};
      });
    };
    // A guided comparison copies the live target's settings, then varies just
    // the fields named here. A manual pin keeps its own complete snapshot.
    g.focusPairs=rows=>{
      for(const [a,b,fields,label,watch] of rows){
        const item=g.items.find(s=>s.id===a);
        const j=g.pairs.findIndex(([id])=>g.items.find(s=>s.id===id).chapter===item.chapter);
        if(j<0)throw Error('Missing comparison for '+a);
        g.pairs[j]=[a,b,label,watch,fields];
      }
    };
    g.pairValues=(pair,v)=>{
      const a=g.items.find(s=>s.id===pair[0]),b=g.items.find(s=>s.id===pair[1]);
      const indices=pair[4]||(a.variants?[0]:a.fields.flatMap((f,i)=>f[3]!==b.fields[i][3]?[i]:[]));
      const values=v.slice();
      for(const i of indices)values[i]=a.fields[i][3];
      return {item:a,values};
    };
    // Let each additional experiment supply a renderer and its own live controls.
    // Existing IDs and parameter names remain the keys used by saved guides.
    g.add=({group,controls,links,heading,evidence,experiment,rows,render=paint,tools=setup,variants=false,pair})=>{
      const chapter=g.studies.length;
      const refs=links.map(([name,url],i)=>{
        const id='r'+chapter+'-'+i;
        g.sources[id]=[name,url];return id;
      }).join(' ');
      const topics=rows.map(([id,title,defaults,why,limit,watch,request,aliases])=>{
        const item={id,title,chapter,group,why,limit,watch,refs,aliases,
          fields:controls.map((s,i)=>field(s,defaults[i])),
          prompt:request,verify:experiment,render,tools};
        g.items.push(item);
        return item;
      });
      const ids=topics.map(s=>s.id);
      g.studies.push([ids.join(' '),heading,refs,evidence,experiment]);
      if(variants)for(const topic of topics)topic.variants=ids;
      if(pair!==false&&topics.length>1)g.pairs.push(pair||[ids[0],ids.at(-1),topics[0].title+' vs '+topics.at(-1).title,experiment]);
      return topics;
    };
    // A series compares techniques on the same fixture. Keep the question,
    // settings, source note and experiment together when extending a studio.
    g.series=({question,selector='Technique',defaults,rows,start,choices,...study})=>{
      const options=choices||rows.map(row=>row[1]);
      if(options.length!==rows.length||options.some(label=>/[,/]/.test(label)))
        throw Error('Invalid selector labels in '+study.group);
      const topics=g.add({...study,variants:true,
        controls:[selector+'/'+options.join(','),...study.controls],
        rows:rows.map(([id,title,...copy],i)=>[id,title,[i,...defaults],...copy])});
      const item=start?topics.find(t=>t.id===start):topics[0];
      item.aliases=[item.aliases,question].filter(Boolean).join(' ');
      (g.problems??=[]).push({item,question});
      return topics;
    };
    chapters.forEach(([group,controls,links,heading,evidence,experiment,rows])=>{
      g.add({group,controls,links,heading,evidence,experiment,rows});
    });
    g.mount=(root,tools,initial,initialValues,redraw)=>{
      const before=root.id==='before';
      let item,values,canvas;
      if(!html){
        canvas=document.createElement('canvas');
        canvas.width=1440;canvas.height=920;canvas.setAttribute('role','img');
        root.replaceChildren(canvas);
      }
      const state={root,tools,before,canvas,redraw,get item(){return item},get values(){return values}};
      let extra={},attached;
      return {
        set(next,v){
          const changed=item!==next;
          item=next;values=v;
          if(attached!==item.tools){
            extra.dispose?.();
            tools.replaceChildren();
            attached=item.tools;
            extra=attached?.(state)||{};
          }
          const shown=g.preview(item,v);
          if(canvas){
            const blocked=g.inactive?.(item,v)||{};
            const active=item.fields.flatMap((f,i)=>blocked[i]?[]:[f[0]+' '+g.format(f,v[i])]);
            canvas.setAttribute('aria-label',shown.title+'. '+shown.why+' '+shown.watch+' '+active.join(', '));
          }
          extra.update?.(changed);redraw();
        },
        draw(t,paused){
          if(html){item.render(root,g.preview(item,values),values,t,state);return}
          const c=canvas.getContext('2d',g.contextOptions||{});
          c.save();c.scale(2,2);
          try{item.render(kit(c),g.preview(item,values),values,t,state,paused)}finally{c.restore()}
        },
        reset(){extra.reset?.();redraw()},
        comparison(open,peer){extra.comparison?.(open,peer);redraw()},
        receive(event){extra.receive?.(event);redraw()},
        deactivate(){extra.deactivate?.()},
        promptSettings(){return extra.promptSettings?.()},
        saveView(){return extra.saveView?extra.saveView():g.savedPractice?.()},
        restoreView(view,here){extra.restoreView?.(view,here)},
        saveTime(t){return extra.saveTime?.(t)??(t<=30?t:0)},
        dispose(){extra.dispose?.();root.replaceChildren();tools.replaceChildren()}
      }
    };
  };
  function kit(c){
    const ink='#192e39',teal='#126b66',rust='#b64227',gold='#e6ac50',paper='#f7f3e9';
    const finish=(f,s,w)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
    const box=(x,y,w,h,f,r=0,s,l=1)=>{c.beginPath();c.roundRect(x,y,w,h,r);finish(f,s,l)};
    const oval=(x,y,a,b,f,s,l=1,angle=0)=>{c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);finish(f,s,l)};
    const path=(d,f,s,l=1)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}};
    const line=(pts,s=ink,w=1,f=null)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));finish(f,s,w)};
    const word=(str,x,y,size=17,color=ink,weight=550,align='left',max=680)=>{
      c.font=weight+' '+size+'px "Segoe UI",sans-serif';c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y,max);
    };
    const gradient=(x,y,X,Y,...colors)=>{
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
    };
    const head=(label,sub,bg=paper)=>{
      box(0,0,720,460,bg);word(label,26,38,19,ink,700,'left',390);word(sub,694,38,16,teal,650,'right',270);
    };
    const foot=(label,sub='')=>{
      box(0,405,720,55,ink);word(label,24,440,18,'white',600,'left',sub?405:670);word(sub,696,440,17,'#ade2d6',600,'right',255);
    };
    c.lineCap=c.lineJoin='round';
    return {c,ink,teal,rust,gold,paper,box,oval,line,path,gradient,word,head,foot};
  }
})();
