# Arregla fonts/IconosDT2.woff2 para Windows (Fase 154). Idempotente.
#   pip install fonttools brotli && python3 tools/iconos-windows.py
# Una captura del presidente mostró TODOS los íconos con la bandera a cuadros
# encima: Windows dibujaba el primer glifo (y primera capa de color) debajo de
# cada uno. Acá los lugares 0 y 1, la primera capa y los primeros datos del
# archivo pasan a ser un triangulito de una unidad, que no se ve.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables.C_O_L_R_ import LayerRecord
F = sys.argv[1] if len(sys.argv) > 1 else 'fonts/IconosDT2.woff2'
f = TTFont(F); f.ensureDecompiled(); go = f.getGlyphOrder()
def nada():
    p = TTGlyphPen(None); p.moveTo((0, 0)); p.lineTo((1, 0)); p.lineTo((0, 1)); p.closePath(); return p.glyph()
if f['hmtx'][go[1]][0] != 0 or go[1] in f.getBestCmap().values():
    f.setGlyphOrder([go[0], 'nada'] + go[1:]); f['glyf'].glyphOrder = f.getGlyphOrder(); f['hmtx']['nada'] = (0, 0)
N = f.getGlyphOrder()[1]
for n in ('.notdef', N): f['glyf'].glyphs[n] = nada(); f['hmtx'][n] = (f['hmtx'][n][0], 0)
f['maxp'].numGlyphs = len(f.getGlyphOrder())
L = f['COLR'].ColorLayers
def capa(n): r = LayerRecord(); r.name = n; r.colorID = 65535; return r
f['COLR'].ColorLayers = {**{n: [capa(n)] for n in ('.notdef', N)}, **{k: v for k, v in L.items() if k not in ('.notdef', N)}}
f.flavor = 'woff2'; f.save(F)
g = TTFont(F); o = g.getGlyphOrder(); print(len(o), o[:3], list(g['COLR'].ColorLayers)[:3], list(g['loca'])[:4])
