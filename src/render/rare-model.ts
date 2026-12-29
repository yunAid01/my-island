import * as T from 'three'
import type {IslandId} from '../world/islands.ts'
import {atelierGeometry,atelierMesh} from './atelier.ts'
import {islandGear} from '../world/gear-dungeon/gear.ts'
import {Forge,type Tones,brass,pearl} from './rare-forge.ts'

const flame:Tones=[0xffd86a,0xff522b,0xad1838,0xffae19]
const garnet:Tones=[0xff8e54,0xdd2144,0x651d44,0xff4957]
const jade:Tones=[0xcaff94,0x46d871,0x02754c,0xeeff91]
const mint:Tones=[0x91ffef,0x07ab86,0x084a51,0x96eb83]
const amber:Tones=[0xffda65,0xe97320,0x98352b,0xffb826]
const indigo:Tones=[0xadbbff,0x5946ab,0x33214d,0xb381dd]
const cosmos:Tones=[0xf9eaff,0x9d78ed,0x5146cf,0x7dffff]
const frost:Tones=[0xf3ffff,0x49e6fa,0x3667db,0xabfff6]
const sea:Tones=[0xc6ffff,0x3996f5,0x272d89,0x62f7ff]
const sky:Tones=[0xf5faff,0x9fcfff,0x647cd5,0xc5eeff]
const honey:Tones=[0xfffc9b,0xffc529,0xf7900a,0xffffff]
const shell:Tones=[0xfffff2,0xffb8ce,0xcf6ebc,0xfff1f2]

type Arm='sword'|'spear'
const handles=new Map<Arm,T.BufferGeometry>()
const heads=new Map<IslandId,T.BufferGeometry>()

// The artist's grip, leather binding and butt from tools/atelier/arms.py.
// Both tools retain their original vertex attributes. Select just the handle
// faces below the guard or sleeve, without changing the ordinary tool.
function handle(kind:Arm){
 const cached=handles.get(kind)
 if(cached)return cached
 const source=atelierGeometry(kind),index=source.index!,p=source.attributes.position!
 const geo=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))geo.setAttribute(name,attr)
 const keep:number[]=[]
 const limit=kind==='sword'?.1583:1.29
 for(let i=0;i<index.count;i+=3){
  const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  // The lower lip of the normal sword guard overlaps the socket.
  if(kind==='sword'&&tri.every(j=>p.getZ(j)>.122))continue
  if(tri.every(j=>p.getZ(j)<=limit&&Math.hypot(p.getX(j),p.getY(j))<.089))keep.push(...tri)
 }
 geo.setIndex(keep)
 geo.name='atelier-grip-'+kind
 handles.set(kind,geo)
 return geo
}

function sword(p:Forge,metal:Tones){
 p.band(metal,[[.117,.042],[.138,.073],[.179,.089],[.208,.069],[.24,.023]])
 p.band(brass,[[.123,.053],[.134,.079],[.147,.081],[.16,.071]])
}

function spear(p:Forge,metal:Tones,binding:Tones){
 p.band(metal,[[.305,.037],[.341,.043],[.75,.042],[.782,.037]])
 p.braid(binding,.34,.75)
 for(const z of [.32,.762]){
  p.band(brass,[[z-.012,.039],[z-.008,.048],[z+.008,.048],[z+.012,.039]])
 }
 // Extend the cedar core from under the last band and tie the new head on.
 p.band(metal,[[.835,.036],[.868,.038],[1.215,.037],[1.29,.046],[1.39,.043],[1.4,.014]])
 for(const z of [.955,1.055,1.238,1.294]){
  p.band(brass,[[z-.026,.037],[z-.013,.054],[z+.006,.055],[z+.021,.037]])
 }
 p.band(metal,[[1.279,.037],[1.322,.071],[1.392,.086],[1.473,.041]])
}

function fireDrake(p:Forge){
 sword(p,garnet)
 // A flamberge edge with swept tongues, a pair of horns and a dragon eye.
 p.blade(flame,.048,[[-.068,.068,.174],[-.145,.107,.304],[-.111,.156,.461],[-.132,.076,.629],
  [-.066,.136,.796],[-.122,.071,.943],[-.102,.031,1.065],[-.031,.04,1.198],[-.003,.003,1.32]])
 p.blade(brass,.039,[[.043,.112,.391],[.099,.173,.553],[.155,.185,.64],[.139,.144,.783]])
 p.blade(amber,.035,[[-.121,-.072,.583],[-.184,-.097,.717],[-.169,-.128,.815],[-.188,-.184,.934]])
 p.pair(garnet,.058,[[.04,.147,.113],[.004,.232,.181],[.075,.27,.26],[.152,.268,.318],[.23,.235,.455]])
 p.pair(brass,.065,[[.034,.091,.143],[.079,.185,.211],[.163,.235,.267],[.21,.213,.364]])
 p.stone(amber,0,.274,.139,.173,.044,6)
 p.stone(garnet,0,.271,.076,.127,.089,4)
 p.stone(brass,0,.271,.018,.077,.122,4)
}

