// Use the browser's script order in the offline search builder and data checks.
const fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
module.exports=Array.from(html.matchAll(/<script defer src="((?:labs|(?:intent|workshop)[\w-]*))\.js[^"]*"/g),m=>m[1]);
