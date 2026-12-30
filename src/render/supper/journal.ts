import {islandStorage,storageKey} from '../online/island-storage.ts'
import {readChoices,type Choices} from '../../world/supper/quest.ts'

type Page={scope:string,choices:Choices,temporary:boolean,raw:string|null}
export function supperJournal(active:()=>number,storage=islandStorage){
 const pages=new Map<string,Page>()
 const key=()=>'kkuik.supper.v1.'+active()
 function read(){
  const scope=storageKey(key()),cached=pages.get(scope)
  let raw:string|null=null,temporary=false
  try{raw=storage.getItem(key())??null}catch{temporary=true}
  if(cached&&(temporary||raw===cached.raw))return cached
  const page={scope,choices:readChoices(raw),temporary,raw}
  pages.set(scope,page)
  return page
 }
 function save(previous:Page,choices:Choices){
  if(previous!==read())return false
  const page={...previous,choices}
  const raw=JSON.stringify(choices)
  try{storage.setItem(key(),raw);page.raw=raw;page.temporary=false}catch{page.temporary=true}
  pages.set(page.scope,page)
  return true
 }
 return {read,save}
}
