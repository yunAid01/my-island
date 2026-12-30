import * as T from 'three'
import {gardenConnectorArea} from '../../../world/park/park-garden-district.ts'
import {parkPaving} from '../park-paths.ts'
import {zooPond} from '../../../world/park/park-zones.ts'
import {pi} from './paint.ts'

 // The grass uses one deterministic low-poly surface and one flat pathway
 // mesh. Nothing raises a collision or changes the walking plane.
 export function meadow(root:T.Group){
  const surface=new T.PlaneGeometry(134,90,92,64).rotateX(-pi/2).translate(0,-.106,-28)
  const p=surface.getAttribute('position'),index:number[]=[],rgb:number[]=[]
  const light=new T.Color(0xb6d798),deep=new T.Color(0x68975c),tint=new T.Color()
  const radius=(x:number,z:number)=>((x/67.5)**14+((z+28)/45.5)**14)**(1/14)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const wave=.56+.17*Math.sin(x*.12+z*.19)+.12*Math.cos(z*.29-x*.26)+.12*Math.sin(x*.95+z*.81)+.07*Math.cos(i*2.4)
   tint.copy(deep).lerp(light,T.MathUtils.clamp(wave,0,1))
   rgb.push(tint.r,tint.g,tint.b)
  }
  const ix=surface.index!
  for(let i=0;i<ix.count;i+=3){
   const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2)
   if([a,b,c].every(j=>radius(p.getX(j),p.getZ(j))<.995))index.push(a,b,c)
  }
  surface.setIndex(index);surface.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const lawn=new T.MeshStandardMaterial({vertexColors:true,roughness:.97})
  // Groundskeeper finish in world space: gently curving mown stripes, fine
  // blade grain and darker clover drifts. The walking plane stays flat.
  lawn.customProgramCacheKey=()=>'park-lawn'
  lawn.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 lawnXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlawnXZ=(modelMatrix*vec4(position,1.)).xz;')
   shader.fragmentShader='varying vec2 lawnXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=lawnXZ;
    float fade=1.-smoothstep(.06,.3,length(fwidth(q)));
    float bend=q.x+.9*sin(q.y*.11)+.5*sin(q.y*.27+q.x*.05);
    float stripe=smoothstep(-.18,.18,sin(bend*.62));
    vec2 cell=floor(q*7.);
    float grain=fract(sin(dot(cell,vec2(12.99,78.23)))*43758.55)-.5;
    float clover=smoothstep(.55,.9,sin(q.x*.41+sin(q.y*.37)*2.)*sin(q.y*.53-sin(q.x*.29)*1.7));
    diffuseColor.rgb*=1.+.15*(stripe-.5)+fade*.1*grain-.14*clover;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,1.04,.84),.5*clover);`)
  }
  const grass=new T.Mesh(surface,lawn)
  grass.name='park-meadow-surface';grass.receiveShadow=true
  root.add(grass)
  // Standing tufts: one five-blade clump stamped across the open lawns with
  // darker roots and sunlit tips, baked into the painted marks mesh below.
  const clump=new T.BufferGeometry(),blade:number[]=[],shadeTip:number[]=[]
  const root0=new T.Color(0x4e7f45),tip=new T.Color(0xc9e39a)
  for(let b=0;b<5;b++){
   const a=b*2.4,lean=.07+.04*(b%3),h=.27+.08*(b%2),w=.04
   const cx=Math.cos(a),cz=Math.sin(a)
   blade.push(-w*cz,0,w*cx, w*cz,0,-w*cx, cx*lean,h,cz*lean)
   shadeTip.push(root0.r,root0.g,root0.b,root0.r,root0.g,root0.b,tip.r,tip.g,tip.b)
  }
  clump.setAttribute('position',new T.Float32BufferAttribute(blade,3))
  clump.setAttribute('color',new T.Float32BufferAttribute(shadeTip,3))
  clump.computeVertexNormals()
  const near=(x:number,z:number)=>parkPaving(x,z)<.4
  const spots:T.Matrix4[]=[],m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0)
  for(let i=0;i<6000&&spots.length<3200;i++){
   const x=Math.sin(i*3.1731)*24634.6345,z=Math.sin(i*5.9123)*12345.6789
   const px=(x-Math.floor(x)-.5)*130,pz=(z-Math.floor(z)-.5)*86-28
   if(radius(px,pz)>.95||Math.abs(px)<20&&Math.abs(pz)<15.5||near(px,pz)||zooPond(px,pz)||gardenConnectorArea(px,pz,.35))continue
   const size=.75+.6*((i*7)%10)/10
   spots.push(m.compose(new T.Vector3(px,-.106,pz),turn.setFromAxisAngle(up,i*1.7),new T.Vector3(size,size*(.8+.4*((i*3)%5)/5),size)).clone())
  }
  // Sparse painted clover and grass marks break up the large lawns without
  // adding collision surfaces or individual draw calls.
  const details:number[]=[],tones:number[]=[]
  const shades=[0x669553,0x86aa66,0xa7c887,0xc5db99].map(c=>new T.Color(c))
  for(let i=0;i<4200;i++){
   const x=Math.sin(i*12.9898)*43758.5453,z=Math.sin(i*78.233)*9631.5347
   const px=(x-Math.floor(x)-.5)*134,pz=(z-Math.floor(z)-.5)*90-28
   if(radius(px,pz)>.97||near(px,pz)||gardenConnectorArea(px,pz,.2))continue
   const color=shades[i%4]!,a=i*2.39996,k=.09+(i%7)*.022
   for(let b=-1;b<=1;b++){
    const angle=a+b*.7,dx=Math.cos(angle)*k,dz=Math.sin(angle)*k
    details.push(px+dz*.3,-.101,pz-dx*.3,px-dz*.3,-.101,pz+dx*.3,px+dx,-.101,pz+dz)
    for(let j=0;j<3;j++)tones.push(color.r,color.g,color.b)
   }
  }
  const corner=new T.Vector3(),bladeAt=clump.getAttribute('position'),bladeTone=clump.getAttribute('color')
  for(const matrix of spots)for(let v=0;v<bladeAt.count;v++){
   corner.fromBufferAttribute(bladeAt,v).applyMatrix4(matrix)
   details.push(corner.x,corner.y,corner.z)
   tones.push(bladeTone.getX(v),bladeTone.getY(v),bladeTone.getZ(v))
  }
  clump.dispose()
  const specks=new T.BufferGeometry()
  specks.setAttribute('position',new T.Float32BufferAttribute(details,3))
  specks.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  specks.computeVertexNormals()
  const marks=new T.Mesh(specks,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  marks.name='park-meadow-marks';root.add(marks)
 }
