"""Regenerate the physics comparisons from the live WebGL studies, offline."""
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
DRAW_PAIR = """
position => {
  const spec = labs.get('18-' + position), pair = physicsPairs[position]
  const p = Object.fromEntries(spec.fields.map(f => [f[0], f[5]]))
  viewport.select({section: 18, position, id: 'physics-' + position}, spec)
  return [pair.a, pair.b].map(value => {
    const rendered = viewport.draw(ctx, {...p, [pair.key]: value}, pair.time, {yaw:0, pitch:0})
    if (rendered.kind !== 'WebGL 3D') throw new Error('Expected live 3D, got ' + rendered.kind)
    return ctx.canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
  })
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--channel', help='Installed browser channel, for example msedge.')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        page = browser.new_page(offline=True)
        page.on('console', lambda msg: print(msg.text) if msg.type == 'error' else None)
        page.goto((HERE / 'check-3d.html').as_uri())
        count = page.evaluate('physicsPairs.length')
        for position in range(count):
            a, b = page.evaluate(DRAW_PAIR, position)
            if a == b:
                raise ValueError(f'Identical frames in study {position}')
            for side, data in zip(('a', 'b'), (a, b)):
                name = HERE / 'images' / f'physics-{position}-{side}.jpg'
                name.write_bytes(base64.b64decode(data))
        page.evaluate('viewport.release()')
        browser.close()
        print(f'Rendered {count} matched physics pairs.')


if __name__ == '__main__':
    main()
