# Arma el Excel de una temporada para cargar los jugadores en DLS 19 (Fase 112).
# python3 tools/excel-dls.py <año>.json "DT DLS <año>.xlsx"   (necesita openpyxl)
# La hoja Clubes son fórmulas: Excel las calcula al abrir; para dejar los
# valores guardados (previsualizadores del celular), recalcular con LibreOffice.
import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

SRC, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(SRC))
Y = d['year']
rows = d['rows']
HOY = (Y == 2026)

def es_arg_asc(x):
    return x['ligaTag'] == 'Primera Nacional' or (x['ligaTag'] == 'Liga ARG' and x['cat'] != 'Primera')
def cat(x):
    if es_arg_asc(x): return 'Ascenso'
    return 'Primera' if x['cat'] == 'Primera' else '2ª división'
def liga(x):
    if es_arg_asc(x): return 'Primera Nacional'
    return x['liga'] if x['cat'] == 'Primera' else '2ª división'
def pais(x):
    return x['pais'] or ('Argentina' if x['ligaTag'] == 'Primera Nacional' else x['ligaTag'])
EST = {'crear': 'Crear', 'buscar': 'Buscar', 'quizas': 'Probablemente crear', '?': '¿?'}
def donde(x):
    if x['est'] == 'crear':
        return f"En 2018 tenía {x['estEdad']} años" if x.get('estEdad') is not None else 'No figura en primera en 2018'
    return f"{x['estClub']} ({x['estLg']})" if x['estClub'] else ''
LINEA = {'PO': 0, 'LD': 1, 'CN': 1, 'LI': 1, 'MC': 2, 'MI': 2, 'MD': 2, 'MO': 2, 'EX': 3, 'DC': 3}

def clave(x):
    p = pais(x)
    return (0 if p == 'Argentina' else 1, p, 0 if cat(x) == 'Primera' else 1, x['club'],
            LINEA.get(x['dlsPos'], 9), -x['rat'], x['completo'])
rows.sort(key=clave)

ST = ['VEL', 'ACE', 'FON', 'CON', 'POT', 'ENT', 'PAS', 'CEN', 'DIS', 'CAB']
AT = ['VEL', 'TIR', 'PAS', 'REG', 'DEF', 'FIS', 'ATA', 'REF', 'POS', 'SAQ']
H_EDAD = f'Edad (en {Y})'
H_VAL = 'Valor (€M)' if HOY else f'Valor (€M de {Y})'
COLS = (['Hecho', 'Nombre', 'Apellido', 'Club', 'Liga', 'País de la liga', 'Categoría',
         'Puesto (DLS)', 'Puesto 2 (DLS)', 'Dorsal', 'Pie', 'Nacionalidad', '2ª nacionalidad',
         H_EDAD, 'Año de nac.', 'Altura (cm)', 'Media', 'Potencial', H_VAL, 'Valor estimado']
        + ['DLS ' + s for s in ST]
        + ['En DLS 19', 'En 2018 jugaba en', 'Nombre completo', 'Puesto del juego']
        + ['Juego ' + a for a in AT])

FN = 'Arial'
hdr_font = Font(name=FN, bold=True, color='FFFFFF', size=10)
hdr_fill = PatternFill('solid', fgColor='1F3A5F')
dls_fill = PatternFill('solid', fgColor='2E5E3E')
jg_fill = PatternFill('solid', fgColor='5A5A5A')
yel = PatternFill('solid', fgColor='FFF2A8')
body = Font(name=FN, size=10)
bold = Font(name=FN, size=10, bold=True)
EFILL = {'Crear': PatternFill('solid', fgColor='FBD5B5'), 'Buscar': PatternFill('solid', fgColor='CDEBC5'),
         'Probablemente crear': PatternFill('solid', fgColor='FFF0C2')}

wb = Workbook()
ws0 = wb.active; ws0.title = 'Cómo usar'
ws = wb.create_sheet('Jugadores')
wc = wb.create_sheet('Clubes')

# ── Jugadores ──
ws.append(COLS)
for i, c in enumerate(COLS, 1):
    cell = ws.cell(row=1, column=i)
    cell.font = hdr_font
    if c.startswith('DLS ') or c in ('En DLS 19', 'En 2018 jugaba en'): cell.fill = dls_fill
    elif c.startswith('Juego ') or c in ('Nombre completo', 'Puesto del juego'): cell.fill = jg_fill
    else: cell.fill = hdr_fill
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
ws.cell(row=1, column=1).fill = PatternFill('solid', fgColor='B8860B')

for x in rows:
    st = x['st'] or {}
    a = x['a'] or {}
    ws.append(['', x['nombre'], x['apellido'], x['club'], liga(x), pais(x), cat(x),
               x['dlsPos'], x['dlsPos2'], x['num'] or None, x['pie'], x['nat'], x['nat2'],
               x['edad'], x['nac'], x['alt'] or None, x['rat'], x['pot'], x['val'], 'sí' if x.get('estimado') else '']
              + [st.get(s) for s in ST]
              + [EST.get(x['est'], x['est']), donde(x), x['completo'], x['pos']]
              + [a.get(k) for k in AT])

