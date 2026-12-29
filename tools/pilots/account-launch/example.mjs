import {initialAccountProfile} from '../../../server/account-profile-fields.js'

// Invented histories, with unique cosmetics and nonempty progress even on shared seats.
export function exampleSource(ids){
 const keys=['jiwon','yejin','taeyoung','beomjin','seoyeon','hyoseon','hyerin','kyungmin','jinju']
 return ids.map((id,i)=>{
  const seat=[0,1,2,3,4,2,3,2,3][i],profile=initialAccountProfile(seat%2)
  profile.wardrobe={owned:[0,i+1,12],wearing:i+1,hat:12}
  profile.petOutfits={dragon:'star',[seat%2?'wawa':'curl']:'acorn'}
  if(!seat)profile.boksul='pajamas'
  profile.home.petRack={owned:[i+1,46],wearing:{dragon:i+1},jewels:{dragon:46},trails:[0,2],trail:2}
  Object.assign(profile.home,{miles:i*1111,built:true,wood:17,stock:[3,4,5],shares:{held:[3],spent:[800]}})
  profile.home.plots[0]={crop:1,watered:44,dug:true}
  profile.looks[0]=2
  profile.quests=[{from:0,accepted:10,kind:0,topic:1,base:0,done:true}]
  const character={avatar:['jinju','park','seo','jjun','lava-0','ice-1','desert-2','amazon-3',null][i],hair:i%2?null:'bob-ocean'}
  return {id,member:keys[i],seat,profile,revision:10+i,reviewed:true,character}
 })
}
