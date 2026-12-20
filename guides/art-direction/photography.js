// The teaching controls separate optical cues. No historical exposure,
// chemical treatment, paper manufacture or conservation procedure is modeled.
(() => {
  const sources={
    "gem": [
      "George Eastman Museum · Photographic processes",
      "https://www.eastman.org/photographic-processes-video-series-glossary"
    ],
    "nga": [
      "National Gallery of Art · Stieglitz’s photographic processes",
      "https://www.nga.gov/research/publications/alfred-stieglitz-key-set/stieglitzs-practices-and-processes"
    ],
    "plate": [
      "Library of Congress · The daguerreotype medium",
      "https://www.loc.gov/collections/daguerreotypes/articles-and-essays/the-daguerreotype-medium/"
    ],
    "reflection": [
      "Library of Congress · Viewing a reflective plate (PDF)",
      "https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/21/76/26/41/2021762641/2021762641.pdf#page=20"
    ],
    "paper": [
      "Getty · Calotype paper negatives",
      "https://www.getty.edu/projects/calotypes/"
    ],
    "tint": [
      "Library of Congress · Considering the tintype",
      "https://blogs.loc.gov/picturethis/2024/02/material-matters-considering-the-tintype/"
    ],
    "hand": [
      "The Met · Hand-colored tintypes",
      "https://www.metmuseum.org/art/collection/search/284683"
    ],
    "contact": [
      "MoMA · Photogram",
      "https://www.moma.org/collection/terms/photogram"
    ],
    "carbon": [
      "University of Illinois · Identifying photographic prints",
      "https://psap.library.illinois.edu/collection-id-guide/photoprint"
    ],
    "graphic": [
      "Moderna Museet · Photographic materials",
      "https://www.modernamuseet.se/en/stockholm/exhibitions/written-in-light-2017/photographic-materials/"
    ],
    "transfer": [
      "Art Institute of Chicago · Dye imbibition prints",
      "https://archive.artic.edu/irvingpennarchives/dye-imbibition/"
    ]
  };
  const paper=`
    float reflectionA(vec2 u,float pos,float width){
      float a=(u.x+.36*u.y-pos*1.36)/width;
      return exp(-a*a);
    }
    float toothA(vec2 q){
      return .55*fiberA(q)+.45*(noise(q*vec2(.09,.56))-.5);
    }
    float plateA(vec2 u){
      float z=depthAt(u);
      vec3 point=artEye+artRotation*vec3((u*2.-1.)*artExtent,-1.)*z;
      return max(smoothstep(25.,57.,z),1.-smoothstep(.016,.14,point.y));
    }
    float ringA(vec2 p,float width){return smoothstep(.5-width,.5-width+.004,max(abs(p.x-.5),abs(p.y-.5)));}
    // The nearest seed gives an irregular screen cell. The distance gap
    // provides the fine boundary used for carbon-filled interstices.
    vec3 screenCellA(vec2 p){
      vec2 tile=floor(p);
      float a=3.,b=3.,dye=0.;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 i=tile+vec2(float(x),float(y));
        vec2 center=i+.14+.72*vec2(hash(i),hash(i+17.));
        float r=distance(p,center);
        if(r<a){b=a;a=r;dye=hash(i+43.);}
        else if(r<b)b=r;
      }
      return vec3(dye,a,b-a);
    }
  `;
  addArtStudies('Paper, glass and metal',sources,[
    ['photogram','Photogram','contact',
      'A shape laid across a light-sensitive surface can leave a pale silhouette. Relative opacity and the softness of the shadow govern the detail that survives.',
      'Start with the roof and the open spaces between the pines. Raise the apparent separation from the sheet to soften the contact edge.',
      'The original island is a camera view. Its near-plane cutout stands in for objects placed on a sheet. A true photogram is made without a camera.',
      'Translate selected silhouettes into a camera-free paper-shadow study. Keep the negative spaces between them and check the edge softness of near and raised shapes separately.',
      [['Object opacity',78,'Protect more of the sheet beneath the silhouette.'],['Contact softness',25,'Spread the shadow of a lifted edge.'],['Exposure',81,'Darken exposed paper away from the objects.']],
      `float shade=0.;
       for(int i=0;i<12;i++){
         float t=float(i);
         vec2 u=uv+px*axisA(t*2.39996)*(.22+12.*k.y)*sqrt((t+.5)/12.);
         shade+=1.-plateA(u);
       }
       shade=shade/12.*k.x;
       float t=1.-(.22+.78*k.z)*(1.-shade);
       return mix(#0e1420,#fff3d4,t)+toothA(q)*.11;`,
      'MoMA defines the photogram by direct exposure with objects on a sensitive surface. This simulated contact print extracts a foreground mask from the rendered depth and averages neighboring coverage at the edges. Reflective paint on the model does not affect the opacity mask.',
      'Pin with high Object opacity and little Contact softness. Increase the softness. Check the gaps between tree branches before changing Exposure.',
      'Compare an opaque cutout with a partially transmitting shape. Verify that empty paper responds to exposure while covered regions remain lighter and surface decoration does not print on opaque objects.'],
    ['calotype','Calotype paper negative','gem paper',
      'The brightest parts of the scene appear dark in a paper negative. Fibers run through the image and can soften the smallest outlines before the negative is printed.',
      'Compare the sky with the dark cliffs. Increase Paper texture and inspect the tone inside a broad region as well as a fine edge.',
      'This is a display of a negative, independent of any later positive print. Actual paper texture depends on the support and treatment, and reversal alone does not identify a calotype.',
      'Show a paper-negative interpretation with reversed brightness. Preserve recognizable shapes. Verify fine detail and the paper texture independently of overall density.',
      [['Negative density',57,'Darken the record of bright areas.'],['Paper texture',54,'Reveal fibers across the sheet.'],['Diffusion',29,'Soften fine transitions in the record.']],
      `float a=pow(max(.0001,bwA(uv,3.8*k.z)),1.64-1.19*k.x);
       float grain=toothA(q)*.48+.21*(noise(q*.16)-.5);
       return mix(#f7e6bd,#362635,a)+grain*k.y;`,
      'The Getty calotype project focuses on paper negatives. The Eastman Museum explains how a single negative could supply multiple positive prints. Here the reversed tonal scale and paper interference are shown before that positive printing step.',
      'Set Paper texture to zero. Compare the direction of the tonal scale with Salted paper print. Restore Paper texture without changing Diffusion.',
      'Use a light wall and a deep shadow as a reference pair. Check that the brighter subject prints darker in the negative and that a textured support remains evident through large areas.'],
    ['daguerreotype','Daguerreotype reflection','plate gem reflection',
      'The same detailed metal image can look positive against a dark reflection and partly negative against a bright one. A moving reflection can change which details you see.',
      'Drag the reflected light across the dark rocks. Notice the point where they look brighter than the tower and contrast falls away.',
      'A monitor cannot reproduce the actual angle dependence of a polished silver plate. The island keeps its original left-right orientation so you can compare it with other looks.',
      'Simulate a mirrorlike direct-positive plate with one moving reflection. Keep the fine drawing sharp and verify that bright and dark reflections change the apparent polarity.',
      [['Reflection position',35,'Slide the lit area across the polished field.'],['Reflection width',47,'Change how much of the plate catches light.'],['Silver contrast',69,'Control separation between detailed image and mirror.']],
      `float a=reflectionA(uv,k.x,.044+.48*k.y);
       float t=(v-.5)*(.46+.83*k.z);
       float b=.47+.12*a+t*(1.-1.93*a);
       return mix(#181d28,#fbf4df,clamp(b,0.,1.))+.043*toothA(q);`,
      'The Library of Congress describes a direct image on polished silver-plated copper. A preservation study explains the viewing-angle effect. This simplified reflection band can locally reverse contrast without making the underlying object a printable negative.',
      'Widen the reflection. Sweep it over the red stripe and watch the local contrast pass through a minimum. Compare with a paper negative that stays reversed across the sheet.',
      'Inspect the same pair of tones under dark and bright reflected fields. Confirm local contrast can reverse without shifting the geometry or blurring the engraved-looking detail.'],
    ['ambrotype','Ambrotype · dark backing','gem',
      'A thin photographic negative on glass can read as a positive against darkness. A light backing reveals the opposite relationship between the transparent and dense areas.',
      'Move the backing edge across the sky and the roof. Compare the same two surfaces on opposite sides of the backing.',
      'This is a model of contrast reversal. Physical density, scattering and surrounding reflections determine the appearance of an actual glass image.',
      'Show a glass image with a movable dark backing. Keep the photographic layer fixed and verify that the dark support makes the same layer read as a positive.',
      [['Dark backing',68,'Move an opaque backing beneath the glass from the left.'],['Image coverage',62,'Vary the opacity of the pale image material.'],['Glass glint',33,'Add a narrow reflection independent of the backing.']],
      `float backing=1.-smoothstep(k.x-.004,k.x+.004,uv.x);
       float base=mix(.96,.042,backing);
       float amount=smoothstep(.04,.96,v)*(.35+.65*k.y);
       vec3 b=mix(vec3(base),#afaba0,amount);
       return b+k.z*.26*reflectionA(uv,.58,.045)+.037*toothA(q);`,
      'The George Eastman Museum explains the role of a dark backing behind a lightly exposed collodion negative on glass. The example uses a pale variable-opacity image above a backing with two brightness levels. Only the support moves.',
      'Set Glass glint to zero. Slide Dark backing through the tower until half is backed by black and half by white. Compare which side appears positive.',
      'Use one unchanging image layer. Check that a dark support and a bright support produce opposite contrast relationships at the same pair of points.'],
    ['tintype','Hand-colored tintype','tint hand gem',
      'A dark iron support supplies deep shadows beneath a pale image. Local hand-applied color can draw attention to one feature without coloring the entire plate.',
      'Increase the painted accent on the roof. Compare it with the uncolored sea and the dark edge of the plate.',
      'The dark support and a localized tint illustrate one type of object. A tintype need not carry hand coloring. The study keeps the original scene orientation.',
      'Build a monochrome plate on a dark iron-colored ground. Add one local translucent tint. Verify neutral areas stay neutral and shadow detail survives under the accent.',
      [['Image brightness',68,'Lift the pale record above the dark support.'],['Painted accent',69,'Strengthen a local red tint on the plate.'],['Plate margin',41,'Reveal more dark support around the image.']],
      `vec3 base=mix(#15141c,#e8d9bf,pow(max(v,.0001),1.16)*(.54+.46*k.x));
       float red=smoothstep(.09,.26,c.r-c.g);
       base=mix(base,base*#fa7463,k.y*red);
       float edgeMask=ringA(uv+.002*noise(q*.074),.005+.043*k.z);
       return mix(base,#201b20,edgeMask)+.083*toothA(q);`,
      'The Library of Congress identifies the support as a dark-coated metal, usually iron. The Met preserves examples with added local color. Here the underlying image is monochrome, the red wash is separate and the plate edge remains visible.',
      'Set Painted accent to zero. Pin the neutral plate, restore tint and check the sky and rocks for unintended changes.',
      'Compare tinted and untinted versions on the same dark ground. Check coverage of the selected accent and verify detail in its shadows remains visible.']
  ],[
    ['photogram','calotype','Contact shadow or paper negative?','Look inside the tower. Which picture contains the painted stripe, and which records only coverage?'],
    ['daguerreotype','ambrotype','Moving reflection or moving support?','Identify whether the change in contrast comes from a reflected field or a dark layer behind the image.'],
    ['ambrotype','tintype','Glass or dark metal?','Slide the backing on the glass. Compare the result with an image supported directly on a dark plate.']
  ],paper);

  addArtStudies('Ink, pigment and light',sources,[
    ['albumen','Albumen silver print','gem carbon',
      'A smooth coating holds fine photographic detail close to the paper surface. A narrow sheen can pass over the picture without moving the underlying tones.',
      'Inspect the rail and window against the wall. Move the reflection across a detailed edge and compare the edge away from the glare.',
      'An aged glossy print can vary widely in color and condition. Neither a warm tone nor a reflective surface alone identifies albumen.',
      'Place a fine warm photographic record on smooth coated paper. Preserve the edge detail and check the same region under and away from the surface reflection.',
      [['Surface gloss',56,'Intensify the reflected strip.'],['Glare position',56,'Move the sheen over the printed image.'],['Image tone',54,'Change the dark print tone from cool gray to warm brown.']],
      `vec3 dark=mix(#292037,#653619,k.z);
       vec3 b=mix(dark,#f6ebd0,smoothstep(.03,.97,v));
       return mix(b,#fffdf5,.49*k.x*reflectionA(uv,k.y,.085))+.035*toothA(q);`,
      'The George Eastman Museum locates the silver image in a coating on the surface of an albumen print. The study keeps the source detail sharp and uses a mobile sheen to contrast the coated surface with the softer paper fibers in a salted paper print.',
      'Compare the window edge with Salted paper print. Set Surface gloss low first, then move the reflection over that same edge.',
      'Inspect a high-frequency detail and a broad shadow with glare suppressed. Repeat with sheen present to verify the surface and image can be adjusted independently.'],
    ['carbon-print','Carbon transfer print','nga carbon graphic',
      'Dense areas in a carbon image can contain more pigmented gelatin. Their slight relief and stronger sheen can make dark shapes emerge from the paper.',
      'Sweep the reflection over the rocks. Compare their response with the much lighter clouds and wall.',
      'The relief is deliberately exaggerated. A screen cannot reproduce the actual surface height, and carbon prints need not use one fixed pigment color.',
      'Emphasize the slight relief and gloss of a dense pigment image. Preserve the original value structure. Check that the shadow areas carry stronger surface cues than the highlights.',
      [['Gelatin relief',51,'Emphasize height changes in the dark image.'],['Reflection position',35,'Slide light across the raised passages.'],['Pigment warmth',54,'Warm the pigment without warming the paper.']],
      `float dense=pow(max(0.,1.-v),1.04);
       vec3 b=mix(#f8edda,mix(#191725,#612d1b,k.z),dense);
       vec2 d=px*vec2(1.42,.84);
       float slope=bwA(uv-d,1.3)-bwA(uv+d,1.3);
       return b+dense*(reflectionA(uv,k.y,.102)*.34+.42*k.x*slope)+.052*toothA(q);`,
      'The National Gallery of Art explains the transfer of a pigment image in gelatin. The Illinois preservation guide describes thicker dark regions with a stronger sheen. Brightness controls both a shallow relief model and the extent of the reflection here.',
      'Pin the reflection over a dark rock face. Move it onto the sky while leaving Gelatin relief unchanged. Compare with the all-over gloss of Albumen silver print.',
      'Check that a grazing light reveals the strongest relief in dense tones. Verify pale passages retain paper texture and pigment color remains stable away from glare.'],
    ['gum-print','Gum bichromate print','gem nga',
      'Separate layers of pigment can place warm and cool marks in different parts of a soft image. Uneven coverage makes one passage look brushed back and another look dense.',
      'Check how the cool layer sits against a warm roof. Increase local clearing and inspect the softer gaps in the pigment.',
      'The demonstration uses two invented color masks. It does not predict the response of physical materials or reproduce an individual printer’s hand adjustments.',
      'Build a soft photographic picture from independently controlled pigment layers. Preserve the broad silhouette and inspect local clearing separately from changes in overall strength.',
      [['Warm pass',69,'Add ochre and rust to warm passages.'],['Cool pass',74,'Increase the darker blue layer.'],['Local clearing',33,'Open irregular passages of exposed paper.']],
      `vec2 u=uv+px*(vec2(noise(q*.058),noise(q*.083))-.5)*3.;
       vec3 b=soft(u,2.38);
       float local=smoothstep(.17,.79,noise(q*.014)+.27*toothA(q));
       float coat=1.-k.z*local;
       vec3 base=mix(#ffedc7,#a44122,k.x*coat*clamp(1.16-b.b,0.,1.));
       base*=mix(vec3(1.),#154574,k.y*coat*clamp((1.-b.r)*1.44,0.,1.));
       return base+.15*toothA(q);`,
      'The Eastman Museum notes that a gum image can be locally adjusted and receive further pigment layers. The controls separate two illustrative passes from a single spatial mask that clears some of both. The result uses broad soft shapes.',
      'Lower Local clearing to zero. Inspect each pass alone and then together. Increase clearing without changing either color pass.',
      'Review each pigment layer in isolation, then their overlap. Verify selected clearings expose the support without destroying the important contour.'],
    ['bromoil','Bromoil inking','gem',
      'A photographic pattern can control where a brush deposits oily ink. Dark brush deposits and open paper can coexist with a broad photographic tonal structure.',
      'Look for a grainy ink deposit on the rocks and its gradual falloff in the clouds. Increase Brush size while holding the ink amount fixed.',
      'The noise and brush marks are illustrative. They cannot recreate the response of gelatin to moisture or determine how an actual print was inked.',
      'Translate a photographic value pattern into selective brushed ink. Preserve large shapes. Check the texture of the dark deposit and the open light areas independently.',
      [['Brush size',41,'Enlarge the textured ink patches.'],['Ink charge',63,'Darken receiving areas.'],['Highlight rejection',52,'Keep the lightest areas clear of ink.']],
      `float scale=2.+17.*k.x;
       float t=noise(turnA(q,-.57)/vec2(scale*1.72,scale*.54));
       float grain=.8*t+.44*noise(q*.51)+.22*toothA(q);
       float hold=1.-smoothstep(.15,.98-.51*k.z,bwA(uv,1.34));
       float ink=clamp(hold*(.31+1.6*k.y)*(.46+grain),0.,1.);
       return mix(#f6ebd3,#222327,ink)+.066*toothA(q);`,
      'The George Eastman Museum explains that a bromoil image receives an ink treatment after the original silver image has been removed. This digital study uses brightness to influence a textured deposit, with less ink in selected highlights.',
      'Pin the coarser texture. Increase Highlight rejection while holding Ink charge steady. Compare the newly open paper with the deposit in shadow.',
      'Compare a continuous gradient with the inked result. Verify the amount of ink rises toward the intended dark areas without filling the lightest paper.'],
    ['photogravure','Photogravure','nga',
      'Small ink-bearing pits can produce a nearly continuous range of printed tones. Fine irregular grain becomes more obvious as the picture is magnified.',
      'Compare the even sky with the dark water. Enlarge the grain and inspect its irregular distribution beside a regular halftone screen.',
      'The source image controls a grain field on screen. Its scale is exaggerated, and the demonstration cannot model actual plate depths or wiping.',
      'Preserve a continuous photographic tonal scale with fine irregular ink texture. Hold the composition fixed. Compare close grain with the distant impression and avoid a visible regular dot grid.',
      [['Pit scale',28,'Enlarge the irregular grain.'],['Ink depth',56,'Deepen the dark impression.'],['Plate tone',35,'Retain a slight veil in the lightest areas.']],
      `float d=.85+4.8*k.x;
       float p=hash(floor(q/d))-.5;
       float grain=p*(.24+.24*noise(q/d*1.5));
       float dark=pow(max(1.-v,.0001),1.53-1.11*k.y);
       float ink=clamp(dark+grain*sqrt(dark)+.16*k.z,0.,1.);
       return mix(#fbedd0,#26211e,ink);`,
      'The National Gallery of Art explains how photogravure uses photographic information to etch an ink-printing plate. Under magnification a fine grain becomes apparent even when the overall tone looks continuous. The preview combines an irregular texture with a continuous tonal field.',
      'Pin the default at normal size. Raise Pit scale. Compare the grain orientation with Dot halftone and look for the absence of regular rows.',
      'View a smooth sky at the intended size and magnified. Retain the tonal transition without a periodic dot screen and check the printed shadow detail.'],
    ['collotype','Collotype','graphic',
      'A fine network of irregular lines can carry tone without a regular halftone grid. From a distance the printed image reads as continuous shading.',
      'Increase Network scale until the threadlike cells in the sky and midtones are clear. Compare them with Photogravure grain.',
      'The digital network is generated from a warped cell pattern. It is an illustration of reticulation and cannot identify the printing process of a historical image.',
      'Suggest a collotype with fine irregular reticulation. Keep photographic shading legible and verify a threadlike network appears only under closer inspection.',
      [['Network scale',27,'Increase the size of the reticulated cells.'],['Thread width',29,'Broaden the fine dark paths.'],['Ink contrast',54,'Strengthen light and dark separation.']],
      `vec2 f=(q+4.*vec2(noise(q*.11),noise(q*.08+17.)))/(3.6+17.*k.x);
       float network=1.-smoothstep(.012,.06+.36*k.y,screenCellA(f).z);
       float t=clamp((v-.5)*(.62+.95*k.z)+.53-.29*network*(1.08-v),0.,1.);
       return mix(#1f1b1b,#fff5de,t)+.065*toothA(q);`,
      'Moderna Museet describes the irregular threadlike reticulation of a collotype plate. An enlarged cell boundary in this preview isolates that characteristic texture from its photographic tone. It uses no regular dot lattice.',
      'Raise Network scale while holding Thread width still. Compare the borders of the cells with the isolated grain in Photogravure.',
      'Inspect the enlarged image for a continuous irregular network, then reduce it and check that broad transitions still appear continuous.']
  ],[
    ['salt-print','albumen','Embedded or surface-held detail?','Compare the edge of the rail and the sheen over the wall.'],
    ['albumen','carbon-print','Overall gloss or dense-area sheen?','Move a reflection over dark and pale passages. Which areas keep the strongest surface response?'],
    ['gum-print','bromoil','Pigment layers or brushed ink?','Compare the separate color passes with the dark deposit and open highlights.'],
    ['photogravure','collotype','Fine pits or a network?','Enlarge the grain of each method and look for isolated marks versus connected threads.']
  ],paper);
  addArtStudies('Photographic color',sources,[
    ['autochrome','Autochrome grain screen','nga',
      'Small colored filters break a picture into separate samples of light. At a distance the eye blends those points into areas of color.',
      'Increase Grain size. Look for red-orange, violet and green points and the dark material between them. Compare the picture at a smaller size.',
      'These filter colors are a display approximation. The preview enlarges the grain dramatically and mixes in the smooth picture to illustrate viewing distance.',
      'Create an irregular three-color screen over a transparency. Keep the underlying shape. Check individual color grains at close range and integrated color at a distance.',
      [['Grain size',24,'Enlarge the scattered filter grains.'],['Dark spacing',23,'Darken the narrow spaces between grains.'],['Magnified view',61,'Favor individual filtered samples over the blended view.']],
      `vec3 grain=screenCellA(q/(1.15+8.68*k.x));
       vec3 dye=grain.x<.333?#ff6a30:grain.x<.666?#78d268:#8b6ccd;
       float t=dot(c,dye)/dot(dye,vec3(1.));
       vec3 points=dye*min(1.56,1.67*t)*smoothstep(.0,.012+.32*k.y,grain.z);
       vec3 smoothColor=richA(c,.78)*#f1e7d5;
       return mix(smoothColor,points,k.z);`,
      'The National Gallery of Art describes the random screen of dyed starch grains and the carbon dust between them in an Autochrome. Light passes through this filter mosaic. The example uses procedural cells and a synthetic smooth reference for comparison.',
      'Set Magnified view high. Increase Grain size and follow one colored patch across a light and dark surface. Reduce magnification to compare the broad colors.',
      'Verify the grain pattern lacks a regular repeating triad and that each filter type has an appropriate brightness response. Inspect both magnified and integrated versions.'],
    ['dye-transfer','Dye transfer registration','transfer carbon',
      'Three separate color records meet on one receiving surface. When just one shifts, a thin colored fringe appears along the edge where it no longer lines up.',
      'Center Cyan offset and Magenta offset at 50. Move one by a few steps and inspect both sides of the white tower.',
      'These are simplified RGB complements for three dye records. Real dye spectra, contrast curves and paper affect which fringe colors you see.',
      'Recombine three registered dye records on one pale surface. Preserve the yellow reference layer. Check each alignment independently at a high-contrast edge.',
      [['Cyan offset',58,'Move the cyan record horizontally. Center for registration.'],['Magenta offset',43,'Move the magenta record vertically. Center for registration.'],['Dye density',64,'Deepen the three layers together.']],
      `float x=(k.x-.5)*16.,y=(k.y-.5)*16.;
       vec3 dye=1.-vec3(src(uv-vec2(x,0.)*px).r,src(uv-vec2(0.,y)*px).g,c.b);
       return pow(max(vec3(.002),1.-dye),vec3(.57+.86*k.z))*#fff8ec;`,
      'The Art Institute of Chicago describes separate matrices carrying cyan, magenta and yellow dyes. The Illinois preservation guide notes that registration errors can show along high-contrast edges. The simulation treats the three image channels as complementary records.',
      'Center both offsets. Pin the aligned image. Change only Cyan offset, then restore it before moving Magenta offset.',
      'Check a neutral edge with all records aligned. Move one record at a time and verify the direction and color of the resulting fringe against a fixed reference.']
  ],[
    ['autochrome','dye-transfer','Colored screen or registered dye layers?','Inspect the smooth sky first, then the tower edge. Look for distributed grains versus a displaced color boundary.']
  ],paper);
})();
