// A controlled still life, swatches and known signals, all shown in sRGB.
(() => {
  'use strict';
  const s=window.spectrum;
  s.views={};
  const sources={
    interpolation:['W3C · Color interpolation and alpha','https://www.w3.org/TR/css-color-4/#interpolation'],
    hue:['W3C · Choosing the path between hue angles','https://www.w3.org/TR/css-color-4/#hue-interpolation'],
    spaces:['W3C · CSS color spaces and conversions','https://www.w3.org/TR/css-color-4/'],
    oklab:['Björn Ottosson · Building Oklab','https://bottosson.github.io/posts/oklab/'],
    gamut:['Björn Ottosson · Mapping colors into sRGB','https://bottosson.github.io/posts/gamutclipping/'],
    hsv:['Alvy Ray Smith · Color Gamut Transform Pairs (PDF)','https://alvyray.com/Papers/CG/color78.pdf#page=4'],
    hwb:['MDN · How whiteness and blackness interact','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/hwb'],
    lab:['CIE · 1976 L*a*b* coordinates and color differences','https://www.cie.co.at/publications/colorimetry-part-4-cie-1976-lab-colour-space-1'],
    p3:['ICC · Display P3 primaries and transfer function','https://registry.color.org/rgb-registry/displayp3'],
    srgb:['ICC · sRGB primaries and transfer function','https://registry.color.org/rgb-registry/srgb'],
    profiles:['Adobe · Assign and convert document profiles','https://helpx.adobe.com/photoshop/desktop/adjust-color/color-profiles/change-a-documents-color-profile.html'],
    luminance:['W3C · Relative luminance','https://www.w3.org/WAI/WCAG22/Understanding/relative-luminance.html'],
    contrast:['W3C · Contrast ratios for text','https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'],
    lightness:['Edward Adelson · Lightness perception and illusions, figure 24.6 (PDF)','https://www.cns.nyu.edu/csh/csh04/Articles/Adelson-00.pdf#page=4'],
    surround:['MIT · Identical targets on different surrounds','https://news.mit.edu/2020/study-visual-illusion-brightness-0617'],
    cvd:['Machado, Oliveira and Fernandes · Modeling color vision deficiency','https://pubmed.ncbi.nlm.nih.gov/19834201/'],
    tables:['Colorspacious · Machado simulation matrices','https://github.com/njsmith/colorspacious/blob/master/colorspacious/cvd.py'],
    scopes:['Adobe · Luma, histogram, parade and vectorscope','https://helpx.adobe.com/uk/premiere/desktop/correct-color/add-color-effects/available-lumetri-scopes.html'],
    curves:['Adobe · Hue and saturation curves','https://helpx.adobe.com/premiere/desktop/correct-color/add-color-effects/correct-color-using-hue-and-saturation-curves.html'],
    primary:['Blackmagic Design · Primaries, secondaries and color tools','https://www.blackmagicdesign.com/products/davinciresolve/color'],
    levels:['GIMP · Input and output levels','https://docs.gimp.org/3.0/en/gimp-tool-levels.html'],
    balance:['GIMP · Balancing complementary colors','https://docs.gimp.org/3.0/en/gimp-tool-color-balance.html'],
    curve:['Adobe · Adjusting color and tone with curves','https://helpx.adobe.com/photoshop/desktop/adjust-color/color-corrections/adjust-color-and-tone-with-curves.html'],
    resolve:['Blackmagic Design · The Colorist Guide to DaVinci Resolve 20 (PDF)','https://documents.blackmagicdesign.com/UserManuals/DaVinci-Resolve-20-Colorist-Guide.pdf'],
    clf:['Academy Color Encoding System · Common LUT Format specification','https://docs.acescentral.com/clf/specification/'],
    clfg:['Academy Color Encoding System · LUT implementation guidance','https://docs.acescentral.com/clf/guides/'],
    video:['ITU · BT.709 signal definitions and range (PDF)','https://www.itu.int/dms_pubrec/itu-r/rec/bt/r-rec-bt.709-6-201506-i%21%21pdf-e.pdf#page=7'],
    yuv:['Microsoft · Chroma formats and RGB conversion','https://learn.microsoft.com/en-us/windows/win32/medfound/recommended-8-bit-yuv-formats-for-video-rendering']
  };
  s.sources=sources;
  function setup(state){
    const readout=document.createElement('span');
    readout.className='color-reading';
    readout.setAttribute('role','status');
    state.tools.append(readout);
    state.describe=v=>{if(readout.textContent!==v)readout.textContent=v};
    s.load?.(state.redraw);
    return {promptSettings(){
      if(readout.textContent)return 'Measured in the guide · '+readout.textContent;
    },dispose(){s.unsubscribe?.(state.redraw)}};
  }
  window.atlas({
    title:'Color science & grading',
    description:'Mix two colors, grade an original breakfast scene or inspect an exact test pattern. The readout comes from the same calculation as the preview.',
    scope:'Display study in sRGB. Breakfast is an original Blender rendering with an AgX view applied, saved as eight-bit sRGB. The controls work on its displayed colors. They cannot recover the original light or calibrate your screen. The synthetic ramps, charts, model settings and measurements are teaching examples. Check your final image on its intended display.',
    chapters:[],setup,
    paint(kit,item,v,time,state){
      const [left,right]=s.views[item.view](kit,item,v,state);
      kit.foot(left,right);
      state.describe?.(left+' · '+right);
    }
  });
  const g=window.guide;
  s.family=(view,group,question,selector,controls,defaults,refs,heading,evidence,experiment,check,rows,opts={})=>{
    const links=refs.split(' ').map(key=>{
      if(!sources[key])throw Error('Missing reference '+key);
      return sources[key];
    });
    const lessons=g.series({group,question,selector,controls,defaults,links,heading,evidence,experiment,rows,...opts});
    lessons.forEach(item=>{item.view=view;item.verify=check});
    return lessons;
  };
})();
