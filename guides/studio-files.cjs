// Use the browser script order for the indexer, state and skill validators.
const fs = require('node:fs');
const path = require('node:path');
const studios = new Set(require('./studios.cjs').map(([id]) => id));
module.exports = id => {
  if (!studios.has(id)) return null;
  const html = fs.readFileSync(path.join(__dirname,id,'index.html'),'utf8');
  const scripts = Array.from(html.matchAll(/<script defer src="([a-z][a-z-]*)\.js(?:\?[^"]*)?"/g), m=>id+'/'+m[1]);
  return ['workbench/atlas',...scripts];
};