n = ws.max_row
iEst = COLS.index('En DLS 19') + 1
iVal = COLS.index(H_VAL) + 1
for r in range(2, n + 1):
    for c in range(1, len(COLS) + 1):
        ws.cell(row=r, column=c).font = body
    ws.cell(row=r, column=1).fill = yel
    ws.cell(row=r, column=1).alignment = Alignment(horizontal='center')
    ws.cell(row=r, column=3).font = bold
    e = ws.cell(row=r, column=iEst)
    if e.value in EFILL: e.fill = EFILL[e.value]
    ws.cell(row=r, column=iVal).number_format = '0.00'

WID = {'Hecho': 7, 'Nombre': 14, 'Apellido': 16, 'Club': 20, 'Liga': 18, 'País de la liga': 12, 'Categoría': 11,
       'Puesto (DLS)': 8, 'Puesto 2 (DLS)': 8, 'Dorsal': 7, 'Pie': 5, 'Nacionalidad': 14, '2ª nacionalidad': 13,
       H_EDAD: 7, 'Año de nac.': 7, 'Altura (cm)': 7, 'Media': 7, 'Potencial': 8, H_VAL: 9, 'Valor estimado': 8,
       'En DLS 19': 17, 'En 2018 jugaba en': 30, 'Nombre completo': 24, 'Puesto del juego': 8}
for i, c in enumerate(COLS, 1):
    ws.column_dimensions[get_column_letter(i)].width = WID.get(c, 6.5)
ws.row_dimensions[1].height = 30
ws.freeze_panes = 'D2'
ws.auto_filter.ref = f"A1:{get_column_letter(len(COLS))}{n}"
dv = DataValidation(type='list', formula1='"X"', allow_blank=True)
dv.error = 'Escribí una X (o dejalo vacío)'; dv.errorTitle = 'Hecho'
ws.add_data_validation(dv); dv.add(f"A2:A{n}")

# ── Clubes (fórmulas sobre la hoja Jugadores) ──
cl, vis = [], set()
for x in rows:
    k = (pais(x), liga(x), cat(x), x['club'])
    if k not in vis: vis.add(k); cl.append(k)
CC = ['País de la liga', 'Liga', 'Categoría', 'Club', 'Jugadores', 'Para crear', 'Probablemente crear',
      'Para buscar', 'Ya hechos', 'Faltan']
wc.append(CC)
for i, c in enumerate(CC, 1):
    cell = wc.cell(row=1, column=i); cell.font = hdr_font; cell.fill = hdr_fill
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
J = lambda col: f"Jugadores!${col}$2:${col}${n}"
cEst = get_column_letter(iEst)
for j, (p, lg, ct, club) in enumerate(cl, 2):
    # club + país + categoría: hay homónimos entre países y, en un mismo año,
    # un club puede figurar en las dos categorías
    b = f'{J("D")},$D{j},{J("F")},$A{j},{J("G")},$C{j}'
    wc.append([p, lg, ct, club,
               f'=COUNTIFS({b})',
               f'=COUNTIFS({b},{J(cEst)},"Crear")',
               f'=COUNTIFS({b},{J(cEst)},"Probablemente crear")',
               f'=COUNTIFS({b},{J(cEst)},"Buscar")',
               f'=COUNTIFS({b},{J("A")},"<>")',
               f'=E{j}-I{j}'])
    for c in range(1, len(CC) + 1): wc.cell(row=j, column=c).font = body
    wc.cell(row=j, column=4).font = bold
for i, w in enumerate([13, 18, 12, 24, 10, 10, 12, 10, 9, 8], 1):
    wc.column_dimensions[get_column_letter(i)].width = w
wc.row_dimensions[1].height = 30
wc.freeze_panes = 'E2'
wc.auto_filter.ref = f"A1:J{len(cl) + 1}"

# ── Cómo usar ──
nj = format(n - 1, ',').replace(',', '.')
if HOY:
    intro = f'{nj} jugadores de {len(cl)} clubes, de la base de hoy del juego (2026).'
else:
    intro = f'Temporada {Y}: {nj} jugadores de {len(cl)} clubes, tal como los trae el juego para ese año.'
