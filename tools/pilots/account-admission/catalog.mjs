// Local-only synthetic catalog, not imported by the existing game or API.
export const accounts=Object.freeze({
 jiwon:'지원',yejin:'예진',taeyoung:'태영',beomjin:'범진',seoyeon:'서연',
 hyoseon:'효선',hyerin:'혜린',kyungmin:'경민',jinju:'진주'
})
const world=(label,theme,ids)=>Object.freeze({label,theme,members:Object.freeze(ids),gameReady:false})
export const worlds=Object.freeze({
 dkrc:world('DKRC 월드','five',['jiwon','yejin','taeyoung','beomjin','seoyeon']),
 janghowon:world('장호원 월드','garden',['jiwon','yejin','hyoseon','hyerin']),
 healing:world('힐링 월드','woods',['jiwon','yejin','kyungmin','jinju']),
 boksul:world('복슬 월드','home',['jiwon','yejin'])
})
export function membership(worldId,accountId){
 if(!Object.hasOwn(worlds,worldId)||!Object.hasOwn(accounts,accountId))return null
 const role=worlds[worldId].members.indexOf(accountId)
 if(role<0)return null
 return {worldId,accountId,role,gameReady:false,requiresFiveSeatRuntime:worldId==='dkrc'}
}
export const catalog=()=>Object.entries(worlds).map(([id,w])=>({
 id,label:w.label,theme:w.theme,gameReady:false,members:w.members.map(id=>({id,name:accounts[id]}))
}))

// Public metadata only. Roster and identity resolution never enter the browser.
export const publicCatalog=()=>Object.entries(worlds).map(([id,w])=>({id,label:w.label,theme:w.theme}))
export const accountIdFor=value=>typeof value==='string'&&value.length<=24?(Object.keys(accounts).find(id=>id===value||accounts[id]===value.trim())??'unknown'):'unknown'
