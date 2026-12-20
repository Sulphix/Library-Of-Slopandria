// Small, scoped CSS recipes. Render live CSS in the guide and expose the same
// rule with the lesson defaults to the offline skill's code lookup.
(() => {
  const {shop}=window.guide;
  const {lesson}=shop;
  const common=`
    & .desk{padding:18px;display:flow-root}
    & .stripe{background:repeating-linear-gradient(130deg,#dce7dc,#dce7dc 6px,#e6eee6 6px,#e6eee6 12px)}
    & .fixture{background:#eee3cf;border-radius:8px;padding:12px}
    & .sample-title{color:#175449;font:700 13px/1.4 system-ui;letter-spacing:.07em;margin-bottom:12px}
    & .shop-tip{font-size:14px;color:#4c5349;margin-top:12px}
    & .recipe{display:block;color:#2d4b44;background:#e6eee6;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2;margin:0;padding:12px 18px;font:14px/1.45 Consolas,monospace;border-block-start:1px solid #c8d7ce}
    & .shop-warning{padding:10px 18px;background:#fbddb6;color:#63300b}
    & [tabindex]:focus-visible{outline:3px solid var(--orange);outline-offset:-3px}
    & .loam{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;letter-spacing:2px}
    & .loam span{font-size:12px;letter-spacing:.025em;font-weight:600;text-align:right}
    & .pot-art{display:block;max-width:100%;height:auto}
  `;
  const art=(tone=0)=>`<svg class="pot-art" width="172" height="164" viewBox="0 0 172 164" aria-hidden="true">
    <path d="M56 19H116Q108 45 131 68Q161 99 118 147H54Q11 99 41 68Q64 45 56 19" fill="${['#b05531','#14574c','#615385'][tone]}"/>
    <ellipse cx="86" cy="19" rx="30" ry="5" fill="#192e39"/>
    <path d="M33 87Q86 111 139 87M33 100Q86 125 139 100" fill="none" stroke="#ffe0a6" stroke-width="5"/>
    <path d="M63 33Q66 55 48 76" fill="none" stroke="#fff4dd" stroke-linecap="round" stroke-width="6" opacity=".37"/>
  </svg>`;
  const inactiveRules=new Map(),existing=window.guide.inactive;
  window.guide.inactive=(s,v)=>inactiveRules.get(s.group)?.(v)??existing(s,v);
  function study({recipe,page,lang='css',inactive,...options}){
    if(inactive)inactiveRules.set(options.group,inactive);
    const topics=lesson({...options,page(v,uid,ui,before){
      const data=page(v,uid,ui,before);
      const snippet=recipe(v);
      return {
        ...data,
        css:common+data.css,
        html:data.html+'<code class="recipe"></code>',
        mount(env){
          const {page,find}=env;
          const name=document.createElement('span');
          name.textContent=options.group;
          find('.loam').append(name);
          find('.recipe').textContent=snippet;
          if(data.unsupported){
            const warning=document.createElement('p');
            warning.className='shop-warning';
            warning.textContent=data.unsupported;
            page.insertBefore(warning,find('.loam').nextSibling);
          }
          return data.mount(env);
        }
      };
    }});
    for(const item of topics){
      const code=recipe(item.fields.map(f=>f[3]));
      item.code='Starting point from the '+item.title+' study.\n\n```'+lang+'\n'+code+'\n```';
    }
    return topics;
  }
  Object.assign(shop,{
    study,art,
    spec:(title,id)=>['W3C · '+title,'https://www.w3.org/TR/'+id],
    htmlSpec:(title,path)=>['WHATWG · '+title,'https://html.spec.whatwg.org/multipage/'+path],
    gap:(a,b)=>a.offsetTop-b.offsetTop-b.offsetHeight,
    px:n=>Math.round(n*10)/10+' px',
    widths:(nodes)=>nodes.map(el=>el.offsetWidth).join(' + ')+' px'
  });
})();
