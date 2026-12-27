import {shopName} from '../../world/shop-interiors.ts'
import type {Region} from '../../world/terrain.ts'
import {samePlace} from '../../world/pair.ts'
import {paper} from './background.ts'
import {dot,inks,namesOf,projection,title,type Point,type Actor,type Options} from './shared.ts'

export function locatePartner(buddy:Actor,id:Region,seed:number,peer?:Options['peer']):{point?:Point,status:string}{
 if(!peer)return buddy.visible?{point:buddy.position,status:''}:{status:'꾸익 섬에서 기다리는 중'}
 const p=peer()
 if(!p)return {status:'접속을 기다리는 중'}
 if(p.game?.kind==='hide')return {status:'숨바꼭질 중'}
 if(p.zone==='room')return {status:(shopName(p.room)??'집 안')+'에 있어요'}
 if(p.zone==='travel')return {status:p.city?'미래도시에 있어요':p.park?'놀이공원에 있어요':'항해 중이에요'}
 if(samePlace(p,id,seed))return {point:p,status:''}
 const place=title(p.zone)+(p.zone===id?' · 이전 항로':'')
 return {status:place+' · '+(id==='home'?'왼쪽 위 이름을 눌러 따라가세요':'본섬으로 돌아가서 합류하세요')}
}


// Only the local pair has scene actors. The other seats come from the live
// channel, and are never projected onto a different island or seed.
export function livePins(ctx:Options){
 const seat=ctx.active(),role=ctx.role??seat,id=ctx.region(),seed=ctx.seed()
 const pins=[{role,point:ctx.players[seat]!.root.position}]
 const buddy=locatePartner(ctx.players[1-seat]!.root,id,seed,ctx.peer)
 if(buddy.point&&!ctx.hidden?.(role^1))pins.push({role:role^1,point:buddy.point})
 for(const p of ctx.others?.()??[]){
  if(p.game?.kind!=='hide'&&p.role!==role&&p.role!==(role^1)&&samePlace(p,id,seed))pins.push({role:p.role,point:p})
 }
 return pins
}

export function pocketMap(ctx:Options,show:()=>void){
 const game=document.getElementById('game')!,bar=game.querySelector('aside')!
 const box=document.createElement('div')
 box.id='pocketMap'
 box.innerHTML=`<style>
 #game #pocketMap{position:absolute;top:calc(var(--top) + var(--shelf,70px) + 13px);right:var(--edge);--size:clamp(110px,18vh,156px);width:var(--size)}
 #game #pocketMap button{display:block;padding:0;background:#fff7de;border:3px solid #fffbed;box-shadow:var(--shade);color:#295f4c}
 #game #pocketMap canvas{width:100%;height:auto;aspect-ratio:1;border-radius:21px}
 #game #pocketMap [data-open]{width:100%;border-radius:24px;overflow:hidden}
 #game #pocketMap [data-fold]{position:absolute;bottom:-7px;left:-6px;width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1}
 #game #pocketMap [aria-expanded=false]{position:static;margin-left:auto;width:auto;font-size:12px;border-radius:13px;padding:6px 10px}
 #game:is(.indoors,.tour,.working,.fishing,.firPortrait) #pocketMap{display:none}
 @media(max-width:675px){#game #pocketMap{--size:clamp(84px,26vw,112px)}}
 @media(max-height:530px){#game #pocketMap{--size:clamp(72px,22vh,94px)}}
 </style><button type="button" data-open aria-haspopup="dialog" aria-label="실시간 지도 크게 보기"><canvas width="288" height="288" aria-hidden="true"></canvas></button>
 <button type="button" data-fold aria-label="실시간 지도 접기" aria-expanded="true">−</button>`
 game.append(box)
 // When controls wrap on a phone, anchor below their actual last row.
 const place=()=>box.style.setProperty('--shelf',bar.offsetHeight+'px')
 new ResizeObserver(place).observe(bar)
 place()
 const canvas=box.querySelector('canvas')!,c=canvas.getContext('2d')!
 c.scale(2,2)
 const open=box.querySelector<HTMLButtonElement>('[data-open]')!,fold=box.querySelector<HTMLButtonElement>('[data-fold]')!
 open.onclick=show
 fold.onclick=()=>{
  open.hidden=!open.hidden
  fold.textContent=open.hidden?'지도 ＋':'−'
  fold.setAttribute('aria-expanded',String(!open.hidden))
  fold.setAttribute('aria-label',open.hidden?'실시간 지도 펼치기':'실시간 지도 접기')
 }
 let prev=-Infinity,last='',sheet:HTMLCanvasElement|undefined
 return (hidden=false)=>{
  if(box.hidden!==hidden)box.hidden=hidden
  const now=performance.now()
  if(hidden||open.hidden||now-prev<100)return
  prev=now
  const pins=livePins(ctx),id=ctx.region(),seed=ctx.seed()
  const town=id==='home'&&pins.every(({point})=>Math.max(Math.abs(point.x),Math.abs(point.z))<41)
  const key=id+'/'+seed+'/'+town
  if(!sheet||last!==key){
   sheet=paper(id,seed,town,true).sheet
   last=key
  }
  c.drawImage(sheet,0,0,144,144)
  const {x,z}=projection(id,town)
  const points=pins.map(({role,point})=>({role,u:x(point.x)*.4,v:z(point.z)*.4}))
  const labels:{u:number,v:number}[]=[]
  c.textAlign='center';c.textBaseline='middle';c.font='900 14px system-ui,sans-serif';c.lineCap='round'
  // Fan out initials and connect each to the exact dot, even when all four
  // players are standing on the same pier or tea-table side of the plaza.
  points.forEach(({u,v,role},i)=>{
   for(let j=0;j<24;j++){
    const a=((j%8)+i*2)*Math.PI/4-Math.PI/2,d=19+Math.floor(j/8)*15
    const tx=u+Math.cos(a)*d,ty=v+Math.sin(a)*d
    if(tx<15||ty<15||tx>129||ty>129||labels.some(l=>Math.hypot(tx-l.u,ty-l.v)<24)||
       points.some(p=>Math.hypot(tx-p.u,ty-p.v)<16))continue
    labels.push({u:tx,v:ty})
    c.beginPath();c.moveTo(u,v);c.lineTo(tx,ty)
    c.lineWidth=4;c.strokeStyle='#fffbe8';c.stroke()
    c.lineWidth=2;c.strokeStyle=inks[role]!;c.stroke()
    dot(c,tx,ty,12,'#fffbe8');dot(c,tx,ty,10,inks[role]!)
    c.fillStyle='#fff';c.fillText(i?namesOf[role]![0]!:'나',tx,ty+.5)
    break
   }
  })
  for(let i=points.length-1;i>=0;i--){
   const {u,v,role}=points[i]!
   dot(c,u,v,i?4.2:5.2,'#fffbe8');dot(c,u,v,i?2.9:3.8,inks[role]!)
  }
  const members=pins.map(({role},i)=>namesOf[role]+(i?'':'(나)')).join(', ')
  if(open.dataset.members!==members){
   open.dataset.members=members
   open.setAttribute('aria-label','실시간 지도 크게 보기 · '+members)
   open.title=members
  }
 }
}
