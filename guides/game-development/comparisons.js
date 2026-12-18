// Comparisons reuse the same framing and scene unless a camera property is the subject.
const comparisons = {}
function compare(section,positions,files,labels,cue){
 for(const pos of positions) comparisons[section+'-'+pos]={files,labels,cue}
}
compare(1,[1,13],['direct','courtyard'],['No diffuse bounce','Four diffuse bounces'],'Look under the bowl. Bounced light reveals its underside without raising the exposure.')
compare(1,[14],['whitewall','courtyard'],['Neutral wall','Orange wall'],'Compare the shaded grooves and the shadow on the floor. The wall color changes the light reaching other objects.')
compare(1,[22,42],['noon','side'],['High sun','Low sun'],'Only the sun direction changes here. Watch the length and direction of the bowl’s shadow.')
compare(1,[23],['point','spot'],['Point light','Spotlight'],'Compare two of the light types at the same position. Look at the pool of light on the floor and how much reaches the back wall.')
compare(1,[41],['amber','cool'],['Warm tint','Cool tint'],'The sun color changes while the camera stays fixed. These tints illustrate the direction of change, without modeling specific kelvin values.')
compare(3,[10,12],['matte','mirror'],['Rough glaze','Smooth glaze'],'Look at the reflected shapes on the vase. Reducing roughness makes bright reflections more concentrated.')
compare(4,[11],['noise','filtered'],['Two samples','Two samples, denoised'],'Check the flat wall for noise and the stems for lost detail.')
compare(5,[1,2],['courtyard','metal'],['Nonmetal','Metal'],'The same teal base color behaves differently on a metal. Notice the colored reflections on the vase.')
compare(5,[3],['courtyard','pink'],['Teal base','Rose base'],'Only the vase base color changes. Look at the white glint near its handle.')
compare(5,[5,28],['flat','grain'],['Smooth peel','Bumpy peel'],'Watch the foreground orange. A procedural bump texture adds small highlights without changing the outline.')
compare(5,[17],['matte','coat'],['Rough base','Clear coat'],'Both vases have a rough base. Look for the extra highlight from the coating.')
compare(5,[24],['opaque','translucent'],['Opaque','Translucent'],'The leaves transmit light from behind while the stems remain dark.')
compare(6,[13],['sharp','bevel'],['Sharp edge','Rounded bevel'],'Follow the plinth’s front edge. The new band of intermediate angles catches light.')
compare(9,[7,8],['opaque','translucent'],['Opaque','Translucent'],'The same backlight shines through the thin leaves. Look where one leaf shades another.')
compare(10,[2,5],['standard','film'],['Standard','AgX'],'Look at the brightest fruit and highlights. Only the view transform changes.')
compare(10,[14,23],['deep','shallow'],['Deep focus','Wide aperture'],'Look at the peel on the front orange. The wider aperture here isolates it from the bowl at fixed exposure.')
compare(10,[25],['wide','courtyard'],['36 mm','55 mm'],'The lens changes at fixed sensor size and camera position. Framing tightens while perspective stays the same.')
function comparisonFor(page){
 return comparisons[page.section+'-'+page.position] ?? (page.position ? undefined : page)
}
