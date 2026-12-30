"""Lossless packing for the indexed meshes of src/render/atelier/atelier.ts.

A mesh is <count:u16 size:u32 swatches:u8> palette, then 10-byte vertex rows
(3 x i16 position, 3 x i8 normal, u8 paint) and u16 indices. Neighbouring rows
are alike, so columns of differences deflate to about a third of the plain rows.
Packed text starts with '~'; decodeMesh in src/render/atelier/binary-mesh.ts undoes it.

python tools/atelier/pack.py [data.ts ...]   repacks files written the plain way
"""
import base64, re, struct, sys, zlib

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

def _split(words):
    return bytes(w&255 for w in words)+bytes(w>>8 for w in words)

def pack(raw):
    count,size,swatches=struct.unpack_from('<HIB',raw)
    at=7+3*swatches
    end=at+10*count
    assert len(raw)==end+2*size
    rows=raw[at:end]
    out=bytearray(raw[:at])
    for c in range(3):
        last=0
        words=[]
        for i in range(count):
            v=struct.unpack_from('<h',rows,10*i+2*c)[0]
            d=((v-last+0x8000)&0xffff)-0x8000
            last=v
            words.append(((d<<1)^(d>>15))&0xffff)
        out+=_split(words)
    for c in range(6,9):
        col=rows[c::10]
        out+=bytes((v-(col[i-1] if i else 0))&255 for i,v in enumerate(col))
    out+=rows[9::10]
    # Indices count back from the next unseen vertex.
    fresh=0
    words=[]
    for x in struct.unpack('<%dH'%size,raw[end:]):
        words.append((fresh-x)&0xffff)
        if x==fresh:fresh+=1
    out+=_split(words)
    return '~'+base64.b64encode(compact_deflate(bytes(out))).decode()

def unpack(text):
    """The plain mesh again, from either packing. Mirrors decodeMesh."""
    data=zlib.decompress(base64.b64decode(text.removeprefix('~')))
    if text[0]!='~':return data
    count,size,swatches=struct.unpack_from('<HIB',data)
    at=7+3*swatches
    body=data[at:]
    rows=bytearray(10*count)
    for c in range(3):
        last=0
        for i in range(count):
            w=body[2*c*count+i]|body[(2*c+1)*count+i]<<8
            last=(last+((w>>1)^-(w&1))+0x8000&0xffff)-0x8000
            struct.pack_into('<h',rows,10*i+2*c,last)
    for c in range(3):
        last=0
        for i in range(count):
            last=last+body[(6+c)*count+i]&255
            rows[10*i+6+c]=last
    rows[9::10]=body[9*count:10*count]
    low,high=body[10*count:10*count+size],body[10*count+size:]
    fresh=0
    out=bytearray()
    for a,b in zip(low,high):
        x=fresh-(a|b<<8)&0xffff
        out+=struct.pack('<H',x)
        if x==fresh:fresh+=1
    return data[:at]+bytes(rows)+bytes(out)

def delta(words):
    differences = [(v - (words[i - 1] if i else 0)) & 65535
                   for i, v in enumerate(words)]
    return bytes(v & 255 for v in differences) + bytes(v >> 8 for v in differences)


def pack_woodland(raw):
    n = struct.unpack_from('<H', raw)[0]
    end = 2 + 9 * n
    out = bytearray(raw[:2])
    for c in range(3):
        out += delta([struct.unpack_from('<h', raw, 2 + 9*i + 2*c)[0] for i in range(n)])
    for c in range(6, 9):
        col = raw[2+c:end:9]
        out += bytes((v - (col[i-1] if i else 0)) & 255 for i, v in enumerate(col))
    out += delta(struct.unpack('<%dH' % ((len(raw)-end)//2), raw[end:]))
    return '~' + base64.b64encode(compact_deflate(out)).decode()

def pack_words(words):
    """Lossless 16-bit deltas of integer coordinates or indices."""
    return base64.b64encode(compact_deflate(delta(words))).decode()


def pack_resident(raw):
    """Preserve part headers, but difference point columns independently."""
    cursor = 0
    out = bytearray()
    while cursor < len(raw):
        n, rows, paint = raw[cursor:cursor+3]
        end = cursor + 3 + n*rows*3
        out += raw[cursor:cursor+3]
        for c in range(3):
            col = raw[cursor+3+c:end:3]
            out += bytes((v-(col[i-1] if i else 0))&255 for i,v in enumerate(col))
        cursor = end
    return bytes(out)


if __name__=='__main__':
    for path in sys.argv[1:]:
        text=open(path,encoding='utf8',newline='').read()
        done=re.sub(r'(["\'])(~?[A-Za-z0-9+/=]{80,})\1',lambda m:m[1]+min(pack(unpack(m[2])),m[2],key=lambda t:(t[0]!='~',len(t)))+m[1],text)
        open(path,'w',encoding='utf8',newline='').write(done)
        print(path,len(text),'->',len(done))
