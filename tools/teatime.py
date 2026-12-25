"""Build tea service assets. CPython writes the game buffers. Blender opens the
same editable models and validates the sampled in-game pose before rendering.

python3 tools/teatime.py
node tools/teatime-sample.mjs > teatime.json
blender -b --factory-startup --python-exit-code 1 -P tools/teatime.py -- \
    --samples teatime.json --blend teatime.blend --png screen-teatime.png --check
"""
import argparse
import base64
import json
import math
from pathlib import Path
import re
import struct
import sys
import zlib

tau = math.tau
sin, cos = math.sin, math.cos
gold, ivory, blush = 0xffbd4f, 0xfff4ce, 0xff6376
data_path = Path(__file__).resolve().parents[1] / 'src/render/teatime-data.ts'


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def unit(v):
    length = math.hypot(*v)
    return tuple(x / length for x in v)


class Piece:
    """Painted indexed lofts shared by Blender and Three's atelier decoder."""
    def __init__(self):
        self.faces, self.vertices, self.colors = [], [], []

    def point(self, xyz, color):
        self.vertices.append(xyz)
        self.colors.append(color)
        return len(self.vertices) - 1

    def loft(self, rings):
        prev = None
        for color, pts in rings:
            row = [self.point(p, color) for p in pts]
            if prev:
                for i in range(max(len(row), len(prev))):
                    a, b = prev[i % len(prev)], prev[(i + 1) % len(prev)]
                    c, d = row[i % len(row)], row[(i + 1) % len(row)]
                    if a != b:
                        self.faces.append((a, b, c))
                    if c != d:
                        self.faces.append((c, b, d))
            prev = row

    def pack(self):
        # Accumulate adjacent normals only on one side of each glaze seam.
        normals = [[0., 0., 0.] for _ in self.vertices]
        for face in self.faces:
            a, b, c = [self.vertices[i] for i in face]
            x, y, z = sub(b, a)
            u, v, w = sub(c, a)
            direction = unit((y*w-z*v, z*u-x*w, x*v-y*u))
            for i in face:
                for j in range(3):
                    normals[i][j] += direction[j]
        palette = list(dict.fromkeys(self.colors))
        data = bytearray(struct.pack('<HIB', len(normals), len(self.faces)*3, len(palette)))
        for c in palette:
            data.extend(c.to_bytes(3, 'big'))
        for p, n, c in zip(self.vertices, normals, self.colors):
            data.extend(struct.pack('<hhhbbbB', *(round(x*4096) for x in p),
                                    *(round(x*127) for x in unit(n)), palette.index(c)))
        for tri in self.faces:
            data.extend(struct.pack('<HHH', *tri))
        return data


def flower(n, r, depth=0.48):
    return [(sin(i*tau/n/2)*r*(depth if i%2 else 1),
             cos(i*tau/n/2)*r*(depth if i%2 else 1)) for i in range(n*2)]


def soften(points, inset=.17):
    path = []
    for i, (x, y) in enumerate(points):
        near = lambda p: (x+(p[0]-x)*inset, y+(p[1]-y)*inset)
        a, b = near(points[i-1]), near(points[(i+1) % len(points)])
        path.extend([a, ((a[0]+2*x+b[0])/4, (a[1]+2*y+b[1])/4), b])
    return path


def plate(mesh, path, profile, origin=(0, 0, 0)):
    x, y, z = origin
    mesh.loft((color, [(x+a*r, y+b*r, z+h) for a, b in path] if r else [(x, y, z+h)])
              for r, h, color in profile)


