"""Real name -> builder. Footprints and storeys: OpenStreetMap. Looks: owner's reference photographs.

UNSEEN buildings had no photograph yet; their walls are placeholders.
"""
import math
import library, clash, museum, porch, trim
import brick, granite, halls, intl, mainhall
from dorm import dorm
from student import student
from facade import band
from mass import Frame, block, glass_box, panel, plant
from shapes import Kit, ccw

STOREYS = {'미술관': 4, '석주선 기념 박물관': 2, '주차빌딩': 4, '콘서트홀': 3, '파워플랜트': 1}
UNSEEN = ('집현재2', '단국어린이집', '승무원 휴게실', '전기버스 충전소', 'annex')


def parking(kit, r, z, floors):             # 주차빌딩: grey louvre bands, open decks, stair cube
    top = block(kit, r, z, ['parking'] * (floors - 1), 'louvre', 3.4)
    f = Frame(r[1], r[2]); plant(kit, f, f.long - 8, 7, top, 9, 9, 6, 'louvre')


def dental(kit, r, z, floors):              # 복지관·치과병원: classical stone, arched portal, corner tower
    top = block(kit, r, z, ['classic'] * (floors - 1) + ['columns'], 'granite')          # a deep loggia under the cornice
    for i in (1, 4, floors): band(kit, r, z + i * 3.9 - .2, .4, .4, 'granite')
    f = Frame(r[5], r[6])
    kit.prism(f.rect(24, 37, -3, 2), z - 4, top + 2, 'granite', 'roof'); band(kit, f.rect(24, 37, -3, 2), top + 1, .9, .7, 'granite')
    g = Frame(f.at(24, -3), f.at(37, -3))
    for base, half, tall in ((z, 3.6, 2.6), (z + 7.6, 4, 9)):
        arch = [(-half, 0), (half, 0)] + [(half * math.cos(i * math.pi / 14), tall + half * math.sin(i * math.pi / 14)) for i in range(15)]
        kit.face([(*g.at(6.5 + u, -.06), base + v) for u, v in arch], 'glass-light')
        for u in (-half * .5, 0, half * .5): panel(kit, g, 6.45 + u, 6.55 + u, base, base + tall + half * .8, 'frame', .1)
        for i in range(1, int(tall / 1.5) + 1): panel(kit, g, 6.5 - half, 6.5 + half, base + i * 1.5, base + i * 1.5 + .09, 'frame', .1)
    tower = f.rect(39, 47.3, -2, 9)
    kit.prism(tower, z - 6, top + 6, 'granite', 'roof'); band(kit, tower, top + 4.6, 1.2, .8, 'granite')
    t = Frame(f.at(39, -2), f.at(47.3, -2))
    for u in (2.1, 5.1): panel(kit, t, u, u + 1.1, z + 3, top + 2.5, 'glass-light')


def dance(kit, r, z, floors):               # 무용관: pale fins and yellow slots, tall stair tower
    top = block(kit, r, z, ['slot'] * floors, 'granite', 4.6)
    f = Frame(r[3], r[0])
    block(kit, f.rect(f.long - 9, f.long + 1.5, -1.5, 9), z, ['blank'] * floors, 'granite', 5.6)
    e = Frame(r[0], r[1]); glass_box(kit, e, 6, 10.5, -1.7, 0, z, top + 2, 'glass-light'); panel(kit, e, 10.5, e.long, z, top + 1, 'slate')


def depot(kit, r, z, floors):               # 집하장: silver and blue corrugated steel
    top = block(kit, r, z, ['small'] * floors, 'steel'); band(kit, r, top - .8, 1.9, .06, 'blue')
    f = Frame(r[2], r[3]); kit.prism(f.rect(-.2, 6, -.2, 8), z - 3, top + 1.4, 'blue')


def maison(kit, r, z, floors):              # 메종 트리앙글르: raw concrete triangle with a glass bay
    top = block(kit, r, z, ['small'] * floors, 'concrete')
    f = Frame(r[2], r[0]); glass_box(kit, f, 11, 24, -1.6, 0, z + 7.8, top - .4, 'glass')


