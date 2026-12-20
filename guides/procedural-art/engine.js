// The studio stores the actual sampler for each technique. Both the offline
// card and the browser's live notebook print that function with its helpers.
(() => {
  'use strict';
  window.atlas({
    title:'Procedural patterns & shaders',
    description:'Build an image from a rule. Click the artwork or open the probe to see the number at one point. The notebook below the canvas gives you a working function with your settings.',
    scope:'Original mathematical illustrations. Coordinates run from −2 to 2 across and −1 to 1 from bottom to top. Each unit has the same size on both axes. Most studies evaluate JavaScript sample functions or draw parametric paths. The fragment studies use WebGL 2 where available and provide a JavaScript reference. The palettes, composition and control ranges are design choices.',
    chapters:[],paint:(...args)=>window.patternLab.paint(...args),setup:state=>window.patternLab.setup(state)
  });
  const guide=window.guide;
  const helpers={},sources={};
  const math=Object.getOwnPropertyNames(Math).filter(k=>!['random'].includes(k));
  const displayField='View/Artwork,Grayscale,Contours,Scan profile//Switch from the palette to a numerical view of the same field.';
  const pathField='View/Artwork,Stroke only,Sample points,Time marks//Compare the colored trace, its centerline and the order in which the pen moves.';
  const spin=['Phase/0 355 5/°/Offset one cycle. Play phase advances this control in five degree steps.',35];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fract=x=>x-Math.floor(x);
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const mod=(x,w)=>x-w*Math.floor(x/w);
  Object.assign(helpers,{clamp,fract,smooth,mix,mod});

  // Keep the copied example standalone. Each local helper is a pure function
  // with named dependencies, independent of the drawing library or DOM.
  function sampleCode(item,parameters=item.fields.map(f=>f[3])){
    const {make,kind,binary}=item.art;
    const args=parameters.slice(1,-1);
    const seen=new Set(),definitions=[];
    const capture=fn=>{
      const text=fn.toString();
      const names=new Set(text.match(/\b[A-Za-z_$][\w$]*/g));
      for(const [name,helper] of Object.entries(helpers))if(names.has(name)&&!seen.has(name)){
        seen.add(name);
        capture(helper);
        definitions.push('const '+name+' = '+helper.toString()+';');
      }
    };
    capture(make);
    const body=[...definitions,'const prepare = '+make.toString()+';'].join('\n');
    const words=new Set(body.match(/\b[A-Za-z_$][\w$]*/g));
    const needed=math.filter(k=>words.has(k));
    const path=kind==='path';
    const info=path?'path(t) returns [x, y] over t = 0…1.':('sample(x, y) returns '+(kind==='signed'?'a signed field, negative inside.':binary?'a binary mask.':'a scalar before palette mapping.'));
    const f=path?'path':'sample';
    return [
      '// '+item.title+'. '+info,
      '// Center at (0, 0), x from −2 to 2, y from −1 to 1 upward.',
      needed.length?'const {'+needed.join(', ')+'} = Math;':'',
      body,
      'const '+f+' = prepare('+args.join(', ')+');',
      'console.log('+f+'('+(path?'.37':'.37, .1')+'));'
    ].filter(Boolean).join('\n');
  }
  function shaderCode(item,parameters=item.fields.map(f=>f[3])){
    if(!item.art.glsl)return '';
    const [a,b,c=0,d=0]=parameters.slice(1,-1);
    return [
      '#version 300 es','precision highp float;','uniform vec2 resolution;',
      'uniform vec4 controls;  // '+[a,b,c,d].join(', '),'out vec4 color;',
      item.art.glsl,
      'void main() {',
      '  vec2 p = (gl_FragCoord.xy*2.0-resolution)/resolution.y;',
      '  float v = sampleField(p, controls);',
      '  color = vec4(vec3(clamp(v, 0.0, 1.0)), 1.0);','}'
    ].join('\n');
  }
  function study({group,question,selector='Method',controls,refs,heading,evidence,experiment,
                  rows,kind='value',binary=false,palette='tidal',resolution=720,start,choices,glsl,
                  steps=1800,caption,frame=0}){
    const labels=controls.map(([spec])=>spec.split('/')[0]);
    const links=refs.split(' ').map(key=>{
      if(!sources[key])throw Error('Missing source '+key+' in '+group);
      return sources[key];
    });
    const topics=guide.series({group,question,selector,links,heading,evidence,experiment,start,choices,
      controls:[...controls.map(([spec])=>spec),kind==='path'?pathField:displayField],
      defaults:[...controls.map(([,v])=>v),frame],
      rows:rows.map(([id,title,fx,why,limit,watch,ask,check,tags])=>[id,title,why,limit,watch,ask,tags])
    });
    topics.forEach((s,i)=>{
      s.art={make:rows[i][2],kind,binary,palette,resolution,steps,caption,phase:labels.indexOf('Phase')+1,glsl:glsl?.[i]};
      s.verify=rows[i][7];
      s.code='Runnable JavaScript. '+(kind==='path'?'Draw connected points in order.':'Map the returned value to color. The viewer adds a palette and probe.')+'\n\n```js\n'+sampleCode(s)+'\n```';
      if(s.art.glsl)s.code+='\n\nWebGL 2 fragment shader. Set resolution to your drawing buffer size and controls to the listed values.\n\n```glsl\n'+shaderCode(s)+'\n```';
    });
    return topics;
  }
  window.patternLab={helpers,sources,study,sampleCode,shaderCode,spin};
})();
