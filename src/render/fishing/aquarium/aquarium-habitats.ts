import * as T from 'three'
import {batch,box,group,oval,shape} from '../../pets/toys.ts'

const ink=0x163f56, brass=0xd7b579, teal=0x2d7e8b
const shell=new T.MeshPhongMaterial({color:0x75dbe9,transparent:true,opacity:.082,depthWrite:false,side:T.DoubleSide,shininess:110})
const ring=new T.TorusGeometry(3.86,.055,6,40,Math.PI)
const tube=new T.CylinderGeometry(3.85,3.85,3,40,1,true,-Math.PI/2,Math.PI)
const windowGlass=new T.MeshPhongMaterial({color:0x51b7cb,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide,shininess:100})

/** Continue the existing dry walkway into the water, leaving the centre
 *  sightline and donated fish beyond the far arch unobstructed. */
export function extendOceanTunnel(arch:T.Group){
 const extension=group(arch)
 extension.name='glass-tunnel-extension'
 const rails=group(extension)
 shape(rails,ring,brass,0,1.12,-3)
 for(const side of [-1,1]){
  box(rails,ink,side*3.55,.55,-1.5,.12,1.1,.13)
  box(rails,teal,side*3.55,.91,-1.5,.09,.08,3)
  box(rails,0x8be6d9,side*3.24,.085,-1.5,.055,.025,3)
 }
 box(rails,ink,0,-.01,-1.5,7.78,.13,3)
 for(let i=0;i<8;i++)box(rails,teal,0,.066,-2.82+i*.378,7.58,.037,.357)
 batch(rails)
 const glass=new T.Mesh(tube,shell)
 glass.name='glass-tunnel-canopy'
 glass.rotation.x=-Math.PI/2;glass.position.set(0,1.12,-1.5)
 extension.add(glass)
 return extension
}

/** Two anchored wet habitat banks, outside the dry tunnel. Warm coral on
 *  one flank and dark basalt on the other read as distinct ecosystems. */
export function wetHabitats(scene:T.Scene){
 const root=group(scene)
 root.name='public-wet-habitats'
 for(const side of [-1,1]){
  const zone=group(root,side*5.5,0,-6.3)
  zone.name=side<0?'coral-shallows':'deep-rock-habitat'
  const frame=group(zone)
  const shallow=side<0
  box(frame,ink,0,.19,0,2.9,.38,4.1)
  box(frame,shallow?0xdab880:0x526975,0,.37,0,2.76,.17,3.96)
  // Low habitat banks: no props float through the viewer or the central rail.
  for(let i=0;i<13;i++){
   const x=.96*Math.sin(i*2.39),z=1.67*Math.cos(i*3.1),h=.21+.19*(i%3)
   oval(frame,shallow?0xd8b48b:0x47647a,x,.45+h*.55,z,.27+.11*(i%3),h,.31)
   if(i%2===0)for(const branch of [-1,0,1]){
    const height=.23+.19*((i+Math.abs(branch))%3)
    oval(frame,shallow?(i%4?0xf18f83:0xf6bd77):0x4b9b91,x+.13*branch,.47+height,z,.061,height,.065).rotation.z=-branch*.32
   }
  }
  // Recessed illuminated lip and visible glass tank walls.
  for(const z of [-1.96,1.96])box(frame,brass,0,.51,z,2.86,.05,.07)
  box(frame,teal,side*1.38,.54,0,.08,.075,3.91)
  batch(frame)
  const pane=new T.Mesh(new T.PlaneGeometry(3.92,1.67),windowGlass)
  pane.name='habitat-view-glass';pane.rotation.y=side*Math.PI/2
  pane.position.set(-side*1.38,1.35,0);zone.add(pane)
 }
 return root
}

/** Ocean-coloured architectural glazing, fitted to the existing public
 *  pavilion envelope so the donor window, door and path do not move. */
export function oceanPavilionTrim(root:T.Group){
 const detail=group(root)
 detail.name='aquarium-ocean-facade'
 for(const side of [-1,1]){
  const pane=group(detail,side*2.746,1.61,-.391)
  pane.rotation.y=side*Math.PI/2
  box(pane,ink,0,0,0,2.49,1.26,.052)
  box(pane,0x287d98,0,0,.03,2.38,1.14,.04)
  for(const x of [-.8,0,.8])box(pane,0x65b6c8,x-.17,.18,.064,.06,.65,.018).rotation.z=-.29
  for(const y of [-.55,.55])box(pane,brass,0,y,.07,2.43,.044,.044)
  for(const x of [-.81,0,.81])box(pane,brass,x,0,.07,.045,1.13,.044)
  // Thin sea-coloured rail, below the roof and inside old site bounds.
  box(detail,teal,side*2.7,.4,0,.13,.10,3.5)
 }
 batch(detail)
 return detail
}
