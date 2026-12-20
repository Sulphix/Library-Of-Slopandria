"""Render the paired engine experiments in the same live WebGL viewport.

Run python engine_renders.py --channel msedge from any working directory.
An optional chapter key limits the run, for example --chapter texel.
"""
import argparse
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
RENDER = """
id => {
 const row=engineLab.sectionData.flatMap(s=>s.rows).find(r=>r.id===id)
 const {section,position,imagePair:pair}=row,spec=labs.get(section+'-'+position)
 const defaults=Object.fromEntries(spec.fields.map(f=>[f[0],f[5]]))
 viewport.select({section,position,id},spec)
 const sample=value=>{
   ctx.save()
   const result=viewport.draw(ctx,{...defaults,[pair.field]:value},pair.time,{yaw:0,pitch:0})
   ctx.restore()
   if(result.kind!=='WebGL 3D')throw Error('Missing WebGL output for '+id)
   return {
     pixels:ctx.getImageData(0,0,800,485).data,
     image:ctx.canvas.toDataURL('image/jpeg',.93).split(',')[1]
   }
 }
 const a=sample(pair.lo), b=sample(pair.hi)
 let changed=0
 for(let i=0;i<a.pixels.length;i+=4){
   const delta=Math.abs(a.pixels[i]-b.pixels[i])+Math.abs(a.pixels[i+1]-b.pixels[i+1])+Math.abs(a.pixels[i+2]-b.pixels[i+2])
   if(delta>=12)changed++
 }
 return [a.image,b.image,changed]
}
"""

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel')
    parser.add_argument('--chapter')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page(offline=True)
        page.on('console', lambda m: print(m.text) if m.type == 'error' else None)
        page.goto((HERE / 'check-3d.html').as_uri())
        ids = page.evaluate("""id => engineLab.sectionData.filter(s=>!id||id===s.id)
            .flatMap(s=>s.rows).map(row=>row.id)""", args.chapter)
        if not ids:
            raise ValueError(f'No experiments found for {args.chapter}')
        differences = []
        for lesson in ids:
            a,b,changed = page.evaluate(RENDER, lesson)
            if changed < 80:
                raise ValueError(f'No visible difference in {lesson} ({changed} pixels)')
            differences.append((changed,lesson))
            for side,data in zip(('a','b'),(a,b)):
                path = HERE / 'images' / f'{lesson}-{side}.jpg'
                path.write_bytes(base64.b64decode(data))
        page.evaluate('viewport.release()')
        browser.close()
        print(f'Rendered {len(ids)} matched pairs. Smallest changes outside labels:', sorted(differences)[:4])

if __name__ == '__main__':
    main()
