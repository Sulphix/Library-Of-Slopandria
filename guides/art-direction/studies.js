'use strict';
// A lesson keeps its citation, technical note and export check beside the shader.
// All additional studies reuse the report in research.js and the same scene.
const studyPairs=[];
function addArtStudies(group,sources,items,comparisons,helpers=''){
  function colors(body){
    return body.replace(/#[\da-f]{6}/gi,hex=>'vec3('+hex.slice(1).match(/../g)
      .map(s=>(parseInt(s,16)/255).toFixed(5)).join(',')+')');
  }
  addGLSL(group,`
    uniform vec2 artExtent;
    uniform mat3 artRotation;
    uniform vec3 artEye,artSun;
    uniform float artTime;
    const float tauA=6.28318530718;
    vec2 axisA(float a){return vec2(cos(a),sin(a));}
    vec2 turnA(vec2 p,float a){vec2 d=axisA(a);return vec2(dot(d,p),dot(vec2(-d.y,d.x),p));}
    vec3 richA(vec3 c,float value){return clamp(mix(vec3(lum(c)),c,value),0.,1.);}
    float bwA(vec2 p,float mip){return lum(soft(p,mip));}
    float stepA(float a,float b){float e=max(.00001,.54*fwidth(b));return smoothstep(a-e,a+e,b);}
    float fiberA(vec2 p){return (noise(p*vec2(.18,.93))-.5)*.59+(hash(floor(p))-.5)*.66;}
    float waveA(float u){return 1.-2.*abs(fract(u)-.5);}
  `+colors(helpers));
  for(const [id,title,keys,why,watch,limit,prompt,fields,body,note,experiment,verify,mode] of items){
    if(!note||!experiment||!verify||keys.split(' ').some(k=>!sources[k]))throw Error('Missing evidence for '+id);
    const shader='vec2 q=uv*res; float v=lum(c);\n'+colors(body);
    addStyles(group,sources,[[id,title,keys,why,watch,limit,prompt,fields,shader,mode]]);
    window.lessonNotes[id]={note,experiment,verify};
  }
  studyPairs.push(...comparisons);
}