def tea_service():
    body, trim = Piece(), Piece()
    # A six-lobed, double-walled bowl. The fluting dies away inside the lip.
    def bowl(target, profile):
        def rim(r, y, flare):
            pts = []
            for i in range(36):
                a = i*tau/36
                petal = (cos(6*a)-1)*.5
                d = r + flare*.009*petal
                pts.append((d*sin(a), y+max(y, 0)*.041*flare*petal, d*cos(a)))
            return pts if r else [(0, y, 0)]
        target.loft((c, rim(r, y, f)) for r, y, f, c in profile)

    white = 0xffffff
    bowl(body, [(0,-.107,0,white),(.074,-.107,0,white),(.083,-.102,0,white),
                (.081,-.089,0,white),(.11,-.069,.65,white),(.137,-.036,1,white),
                (.149,.023,1,white),(.151,.081,.82,white),(.155,.104,.68,white),
                (.151,.108,.67,white),(.142,.105,.4,white),(.137,.054,0,white),
                (.122,-.022,0,white),(.098,-.06,0,white),(0,-.073,0,white)])
    for r, y, f in [(.084,-.098,0),(.154,.094,.68)]:
        bowl(trim, [(r-.003,y-.006,f,gold),(r+.001,y-.003,f,gold),
                    (r+.001,y+.003,f,ivory),(r-.002,y+.006,f,gold)])
    # A swept handle with tapered feet and a thumb rest, clear in silhouette
    # from either side. Its open ends seat inside the porcelain wall.
    knots = [(.14,.056,.022),(.19,.1,.017),(.263,.079,.015),(.235,.018,.014),
             (.222,-.018,.013),(.164,-.039,.012),(.126,-.028,.019)]
    curve = []
    for step in range(21):
        u = step/10
        offset = 3 if u >= 1 else 0
        t = u-offset/3
        weight = [(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3]
        curve.append([sum(p[j]*w for p,w in zip(knots[offset:],weight)) for j in range(3)])
    def ring(i, k):
        x, y, r = curve[i]
        dx, dy = unit(sub(curve[min(i+1,20)][:2],curve[max(0,i-1)][:2]))
        return [(x-dy*r*k*cos(a*tau/8),y+dx*r*k*cos(a*tau/8),r*k*sin(a*tau/8))
                for a in range(8)]
    body.loft((white, ring(i,1)) for i in range(21))
    for start in (1,16):
        trim.loft((gold, ring(i,1.16)) for i in range(start,start+3))
    plate(trim, soften(flower(5,.039)), [(0,.006,ivory),(.85,.005,gold),(1,.003,gold),
          (.88,-.013,gold),(0,-.012,gold)], (0,.017,.15))
    for side in (-1,1):
        plate(trim, flower(4,.012), [(0,.003,ivory),(1,0,ivory),(.99,-.02,ivory),(0,-.02,ivory)],
              (side*.053,.021,.141))
    return body, trim


def cookie(bite):
    biscuit = Piece()
    # The scalloped edge replaces just one point. Keep the piped smile and
    # sugar on the remaining half so no sprinkles float in the bite.
    edge = flower(5,.186,.567)
    if bite:
        edge[8:9] = [(-.064,-.022),(-.052,-.005),(-.061,.011),
                     (-.043,.026),(-.04,.046),(-.057,.061)]
    shape = soften(edge)
    amber, toast, crumb = 0xf9bb60,0xb15529,0xe99039
    plate(biscuit,shape,[(0,.025,amber),(.92,.024,amber),(.98,.02,crumb),(1,.014,toast),
          (1,-.014,crumb),(.956,-.023,toast),(.89,-.025,crumb),(0,-.025,amber)])
    plate(biscuit,shape,[(0,.035,0xff998a),(.712,.033,0xff998a),(.739,.036,ivory),
          (.82,.036,ivory),(.848,.03,ivory),(.83,.021,0xee9b52),(0,.02,amber)])
    chocolate = 0x632f25
    for s in (-1,1):
        eye = [(sin(i*tau/8)*.008,cos(i*tau/8)*.012) for i in range(8)]
        plate(biscuit,eye,[(0,.007,chocolate),(1,.004,chocolate),(1,-.002,chocolate),
              (0,-.003,chocolate)],(s*.019,.006,.035))
    smile = []
    for n in range(-5,6):
        a = n*.25
        path = []
        for j in range(1 if abs(n)==5 else 6):
            radius = .0045 if abs(n)<5 else 0
            r = .019-radius*cos(j*tau/6)
            path.append((r*sin(a),-.005-r*cos(a),.036+radius*sin(j*tau/6)))
        smile.append((chocolate,path))
    biscuit.loft(smile)
    for i in range(4 if bite else 5):
        a = i*tau/5
        color = [gold,ivory,blush,0x49c8c1,ivory][i]
        plate(biscuit,flower(4,.015,.5),[(0,.012,ivory),(1,.002,color),(.84,-.002,color),
              (0,-.003,color)],(.1*sin(a),.1*cos(a),.034))
    return biscuit


def same_buffers(previous, current):
    # Python versions and CPU math libraries can round exact half steps in
    # opposite directions. Accept one quantization step, never index drift.
    count, size, colors = struct.unpack_from('<HIB',current)
    first, end = 7+3*colors, len(current)-2*size
    if previous[:first] != current[:first] or previous[end:] != current[end:]:
        return False
    for i in range(count):
        a, b = [struct.unpack_from('<hhhbbbB', raw, first+10*i) for raw in (previous,current)]
        if a[-1] != b[-1] or any(abs(d)>1 for d in sub(a,b)):
            return False
    return True


def compact_deflate(raw):
    """Lossless zlib stream; compare bounded standard DEFLATE configurations."""
    choices = []
    for strategy in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED):
        for mem_level in (8, 9):
            codec = zlib.compressobj(9, zlib.DEFLATED, zlib.MAX_WBITS, mem_level, strategy)
            choices.append(codec.compress(raw) + codec.flush())
    result = min(choices, key=len)
    if zlib.decompress(result) != raw:
        raise ValueError('DEFLATE buffer mismatch')
    return result


