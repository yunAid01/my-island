import * as T from 'three'
import {railJoiner,hoop,turned,panes,star,cut} from '../../island-rail/parts.ts'
import {cupShape} from '../../../world/build/rides-more.ts'
import {moving} from './moving.ts'

const white=0xfff8ec,gold=0xf0b94a,tau=Math.PI*2,{deck,floor,r,cups,seat}=cupShape
const paints=[[0xf08a94,0xfbd3d2],[0x6fbccb,0xd2edf0],[0xf6c14f,0xfdeec2],[0x9b92d6,0xe3dff5]] as const
export function cupsModel(){
 const k=railJoiner(1231),root=new T.Group(),glow=panes()
 turned(k,0xe6d3b4,0,0,0,[[floor,-.5],[floor,.1],[floor-.08,.19],[0,.19]],40)
 for(let i=0;i<26;i++){const a=(i+.5)/26*tau;glow.add(new T.SphereGeometry(.055,7,5),(floor+.01)*Math.sin(a),.02,(floor+.01)*Math.cos(a))}
 root.add(k.bake('isle-work-cups',true));glow.light(root,0xffdf9c,.3,1.7)
 // The saucer floor turns, a teapot standing in its middle.
 const w=railJoiner(1233),edge=floor-.1
 turned(w,white,0,0,0,[[0,.18],[edge,.18],[edge,deck],[0,deck]],44);hoop(w,gold,0,deck,0,edge-.03,.04,{rx:Math.PI/2})
 for(let i=0;i<16;i++){const a=i/16*tau;w.box(i%2?0xf5b9bd:0xbfe3da,(edge-.3)*Math.sin(a),deck+.004,(edge-.3)*Math.cos(a),.5,.02,.24,{ry:a})}
 for(let i=0;i<cups;i++){const a=i/cups*tau;turned(w,paints[i]![1],r*Math.sin(a),deck,r*Math.cos(a),[[.9,0],[.94,.03],[.5,.05],[0,.05]],28)}
 w.within(0,deck,0,{ry:.5},()=>{
  turned(w,0xf7f0e2,0,0,0,[[.3,0],[.36,.05],[.5,.24],[.56,.5],[.5,.76],[.34,.93],[.3,.97],[0,.97]],26);turned(w,0x7cc0ac,0,0,0,[[.33,.96],[.3,1.03],[.14,1.14],[.05,1.17],[0,1.17]],22);w.ball(gold,0,1.24,0,.09)
  w.tube(0x7cc0ac,.075,[[.46,.34,0],[.72,.46,0],[.78,.76,0],[.92,.9,0]],9);w.tube(0x7cc0ac,.055,[[-.46,.74,0],[-.78,.78,0],[-.84,.42,0],[-.5,.26,0]],8)
  hoop(w,gold,0,.5,0,.565,.025,{rx:Math.PI/2});for(let i=0;i<5;i++){const a=i/5*tau+.3;w.within(.55*Math.sin(a),.62,.55*Math.cos(a),{ry:a,rx:-.3},()=>cut(w,0xf08a94,star(.1,.55),-.01,.03))}
 })
 const table=w.bake('isle-cups-saucer',true);root.add(moving('saucer',0,table))
 for(let i=0;i<cups;i++)root.add(moving('cup',i,cup(i)))
 return root
}
const built:T.Mesh[]=[]
function cup(i:number){
 if(built[i])return built[i]!.clone()
 const k=railJoiner(1237+i),[c,pale]=paints[i]!
 // Lower in front, so the rider's face and mittens show over the rim.
 turned(k,c,0,.05,0,[[.3,0],[.34,.05],[.52,.14],[.68,.36],[.74,.66],[.78,.7],[.74,.73],[.69,.68],[.62,.36],[.48,.18],[0,.16]],30)
 hoop(k,gold,0,.76,0,.745,.035,{rx:Math.PI/2});hoop(k,pale,0,.38,0,.685,.022,{rx:Math.PI/2})
 for(let j=0;j<8;j++){const a=(j+.5)/8*tau;k.ball(pale,.715*Math.sin(a),.55,.715*Math.cos(a),.07,.07,.05,{ry:a})}
 k.tube(c,.055,[[.7,.62,0],[1.02,.64,0],[1.04,.34,0],[.64,.28,0]],8)
 // A half-round bench at the back and a little wheel to hold.
 k.within(0,0,0,{ry:Math.PI},()=>turnedPart(k,pale,[[.2,seat-.16],[.6,seat-.16],[.6,seat],[.2,seat]]));k.ball(0xf7f0e2,0,seat-.05,-.12,.36,.05,.3)
 return built[i]=k.bake('isle-cups-cup-'+i,true)
}
function turnedPart(k:ReturnType<typeof railJoiner>,c:number,rows:readonly (readonly [number,number])[]){
 const g=new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),16,-Math.PI*.55,Math.PI*1.1);k.put(g,c,0,0,0,undefined,0);g.dispose()
}