L = [
 (f'Director Técnico — los jugadores de {Y}, para armarlos en Dream League Soccer 19', 'h1'),
 (intro, 'p'),
 ('', 'p'),
 ('Cómo usarlo', 'h2'),
 ('1. En la hoja Jugadores, filtrá por Club (la flechita del encabezado) y quedate con tu equipo.', 'p'),
 ('2. Cada fila trae lo que pide "Crear jugador" en DLS: nombre, apellido, puesto, dorsal, pie y nacionalidad.', 'p'),
 ('3. La columna "En DLS 19" dice si conviene buscarlo en el mercado de DLS o crearlo (ver abajo).', 'p'),
 ('4. Cuando lo tengas en DLS, escribí una X en la columna Hecho (la amarilla). Es la única que tenés que completar.', 'p'),
 ('5. La hoja Clubes cuenta, por club, cuántos hay, cuántos son para crear y cuántos ya marcaste. Se actualiza sola.', 'p'),
 ('', 'p'),
 ('Ejemplo de una fila marcada', 'h2'),
 ('EJ', 'ej'),
 ('', 'p'),
 ('Qué es cada columna', 'h2'),
 ('Hecho — la completás vos: una X cuando ya lo tenés en DLS.', 'p'),
 ('Nombre / Apellido — separados como los pide DLS. El apellido incluye "de", "van", etc. (Di María, van der Sar). Si el jugador usa un solo nombre, va en Apellido.', 'p'),
 ('Puesto (DLS) — PO arquero · LD/LI laterales · CN central · MC medio · MO enganche · EX extremo · DC delantero.', 'p'),
 ('Dorsal — el de la base. Ojo: en muchos clubes viene repetido por puesto (dos "4"); en DLS poné uno distinto.', 'p'),
 ('Pie — D derecho, I izquierdo, A ambidiestro.', 'p'),
 (f'Media / Potencial — con las que arranca una partida nueva del juego en {Y}. Durante la temporada se mueven según las notas.', 'p'),
 ('Valor estimado — "sí" cuando Transfermarkt no tenía el valor de ese año y el juego lo estimó con el de otra temporada.', 'p'),
 ('Columnas verdes DLS VEL…CAB — los diez números de la tarjeta de DLS, sacados de los atributos del juego. Son una guía para mejorarlo, no una conversión exacta. Los arqueros no tienen: usá las columnas Juego ATA/REF/POS/SAQ.', 'p'),
 ('En DLS 19 — estimación hecha con los planteles de 2018 (el año de la base de DLS 19):', 'p'),
 ('      Buscar: en 2018 jugaba en una liga europea, seguramente esté en DLS (con los datos de 2018, no los de este año).', 'p'),
 ('      Probablemente crear: en 2018 jugaba fuera de Europa; DLS trae poco de ahí, buscalo antes por las dudas.', 'p'),
 ('      Crear: en 2018 no figura en primera (ya se había retirado, o todavía no había llegado) o era muy chico.', 'p'),
 ('      Es una estimación: no tenemos la lista real de DLS. El buscador de DLS además esconde jugadores con "Mostrar no disponibles: No".', 'p'),
 ('Columnas grises Juego VEL…SAQ — los atributos base del juego. En cada partida nueva varían hasta ±4 puntos, así que pueden no coincidir exacto con tu carrera.', 'p'),
 ('Categoría — Primera son las ligas que se juegan; Ascenso y 2ª división son clubes que el juego tiene para el mercado.', 'p'),
]
if not HOY:
    L.append(('Los planteles salen de Transfermarkt para ese año. Algunos clubes de afuera pueden aparecer con el nombre en otro idioma (como lo escribe Transfermarkt), y un jugador que cambió de club a mitad de año puede figurar en los dos.', 'p'))
if Y == 2025:
    L.append(('Ojo con 2025: para la temporada en curso Transfermarkt muestra el plantel actual, así que es casi el de 2026.', 'p'))

ej = next((x for x in rows if x['est'] == 'buscar' and x['club'] and x['num'] and x['nombre']), rows[0])
ws0.column_dimensions['A'].width = 120
r = 1
for txt, k in L:
    if k == 'ej':
        hs = ['Hecho', 'Nombre', 'Apellido', 'Club', 'Puesto (DLS)', 'Dorsal', 'Pie', 'Nacionalidad', 'En DLS 19']
        vs = ['X', ej['nombre'], ej['apellido'], ej['club'], ej['dlsPos'], ej['num'], ej['pie'], ej['nat'], EST[ej['est']]]
        for i, (h, v) in enumerate(zip(hs, vs)):
            c1 = ws0.cell(row=r, column=2 + i, value=h); c1.font = hdr_font; c1.fill = hdr_fill
            c2 = ws0.cell(row=r + 1, column=2 + i, value=v); c2.font = body
        ws0.cell(row=r + 1, column=2).fill = yel
        if vs[-1] in EFILL: ws0.cell(row=r + 1, column=10).fill = EFILL[vs[-1]]
        for i in range(9): ws0.column_dimensions[get_column_letter(2 + i)].width = 13
        r += 2; continue
    c = ws0.cell(row=r, column=1, value=txt)
    c.font = Font(name=FN, size=14 if k == 'h1' else (11 if k == 'h2' else 10), bold=k in ('h1', 'h2'))
    c.alignment = Alignment(wrap_text=True, vertical='top')
    r += 1

wb.save(OUT)
print(Y, 'ok', n - 1, 'jugadores', len(cl), 'clubes')
