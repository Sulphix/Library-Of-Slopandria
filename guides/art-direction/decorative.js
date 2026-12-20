// Distinct workshop operations on a newly drawn coast. References establish
// a technique, never prescribe the motifs, subjects or meaning of an object.
(() => {
  const sources={
    "wood": [
      "Asian Art Museum · Woodblocks and registration",
      "https://education.asianart.org/resources/the-ukiyo-e-woodblock-printing-process/"
    ],
    "fx": [
      "Fitzwilliam Museum · Paper, ink and special effects",
      "https://yoshitoshi.fitzmuseum.cam.ac.uk/techniques/"
    ],
    "paper": [
      "Smithsonian · Japanese printing techniques",
      "https://asia.si.edu/explore-art-culture/interactives/reading-japanese-prints/glossary/"
    ],
    "lac": [
      "The Met · East Asian lacquer terminology",
      "https://www.metmuseum.org/essays/lacquerware-of-east-asia"
    ],
    "tray": [
      "The Met · Okada Yūji’s wave tray",
      "https://www.metmuseum.org/art/collection/search/77015"
    ],
    "cn": [
      "Asian Art Museum · Chinese lacquer",
      "https://exhibitions.asianart.org/exhibitions/delightful-luxury-the-art-of-chinese-lacquer/"
    ],
    "shell": [
      "The Met · Mother-of-pearl in lacquer",
      "https://www.metmuseum.org/exhibitions/listings/2006/mother-of-pearl/photo-gallery"
    ]
  };
  const sheet=`
    float plateA(vec2 u) {return 1.-smoothstep(26.,50.,depthAt(u));}
    float redA(vec2 u){vec3 b=soft(u,.75);return smoothstep(.075,.32,b.r-max(b.g,b.b));}
    vec3 woodprint(vec2 u){
      vec3 b=soft(u,1.42);
      float t=floor(lum(b)*5.+.68)/5.;
      vec3 col=mix(#193550,#ffe9bf,t);
      col=mix(col,#bf4d31,redA(u)*.86);
      col=mix(col,#30594e,smoothstep(.04,.23,b.g-b.r)*plateA(u)*.63);
      return mix(col,#28323b,.72*edge(u,.77))+.045*fiberA(u*res);
    }
    float glossA(vec2 pos,float x,float width){
      float a=abs(pos.x+.26*pos.y-1.26*x)/width;
      return exp(-a*a);
    }
    float fleckA(vec2 q,float size,float count,float amount){
      vec2 p=q/size,i=floor(p);
      vec2 f=fract(p)-.2-.60*vec2(hash(i+32.),hash(i+92.));
      float seed=hash(i+5.);
      float r=(.063+.17*hash(i+45.))*amount;
      return step(seed,count)*(1.-smoothstep(max(.001,r-.56/size),r+.56/size,length(f)));
    }
  `;
  addArtStudies('Japanese print effects',sources,[
    ['kento','Kento registration','wood',
      'Separate color blocks must land in the same position as the first outline. Small errors leave narrow light gaps on one side and color beyond the contour on the other.',
      'Start with both offsets centered. Nudge the red block to the right and inspect the tower stripe and the roof.',
      'The digital marks represent alignment errors in a single pass. Real paper can stretch, and edges can print unevenly even with good registration.',
      'Separate the key outline and the red color pass. Preserve the drawing. Verify clean registration at zero offset, then demonstrate one deliberate displacement.',
      [['Red offset X',72,'Center at 50 percent for horizontal registration.'],['Red offset Y',37,'Center at 50 percent for vertical registration.'],['Key line',64,'Darken the fixed key-block contour.']],
      `vec2 delta=(k.xy-.5)*px*21.;
       vec3 base=mix(#194868,#ffe5af,floor(v*5.+.56)/5.);
       base=mix(base,#bd3f24,redA(uv-delta));
       return mix(base,#1a2131,k.z*edge(uv,.96))+.07*fiberA(q);`,
      'The Asian Art Museum describes registration marks called kento used to position paper across successive blocks. Here a fixed image and one red mask isolate the alignment problem. Misregistration is the error that the marks help prevent.',
      'Set both offsets to 50. Pin the aligned result. Change Red offset X alone and compare the two ends of the same stripe.',
      'Check two distant points on a registered color pass. Confirm the alignment before introducing an offset, and measure its direction against the fixed outline.'],
    ['bokashi','Bokashi gradation','fx wood',
      'A single patch of color can fade continuously from deep ink to pale paper. The sky gains distance while the roof and tower keep flat, definite edges.',
      'Follow the blue from the top of the sky down toward the horizon. Narrow its fade without moving the outlined roof.',
      'The even digital ramp leaves out pressure and pigment variations. A whole-frame gradient can accidentally tint the subjects in front of the sky.',
      'Grade the sky inside its own printed area. Keep the key lines and foreground flat. Check how smoothly the deep blue reaches the paper near the horizon.',
      [['Band height',56,'Move the center of the fade.'],['Fade length',64,'Stretch the gradual change.'],['Ink load',84,'Deepen the blue at the top.']],
      `float h=.51+.41*k.x,w=.038+.41*k.y;
       float a=smoothstep(h-w,h+w,uv.y)*k.z;
       vec3 sky=mix(#fff4d8,#10508b,a)+fiberA(q)*.065;
       return mix(woodprint(uv),sky,(1.-plateA(uv))*smoothstep(.0,.11,c.b-c.r));`,
      'The Fitzwilliam Museum describes bokashi as graded tone within a printed block. The printer can vary pigment across a sky. The study limits the fade to distant blue areas using color and depth masks.',
      'Pin a short fade. Extend Fade length without changing Band height. Check that the same point on the red roof retains its color.',
      'Sample the top, center and bottom of the intended area. Verify an ordered color transition and confirm adjacent flat shapes are unchanged.'],
    ['atenashi','Atenashi bokashi','fx',
      'A soft patch with an irregular boundary suggests pigment brushed into water. Changing its center or spread can place a pool of mist behind a sharp silhouette.',
      'Slide the haze from the open sky toward the lighthouse. Notice how it forms local clouds instead of one straight band.',
      'A noise field cannot reconstruct the choices of an individual printer. This illustrates one irregular transition and leaves the same pigment pattern fixed between frames.',
      'Add a local, softly graded cloud of color with an uneven boundary. Keep the foreground contour sharp. Verify the effect falls off on all sides.',
      [['Cloud center',46,'Shift the pool horizontally.'],['Spread',55,'Widen the brushed area.'],['Unevenness',64,'Introduce irregular variations in the wash.']],
      `float a=noise(q*.009)+.43*noise(q*.031)+.18*noise(q*.065)-.78;
       float d=length((uv-vec2(.1+.8*k.x,.746))*vec2(1.48,2.1));
       float h=1.-smoothstep(.0,.31+.74*k.y,d+.36*k.z*a);
       vec3 sky=mix(#263451,#ffddae,h)+.07*fiberA(q);
       return mix(woodprint(uv),sky,(1.-plateA(uv))*.9);`,
      'The Fitzwilliam Museum describes atenashi bokashi as an irregular variation made by brushing pigment and water together on a block. Different impressions may differ. The on-screen cloud uses several fixed noise scales in a local fade.',
      'Set Unevenness to zero. Pin the smooth oval and restore the irregular wash. Compare the local boundary with the straight band in Bokashi gradation.',
      'Check an area through the center of the wash and another at its edge. Preserve an irregular falloff while keeping the main silhouette intact.'],
    ['karazuri','Karazuri · blind printing','fx paper',
      'An uninked relief can be visible through tiny light and shadow pairs. A bright line on one edge and shade on the other suggest a pressed paper surface.',
      'Reverse the raking light. Watch the raised lines trade their light and dark sides without adding pigment.',
      'The digital relief is inferred from image brightness. It cannot reproduce paper deformation or the angle-dependent feel of an original print.',
      'Build a blind-printed line motif on a single paper color. Preserve the main contours. Reverse a grazing light and verify that the emboss remains visible without ink.',
      [['Raking light',34,'Rotate the light across the paper.'],['Line relief',61,'Deepen the edge shadows.'],['Raised width',31,'Broaden the pressed lines.']],
      `vec2 d=px*axisA(k.x*5.72)*(.81+1.6*k.z);
       float t=edge(uv+d,.6+1.7*k.z)-edge(uv-d,.6+1.7*k.z);
       return #ede4ca+fiberA(q)*.09+t*(.12+.64*k.y);`,
      'A karazuri impression uses the interaction between a carved block and damp paper without a colored ink pass. The Fitzwilliam examples show delicate white-on-white marks. Here directional differences across an edge mask suggest fine relief.',
      'Use Raking light at 10 and 65 with the other settings held fixed. Follow one fine line on the lantern.',
      'Remove colored detail. Compare a relief under opposing light directions and verify that highlights and contact shadows exchange sides.'],
    ['kimedashi','Kimedashi · raised forms','paper fx',
      'Larger shapes pressed up from the sheet can read as shallow paper sculpture. A wide, light-catching edge makes a broad raised form easier to see.',
      'Follow the boundary of the raised pale tower and the larger cliffs. Compare their broad slopes with the fine lines of Karazuri.',
      'The shapes are selected by tonal range and can merge unintentionally. The virtual paper does not bend around overlapping layers.',
      'Raise broad paper shapes inside the original silhouette. Keep the sheet nearly monochrome. Verify broad relief reads distinctly from fine impressed linework.',
      [['Relief depth',63,'Increase the slope against the side light.'],['Shape threshold',48,'Raise fewer and brighter regions.'],['Shoulder width',46,'Broaden the transition to the sheet.']],
      `vec2 dir=vec2(.81,.59)*px*(1.+6.*k.z);
       float t=.25+.45*k.y;
       float lo=smoothstep(t-.07,t+.07,bwA(uv-dir,1.8+1.2*k.z));
       float hi=smoothstep(t-.07,t+.07,bwA(uv+dir,1.8+1.2*k.z));
       float raised=smoothstep(t-.07,t+.07,bwA(uv,2.5));
       return #dbcdb0+.087*raised+(hi-lo)*(.085+.4*k.x)+.05*fiberA(q);`,
      'The Smithsonian glossary distinguishes kimedashi, in which larger areas of damp paper are pushed into recesses, from fine karazuri impressions. The study thresholds a softened image to define broad shapes and lights their edges.',
      'Raise Shape threshold until only bright surfaces remain raised. Increase Shoulder width and compare the result with a narrow impressed line.',
      'Compare wide and narrow features under the same light. Check that raised areas read as broad connected forms and do not collapse into an outlined drawing.'],
    ['nunomezuri','Nunomezuri · cloth impression','fx',
      'A small woven texture pressed into selected areas lets the same paper suggest cloth. The change in surface is localized even when the printed colors stay still.',
      'Look for the relief of crossing threads on the pale wall and sail. Enlarge the weave and compare with the smooth sky.',
      'This relief is a regular grid on an image plane. A real textile may contain uneven threads and its imprint depends on pressure and paper.',
      'Impress a cloth texture into selected light shapes without changing their printed color. Keep the sky smooth and inspect the border of the texture mask.',
      [['Thread pitch',51,'Enlarge the cloth repeat.'],['Weave angle',24,'Rotate the grid independently of the picture.'],['Pressure',72,'Deepen the appearance of the imprint.']],
      `vec2 f=turnA(q,k.y*1.39)/(4.+14.*k.x);
       vec2 p=fract(f)-.5;
       float weave=mod(floor(f.x)+floor(f.y),2.);
       float relief=sin(tauA*mix(p.x,p.y,weave))*smoothstep(.5,1.,1.-abs(mix(p.y,p.x,weave)));
       float area=plateA(uv)*smoothstep(.42,.81,v);
       return woodprint(uv)+area*.33*k.z*relief;`,
      'For nunomezuri a fabric or gauze surface on the block transfers an impression to the paper. The Fitzwilliam example uses it on a cartouche. This study applies an alternating thread relief to selected pale regions.',
      'Lower Pressure, then pin. Raise it without changing Thread pitch. Watch the texture stop at the edge of the pale wall.',
      'Check the imprint at close range and at delivery size. Verify coverage follows the intended mask and that no continuous grid crosses unrelated shapes.'],
    ['mokumezuri','Mokumezuri · woodgrain','paper fx',
      'A real block can contribute its own visible grain. Parallel fibers and nested growth curves give broad flat color fields a direction.',
      'Trace grain around the dark knot in the water. Increase Ring spacing and compare the same printed color away from the knot.',
      'These curved paths are procedural. The pattern is an impression on a picture and will stay on the sheet as the camera moves.',
      'Print a directional woodgrain field in the picture. Preserve the drawing. Check that rings bend around a local knot without changing the underlying color blocks.',
      [['Ring spacing',44,'Spread neighboring grain bands.'],['Knot strength',68,'Curve the fibers around a local knot.'],['Grain ink',66,'Deepen the second print impression.']],
      `vec2 p=(q-vec2(.76,.27)*res)*vec2(.37,1.);
       float a=p.y+.15*p.x+5.*noise(q*vec2(.006,.032));
       float cur=length(p*vec2(.96,1.3));
       float t=mix(a,cur,k.y*exp(-dot(p,p)*.00014));
       float pattern=pow(.5+.5*cos(tauA*t/(3.+9.*k.x)),3.);
       return woodprint(uv)*(1.-k.z*.44*pattern*(.2+.8*smoothstep(.08,.33,c.b-c.r)));`,
      'The Smithsonian describes transferring the grain of a wooden block to paper. A related Fitzwilliam example uses the grain as a decorative print element. Here a gently bent set of bands suggests the way grain can wrap around a knot.',
      'Turn Knot strength to zero and pin the grain. Increase that control only. Compare the local bend with the bands at the far side of the water.',
      'Follow one line through a broad field and around the knot. Check the continuity of the grain and inspect whether dark lines overwhelm thin contours.'],
    ['gofun','Spattered gofun','fx wood',
      'Opaque pale droplets can sit on top of a finished color print. Crossing a dark edge makes the marks look like bright spray or falling snow.',
      'Trace light droplets across the dark water and the shoreline. Increase their size without moving the underlying printed shapes.',
      'This is a fixed fleck pattern on the sheet. Real spatters vary in size, clustering and direction. Their position cannot establish the pigment used.',
      'Add a final opaque white spatter pass across selected areas. Keep the underlying print sharp and verify that droplets cover dark ink where they overlap.',
      [['Droplet size',46,'Enlarge individual marks in place.'],['Density',58,'Include more marks from the same pattern.'],['Spray height',38,'Raise the band of greatest coverage.']],
      `float t=exp(-19.*pow(abs(uv.y-(.85*k.z+.04)),2.));
       float a=fleckA(q,14.,k.y*(.18+.82*t),.41+1.6*k.x);
       float b=fleckA(q+25.,6.,k.y*(.09+.68*t),.43+1.4*k.x);
       return mix(.76*woodprint(uv),#fffcec,max(a,b));`,
      'The Fitzwilliam Museum illustrates a shell-derived white pigment added after the color printing. Its example also has white marks reserved within the original blocks. This digital pass only illustrates the added, covering marks.',
      'Move Spray height until the band crosses the dark rocks. Raise Droplet size and compare a mark over light paper with one over a dark contour.',
      'Isolate the white pass. Confirm the marks extend over already printed edges where intended and stay legible in the delivered image.'],
    ['kirazuri','Kirazuri · mica sparkle','fx paper',
      'Fine reflective flakes catch the light in selected areas. A dark background makes the shifting points stand out without turning the whole area white.',
      'Sweep the reflection across the sea. Look for individual points lighting up while adjacent ink stays dark.',
      'A flat screen cannot scatter light from actual mica. The moving highlight is a deliberate viewing control and has no physical link to the island’s sun.',
      'Use selective fine reflective flecks in the dark printed fields. Keep untouched paper quiet and check that changing the reflection reveals discrete sparkles.',
      [['Reflection position',53,'Pass a broad light over the simulated sheet.'],['Flake density',73,'Increase the number of reflective sites.'],['Flake scale',51,'Enlarge individual reflective sites.']],
      `float gloss=glossA(uv,k.x,.23);
       float flakes=fleckA(q,4.1,.95*k.y,.47+1.58*k.z);
       float water=smoothstep(.04,.31,c.b-c.r);
       vec3 base=mix(woodprint(uv),mix(#08162c,#15436c,v),water);
       return base+water*(.08+flakes)*(.22+.89*gloss)*#fff4c9;`,
      'The Fitzwilliam Museum describes mica as a local sparkle on Japanese prints, including dark water. The Smithsonian records more than one way to apply it. The preview assigns a set of small reflective sites and moves a broad synthetic reflection across them.',
      'Pin the reflection near one edge and move it toward the sail. Compare the response of the flecks with the fixed opaque marks in Spattered gofun.',
      'Compare a dark field inside and outside the effect mask. Verify individual points respond to an angle or lighting change while the supporting tone stays dark.'],
    ['tsuyazumi','Tsuyazumi · burnished black','fx',
      'A glossy black can carry a broad reflection beside a quiet matte black. Two equally deep shapes become distinguishable through their surface response.',
      'Move the sheen over the rocks. Look for a single broad streak over the printed darks with no isolated metal flakes.',
      'The virtual sheen follows a screen mask. It cannot tell whether a historical black was polished or made with a particular binder.',
      'Contrast a burnished black area with matte ink nearby. Keep both dark off the reflection. Sweep a virtual light and verify the polished region catches a continuous streak.',
      [['Sheen position',52,'Slide the highlight across dark shapes.'],['Polished area',47,'Include more of the middle tones.'],['Sheen width',36,'Spread the reflection over more paper.']],
      `float mask=1.-smoothstep(.15+.45*k.y,.18+.45*k.y,bwA(uv,1.2));
       float shine=glossA(uv,k.x,.04+.21*k.z);
       vec3 b=#10101b+.05*v+shine*vec3(.39,.43,.48);
       return mix(woodprint(uv),b,mask);`,
      'The Fitzwilliam Museum documents dark ink layers burnished to give particular areas a sheen. Here a tone mask chooses the polished regions. A separate broad reflection distinguishes this cue from mica particles.',
      'Set a narrow Sheen width and move Sheen position. Watch where the reflection stops at the edge of a dark region.',
      'Inspect the selected black region with the highlight both over it and away from it. Check its boundary and compare its response with adjacent matte marks.']
  ],[
    ['bokashi','atenashi','Gradient band or local wash?','Find the darkest part of the sky. Compare a broad horizontal fade with a local irregular transition.'],
    ['karazuri','kimedashi','Raised line or raised area?','Look at the wall and the rock face. Follow the relief inside each silhouette as well as around it.'],
    ['nunomezuri','mokumezuri','Cloth or woodgrain?','Compare the ordered crossings and the curved growth lines. Look for the boundary of each impression.'],
    ['gofun','kirazuri','White droplets or reflective flakes?','Sweep Reflection position. Compare with pale flecks sitting permanently over the ink.'],
    ['kirazuri','tsuyazumi','Sparkle or gloss?','Look for separate points of light in the water and a continuous band of light on black ink.']
  ],sheet);

  const lacquer=sheet+`
    float sceneMaskA(vec2 u){
      vec3 b=soft(u,1.3);
      float paper=smoothstep(.47,.67,lum(b));
      float blue=smoothstep(.05,.19,b.b-b.r);
      return max(redA(u),max(.78*paper,1.-blue)*plateA(u));
    }
    float goldShape(vec2 u,float cut){
      return mix(smoothstep(cut-.08,cut+.08,sceneMaskA(u)*bwA(u,1.3)),edge(u,.74),.38);
    }
    float plateHeight(vec2 u,float scale){
      return floor(bwA(u,1.8)*scale+.42)/scale;
    }
    vec3 shineA(float glint,float s){return mix(#94561f,#fff3a7,clamp(s*.83+.42*glint,0.,1.));}
  `;
  addArtStudies('Lacquer pictures',sources,[
    ['hiramaki','Hiramaki-e · flat sprinkled gold','tray lac',
      'Metal powder held in a thin picture layer catches the light over a dark surface. A patch of gold can stay visually flat even while it shines.',
      'Move the gleam from the roof to the sail. Look at where the warm gold stops against black.',
      'This simulation uses a tone mask and fine flecks. A real lacquer picture can combine several metals and multiple forms of relief.',
      'Add flat fields of sprinkled gold on dark lacquer. Keep edges level and verify that the glitter follows the picture mask without a raised rim.',
      [['Picture coverage',57,'Include more of the middle tones in gold.'],['Powder coarseness',34,'Group fine points into larger grains.'],['Gleam position',52,'Move the broad reflection.']],
      `float glint=glossA(uv,k.z,.21);
       float grain=hash(floor(q/(.8+2.7*k.y)));
       float area=goldShape(uv,.7-.59*k.x);
       vec3 b=shineA(glint,v*.71+.31*grain)*(.66+.39*grain+.32*glint);
       return mix(#140f18+glint*.054,b,area);`,
      'The Met identifies a flat sprinkled signature on Okada Yūji’s wave tray and distinguishes it from the raised decoration on the same work. In this example grain varies within the gold mask while the surrounding ground remains smooth.',
      'Set Gleam position near a dark edge. Change Powder coarseness and keep Picture coverage fixed. Check that the silhouette stays in the same place.',
      'Check the gold at two reflection angles. Verify grain remains confined to the flat picture and no artificial drop shadow lifts the edge.'],
    ['takamaki','Takamaki-e · raised gold','tray lac',
      'Building the design up from its ground gives the gold a raised edge. Light and shade on opposite sides of the raised passage separate it from flat sprinkled decoration.',
      'Look for a narrow bright lip and a dark side around the roof. Reverse the light and check which edge catches the light.',
      'This is a directional bevel on a mask. It has no side geometry and cannot create the parallax or cast shadows of actual built-up lacquer.',
      'Model raised gold decoration with a low profile and light-catching edges. Keep the dark field quiet. Verify the edge shading reverses when the light reverses.',
      [['Profile width',53,'Broaden the raised side of each motif.'],['Relief light',37,'Turn the virtual light around the ground.'],['Powder coarseness',37,'Enlarge the fine gold particles.']],
      `vec2 d=axisA(5.72*k.y)*px*(1.+5.*k.x);
       float a=goldShape(uv,.29);
       float lo=goldShape(uv-d,.29),hi=goldShape(uv+d,.29);
       float relief=hi-lo,grain=hash(floor(q/(1.+2.45*k.z)));
       vec3 b=shineA(relief+.28,v*.82+.14*grain)*(.84+.21*grain+relief*.6);
       return mix(#19111a,b,max(a,.52*max(lo,hi)));`,
      'The Met describes both a raised sprinkled picture and shell inlay on a single Japanese tray. Here the raised profile is the cue under study. Opposing samples of the same motif define its illustrated slope.',
      'Compare with Hiramaki-e, then increase Profile width. Turn Relief light while tracking one edge of the lighthouse.',
      'At identical framing compare a flat and a raised motif. Check opposing sides under a changing light and inspect thin details for merged bevels.'],
    ['nashiji','Nashiji · pear-skin ground','lac tray',
      'Many small metal flakes dispersed beneath a warm surface create a flecked field. A smooth dark silhouette becomes distinct against that field even without a bright contour.',
      'Look between the boat and the lighthouse. Increase flake density without changing the boundary of the smooth image.',
      'The example uses a two-dimensional distribution of flecks. The optical depth of multiple translucent lacquer coats is outside this study.',
      'Set a smooth motif against a warm, speckled pear-skin lacquer field. Keep the motif free of flecks and inspect the distribution at both close and normal viewing distances.',
      [['Flake density',74,'Fill more of the ground with scattered flecks.'],['Flake size',47,'Increase the visible size of each flake.'],['Warm coating',62,'Shift the field and the glints toward amber.']],
      `float a=fleckA(q*vec2(.79,1.13),5.1,k.x,.66+1.8*k.y);
       float b=fleckA(q.yx+6.,3.2,.73*k.x,.36+1.65*k.y);
       vec3 gold=mix(#ffe8a5,#ffad41,k.z);
       vec3 coat=mix(#362024,#963d19,k.z)*(.66+.68*v);
       float dark=smoothstep(.03,.85,sceneMaskA(uv)*(1.08-.34*v));
       return mix(mix(coat,gold,max(a,b)*.92),#15121b+.095*v,dark);`,
      'The Met describes nashiji as a warm speckled lacquer surface made with small flat metal flakes. The underside of the wave tray provides an example of a ground treatment. In this study the scattered field is separate from the picture.',
      'Lower Flake density until you see empty ground. Pin it, restore the flecks and check whether any spill over the dark tower.',
      'Inspect the boundary between the flecked ground and smooth motif. Verify the spread of flecks and that the silhouette holds when the image is reduced.'],
    ['raden','Raden · shell inlay','tray shell lac',
      'Pale shell pieces can flash different colors against a black lacquer field. Changes in hue stop at the edge of each inlaid piece.',
      'Move the reflection across the tower. Look for an abrupt change of sheen between neighboring pieces.',
      'The colored glints are synthetic. Real pieces can be cut individually and show complex angle-dependent iridescence. Mother-of-pearl techniques vary across East Asia.',
      'Place iridescent shell pieces into a smooth dark ground. Keep the subject silhouette intact and check that reflection colors change separately across neighboring pieces.',
      [['Shell scale',43,'Change the width of the inlay fragments.'],['Reflection angle',37,'Shift the color response of each piece.'],['Joint width',28,'Leave more dark ground between fragments.']],
      `float d=7.+36.*k.x;
       vec2 p=turnA(q,.29)/vec2(d,d*.72),f=fract(p);vec2 i=floor(p);
       float split=step(f.x,f.y);
       float seam=min(abs(f.x-f.y)*.71,.5-max(abs(f.x-.5),abs(f.y-.5)));
       float phase=hash(i+split*19.);
       float t=phase*.66+1.8*k.y+.14*sin(.076*q.x+phase*6.)+.11*noise(q*.083);
       vec3 shell=.71+.28*cos(tauA*(t+vec3(.0,.32,.63)));
       float area=max(sceneMaskA(uv)*.87,edge(uv,.81));
       float cut=smoothstep(.0,.8,seam*d-.085*k.z*d);
       return mix(#0e141b,shell*(.69+.38*v),area*cut);`,
      'Raden appears on Okada Yūji’s Japanese tray. The Met’s broader exhibition also includes intricate cut shell from other regions. This exercise confines the shifting reflection to triangular fragments of a newly designed landscape.',
      'Keep Shell scale fixed. Slide Reflection angle slowly, checking the color on two adjacent pieces. Increase Joint width last.',
      'Compare the same shell piece across two light angles. Verify the ground stays dark and the reflection changes stop at each boundary.'],
    ['qiangjin','Qiangjin · engraved gold','lac cn',
      'Fine gold lines seated in narrow incisions can pick out a drawing on a dark lacquer surface. A slim shadow beside the line can make the gold feel recessed.',
      'Inspect the inner edge of the railing and the incision just beside the bright line. Raise the groove width.',
      'An image edge can be too crowded to engrave. The groove and inlay are simulated separately and do not establish the buildability of a cut.',
      'Set a fine gold drawing into narrow lines on a lacquer surface. Preserve dark areas between incisions. Verify the lines appear seated below the surface.',
      [['Groove width',37,'Increase the margin around the gold line.'],['Gold width',38,'Widen the bright center.'],['Reflection position',52,'Change the gold brightness along a band.']],
      `float t=.58+1.3*k.y;
       float bright=edge(uv,t);
       float outer=edge(uv-(.55+1.85*k.x)*px,t+.65+2.*k.x);
       float gloss=glossA(uv,k.z,.25);
       vec3 lacquer=mix(#580f15,#a22519,v)+.059*gloss;
       vec3 base=mix(lacquer,#2d1213,.95*outer);
       return mix(base,shineA(gloss,.71),bright);`,
      'The Met describes qiangjin as gold placed in incised lines with lacquer as an adhesive. A dark, slightly wider impression beneath a fine bright edge stands in for the incision. This distinguishes a filled recess from raised metal partitions.',
      'Reduce Gold width and pin the picture. Enlarge Groove width, then compare the incisions with the bright partitions in Cloisonné enamel.',
      'Check a long line, an intersection and a narrow gap. Verify a continuous gilded center fits inside the intended dark incision.'],
    ['diaoqi','Diaoqi · carved lacquer','lac cn',
      'A picture can be cut into a buildup of many coats. Light on the stepped relief distinguishes the forms even when the surface has one dominant color.',
      'Look at the red cliffs. Change the number of relief levels and watch how broad shelves break into narrower steps.',
      'Brightness supplies an invented relief height. The number of modeled levels is unrelated to the number of coats on a historical object.',
      'Create a carved red lacquer relief with broad shallow levels. Preserve the subject outline. Test readability under more than one light angle without adding painted borders.',
      [['Relief levels',36,'Allow more cut heights.'],['Bevel width',55,'Widen the apparent slope between neighboring heights.'],['Light direction',31,'Turn the light over the carved surface.']],
      `float steps=3.+floor(k.x*10.);
       vec2 d=axisA(5.72*k.z)*px*(.86+5.25*k.y);
       float slope=plateHeight(uv+d,steps)-plateHeight(uv-d,steps);
       float h=plateHeight(uv,steps);
       return mix(#5b1414,#cf381b,h)+vec3(.95,.5,.36)*clamp(2.5*slope,-.39,.59)-.12*edge(uv,1.);`,
      'The Asian Art Museum and The Met describe carving into built-up lacquer. Red is one documented treatment among others. This shader derives a stepped height field from brightness, then uses a directional height difference to model the lit edges.',
      'Set Relief levels low. Move Light direction until one slope becomes bright. Raise Relief levels without changing the light and compare the stepped forms.',
      'Inspect the model under opposite light directions. Confirm the height order stays fixed while bevel highlights move and broad levels remain readable.'],
    ['tianqi','Tianqi · colored lacquer inlay','lac cn',
      'Contrasting lacquer can fill a cut area and leave one visually level surface. A shared reflection extending across the color change reinforces the flush finish.',
      'Slide a single sheen across a pale shape and the surrounding red. Look for the same reflection on each side of the color change.',
      'This study reduces a design to color masks. It does not show the depth of a cut or the work of leveling a lacquer inlay.',
      'Separate the motif into flush pieces of colored lacquer. Preserve broad contours. Verify one reflection crosses the boundaries without a raised lip.',
      [['Inlay threshold',48,'Change where the light inlay begins.'],['Cut detail',49,'Retain finer inlaid shapes.'],['Sheen position',52,'Move an unbroken reflection over the surface.']],
      `vec3 b=soft(uv,3.8-3.5*k.y);
       float mask=lum(b);
       float t=.47+.41*k.x;
       vec3 ground=mix(#231922,#ac201e,smoothstep(.34,.376,mask));
       ground=mix(ground,#f4c578,smoothstep(t-.015,t+.015,mask));
       ground=mix(ground,#376356,smoothstep(.03,.11,b.g-b.r)*.88);
       return ground+.22*glossA(uv,k.z,.117);`,
      'The Met groups multiple ways of filling lacquer with another color under the terms diaotian or tianqi. This example isolates a visually flat inlay using contrasting color regions. One broad reflection links their surfaces.',
      'Move Sheen position across the tower. Pin a fine inlay, lower Cut detail and compare how many separate shapes remain.',
      'Inspect the boundary between two contrasting colors under a moving highlight. Verify the surface reads as flush and small pieces remain separable.'],
    ['moxian','Moxian · polish reveal','lac',
      'A second color covering a raised pattern can be polished back until the higher areas show through. The level of the final surface determines how much of the buried drawing appears.',
      'Increase Polish depth slowly. Watch the highest bright areas emerge first, then join into larger shapes.',
      'This is a cross-section model with two artificial height fields. Polishing real material also changes its finish and may reveal much finer variations.',
      'Reveal the underlying colored design by lowering a virtual polished surface. Keep the original height order. Verify high features appear before low ones.',
      [['Polish depth',52,'Lower the cut through the filled surface.'],['Uneven base',39,'Introduce broad variations beneath the fill.'],['Cut softness',23,'Soften the revealed boundary.']],
      `float h=.92*bwA(uv,1.1)+.46*k.y*(noise(q*.021)-.5);
       float cut=1.04-1.11*k.x,w=.004+.13*k.z;
       float exposed=smoothstep(cut-w,cut+w,h);
       vec3 raised=mix(#973529,#e78a3b,v);
       return mix(#191c22,raised,exposed)+.079*glossA(uv,.46,.18);`,
      'The Met describes moxian as a polish-reveal variant of filled lacquer. The first design is built up, a second color fills around it and polishing reveals the distribution. Here a moving threshold represents the level reached by that final removal.',
      'Remove Uneven base and set Polish depth low. Raise only the depth. Compare the order in which clouds, walls and dark rocks emerge.',
      'Track two features with known heights as the plane moves. Verify the higher one emerges first and previously exposed features remain visible as the cut deepens.']
  ],[
    ['hiramaki','takamaki','Flat or raised gold?','Inspect where the gold ends against the ground. Which edge has a lit side and a shaded side?'],
    ['nashiji','raden','Metal flakes or shell pieces?','Compare the size, location and hue of individual reflective areas.'],
    ['cloisonne','qiangjin','Partition or incision?','Trace the bright lines. Look for a wire around a colored pool and a fine stroke seated inside a darker groove.'],
    ['diaoqi','tianqi','Carved levels or flush color?','Follow a reflection across two neighboring shapes and check for a stepped side.'],
    ['tianqi','moxian','Cut-in colors or polish reveal?','Inspect the silhouettes while lowering the surface through a hidden height pattern.']
  ],lacquer);

  Object.assign(sources,{
    "ikat": [
      "The Met · Warp, weft and double ikat",
      "https://www.metmuseum.org/essays/textiles-island-southeast-asia"
    ],
    "cloth": [
      "V&A · Cloth techniques from the African continent",
      "https://www.vam.ac.uk/articles/cloth-of-a-continent-africa-fashion"
    ],
    "india": [
      "The Met · Indian textile printing, dyeing and painting",
      "https://www.metmuseum.org/essays/indian-textiles-trade-and-production"
    ]
  });
  const cloth=`
    float clothRib(float p){return 1.-.33*pow(abs(fract(p)*2.-1.),3.);}
    vec3 dyedA(vec2 u,float n){
      vec3 b=soft(u,1.56);
      float y=floor(lum(b)*n+.5)/n;
      vec3 col=mix(#132650,#ffe2ac,y);
      return mix(col,#ab3d2c,smoothstep(.04,.31,b.r-b.g)*.98);
    }
    vec3 yarnA(vec2 q,float size,float amount,float levels,float axis){
      vec2 p=mix(q,q.yx,axis);
      float row=floor(p.x/size);
      float drift=amount*(hash(vec2(row,axis))-.5);
      vec2 s=vec2((row+.5)*size,p.y+drift);
      vec2 u=mix(s,s.yx,axis)*px;
      return dyedA(u,levels)*clothRib(p.x/size);
    }
    vec3 indigoA(float wax,float v,vec2 q){
      vec3 b=mix(#0b1742,#4664a2,v);
      return mix(b,#f3ecd1,clamp(wax,0.,1.))+.082*fiberA(q);
    }
  `;
  addArtStudies('Yarn-dyed pictures',sources,[
    ['warp-ikat','Warp ikat','ikat',
      'A picture dyed into lengthwise yarns before weaving can feather along those yarns. Small shifts in alignment are clearest where a horizontal boundary meets adjacent threads.',
      'Inspect the lighthouse stripe and the horizon. Increase Yarn shift and look for vertical fingers along each edge.',
      'The warp runs vertically in this study. A finished textile can be turned, and a feathered image by itself cannot identify how a real cloth was made.',
      'Map the picture onto dyed lengthwise threads before interlacing. Preserve the subject silhouette. Verify small shifts run along individual threads and stop at their boundaries.',
      [['Warp pitch',35,'Widen the vertical yarns.'],['Yarn shift',49,'Displace color lengthwise by a different amount per yarn.'],['Dye steps',43,'Allow more light and dark values on a thread.']],
      `float d=1.6+6.6*k.x;
       vec3 b=yarnA(q,d,44.*k.y,3.+floor(k.z*9.),0.);
       return b*(.84+.22*clothRib(q.y/(d*.78)))+.05*fiberA(q);`,
      'The Met describes warp ikat as a resist pattern prepared on warp threads before weaving. The shader assigns the picture to vertical yarns with individual offsets. The shift is exaggerated to make alignment visible and does not represent a required degree of irregularity.',
      'Set Yarn shift to zero. Pin the result and raise it slowly. Compare the upper edge of the red stripe with a long vertical wall.',
      'Inspect a horizontal edge and a vertical edge at equal magnification. Check the direction of color shifts against the named yarn system.'],
    ['weft-ikat','Weft ikat','ikat',
      'When the picture is prepared on the crosswise yarns, each inserted row can carry its own horizontal shift. A vertical contour can break into small lateral steps.',
      'Watch the two sides of the tower while you move Row shift. Compare their sideways texture with the horizon.',
      'An offset row is only a diagram of yarn placement. It leaves out the work of matching repeats and managing the tension of a real weft.',
      'Assign color to crosswise yarns and vary their placement slightly along each row. Keep the horizon steady and verify the largest feathering appears at upright contours.',
      [['Weft pitch',35,'Widen the horizontal yarns.'],['Row shift',49,'Slide each weft row left or right.'],['Dye steps',43,'Allow a broader range of tones on each yarn.']],
      `float d=1.6+6.6*k.x;
       vec3 b=yarnA(q,d,44.*k.y,3.+floor(k.z*9.),1.);
       return b*(.84+.22*clothRib(q.x/(d*.78)))+.05*fiberA(q);`,
      'In weft ikat the crosswise threads carry the dyed pattern. The picture becomes apparent as those threads are woven in sequence. This comparison keeps the same scene and sample pitch as Warp ikat and changes which yarn system carries the image.',
      'Use matching settings in the Warp ikat comparison and inspect a right angle on the house. Determine which edge carries the greater feathering.',
      'Track a mark along one weft row. Check for lateral offsets between adjacent rows and make sure the visible texture follows the chosen fabric direction.'],
    ['double-ikat','Double ikat','ikat',
      'Two separately patterned sets of threads meet at each crossing. Small errors in either set can split the same contour into two overlapping versions.',
      'Set both shifts low, then increase just one. Inspect which alternating crossings still line up along the roof.',
      'The pattern uses a simple over-under weave and independent offsets. Actual double ikat designs require careful coordination across both sets of threads.',
      'Interlace two separately patterned yarn systems. Preserve the same drawing on both. Verify each system can be aligned independently and that alternate crossings remain visible.',
      [['Thread pitch',31,'Enlarge the interlaced checks.'],['Warp shift',53,'Displace the vertical threads along their length.'],['Weft shift',47,'Displace the horizontal threads along their length.']],
      `float d=1.65+6.4*k.x;
       vec3 warp=yarnA(q,d,47.*k.y,7.,0.),weft=yarnA(q,d,47.*k.z,7.,1.);
       float over=mod(floor(q.x/d)+floor(q.y/d),2.);
       return mix(warp,weft,over)+.04*fiberA(q);`,
      'The Met describes double ikat as patterning both the warp and the weft by resist dyeing before weaving. This newly drawn image uses alternating crossings to expose the alignment problem. It borrows no ceremonial motif.',
      'Lower Warp shift and Weft shift together. Increase first one and then the other. See which half of the crossings moves in each case.',
      'Compare aligned and displaced thread sets on the same pattern. Inspect a corner at high magnification and verify the selected weave alternates consistently.']
  ],[
    ['warp-ikat','weft-ikat','Which yarn carries the image?','Compare the edge of the horizontal tower stripe and the long upright wall. Which contour breaks into threads?'],
    ['weft-ikat','double-ikat','One patterned direction or two?','Follow alternate crossings at a corner while increasing the two independent shifts.']
  ],cloth);
  addArtStudies('Patterning cloth',sources,[
    ['adire-oniko','Àdìrẹ oniko · tied resist','cloth',
      'Tight bindings protect gathered cloth from indigo. When the cloth opens out, a tied area can leave a pale ring with small rays where the folds met.',
      'Look for pale rings on the water. Increase Binding width while keeping the centers in place.',
      'Tying can produce many forms. The circles illustrate one possible arrangement. The new island picture carries no traditional pattern name or symbolic claim.',
      'Use a tied-resist study with ring-shaped reserves and uneven radial folds. Preserve the underlying picture. Verify the ring centers stay fixed while the binding width changes.',
      [['Gather size',43,'Space tied areas farther apart.'],['Binding width',47,'Protect more cloth at each ring.'],['Fold variation',64,'Add uneven radial creases.']],
      `vec2 p=q/(18.+45.*k.x);
       p.x+=.5*mod(floor(p.y),2.);
       vec2 f=fract(p)-.5;
       float a=atan(f.y,f.x+.00001);
       float folds=sin(a*16.+4.*hash(floor(p)));
       float r=length(f)+.043*k.z*folds;
       float band=1.-smoothstep(.012+.085*k.y,.047+.091*k.y,abs(r-.28));
       float disc=band*(.68+.26*folds*k.z);
       float base=smoothstep(.49,.89,v)*.62;
       return indigoA(max(disc,base),v,q);`,
      'The V&A describes Àdìrẹ as a living Yoruba indigo textile practice with several forms of resist. Oniko can involve binding folded cloth or gathering cloth around small objects. The study isolates a tied circle with a synthetic fold pattern.',
      'Reduce Fold variation and pin the clean rings. Restore the uneven radial pattern and compare the edges inside one pale ring.',
      'Inspect the tied areas and the exposed ground independently. Check the pattern is attributed to the appropriate resist operation and distinguish a new motif from a historical design.'],
    ['adire-alabere','Àdìrẹ alábẹ́rẹ́ · stitch resist','cloth',
      'Stitching and gathering protect narrow paths in a cloth before dyeing. After the thread is removed, broken pale marks can still trace a curved route.',
      'Follow one wavy row across a dark area. Lengthen the stitch and see how many separate dashes remain.',
      'These pale marks represent resist after unpicking. A line of thread sewn onto a dyed surface would have a different relief and purpose.',
      'Suggest pale stitched-resist marks along original curved paths. Preserve the indigo field and verify the marks remain part of the dyed surface with no raised thread.',
      [['Stitch length',44,'Change the pitch along a row.'],['Row spacing',52,'Move neighboring paths apart.'],['Gather strength',68,'Extend pale fringes around each stitch.']],
      `float d=5.+16.*k.x,h=7.+22.*k.y;
       vec2 p=vec2(q.x/d,(q.y+6.*sin(q.x*.033)+7.*noise(q*.022))/h);
       p.x+=.37*floor(p.y);
       vec2 f=fract(p)-.5;
       float warp=(.05+.19*k.z*(.25+.75*hash(floor(q*.45))));
       float s=1.-smoothstep(.72,1.26,length(f/vec2(.35,warp)));
       return indigoA(max(s*.88,smoothstep(.37,.84,v)*.76),v,q);`,
      'The V&A describes stitching folded cloth or directly stitching designs to resist dye in Àdìrẹ alábẹ́rẹ́. The removed thread leaves a pattern in the cloth. The paths in this demonstration are original curves chosen to make spacing visible.',
      'Set Gather strength low. Increase Stitch length at a fixed Row spacing. Compare the gaps along a row with those between rows.',
      'Check that interrupted paths stay on the surface without cast shadows. Confirm the gaps and the pale areas remain distinct at the intended viewing scale.'],
    ['adire-eleko','Àdìrẹ ẹlékọ · paste resist','cloth',
      'A paste applied as a drawing or through a stencil can hold back indigo in broad shapes. The protected areas become a pale picture when the paste is removed.',
      'Trace the pale outlines on the lighthouse. Increase the brush width and see where two nearby gaps in the blue field close.',
      'The study draws an original landscape and exaggerates edge irregularity. The method alone cannot supply the meaning of traditional patterns.',
      'Design an original paste-resist picture with connected pale brush marks. Preserve the dark negative spaces and verify thin gaps remain open after widening the strokes.',
      [['Brush width',37,'Broaden protected contours.'],['Paste fill',44,'Reserve larger pale shapes.'],['Boundary variation',37,'Break the drawn edge into small irregularities.']],
      `vec2 u=uv+px*(vec2(noise(q*.18),noise(q*.19+23.))-.5)*5.*k.z;
       float line=edge(u,.71+3.3*k.x);
       float fill=smoothstep(.91-.56*k.y,.98-.56*k.y,bwA(u,1.5));
       return indigoA(max(line,.9*fill),v,q);`,
      'The V&A distinguishes the use of cassava starch paste in Àdìrẹ ẹlékọ from binding and stitching. The paste may be stenciled or applied freehand. The preview approximates coverage and edge breakup without simulating the actual dye bath.',
      'Keep Boundary variation low. Compare a broad Paste fill with narrow isolated strokes. Contrast the edge with a line left by stitch resist.',
      'Inspect a closed shape and a narrow negative gap. Verify the intended pale area corresponds to the covered region and unrelated cloth stays dark.'],
    ['mordant-print','Mordant printing','india',
      'A printed mordant helps selected areas take up dye. Where a resist keeps color out, this preparation encourages the chosen color to stay.',
      'Inspect a dark red mark and its light surroundings. Enlarge the printed geometry while keeping the cloth background fixed.',
      'This comparison isolates selective color uptake. Actual colors depend on the fiber, colorant and preparation, and the same textile can combine several processes.',
      'Use a selective mordant-print effect on a pale cloth ground. Keep unmarked areas pale. Verify the dye follows the printed mask and compare it with a reversed resist mask.',
      [['Block scale',44,'Widen the printed repeat.'],['Stamp coverage',54,'Fill a larger share of the impression.'],['Dye depth',72,'Strengthen the red in prepared areas.']],
      `vec2 f=fract(q/(17.+43.*k.x))-.5;
       float t=abs(f.x)+abs(f.y);
       float d=.18+.49*k.y;
       float mark=1.-smoothstep(d-.04,d+.03,t);
       float mask=clamp((1.-v)*1.25*(.29+.79*mark)+.4*edge(uv,.7),0.,1.);
       return mix(#f3deb6,#852827,mask*(.3+.7*k.z))+.084*fiberA(q);`,
      'The Met contrasts applying a mordant to favor dye attachment with resist methods that block dye. Here a repeated diamond and the underlying image together form the prepared area. The red is a teaching color rather than a prediction of a particular dye.',
      'Lower Dye depth and pin the cloth. Restore the color and identify which areas darken. Compare with Àdìrẹ ẹlékọ, where the covered marks remain light.',
      'Check a small known mask and an untreated control area. Confirm that increased dye strength darkens the prepared marks and leaves the unprepared sample unchanged.'],
    ['kalamkari','Kalamkari · painted cloth','india',
      'Drawn boundaries can coordinate several separate color operations on cloth. A dark contour holds the red and indigo passages together even when their edges soften.',
      'Check the outline around the sail. Raise the blue pass and inspect the pale areas that remain untouched.',
      'Kalamkari includes varied practices. The example isolates an outline, dyed color and painted accents from a documented sequence. Its landscape is an original illustration.',
      'Use a drawn textile contour to organize separate dyed and painted regions. Preserve white reserves and verify the color passes do not obscure the underlying drawing.',
      [['Outline width',36,'Widen the hand-drawn contour.'],['Indigo pass',68,'Deepen the blue in selected regions.'],['Painted accent',64,'Bring warm yellow into the remaining middle tones.']],
      `vec2 u=uv+px*(noise(q*.23)-.5)*2.;
       vec3 b=soft(u,1.65);
       vec3 ground=#f1dfb8*(.76+.25*v);
       float r=smoothstep(.04,.23,b.r-b.g);
       float blue=smoothstep(.07,.22,b.b-b.r)*k.y;
       float y=(1.-smoothstep(.021,.22,abs(v-.59)))*k.z*(1.-blue);
       vec3 dyed=mix(mix(ground,#183b68,blue),#d39b39,y);
       return mix(mix(dyed,#9a3024,r),#372633,edge(u,.66+2.35*k.x))+.073*fiberA(q);`,
      'The Met’s account of one kalamkari process distinguishes drawn mordant outlines, reserved areas for indigo dyeing and later painted color. The controls separate three visual roles. They do not reproduce the entire sequence of preparing cloth.',
      'Set both color passes to zero. Restore Indigo pass first, then Painted accent. Check whether the same dark boundaries still organize the picture.',
      'Inspect linework alone and then each color region. Check that the designated reserves remain pale and that no paint pass erases an important contour.']
  ],[
    ['adire-oniko','adire-alabere','Tied rings or stitched paths?','Follow pale reserves through the dark field. Look for radiating folds or interrupted rows.'],
    ['adire-alabere','adire-eleko','Stitch resist or paste resist?','Check the difference between broken paths and connected pale shapes.'],
    ['adire-eleko','mordant-print','Keep dye out or help it attach?','Identify whether the prepared marks appear pale on a dyed field or carry dye on a pale ground.']
  ],cloth);
})();
