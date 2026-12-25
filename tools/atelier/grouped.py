"""Bounded bundles of indexed mesh columns, using standard Python base85."""
import base64
import json
import struct
import zlib
from pack import compact_deflate

MAX_GROUP = 256000


def split_mesh(blob):
    assert blob[0] == '~'
    raw = zlib.decompress(base64.b64decode(blob[1:]))
    n, size, colors = struct.unpack_from('<HIB', raw)
    at = 7 + 3*colors
    return [raw[:at]] + [raw[at+i*n:at+(i+1)*n] for i in range(10)] + [raw[at+10*n:]]


def write_grouped(file, assets):
    groups, current, length, mapping = [], [], 0, {}
    for name, blob in assets.items():
        mesh = split_mesh(blob)
        cost = sum(map(len, mesh))
        if current and length + cost > MAX_GROUP:
            groups.append(current)
            current, length = [], 0
        mapping[name] = [len(groups), len(current)]
        current.append(mesh)
        length += cost
    if current:
        groups.append(current)
    codes = [base64.b85encode(compact_deflate(bytes([len(g)])+
             b''.join(b''.join(col) for col in zip(*g)))).decode() for g in groups]
    file.write_text('// Blender: tools/atelier/export.py, bounded lossless mesh groups.\n'
                    +'export const enamel='+json.dumps(mapping,indent=1)+' as const\n'
                    +'export const enamelGroups='+json.dumps(codes,indent=1)+' as const\n',encoding='utf8')


def read_grouped(file):
    """Read both new and legacy files for --only Blender updates."""
    text = file.read_text(encoding='utf8')
    mapping = json.loads(text[text.index('{'):text.index('}')+1])
    if 'export const enamelGroups=' not in text:
        return mapping
    groups_text = text.split('export const enamelGroups=',1)[1].split(' as const')[0]
    groups = [zlib.decompress(base64.b85decode(g)) for g in json.loads(groups_text)]
    result = {}
    for name, (group, index) in mapping.items():
        raw = groups[group]
        at = 1
        headers = []
        for _ in range(raw[0]):
            n,size,colors = struct.unpack_from('<HIB',raw,at)
            end = at+7+3*colors
            headers.append((raw[at:end],n,size))
            at = end
        header,n,size = headers[index]
        vn,ix = sum(x[1] for x in headers),sum(x[2] for x in headers)
        before_v = sum(x[1] for x in headers[:index])
        before_i = sum(x[2] for x in headers[:index])
        packed = header + b''.join(raw[at+c*vn+before_v:at+c*vn+before_v+n] for c in range(10))
        start = at+10*vn+2*before_i
        packed += raw[start:start+2*size]
        result[name] = '~'+base64.b64encode(compact_deflate(packed)).decode()
    return result
