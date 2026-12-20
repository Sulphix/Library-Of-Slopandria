// Original short labels predate data-label on the guide header. New studios
// register through their HTML so the browser, catalog and tests discover them
// together, even before a custom home illustration has been drawn.
const fs=require('node:fs'),path=require('node:path');
const studios=[
  [
    "fashion",
    "Fashion",
    "Fashion & costume design"
  ],
  [
    "vehicles",
    "Vehicles",
    "Vehicle design"
  ],
  [
    "networking",
    "Networking",
    "Multiplayer & networking"
  ],
  [
    "music",
    "Music",
    "Music composition"
  ],
  [
    "mechanics",
    "Mechanics",
    "Game mechanics & systems design"
  ],
  [
    "frontend",
    "Web design",
    "Web design & frontend aesthetics"
  ],
  [
    "illustration",
    "Illustration",
    "2D illustration techniques"
  ],
  [
    "game-testing",
    "Game testing",
    "Game testing & QA"
  ],
  [
    "cinematography",
    "Cinematography",
    "Cinematography & editing"
  ]
];
const known=new Set(studios.map(([id])=>id));
for(const id of fs.readdirSync(__dirname).sort()){
  if(known.has(id)||!/^[a-z0-9][a-z0-9_-]*$/.test(id))continue;
  const file=path.join(__dirname,id,'index.html');
  if(!fs.existsSync(file))continue;
  const page=fs.readFileSync(file,'utf8');
  if(!/<script\b[^>]*\bsrc=["']\.\.\/workbench\/atlas\.js[?"']/.test(page))continue;
  const title=page.match(/<title>(.*?)<\/title>/i)?.[1].split(' · Library Of Slopandria')[0].replaceAll('&amp;','&');
  const label=page.match(/data-label=["']([^"']+)["']/)?.[1].replaceAll('&amp;','&');
  studios.push([id,label||title||id,title||id]);
}
module.exports=studios;
