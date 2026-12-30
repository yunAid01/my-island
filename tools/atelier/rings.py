"""Losslessly group the original small ring and fauna meshes."""
import base64
import json
import struct
from pack import compact_deflate, delta


def packed_ring(raw):
    n=len(raw)//6
    return b''.join(delta([struct.unpack_from('<h',raw,6*i+2*c)[0]
                           for i in range(n)]) for c in range(3))


def packed_fauna(raw):
    n=raw[0]
    end=1+3*n
    columns=[raw[1+c:end:3] for c in range(3)]+[raw[end:]]
    return raw[:1]+b''.join(bytes((v-(col[i-1] if i else 0))&255
                                 for i,v in enumerate(col)) for col in columns)


def write_groups(file, assets, export_name, mode):
    payload=bytearray()
    entries=[]
    for key,value in assets.items():
        size,code=value if isinstance(value,list) else (None,value)
        raw=base64.b64decode(code)
        packed=packed_fauna(raw) if mode=='fauna' else packed_ring(raw)
        start=len(payload)
        payload+=packed
        expression=f'restore({start},{len(payload)})'
        if size is not None:
            expression=f'[{size},{expression}] as const'
        entries.append(f' get {json.dumps(key)}(){{return {expression}}}')
    encoded=base64.b64encode(compact_deflate(payload)).decode()
    file.write_text('// Generated: lossless original studio records.\n'
                    +"import {groupedText} from '../atelier/grouped-studio-text.ts'\n"
                    +f'const restore=groupedText("{encoded}","{mode}")\n'
                    +f'export const {export_name}={{\n'+',\n'.join(entries)
                    +'\n} as const\n',encoding='utf8')
