import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {hunt} from '../../tools/atelier/explore/life/hunt.js'
import {foes,restSeconds} from '../../src/world/far-isles/life/foes.ts'
import {swingTime} from '../../src/world/combat/beat.ts'

const node=()=>({style:{},hidden:false,textContent:'',setAttribute(){},append(){},remove(){},classList:{toggle(){}},getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true})})
test('every monster of 단국섬 and 미래도시 falls after as many quick swings as it has health, also when it has come back',()=>{
 const old=globalThis.document;globalThis.document={createElement:node,createElementNS:node}
 try{
  for(const isle of ['dankook','future-city']){
   const paid=[],me={at:{x:0,y:0,z:0},yaw:0,face(a){this.yaw=a}},flat={height:()=>0,ray:()=>null}
   const L={isle,scene:new Scene(),ground:flat,walls:flat,sea:-5,me,hud:{box:node(),swap:node(),hit:node(),toast(){}},people:{all:[]},busy:false,clock:0,stars:{burst(){}},moved(){},tool:'sword',
    keep:{day:()=>0,popped:id=>{paid.push(id);return {miles:10,stars:1,moved:[]}}}}
   const all=hunt(L),run=(s,each=()=>{})=>{for(let i=0;i<s*30;i++){each();L.clock+=1/30;all.step(1/30,L.clock)}}
   for(const kind of foes.filter(f=>f.isle===isle))for(const round of [1,2]){
    for(const other of all.all)if(other.foe!==kind)other.lost=true;else other.lost=false
    const m=all.all.find(m=>m.foe===kind);Object.assign(me.at,{x:m.x+9,z:m.z});run(.2);assert.ok(m.at,kind.name+' appears')
    const before=paid.length,start=L.clock
    run((kind.hp+3)*swingTime,()=>{if(paid.length>before)return;Object.assign(me.at,{x:m.at.x+1.6,z:m.at.z});all.hit()})
    assert.equal(paid.length>before&&paid[before],kind.id,kind.name+' round '+round+' hp '+m.hp+' after '+(L.clock-start).toFixed(1))
    Object.assign(me.at,{x:m.x+4000});run(restSeconds(kind)+3)
   }
   all.hide()
  }
 }finally{globalThis.document=old}
})
