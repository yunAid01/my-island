"""Lossless packing for the indexed meshes of src/render/atelier.ts.

A mesh is <count:u16 size:u32 swatches:u8> palette, then 10-byte vertex rows
(3 x i16 position, 3 x i8 normal, u8 paint) and u16 indices. Neighbouring rows
are alike, so columns of differences deflate to about a third of the plain rows.
Packed text starts with '~'; decodeMesh in src/render/binary-mesh.ts undoes it.

python tools/atelier/pack.py [data.ts ...]   repacks files written the plain way
"""
import base64, re, struct, sys, zlib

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
    return '~'+base64.b64encode(zlib.compress(bytes(out),9)).decode()

if __name__=='__main__':
    for path in sys.argv[1:]:
        text=open(path,encoding='utf8',newline='').read()
        done=re.sub(r'(["\'])([A-Za-z0-9+/=]{80,})\1',lambda m:m[1]+pack(zlib.decompress(base64.b64decode(m[2])))+m[1],text)
        open(path,'w',encoding='utf8',newline='').write(done)
        print(path,len(text),'->',len(done))