def export(pieces, check):
    source = '// Generated by tools/teatime.py. Shared with the Blender scene.\nexport const teatime={\n'
    previous = data_path.read_text(encoding='ascii') if check else ''
    for key, piece in pieces.items():
        raw = piece.pack()
        if check:
            match = re.search(key + r":'([^']+)'", previous)
            if not match or not same_buffers(zlib.decompress(base64.b64decode(match[1])),raw):
                raise ValueError('Regenerate '+key+' using python3 tools/teatime.py')
        encoded = base64.b64encode(compact_deflate(raw)).decode('ascii')
        source += f" {key}:'{encoded}',\n"
    if not check:
        data_path.write_text(source+'} as const\n',encoding='ascii')


def validate(samples):
    fps = samples['fps']
    clips = samples['clips']
    if {(c['kind'], c['host']) for c in clips} != {(k,h) for k in ('tea','cookie') for h in (True,False)}:
        raise ValueError('Missing player or resident clip')
    for clip in clips:
        tea = clip['kind'] == 'tea'
        if len(clip['frames']) < 3*fps:
            raise ValueError('Incomplete clip')
        for i, frame in enumerate(clip['frames']):
            bones = frame['bones']
            for a in (0,1,3,4):
                length = math.dist(bones[a][12:15], bones[a+1][12:15])
                if abs(length-.27) > .0002:
                    raise ValueError(f'Arm segment {a} stretched at frame {i}')
            expected = 'petalCup' if tea else 'teaCookie' if i/fps < 1.53 else 'teaBite'
            if frame['model'] != 'atelier-'+expected:
                raise ValueError('Wrong utensil or bite timing')
            if i == round(1.5*fps):
                prop = frame['food']
                rim = (0,.108,-.15,1) if tea else (-.14,.034,-.035,1)
                tip = [sum(x*prop[4*k+j] for k,x in enumerate(rim)) for j in range(3)]
                if math.dist(tip, frame['mouth']) > .01:
                    raise ValueError('Serving missed the mouth')
                for hand in ([2,5] if tea else [5]):
                    if math.dist(bones[hand][12:15], prop[12:15]) > .247:
                        raise ValueError('Hand lost its grip')
    print('Verified both links and lip contact in',len(clips),'game clips.')