function thorn(p:Forge){
 sword(p,mint)
 p.blade(jade,.041,[[-.036,.036,.172],[-.123,.123,.345],[-.08,.081,.596],
  [-.131,.128,.875],[-.095,.092,1.094],[-.003,.003,1.32]])
 // Thorns emerge alternately from the two sides of the stem.
 for(const [s,z] of [[1,.418],[-1,.579],[1,.759],[-1,.912]] as const){
  p.blade(mint,.034,[[.026,.087,z-.067],[.078,.133,z],[.123,.162,z+.05],[.18,.184,z+.151]],s)
  p.stone(brass,.082*s,z,.022,.038,.029,4)
 }
 p.pair(jade,.065,[[.171,.175,.106],[.006,.159,.185],[.019,.07,.255]])
 p.pair(mint,.058,[[.031,.145,.154],[.078,.224,.224],[.153,.279,.32],[.266,.27,.44]])
 p.pair(jade,.061,[[.075,.105,.176],[.156,.213,.269],[.23,.234,.353]])
 p.stone(brass,0,.246,.135,.134,.053,6,.63)
 p.stone(garnet,0,.246,.069,.071,.095,7)
}

function crescent(p:Forge){
 sword(p,indigo)
 // A crescent scimitar, with a separate bright lip and an open hook.
 p.blade(brass,.046,[[-.071,.076,.18],[-.023,.166,.419],[.021,.243,.666],
  [-.026,.258,.895],[-.076,.171,1.09],[-.05,.103,1.211],[-.003,.003,1.32]])
 p.blade(amber,.055,[[-.03,.049,.273],[.017,.144,.458],[.069,.198,.686],
  [.029,.194,.878],[-.062,.072,1.053],[-.045,-.04,1.21]])
 p.blade(brass,.033,[[-.083,.051,.207],[-.198,-.062,.286],[-.202,-.129,.406],[-.17,-.097,.523],[-.071,-.066,.592]])
 p.blade(indigo,.065,[[.06,.076,.113],[.008,.221,.166],[.05,.256,.218],[.136,.218,.251],[.205,.21,.325]])
 p.stone(brass,0,.224,.151,.117,.051,10,.68)
 p.stone(mint,0,.224,.057,.057,.105,9)
 p.stone(indigo,.143,.758,.057,.095,.05,4,.46)
}

function constellation(p:Forge){
 sword(p,indigo)
 p.blade(cosmos,.043,[[-.034,.034,.172],[-.151,.151,.366],[-.098,.098,.511],
  [-.079,.079,.902],[-.106,.106,1.087],[-.003,.003,1.32]])
 p.pair(indigo,.05,[[.203,.21,.069],[.091,.244,.127],[0,.254,.236],[.112,.291,.285],[.247,.251,.396]])
 p.pair(pearl,.056,[[.04,.062,.166],[.124,.243,.215],[.264,.269,.266]])
 p.stone(brass,0,.259,.189,.188,.034,5,.54)
 p.stone(cosmos,0,.259,.088,.101,.09,5)
 for(const [x,z,r] of [[.028,.526,.036],[-.021,.68,.024],[.014,.832,.033],[0,1.08,.067]] as const){
  p.stone(pearl,x,z,r,r*1.4,.043,4,.38)
 }
}

function glacier(p:Forge){
 spear(p,sea,frost)
 p.blade(frost,.061,[[-.056,.056,1.314],[-.127,.127,1.555],[-.104,.104,1.722],[-.004,.004,1.9]])
 p.pair(sea,.043,[[.011,.079,1.317],[.067,.214,1.476],[.158,.251,1.586],[.234,.238,1.743]])
 p.pair(pearl,.038,[[.091,.164,1.427],[.174,.26,1.488],[.29,.294,1.581]])
 p.pair(frost,.03,[[.158,.162,1.135],[.075,.165,1.237],[.03,.128,1.33],[.052,.06,1.372]])
 p.stone(pearl,0,1.431,.168,.177,.051,6,.4)
 p.stone(sea,0,1.431,.068,.083,.097,6)
}

function thunder(p:Forge){
 spear(p,sky,honey)
 p.blade(honey,.051,[[-.067,.067,1.31],[-.128,.102,1.554],[-.177,.051,1.633],
  [-.075,.17,1.664],[-.061,.117,1.762],[-.004,.004,1.9]])
 for(let i=0;i<4;i++){
  const z=1.439-.058*i,w=.326-.043*i
  p.pair(i%2===0?pearl:sky,.043-.004*i,[[.039,.091,z-.064],[.038,w*.71,z],
   [w*.48,w*.91,z+.046],[w-.012,w,z+.164-.015*i]])
 }
 p.stone(sea,0,1.37,.113,.154,.067,4)
 p.stone(honey,0,1.374,.063,.091,.108,4)
}