def shed(kit, r, z, floors):                # 버스 영업소: white gabled sheds
    f = Frame(r[0], r[1]); w, d = f.long, Frame(r[1], r[2]).long
    p = lambda u, v, h: (*f.at(u, v), z + h)
    eave = 3.8 + 3 * .6 / (d / 2 + .6); kit.walls(r, z - 5, z + eave, 'white')        # walls and gables run right up to the roof sheets
    for u, turn in ((0, 1), (w, 0)):
        tri = [p(u, 0, eave), p(u, d, eave), p(u, d / 2, 6.8)]
        kit.face(tri[::-1] if turn else tri, 'white')
    kit.face([p(-.5, -.6, 3.8), p(w + .5, -.6, 3.8), p(w + .5, d / 2, 6.8), p(-.5, d / 2, 6.8)], 'roof-metal')
    kit.face([p(-.5, d / 2, 6.8), p(w + .5, d / 2, 6.8), p(w + .5, d + .6, 3.8), p(-.5, d + .6, 3.8)], 'roof-metal')


def plain(looks, wall, tall=3.9):
    def make(kit, r, z, floors):
        top = block(kit, r, z, (looks[:1] + looks[1:] * (floors - 1))[:floors], wall, tall)
        f = max((Frame(a, b) for a, b in zip(r, r[1:] + r[:1])), key=lambda f: f.long)
        if f.long > 25: plant(kit, f, f.long / 2, 7, top, 8, 6, 3.2, wall)
    return make


BUILD = {
    '범정관(대학본부)': mainhall.main_hall, '퇴계기념중앙도서관': library.library, '혜당관(학생회관)': student, '법학관 · 대학원동': granite.law,
    '인문관': brick.humanities, '상경관': brick.commerce, '사범관': brick.education, '소프트웨어 ICT관': brick.software, '미디어센터': brick.media,
    '사회과학관': brick.social, '제1공학관': brick.engineering('brick-orange'), '제2공학관': brick.engineering('brick-orange'), '제3공학관': brick.engineering('brick-dark'),
    '글로컬 산학협력관': granite.glocal, '국제관': intl.international, '석주선 기념 박물관': museum.costume, '연민기념관': halls.yeonmin,
    '단국역사관': halls.history, '콘서트홀': halls.concert, '난파음악관': brick.music, '미술관': brick.art, '학군단': brick.rotc,
    '체육관(공연예술센터)': halls.gym, '베어토피아': halls.bearpit, '종합실험동': halls.labs, '건축실험동(메종트리앙글르)': maison,
    '주차빌딩': parking, '복지관 · 치과병원': dental, '무용관': dance, '집하장': depot, 'KD운송그룹 단국대영업소': shed, '창고동': shed,
    '파워플랜트': plain(['small'], 'concrete', 5.5), '웅비홀': dorm('white', 3, foot='brick-tan', rose=5),
    '단국대학교 죽전캠퍼스 행복기숙사 (진리관)': dorm('white', 2, foot='brick-tan'), '집현재': dorm('brick-tan', 2, tall=3.4),
}


# Halls whose walls follow the mapped outline: pier material, pairs of doors. The others bring their own way in.
DOORS = {
    '체육관(공연예술센터)': ('white', 3), '연민기념관': ('granite', 1), '국제관': ('granite', 2), '주차빌딩': ('white', 1),
    '제1공학관': ('white', 3), '제2공학관': ('white', 3), '제3공학관': ('white', 3), '사회과학관': ('white', 2), '소프트웨어 ICT관': ('white', 3), '미디어센터': ('white', 2), '난파음악관': ('white', 2),
    '글로컬 산학협력관': ('slate', 2), '학군단': ('concrete', 1), '미술관': ('granite', 2), '종합실험동': ('white', 2), '무용관': ('granite', 1), '웅비홀': ('white', 2), '집현재': ('white', 2), '집현재2': ('white', 1),
    '단국대학교 죽전캠퍼스 행복기숙사 (진리관)': ('white', 3), '콘서트홀': ('granite', 2), '단국어린이집': ('white', 1), '건축실험동(메종트리앙글르)': ('concrete', 1),
}


def building(data, number):
    name, kit = data['name'] or 'annex', Kit()
    make = halls.stand if data['kind'] == 'grandstand' else BUILD.get(name, plain(['dorm', 'dorm'], 'white', 3.4))
    make(kit, ccw([tuple(p) for p in data['ring']]), data['z'], int(data['floors'] or STOREYS.get(name, 1)))
    if name in DOORS: porch.enter(kit, ccw([tuple(p) for p in data['ring']]), data['z'], *DOORS[name])
    trim.finish(kit, name); clash.tidy(kit)
    return kit.bake(f'bldg-{number:02d}-{name if data["kind"] != "grandstand" else "stand"}')