def studio(pieces, args, samples):
    import bpy
    from mathutils import Matrix, Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    display = scene.collection
    y_up = Matrix.Rotation(math.pi/2, 4, 'X')

    def rgba(hexcode):
        return tuple((((hexcode >> s) & 255)/255)**2.2 for s in (16,8,0))+(1.,)

    def make_mesh(name, points, faces, colors, roughness=.44, metal=0.):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(points, [], faces)
        if mesh.validate():
            raise ValueError('Invalid surface in '+name)
        mesh.update()
        for p in mesh.polygons:
            p.use_smooth = True
        paint = mesh.color_attributes.new(name='Enamel', type='FLOAT_COLOR', domain='POINT')
        for slot, color in zip(paint.data,colors):
            slot.color = rgba(color)
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        shader = nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = roughness
        shader.inputs['Metallic'].default_value = metal
        dye = nodes.new('ShaderNodeVertexColor')
        dye.layer_name = 'Enamel'
        dye.location = (-420,0)
        mat.node_tree.links.new(dye.outputs['Color'], shader.inputs['Base Color'])
        mesh.materials.append(mat)
        return mesh

    def link(collection, name, data=None):
        obj = bpy.data.objects.new(name,data)
        collection.objects.link(obj)
        return obj

    shapes = {}
    for name, piece in pieces.items():
        colors = [0x38b1a0]*len(piece.vertices) if name=='petalCup' else piece.colors
        shapes[name] = make_mesh(name,piece.vertices,piece.faces,colors,
                                 .28 if name.startswith('petal') else .57,
                                 .45 if name=='petalGold' else 0.)
    tea = Piece()
    tea.loft([(0xbe5e19,[(.136*sin(i*tau/32),.074,.136*cos(i*tau/32)) for i in range(32)]),
              (0x873312,[(0,.073,0)])])
    shapes['tea'] = make_mesh('Ceylon tea',tea.vertices,tea.faces,tea.colors,.18)
    for name in ('petalCup','petalGold','tea'):
        cup = link(display,name,shapes[name])
        cup.matrix_world = Matrix.Translation((-.209,.032,.12)) @ y_up @ Matrix.Scale(1.12,4)
    for name, x, y, z, tilt in [('teaCookie',.246,-.099,.105,.568),('teaBite',.257,.166,.026,0.)]:
        obj = link(display,name,shapes[name])
        obj.matrix_world = Matrix.Translation((x,y,z)) @ Matrix.Rotation(tilt,4,'X')

    ground = make_mesh('Studio paper',[(-4,-4,0),(4,-4,0),(4,4,0),(-4,4,0)],
                       [(0,1,2,3)],[0xffdac2]*4,.69)
    link(display,'Studio paper',ground)
    scene.world = bpy.data.worlds.new('Warm studio')
    scene.world.color = (.49,.447,.411)
    for name, pos, power, size in [('Key',(-.7,-.92,1.14),27,1.2),('Rim',(.53,.47,.81),16,.69)]:
        lamp = bpy.data.lights.new(name,'AREA')
        lamp.energy, lamp.size = power, size
        obj = link(display,name,lamp)
        obj.location = pos
        obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()
    camera = bpy.data.cameras.new('Teatime')
    camera.type, camera.ortho_scale = 'ORTHO', .94
    scene.camera = link(display,'Teatime',camera)
    scene.camera.location = (0,-1.33,1.02)
    scene.camera.rotation_euler = (Vector((0,0,.101))-scene.camera.location).to_track_quat('-Z','Y').to_euler()

    def key(obj, matrix, frame, visible=True):
        p, quat, scale = matrix.decompose()
        if quat.dot(obj.rotation_quaternion)<0:
            quat.negate()
        obj.rotation_mode = 'QUATERNION'
        obj.location, obj.rotation_quaternion = p, quat
        obj.scale = scale if visible else (0,0,0)
        for attr in ('location','rotation_quaternion','scale'):
            obj.keyframe_insert(data_path=attr,frame=frame)

    if samples:
        # Bake the actual in-game local sleeve meshes and world transforms.
        # These four studies stay outside the still camera and are editable.
        scene.render.fps = samples['fps']
        for i, clip in enumerate(samples['clips']):
            label = clip['kind']+(' resident' if clip['host'] else ' player')
            track = bpy.data.collections.new(label)
            display.children.link(track)
            track.hide_render = True
            origin = Matrix.Translation((2+1.65*i,0,0)) @ y_up
            def matrix(vals):
                return origin @ Matrix([vals[j:j+4] for j in range(0,16,4)]).transposed()
            links = []
            for name, meshes in zip(samples['links'],clip['meshes']):
                parts = []
                for part in meshes:
                    verts, tri = part['xyz'], part['tri']
                    data = make_mesh(name,verts,[tri[k:k+3] for k in range(0,len(tri),3)],
                                     [part['color']]*len(verts))
                    parts.append(link(track,name,data))
                links.append(parts)
            mouth = link(track,'Lip contact')
            mouth.empty_display_size = .044
            tea_clip = clip['kind']=='tea'
            names = ['petalCup','petalGold'] if tea_clip else ['teaCookie','teaBite']
            servings = [link(track,n,shapes[n]) for n in names]
            scene.frame_end = len(clip['frames'])
            for frame, sample in enumerate(clip['frames'],1):
                for parts, values in zip(links,sample['bones']):
                    for obj in parts:
                        key(obj,matrix(values),frame)
                for name, obj in zip(names,servings):
                    key(obj,matrix(sample['food']),frame,tea_clip or sample['model']=='atelier-'+name)
                mouth.location = origin @ Vector(sample['mouth'])
                mouth.keyframe_insert(data_path='location',frame=frame)
        scene.frame_set(1+round(1.5*samples['fps']))

    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 16
    scene.cycles.use_denoising = False
    scene.render.resolution_x, scene.render.resolution_y = 1024,640
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    if args.blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(args.blend.resolve()))
    if args.png:
        scene.render.filepath = str(args.png.resolve())
        bpy.ops.render.render(write_still=True)


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('--check',action='store_true')
    cli.add_argument('--samples',type=Path)
    cli.add_argument('--blend',type=Path)
    cli.add_argument('--png',type=Path)
    args = cli.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else None)
    cup, gilding = tea_service()
    pieces = dict(petalCup=cup, petalGold=gilding, teaCookie=cookie(False), teaBite=cookie(True))
    export(pieces, args.check)
    samples = json.loads(args.samples.read_text(encoding='utf-8-sig')) if args.samples else None
    if samples:
        validate(samples)
    if args.blend or args.png:
        studio(pieces,args,samples)


if __name__ == '__main__':
    main()