function tide(p:Forge){
 spear(p,sea,shell)
 p.blade(frost,.042,[[-.048,.048,1.303],[-.043,.043,1.641],[-.086,.086,1.731],[-.004,.004,1.9]])
 p.pair(sea,.041,[[.01,.079,1.317],[.029,.215,1.431],[.171,.258,1.519],
  [.206,.255,1.662],[.153,.281,1.682],[.201,.206,1.832]])
 p.pair(brass,.047,[[.021,.055,1.343],[.137,.204,1.45],[.189,.214,1.51],[.226,.23,1.69]])
 p.pair(shell,.05,[[.009,.058,1.283],[.049,.141,1.356],[.088,.169,1.466],[.134,.138,1.5]])
 p.stone(brass,0,1.388,.109,.107,.066,12)
 p.stone(pearl,0,1.393,.085,.086,.095,12)
}

function acorn(p:Forge){
 spear(p,amber,jade)
 p.blade(brass,.05,[[-.041,.041,1.385],[-.077,.077,1.697],[-.004,.004,1.9]])
 p.pair(jade,.035,[[.039,.075,1.349],[.067,.197,1.411],[.159,.215,1.473],[.143,.284,1.531],
  [.213,.244,1.563],[.188,.294,1.628],[.262,.306,1.693],[.277,.281,1.752]])
 p.pair(mint,.038,[[.113,.124,1.409],[.173,.231,1.511],[.251,.255,1.654]])
 p.band(brass,[[1.323,.063],[1.383,.101],[1.506,.131],[1.589,.107],[1.653,.063],[1.688,.021]],12)
 p.band(amber,[[1.31,.043],[1.336,.098],[1.406,.136],[1.435,.134],[1.452,.115]],12)
 for(const x of [-.085,-.0425,0,.0425,.085]){
  p.stone(brass,x,1.4,.016,.023,.134-2*x*x,4)
 }
 p.pair(amber,.034,[[.171,.176,1.09],[.111,.203,1.198],[.055,.163,1.26],[.034,.057,1.331]])
}

const patterns={lava:fireDrake,ice:glacier,sky:thunder,deep:tide,amazon:thorn,
 desert:crescent,moon:constellation,squirrel:acorn} satisfies Record<IslandId,(p:Forge)=>void>

const rankedHeads=new Map<string,T.BufferGeometry>()
function rankFinish(id:IslandId,rank:number){
 const key=id+':'+rank,cached=rankedHeads.get(key)
 if(cached)return cached
 const {base,accent,glow}=islandGear[id],tones:Tones=[glow,accent,base,glow]
 const p=new Forge(),spear=['ice','sky','deep','squirrel'].includes(id)
 // Enamel collar encases the existing socket; extra rank rings are inset onto
 // the existing haft rather than floating around the avatar.
 const anchor=spear?1.322:.14
 for(let i=0;i<rank-1;i++){
  const z=anchor+(spear?.012:.011)*i,r=spear?.077:.083
  p.band(tones,[[z-.006,r-.009],[z-.003,r],[z+.003,r],[z+.006,r-.009]],12)
 }
 if(rank>=4){
  const z=spear?1.36:.18
  p.stone(tones,0,z,.04+rank*.003,.037+rank*.004,.08,6)
 }
 if(rank>=7){
  const z=spear?1.415:.205
  for(const x of [-.045,.045])p.stone(tones,x,z,.031,.052,.048,5)
 }
 if(rank===10){
  const z=spear?1.365:.15
  p.band(brass,[[z-.025,.076],[z-.018,.096],[z+.012,.098],[z+.023,.071]],12)
 }
 const geo=p.finish();geo.name='relic-rank-'+key;rankedHeads.set(key,geo);return geo
}
export function rareModel(id:IslandId,rank=1):T.Group{
 const kind=id==='lava'||id==='amazon'||id==='desert'||id==='moon'?'sword':'spear'
 const root=new T.Group()
 root.name='rare-'+id
 const grip=atelierMesh(kind)
 grip.geometry=handle(kind)
 root.add(grip)
 let geo=heads.get(id)
 if(!geo){
  const p=new Forge()
  patterns[id](p)
  geo=p.finish()
  geo.name='relic-'+id
  heads.set(id,geo)
 }
 const head=new T.Mesh(geo,grip.material)
 head.name=geo.name
 head.castShadow=head.receiveShadow=true
 root.add(head)
 if(Number.isInteger(rank)&&rank>1&&rank<=10){const rankMesh=new T.Mesh(rankFinish(id,rank),grip.material);rankMesh.castShadow=true;root.add(rankMesh)}
 return root
}
