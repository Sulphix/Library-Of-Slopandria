(()=>{
 const g=window.guide;
 g.scope='The live studies use a local copy of Roboto Flex and original festival artwork. The source material covers type, layout and production practice. The experiments are visual checks on this specimen. They do not measure reading performance or certify a print job.';
 Object.assign(g.sources,{
  cssBreaks:['W3C · CSS Text and hyphenation','https://www.w3.org/TR/css-text-3/#hyphens-property'],
  linebreaks:['Unicode · Non-breaking glue','https://www.unicode.org/reports/tr14/#GL'],
  vertical:['W3C · Styling vertical text','https://www.w3.org/International/articles/vertical-text/'],
  rubyGuide:['W3C · Ruby annotations','https://www.w3.org/International/questions/qa-ruby'],
  jpLayout:['W3C · Requirements for Japanese Text Layout','https://www.w3.org/TR/jlreq/'],
  halftone:['Adobe · Screen frequency','https://helpx.adobe.com/indesign/desktop/print/ink-and-color-management/specify-halftone-frequency-and-resolution.html'],
  overprint:['Adobe · Overprinting','https://helpx.adobe.com/illustrator/desktop/manage-colors/apply-transparency-and-blending/set-up-and-manage-overprinting.html'],
  trapping:['Adobe · Trapping','https://helpx.adobe.com/illustrator/using/trapping.html'],
  "variable": [
    "MDN · Variable fonts",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/Variable_fonts"
  ],
  "flex": [
    "Google Fonts · Roboto Flex axis metadata",
    "https://github.com/google/fonts/blob/main/ofl/robotoflex/METADATA.pb"
  ],
  "axes": [
    "Microsoft · Design variation axis registry",
    "https://learn.microsoft.com/en-us/typography/opentype/spec/dvaraxisreg"
  ],
  "height": [
    "Adobe · Font height in Illustrator",
    "https://helpx.adobe.com/illustrator/desktop/design-with-text/edit-format-text/vary-font-height.html"
  ],
  "kern": [
    "Adobe · Kerning and tracking",
    "https://helpx.adobe.com/indesign/desktop/format-and-style-text/tabs-indents-and-spacing/about-kerning-and-tracking.html"
  ],
  "spacing": [
    "Adobe · Line and character spacing",
    "https://helpx.adobe.com/illustrator/desktop/design-with-text/edit-format-text/adjust-line-and-character-spacing.html"
  ],
  "letter": [
    "Butterick · Letterspacing",
    "https://practicaltypography.com/letterspacing.html"
  ],
  "measure": [
    "USWDS · Measure",
    "https://designsystem.digital.gov/design-tokens/typesetting/measure/"
  ],
  "leading": [
    "USWDS · Line height",
    "https://designsystem.digital.gov/design-tokens/typesetting/line-height/"
  ],
  "justify": [
    "Butterick · Justified text",
    "https://practicaltypography.com/justified-text.html"
  ],
  "wrap": [
    "MDN · Line wrapping",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap"
  ],
  "grid": [
    "USWDS · Layout grids",
    "https://designsystem.digital.gov/utilities/layout-grid/"
  ],
  "type": [
    "USWDS · Using type",
    "https://designsystem.digital.gov/design-tokens/typesetting/overview/"
  ],
  "font": [
    "Butterick · Font basics",
    "https://practicaltypography.com/font-basics.html"
  ],
  "caps": [
    "Butterick · All caps",
    "https://practicaltypography.com/all-caps.html"
  ],
  "margins": [
    "Adobe · Margins",
    "https://helpx.adobe.com/indesign/desktop/create-and-organize-pages/create-documents/change-document-setup.html"
  ],
  "document": [
    "Adobe · Document grids",
    "https://helpx.adobe.com/indesign/desktop/layout-and-grid-tools/grids/use-a-document-grid.html"
  ],
  "blend": [
    "MDN · Blend modes",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/blend-mode"
  ],
  "marks": [
    "Adobe · Printer’s marks",
    "https://helpx.adobe.com/indesign/desktop/print/page-set-up-and-printer-marks/set-printer-marks.html"
  ],
  "contrast": [
    "W3C · Contrast minimum",
    "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
  ],
  "baseline": [
    "Adobe · Baseline grids",
    "https://helpx.adobe.com/uk/indesign/desktop/layout-and-grid-tools/grids/use-a-baseline-grid.html"
  ]
});
 const specific={baseline:'baseline',tracking:'letter',leading:'leading',families:'font',case:'caps',margins:'margins',grid:'document',bleed:'marks',contrast:'contrast',wrap:'wrap',columns:'grid',gutter:'grid',grade:'flex',optical:'flex',slant:'variable'};
 for(const item of g.items)item.refs=specific[item.id]||item.refs;
 function split(ids,title,keys,why,task){
   const moved=ids.split(' ');
   const index=g.studies.findIndex(row=>row[0].split(' ').includes(moved[0]));
   const row=g.studies[index];
   row[0]=row[0].split(' ').filter(id=>!moved.includes(id)).join(' ');
   g.studies.splice(index+1,0,[ids,title,keys,why,task]);
 }
 split('optical slant','Does a new outline require a new size?','variable axes flex',
   'Optical size is a type design coordinate. Automatic optical sizing normally follows the type size in a supporting browser. The live specimen turns that coupling off so you can vary the two independently. Slant is measured in degrees, with a negative OpenType slant for the rightward lean here.',
   'Keep the specimen at 115 px and change optical size from 8 to 144. Inspect the spacing and the ends of E. Then switch to Slant and compare the angle of H against the vertical guide.');
 split('descender figures','Where do numerals and tails finish?','height flex',
   'The capital H gives the digits a stable comparison height. Changing YTFI adjusts figure height. YTDE instead sets a negative coordinate below the baseline. The dotted guides remain at the reference heights, so moved letters can cross them.',
   'At fixed size, set figure height to 560 and then 788. Now inspect p at both extremes of descender depth. Which change consumes space above the baseline?');
 split('word-gap baseline-shift','Which unit should a spacing instruction use?','spacing kern',
   'A fixed offset in specimen pixels stays constant when the type size changes. The same number of thousandths of an em scales with the font. A baseline shift moves the glyph vertically without reserving extra space in the line above.',
   'Apply 20 px of word space and double the specimen size from 64 to 128. Compare the gap as a fraction of the letters. Now try the baseline shift on V and check that E returns to the original baseline.');
 split('paragraphs indent','Do the paragraph breaks need two cues?','type leading',
   'A change in the space between blocks and an inset on the first line both help a reader find a boundary. This page puts the indent on the second paragraph only. A title already marks the first paragraph as the beginning.',
   'Compare an indent of 50 with no gap against a gap of 32 with no indent. Then apply both. Read down the left edge and decide which arrangement signals a pause without suggesting a new section.');
 split('columns gutter','How much space is left for the copy?','grid measure margins',
   'Column width equals available measure minus the combined gutters, divided by column count. The reading panel uses 87% of 690 specimen units. With two columns and a 30-unit gutter, each column is about 285 units wide.',
   'Use two columns, change the gutter from 30 to 70 and look at the first line. Each column has lost 20 units. Compare with three columns, where the gutter occurs twice.');
 split('baseline drop-cap','When do lines drift away from the guide?','baseline leading spacing',
   'The reference grid and line height are independent. If the first baseline is offset, equal intervals preserve that offset. A large initial occupies horizontal space alongside multiple lines, so its footprint also changes line breaks.',
   'Use 25 px, 140% and 35 px for equal intervals. Switch to 36 px and compare the offset on the first and last rows. In Drop capital, check where the full line length returns.');
 split('palette contrast','Will the small details survive the palette?','contrast type',
   'WCAG uses the relative luminance of the actual foreground and background. Ordinary text needs a ratio of at least 4.5 to 1 under the minimum contrast criterion, subject to its exceptions. A large display word and a small date may have different requirements.',
   'Raise brightness until the date starts to disappear. Inspect the letters both on the paper and where they cross the accent. Compare each actual color pair separately before adopting a palette.');
 split('registration bleed','Where can a production error appear?','marks margins',
   'Misregistration separates impressions of the inks within the image. A trim error moves the paper edge relative to the image. The simplified bleed view shows unprinted stock in gray, the intended edge in dashes and the displaced cut in white.',
   'Use a 12-unit cut shift and eight units of bleed, then increase bleed to 16. The exposed strip disappears. Changing bleed cannot fix the double letter edge in Registration offset.');
})();
