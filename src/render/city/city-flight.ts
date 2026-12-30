import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit} from './city-kit.ts'
import {gravity} from '../../world/city/city-physics.ts'
import {cityHelipad,type CityFlight} from '../../world/city/city-flight.ts'
const soft=new RoundedBoxGeometry(1,1,1,2,.12)
const cream=0xfff0d5,rose=0xee929b,teal=0x68bea9,ink=0x344c55
export function cityFlightView(scene:T.Scene,flight:CityFlight){
 const pad=kit(),body=kit(),rotor=kit(),root=new T.Group(),blades=new T.Group()
 pad.cyl(0xa0b5ae,cityHelipad.x,.015,cityHelipad.z,3.2,.05,32)
 pad.cyl(cream,cityHelipad.x,.045,cityHelipad.z,2.8,.025,32)
 pad.cyl(teal,cityHelipad.x,.062,cityHelipad.z,2.62,.025,32)
 for(const x of [-.48,.48])pad.box(cream,cityHelipad.x+x,.09,cityHelipad.z,.24,.022,1.35)
 pad.box(cream,cityHelipad.x,.09,cityHelipad.z,.96,.022,.22)
 scene.add(pad.mesh('city-sightseeing-pad'))
 body.geo(soft,rose,0,.66,0,1.58,.84,2)
 body.geo(soft,cream,0,.69,0,1.65,.20,2.12)
 body.geo(soft,teal,0,.68,-1.5,.42,.38,1.8)
 body.geo(soft,rose,0,1.02,-2.12,.19,.66,.48)
 body.geo(soft,teal,0,.91,.74,1.34,.49,.52)
 // Open cabin is intentionally visible from the game camera.
 body.geo(soft,cream,0,.96,-.38,.96,.50,.24)
 for(const s of [-1,1]){
  body.geo(soft,ink,s*.64,.12,.1,.18,.19,2.2)
  body.box(ink,s*.64,.35,-.56,.09,.48,.11)
  body.box(ink,s*.64,.35,.56,.09,.48,.11)
  body.geo(soft,cream,s*.68,.82,.13,.2,.29,.74)
 }
 body.cyl(ink,0,1.31,-.22,.09,.48,12)
 rotor.geo(soft,cream,0,0,0,4.45,.11,.28)
 rotor.geo(soft,rose,0,.03,0,.45,.22,.45)
 root.add(body.mesh('city-sightseeing-body'));blades.add(rotor.mesh('city-sightseeing-blades'));blades.position.set(0,1.58,-.22);root.add(blades);scene.add(root)
 const {sin,cos,atan2}=Math;let last=0,spin=0
 root.rotation.order='YXZ'
 return {tick:(clock:number)=>{
  const dt=Math.min(.1,Math.max(0,clock-last));last=clock
  // Heavy blades take a moment to wind up and run down.
  spin+=((flight.active?24:0)-spin)*(1-Math.exp(-dt*(flight.active?1.6:.7)));blades.rotation.y+=spin*dt
  const {ax,az,yaw}=flight
  root.position.set(flight.x,flight.y+.08,flight.z);root.rotation.set(atan2(ax*sin(yaw)+az*cos(yaw),gravity),yaw,-atan2(ax*cos(yaw)-az*sin(yaw),gravity))
 }}
}
