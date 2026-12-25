import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {corners,layPart} from './bake-paint.ts'

// Small-scale building work: boards, stones, shingles and thatch laid piece by
// piece, then baked into one painted mesh, so a detailed house stays one draw.
type Turn={rx?:number,ry?:number,rz?:number}
export type Slope=readonly (readonly [reach:number,height:number])[]
export type Tile='round'|'square'|'straw'
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
finish.name='house-paint'
const round=new T.CylinderGeometry(1,1,1,9),ball=new T.SphereGeometry(1,9,6),cone=new T.ConeGeometry(1,1,6)

// A sawn block with every edge taken off, at a quarter of a rounded box's cost.
// Every block has the same corners and flat sides, so shape one and stretch it.
let block:{sign:number[],inset:boolean[],normal:Float32Array}|undefined
function chamfer(w:number,h:number,d:number,b:number){
 if(!block){
  const g=cutBlock(2,2,2,.5),p=[...g.getAttribute('position').array]
  block={sign:p.map(Math.sign),inset:p.map(v=>Math.abs(v)<1),normal:g.getAttribute('normal').array as Float32Array}
 }
 const {sign,inset,normal}=block,size=[w/2,h/2,d/2],at=new Float32Array(sign.length)
 for(let i=0;i<at.length;i++)at[i]=sign[i]!*(size[i%3]!-(inset[i]?b:0))
 return new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at,3)).setAttribute('normal',new T.BufferAttribute(normal,3))
}
function cutBlock(w:number,h:number,d:number,b:number){
 const size=[w/2,h/2,d/2],points:number[]=[]
 const corner=(s:readonly number[],axis:number)=>s.map((v,i)=>v*(size[i]!-(i===axis?0:b)))
 const face=(...c:number[][])=>{
  const [p,q,r]=c as [number[],number[],number[]]
  const u=q.map((v,i)=>v-p[i]!),v=r.map((x,i)=>x-p[i]!)
  const out=(u[1]!*v[2]!-u[2]!*v[1]!)*p[0]!+(u[2]!*v[0]!-u[0]!*v[2]!)*p[1]!+(u[0]!*v[1]!-u[1]!*v[0]!)*p[2]!
  const loop=out>0?c:[...c].reverse()
  for(let i=2;i<loop.length;i++)points.push(...loop[0]!,...loop[i-1]!,...loop[i]!)
 }
 const at=(axis:number,a:number,m:number,n:number)=>{const s=[0,0,0];s[axis]=a;s[(axis+1)%3]=m;s[(axis+2)%3]=n;return s}
 for(let axis=0;axis<3;axis++)for(const a of [-1,1]){
  face(corner(at(axis,a,-1,-1),axis),corner(at(axis,a,1,-1),axis),corner(at(axis,a,1,1),axis),corner(at(axis,a,-1,1),axis))
  const next=(axis+1)%3
  for(const e of [-1,1]){const p=at(axis,a,e,-1),q=at(axis,a,e,1);face(corner(p,axis),corner(q,axis),corner(q,next),corner(p,next))}
 }
 for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1];face(corner(s,0),corner(s,1),corner(s,2))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
 return g
}
function cutTile(points:number[][]){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x!,y!)))
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
}
const tiles:Record<Tile,T.BufferGeometry>={
 round:cutTile([[-.5,0],[-.5,-.66],[-.34,-.91],[0,-1],[.34,-.91],[.5,-.66],[.5,0]]),
 square:cutTile([[-.5,0],[-.5,-.95],[-.43,-1],[.43,-1],[.5,-.95],[.5,0]]),
 straw:cutTile([[-.5,0],[-.5,-.86],[-.31,-1],[-.16,-.84],[.05,-.98],[.22,-.82],[.41,-.95],[.5,-.8],[.5,0]])
}
// A roof line that is steep at the ridge and kicks out softly at the eaves.
export function slope(reach:number,rise:number,rows:number,flare=.35):Slope{
 return Array.from({length:rows+1},(_,i)=>{const t=i/rows;return [reach*t,rise*(1-t)**(1+flare)] as const})
}
export function joiner(seed:number){
 let n=(seed*7919+17)%2147483647
 const roll=()=>(n=n*16807%2147483647)/2147483647
 const parts:T.BufferGeometry[]=[],frames=[new T.Matrix4()]
 const paint=new T.Color(),mix=new T.Color(),other=new T.Color(),local=new T.Matrix4(),spot=new T.Vector3(),out=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
 const matrix=(x:number,y:number,z:number,r:Turn={},w=1,h=1,d=1)=>
  local.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(r.rx??0,r.ry??0,r.rz??0)),new T.Vector3(w,h,d))
 function put(source:T.BufferGeometry,color:number,m:T.Matrix4,vary=.05,shade?:(p:T.Vector3,normal:T.Vector3)=>number){
  const count=corners(source),at=new Float32Array(count*3),normal=new Float32Array(count*3),rgb=new Float32Array(count*3)
  const tone=1+(roll()-.5)*2*vary,p=source.getAttribute('position'),face=source.getAttribute('normal')
  layPart(source,m.clone().premultiply(frames[frames.length-1]!),at,normal,0)
  const {r,g,b}=paint.setHex(color)
  for(let i=0;i<count;i++){
   const from=source.index?source.index.getX(i):i
   // Contact shade: everything is a little deeper in tone near the ground.
   const k=tone*(shade?shade(spot.fromBufferAttribute(p,from),out.fromBufferAttribute(face,from)):1)*(.8+.2*T.MathUtils.smoothstep(at[i*3+1]!,-.1,.6))
   rgb[i*3]=r*k;rgb[i*3+1]=g*k;rgb[i*3+2]=b*k
  }
  parts.push(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at,3))
   .setAttribute('normal',new T.BufferAttribute(normal,3)).setAttribute('color',new T.BufferAttribute(rgb,3)))
 }
 const kit={
  roll,
  put:(g:T.BufferGeometry,c:number,x=0,y=0,z=0,r?:Turn,vary?:number,shade?:(p:T.Vector3,normal:T.Vector3)=>number)=>put(g,c,matrix(x,y,z,r),vary,shade),
  // Geometry that already carries its own pattern of colours.
  paintOwn(source:T.BufferGeometry,rgb:readonly number[]){
   source.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   const g=source.toNonIndexed();g.applyMatrix4(frames[frames.length-1]!);parts.push(g)
  },
  within(x:number,y:number,z:number,r:Turn,build:()=>void){
   frames.push(matrix(x,y,z,r).clone().premultiply(frames[frames.length-1]!))
   build();frames.pop()
  },
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r?:Turn,vary?:number){
   const least=Math.min(w,h,d)
   const g=least<.05?new T.BoxGeometry(w,h,d):chamfer(w,h,d,Math.min(.03,least*.24))
   put(g,c,matrix(x,y,z,r),vary);g.dispose()
  },
  pole:(c:number,x:number,y:number,z:number,r:number,length:number,turn?:Turn,vary?:number)=>put(round,c,matrix(x,y,z,turn,r,length,r),vary),
  ball:(c:number,x:number,y:number,z:number,w:number,h=w,d=w,turn?:Turn)=>put(ball,c,matrix(x,y,z,turn,w,h,d)),
  cone:(c:number,x:number,y:number,z:number,r:number,h:number,turn?:Turn)=>put(cone,c,matrix(x,y,z,turn,r,h,r)),
  // Upright boards on all four sides, over a dark core that shows as the joint.
  boards(c:number,y:number,h:number,w:number,d:number,step:number,joint:number){
   kit.box(joint,0,y+h/2,0,w*2-.06,h,d*2-.06)
   for(const [half,depth,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)kit.within(0,0,0,{ry},()=>{
    const count=Math.round(half*2/step),size=half*2/count
    for(let i=0;i<count;i++)kit.box(c,(i+.5)*size-half,y+h/2,depth-.03,size-.016,h-roll()*.03,.07,undefined,.085)
   })
  },
  // Overlapping weatherboards, each leaning out over the one below.
  clapboard(c:number,y:number,h:number,w:number,d:number,rows:number,joint:number){
   kit.box(joint,0,y+h/2,0,w*2-.06,h,d*2-.06)
   for(const [half,depth,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)kit.within(0,0,0,{ry},()=>{
    for(let j=0;j<rows;j++)kit.box(c,0,y+(j+.5)*h/rows,depth-.02,half*2,h/rows+.03,.05,{rx:-.1},.06)
   })
  },
  // A strip of cloth hung in scallops from a rail.
  valance(colors:readonly number[],x:number,y:number,z:number,w:number,n:number,drop:number){
   for(let j=0;j<n;j++)put(tiles.round,colors[j%colors.length]!,matrix(x+((j+.5)/n-.5)*w,y,z,undefined,w/n,drop,.035),.02)
  },
  // Round logs, crossing at the corners with pale sawn ends.
  logs(c:number,end:number,y:number,rows:number,r:number,w:number,d:number){
   for(let i=0;i<rows*2;i++){
    const alongX=i%2===0,h=y+r+Math.floor(i/2)*r*1.86+(alongX?0:r*.93),length=(alongX?w:d)*2+.42
    for(const side of [-1,1]){
     const at=(alongX?d:w)*side,turn=alongX?{rz:Math.PI/2}:{rx:Math.PI/2}
     kit.pole(c,alongX?0:at,h,alongX?at:0,r,length,turn,.09)
     for(const e of [-1,1]){const o=e*length/2;kit.pole(end,alongX?o:at,h,alongX?at:o,r*.8,.03,turn)}
    }
   }
  },
  // Uneven courses of stone wrapped round a block.
  stones(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rows:number,step=.4,joint=0x4a4148){
   kit.box(joint,x,y+h/2,z,w-.05,h-.01,d-.05)
   const tall=h/rows
   for(const [length,depth,ry] of [[w,d,0],[w,d,Math.PI],[d,w,Math.PI/2],[d,w,-Math.PI/2]] as const)kit.within(x,y,z,{ry},()=>{
    for(let j=0;j<rows;j++)for(let at=-length/2;at<length/2-.02;){
     let size=step*(.65+.75*roll())
     if(length/2-at-size<step*.45)size=length/2-at
     kit.box(c,at+size/2,(j+.5)*tall,depth/2-.03,size-.025,tall-.025,.09+.035*roll(),undefined,.13)
     at+=size
    }
   })
  },
  // Worn slabs laid in a running bond.
  paving(c:number,y:number,z:number,w:number,d:number,rows:number,step:number){
   for(let j=0;j<rows;j++)for(let at=-w/2;at<w/2-.02;){
    let size=step*(.7+.6*roll())
    if(w/2-at-size<step*.45)size=w/2-at
    kit.box(c,at+size/2,y,z+((j+.5)/rows-.5)*d,size-.03,.05+.012*roll(),d/rows-.03,undefined,.07)
    at+=size
   }
  },
  row(tile:Tile,colors:readonly number[],line:Slope,j:number,half:number,step:number,at?:(x:number)=>void){
   const [r0,y0]=line[j]!,[r1,y1]=line[j+1]!,run=Math.hypot(r1-r0,y1-y0),pitch=Math.atan2(y0-y1,r1-r0)
   const count=Math.max(1,Math.round(half*2/step)),size=half*2/count
   for(let i=0;i<count;i++){
    // Mostly one tone, so the courses read before single tiles do.
    const c=mix.setHex(colors[0]!).lerp(other.setHex(colors[Math.floor(roll()*colors.length)]!),tile==='straw'?.3:.62).getHex()
    put(tiles[tile],c,matrix((i+.5)*size-half,y0+.02,r0,{rx:pitch-Math.PI/2+.07,rz:(roll()-.5)*.05},size*(tile==='straw'?1.3:1),run*(1.32+.1*roll()),tile==='straw'?.09:.055),.08)
   }
   at?.(size)
  },
  // Two slopes over a filled gable. `turn` puts the ridge along x, so the
  // tiled side faces the lane instead of the gable.
  gable(o:{line:Slope,y:number,half:number,fill:number,wall:number,trim:number,colors:readonly number[],tile:Tile,step:number,turn?:boolean,from?:number}){
   const {line,half}=o,base=o.turn?0:Math.PI/2
   for(const ry of [base,base+Math.PI])kit.within(0,o.y,0,{ry},()=>{
    for(let j=line.length-2;j>=(o.from??0);j--)kit.row(o.tile,o.colors,line,j,half,o.step)
   })
   kit.within(0,o.y,0,{ry:base+Math.PI/2},()=>{
    const under=line.map(([r,h])=>[Math.max(0,r-.05),h-.05] as const)
    const cut=new T.Shape([...under.map(([r,h])=>new T.Vector2(r,h)),...[...under].reverse().map(([r,h])=>new T.Vector2(-r,h))])
    const block=new T.ExtrudeGeometry(cut,{depth:o.wall*2,bevelEnabled:false})
    kit.put(block,o.fill,0,0,-o.wall,undefined,.03,(_,n)=>n.y>.2?.42:1);block.dispose()
    // Upright boards fill the gable, cut to the roof line.
    const height=(r:number)=>{const f=Math.min(.999,r/line[line.length-1]![0])*(line.length-1),j=Math.floor(f);return T.MathUtils.lerp(line[j]![1],line[j+1]![1],f-j)}
    for(const end of [-1,1])for(let j=-4;j<=4;j++){
     const tall=height(Math.abs(j)*.27+.13)-.1
     if(tall>.06)kit.box(o.fill,j*.27,tall/2-.02,end*(o.wall+.012),.25,tall,.05,undefined,.1)
    }
    // Barge boards follow the bend of the roof at both ends.
    for(const end of [-1,1])for(const side of [-1,1])for(let j=0;j<line.length-1;j++){
     const [r0,y0]=line[j]!,[r1,y1]=line[j+1]!
     kit.box(o.trim,side*(r0+r1)/2,(y0+y1)/2-.035,end*(half-.035),Math.hypot(r1-r0,y1-y0)+.05,.13,.07,{rz:Math.atan2(y1-y0,side*(r1-r0))+(side<0?Math.PI:0)})
    }
    for(let i=0;i<9;i++)kit.box(o.colors[0]!,0,line[0]![1]+.05,(i-4)*half*2/9,.24,.13,half*2/9+.03,undefined,.08)
   })
  },
  // Courses of tiles around a round roof, narrower towards the point.
  spire(o:{line:Slope,y:number,colors:readonly number[],tile:Tile,step:number,flat?:number}){
   const flat=o.flat??1,under=new T.LatheGeometry([...o.line].reverse().map(([r,h])=>new T.Vector2(Math.max(0,r-.07),h-.07)),20)
   under.scale(1,1,flat)
   kit.put(under,o.colors[0]!,0,o.y);under.dispose()
   for(let j=o.line.length-2;j>=0;j--){
    const mean=o.line[j+1]![0],count=Math.max(6,Math.round(Math.PI*2*mean/o.step)),half=Math.PI*mean/count
    for(let i=0;i<count;i++){
     const a=(i+(j%2)/2)/count*Math.PI*2
     frames.push(new T.Matrix4().makeScale(1,1,flat).premultiply(new T.Matrix4().makeTranslation(0,o.y,0)).multiply(new T.Matrix4().makeRotationY(a)).premultiply(frames[frames.length-1]!))
     kit.row(o.tile,o.colors,o.line,j,half,half*2)
     frames.pop()
    }
   }
  },
  // A soft-cornered wall that can swell, taper and ripple as it rises.
  loft(c:number,rows:readonly (readonly [y:number,w:number,d:number])[],power=6,ripple:(a:number,y:number)=>number=()=>1,shade?:(p:T.Vector3)=>number){
   const segments=48,points:number[]=[],faces:number[]=[]
   rows.forEach(([y,w,d],j)=>{
    for(let i=0;i<segments;i++){
     const a=i/segments*Math.PI*2,u=Math.cos(a),v=Math.sin(a),k=(Math.abs(u)**power+Math.abs(v)**power)**(-1/power)*ripple(a,y)
     points.push(u*k*w,y,v*k*d)
     if(!j)continue
     const b=(j-1)*segments+i,r=(j-1)*segments+(i+1)%segments
     faces.push(b,b+segments,r,r,b+segments,r+segments)
    }
   })
   const top=(rows.length-1)*segments,last=rows[rows.length-1]!
   points.push(0,last[0],0)
   for(let i=0;i<segments;i++)faces.push(top+i,points.length/3-1,top+(i+1)%segments)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals()
   kit.put(g,c,0,0,0,undefined,0,shade);g.dispose()
  },
  // Snow that settled over the ridge: thick in the middle, thin and wavy at
  // the edge. It rests on the tiles and never covers the last course.
  snow(c:number,line:Slope,y:number,half:number,thick:number,turn:boolean){
   const nx=22,nt=18,points:number[]=[],faces:number[]=[],phase=roll()*6
   const height=(r:number)=>{
    const f=Math.min(.9999,r/line[line.length-1]![0])*(line.length-1),j=Math.floor(f)
    return T.MathUtils.lerp(line[j]![1],line[j+1]![1],f-j)
   }
   for(let i=0;i<=nx;i++)for(let j=0;j<=nt;j++){
    const u=i/nx*2-1,t=j/nt*2-1,edge=.8+.07*Math.sin(u*7+phase+Math.sign(t))+.045*Math.sin(u*17+phase)
    const r=t*edge*line[line.length-1]![0],lift=thick*Math.sqrt(Math.max(0,1-t**6))*Math.sqrt(Math.max(0,1-u**8))
    points.push(r,y+height(Math.abs(r))+lift+.12,u*(half+.045))
    if(i&&j){const k=nt+1,a=(i-1)*k+j-1;faces.push(a,a+k,a+1,a+1,a+k,a+k+1)}
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals()
   kit.put(g,c,0,0,0,{ry:turn?Math.PI/2:0},0);g.dispose()
  },
  tube(c:number,r:number,path:readonly (readonly [number,number,number])[],sides=6){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),path.length*4,r,sides)
   kit.put(g,c);g.dispose()
  },
  // Yard furniture shared by the villages.
  woodpile(c:number,end:number,x:number,z:number,ry=0){
   kit.within(x,0,z,{ry},()=>{
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
     const u=(i-(3-j)/2)*.17,v=.085+j*.145
     kit.pole(c,u,v,0,.082,.4,{rx:Math.PI/2},.12);for(const e of [-1,1])kit.pole(end,u,v,e*.2,.062,.012,{rx:Math.PI/2})
    }
   })
  },
  pot(c:number,leaf:number,bloom:number,x:number,z:number,size=1){
   const jar=new T.LatheGeometry([[0,0],[.1,0],[.16,.08],[.17,.2],[.14,.27],[.17,.31],[.12,.31],[.1,.26],[0,.26]].map(([r,h])=>new T.Vector2(r!*size,h!*size)),11)
   kit.put(jar,c,x,0,z);jar.dispose()
   for(let i=0;i<6;i++){
    const a=i*2.4,r=.09*size
    kit.ball(leaf,x+Math.cos(a)*r,(.36+.05*(i%3))*size,z+Math.sin(a)*r,.09*size,.13*size,.045*size,{ry:-a,rz:-.5})
    if(i%2)kit.ball(bloom,x+Math.cos(a)*r*1.2,(.48+.04*(i%3))*size,z+Math.sin(a)*r*1.2,.05*size)
   }
  },
  barrel(c:number,hoop:number,x:number,z:number,h=.55){
   const g=new T.LatheGeometry([[0,0],[.17,0],[.215,h*.5],[.17,h],[.14,h],[.14,h-.04],[0,h-.04]].map(([r,y])=>new T.Vector2(r!,y!)),12)
   kit.put(g,c,x,0,z,undefined,.05,p=>.93+.13*(Math.floor(Math.atan2(p.x,p.z)*1.91)%2?1:0));g.dispose()
   for(const y of [.2,.8])kit.pole(hoop,x,h*y,z,.2,.045)
  },
  crate(c:number,x:number,y:number,z:number,size=.36,ry=0){
   kit.within(x,y,z,{ry},()=>{
    kit.box(0x5a3a2c,0,size/2,0,size*.88,size*.94,size*.88)
    for(const a of [0,1,2,3])kit.within(0,0,0,{ry:a*Math.PI/2},()=>{for(let i=0;i<3;i++)kit.box(c,0,size*(.17+.33*i),size*.46,size,size*.28,.04,undefined,.1)})
   })
  },
  triangles:()=>parts.reduce((sum,g)=>sum+g.getAttribute('position').count/3,0),
  bake(name:string){
   const m=new T.Mesh(mergeGeometries(parts),finish)
   m.name=name;m.castShadow=m.receiveShadow=true
   parts.forEach(g=>g.dispose());parts.length=0
   return m
  }
 }
 return kit
}
export type Joiner=ReturnType<typeof joiner>
