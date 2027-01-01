// Where in the source a fault of 관리실 happened. Check out the version it names first:
// node tools/fault-where.mjs "drawFish main-ABCD1234.js:12:345 < room-XYZ.js:1:99" [https://host the game ran on]
import {SourceMap} from 'node:module'
import {pathToFileURL} from 'node:url'
import {buildIsland} from './island-pack.mjs'
const live='https://my-island-zeta.vercel.app'
// The packer and the page rewrite links between files, which moves what follows on
// the same row. Every blob address of one host is equally long, so this undoes it.
export function packedColumn(row,column,host){
 let moved=0
 for(const m of row.matchAll(/\bimport\("\.\/([\w-]+\.js)"\)|\b(from|import)"\.\/([\w-]+\.js)"/g)){
  const size=m[1]?`globalThis.islandRoom("${m[1]}")`.length:`${m[2]}"blob:${host}/`.length+37
  if(m.index+moved>=column)break
  if(m.index+moved+size>column)return m.index
  moved+=size-m[0].length
 }
 return column-moved
}
export async function faultWhere(place,host=live,build=buildIsland){
 const maps=new Map(),texts=new Map(),mapped=new Map()
 // Asking for maps gives every file another name, so files are paired by what they hold.
 const plain=text=>text.replace(/-[A-Z0-9]{8}\.js/g,'.js')
 await build('src/main.ts',{maps:true,onFile:(name,text,map)=>mapped.set(plain(name+text),map)})
 await build('src/main.ts',{onFile:(name,text)=>{const map=mapped.get(plain(name+text));texts.set(name,text);if(map)maps.set(name,new SourceMap(JSON.parse(map)))}})
 return place.split(' < ').map(step=>{
  const [,name='',file='',row,column]=/^(?:(\S+) )?([\w.-]*):(\d+):(\d+)$/.exec(step.trim())??[]
  if(!maps.has(file))return step+'  →  이 버전에는 없는 파일이에요'
  const at=maps.get(file).findEntry(row-1,packedColumn(texts.get(file).split('\n')[row-1]??'',column-1,host))
  return `${name||'(이름 없음)'}  →  ${at.originalSource?.replace(/^(\.\.\/)+/,'')??'?'}:${(at.originalLine??-1)+1}`
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!process.argv[2]){console.error('위치를 따옴표로 묶어 넣어 주세요.');process.exit(1)}
 console.log((await faultWhere(process.argv[2],process.argv[3])).join('\n'))
}
