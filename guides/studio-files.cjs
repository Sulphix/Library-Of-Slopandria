// Follow the local script order for all workbench guides. Keep the same
// distinction between definition scripts and browser entry points as catalog.cjs.
const fs = require('node:fs');
const path = require('node:path');
module.exports = (id,root=__dirname) => {
  const html = fs.readFileSync(path.join(root,id,'index.html'),'utf8');
  const files=[];
  for(const [,file] of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"'?#]+)\.js(?:[?#][^"']*)?["']/gi)){
    if(file==='../workbench/atlas')files.push('workbench/atlas');
    else if(/^[a-z0-9_-]+$/i.test(file)&&!['guide','player','renderer'].includes(file))files.push(id+'/'+file);
  }
  return files;
};
