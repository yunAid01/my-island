import {charms,buyCharm,equipCharm,isCharm} from '../world/pet-shop.ts'
import {petClothes,petTrails,buyPetClothes,buyPetTrail,usePetTrail,petShort,rubies} from '../world/pet-clothes.ts'
import {wearPetClothes,petNames,rosters,petLooks,type PetId} from '../world/pet-looks.ts'
import type {Settlement} from '../world/settlement.ts'
import type {petTeams} from './pet-teams.ts'
type Host={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,active:()=>0|1,petTeam:ReturnType<typeof petTeams>}
export function petShopMenu(host:Host){
 const panel=document.createElement('dialog');panel.id='petShop';document.body.append(panel)
 let pet:PetId='boksul',season=0
 const show=(item?:string)=>{
  const seat=host.active(),s=host.state(),roster=rosters[seat]
  if(!roster.some(p=>p===pet))pet=roster[0]
  panel.innerHTML='<style>#petShop{width:min(440px,94vw);max-height:90dvh;overflow:auto;background:#fff8e7;padding:20px;border-radius:23px;color:#4e463e}#petShop section{display:flex;gap:8px;align-items:center;padding:9px;background:#f5ead7;border-radius:12px;margin:5px 0}#petShop section button{margin-left:auto;min-height:44px}#petShop select{min-height:44px;width:100%;margin:8px 0}#petShop footer{display:flex;gap:5px;flex-wrap:wrap}#petShop .selected{outline:2px solid #44897c}</style><h2>\ubabd\uc2e4 \ud3ab\uc0f5</h2><p>\uc9c0\uae08 \uac00\uc9c4 \ub9c8\uc77c\ub9ac\uc9c0 <b data-wallet></b></p><label>\uc120\ud0dd\ud55c \ud3ab<select data-pet></select></label><div data-charms></div><h3>계절별 펫 옷</h3><select data-season aria-label="계절"></select><div data-sets></div><button data-unwear>옷 벗기</button><h3>발자국</h3><div data-trails></div><button data-untrail>발자국 끄기</button><button data-remove>\uc561\uc138\uc11c\ub9ac \ube7c\uae30</button><p>\uae30\uc874 \uc637\uc740 \ubb34\ub8cc\ub85c \ubc14\uafd4 \uc785\ud790 \uc218 \uc788\uc5b4.</p><footer></footer><output aria-live="polite"></output><button data-close>\ub2eb\uae30</button>'
  const q=<E extends HTMLElement>(v:string)=>panel.querySelector<E>(v)!
  q('[data-wallet]').textContent=String(s.miles)
  const select=q<HTMLSelectElement>('[data-pet]')
  for(const id of roster){const option=document.createElement('option');option.value=id;option.textContent=petNames[id];select.append(option)}
  select.value=pet;select.onchange=()=>{pet=select.value as PetId;show(item)}
  const reply=q('output')
  function transact(action:()=>boolean){
   if(host.locked()||host.active()!==seat){reply.textContent='\uc800\uc7a5 \uc0c1\ud0dc\ub97c \ud655\uc778\ud574 \uc918.';return false}
   const before=s.petRack?structuredClone(s.petRack):undefined,miles=s.miles,wood=s.wood,stock=[...s.stock],mine=s.mine?structuredClone(s.mine):undefined
   const rollback=()=>{s.miles=miles;s.wood=wood;s.stock=stock;if(mine)s.mine=mine;else delete s.mine;if(before)s.petRack=before;else delete s.petRack}
   if(!action()){rollback();reply.textContent='\ub9c8\uc77c\ub9ac\uc9c0\uc640 \ubcf4\uc720 \uc0c1\ud0dc\ub97c \ud655\uc778\ud574 \uc918.';return false}
   if(!host.save()){rollback();reply.textContent='\uc800\uc7a5\ud560 \uc218 \uc5c6\uc5b4 \uad6c\ub9e4\ub97c \ucde8\uc18c\ud588\uc5b4.';return false}
   host.petTeam.refreshJewels(seat);show(item);return true
  }
  for(const id of Object.keys(charms).map(Number).filter(isCharm)){
   const row=document.createElement('section'),button=document.createElement('button'),owned=s.petRack?.owned.includes(id),wearing=s.petRack?.jewels?.[pet]===id
   row.classList.toggle('selected',String(id)===item);row.textContent=charms[id].name
   button.dataset.charm=String(id);button.textContent=wearing?'\ucc29\uc6a9 \uc911':owned?'\ucc29\uc6a9':charms[id].price+'\ub9c8\uc77c \uad6c\ub9e4'
   button.disabled=!!wearing||host.locked()||!owned&&s.miles<charms[id].price
   button.onclick=()=>transact(()=>owned?equipCharm(s,seat,pet,id):buyCharm(s,id)&&equipCharm(s,seat,pet,id))
   row.append(button);q('[data-charms]').append(row)
  }
  const remove=q<HTMLButtonElement>('[data-remove]')
  remove.disabled=!isCharm(s.petRack?.jewels?.[pet])||host.locked()
  remove.onclick=()=>transact(()=>equipCharm(s,seat,pet,-1))

  const seasonMenu=q<HTMLSelectElement>('[data-season]')
  for(const [i,name] of ['봄','여름','가을','겨울','루비'].entries()){
   const option=document.createElement('option');option.value=String(i);option.textContent=name;seasonMenu.append(option)
  }
  seasonMenu.value=String(season);seasonMenu.onchange=()=>{season=Number(seasonMenu.value);show(item)}
  for(const [id,o] of petClothes.entries()){
   if(o.season!==season)continue
   const row=document.createElement('section'),button=document.createElement('button'),owned=s.petRack?.owned.includes(id),worn=s.petRack?.wearing[pet]===id
   const ink=document.createElement('i');ink.style.cssText='width:23px;height:23px;flex:none;border-radius:6px;background:#'+o.color.toString(16).padStart(6,'0')
   const label=document.createElement('span');label.textContent=o.name
   const cost=[o.miles?o.miles+'마일':'',o.wood?'목재 '+o.wood:'',...o.stock.map((n,i)=>n?['당근','토마토','호박','쌀'][i]+' '+n:''),o.ruby?'루비 '+o.ruby:''].filter(Boolean).join(' · ')
   const detail=document.createElement('small');detail.textContent=owned?'보유 중':cost;label.append(document.createElement('br'),detail)
   if(owned&&!worn)row.style.filter='grayscale(.75)'
   const lack=petShort(s,id);button.textContent=worn?'착용 중':owned?'착용':'구매'
   button.disabled=!!worn||host.locked()||!owned&&(lack.miles||lack.wood||lack.ruby||lack.stock.some(Boolean))
   button.onclick=()=>transact(()=> (owned||buyPetClothes(s,id)==='')&&wearPetClothes(s,seat,pet,id))
   row.append(ink,label,button);q('[data-sets]').append(row)
  }
  const unwear=q<HTMLButtonElement>('[data-unwear]')
  unwear.disabled=s.petRack?.wearing[pet]===undefined||host.locked()
  unwear.onclick=()=>transact(()=>wearPetClothes(s,seat,pet))
  for(const [id,o] of petTrails.entries()){
   const row=document.createElement('section'),button=document.createElement('button'),owned=s.petRack?.trails.includes(id),worn=s.petRack?.trail===id
   row.textContent=o.name+' · '+o.ruby+'루비';button.textContent=worn?'사용 중':owned?'사용':'구매'
   button.disabled=!!worn||host.locked()||!owned&&rubies(s)<o.ruby
   button.onclick=()=>transact(()=>owned?usePetTrail(s,id):buyPetTrail(s,id)==='')
   row.append(button);q('[data-trails]').append(row)
  }
  const untrail=q<HTMLButtonElement>('[data-untrail]')
  untrail.disabled=(s.petRack?.trail??-1)<0||host.locked();untrail.onclick=()=>transact(()=>usePetTrail(s,-1))
  for(const [i,look] of petLooks.entries()){
   const b=document.createElement('button');b.dataset.look=look
   b.textContent=['\uae30\ubcf8','\uc591','\ud1a0\ub07c','\ub3c4\ud1a0\ub9ac','\ubcc4'][i]!
   b.disabled=host.locked()||s.petRack?.wearing[pet]===undefined&&host.petTeam.closets[seat].current(pet)===look
   b.onclick=()=>{if(s.petRack?.wearing[pet]!==undefined&&!transact(()=>wearPetClothes(s,seat,pet)))return;host.petTeam.change(seat,pet,look);show(item)}
   q('footer').append(b)
  }
  q('[data-close]').onclick=()=>panel.close()
  if(!panel.open)panel.showModal()
 }
 return {show,open:()=>panel.open}
}
