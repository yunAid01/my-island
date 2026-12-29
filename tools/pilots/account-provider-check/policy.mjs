import {isDeepStrictEqual} from 'node:util'
import {accountUuid} from '../../../server/account-preview-token.js'
import {stageRef} from '../account-admission/stage/fixture.mjs'
import {realtimeStagingOrigin} from '../../../server/account-realtime-config.js'

export const project='mlmbhuvndgqysjeqlehm'
export const origin='https://'+project+'.supabase.co'
export function guard(condition){if(!condition)throw Error('Operator check stopped')}
guard(stageRef===project&&origin===realtimeStagingOrigin)
export function requireOffline(env){
 guard(!['VERCEL_ENV','VERCEL','NODE_TLS_REJECT_UNAUTHORIZED','NODE_DEBUG','NODE_DEBUG_NATIVE','NODE_OPTIONS',
  'ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT','ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN','ISLAND_ACCOUNT_RENDERER_ADAPTER_PROVEN',
  'ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED'].some(k=>env[k]!==undefined)&&env.NODE_ENV!=='production')
}
export function observation(o,now=Date.now()){
 guard(o?.project===project&&Object.keys(o).length===10&&o.privateOnly===true&&o.isolated===true&&o.free===true&&o.hobby===true)
 const {observed,reset,remaining,forecast,delayed}=o
 guard([observed,reset,remaining,forecast,delayed].every(v=>Number.isSafeInteger(v)&&v>=0)&&remaining<=2000000)
 const available=remaining-forecast-delayed,end=Math.min(observed+600000,reset)
 guard(available>=100040&&observed<=now&&end>=now+60000&&reset<=observed+32*86400000)
 return {observed,reset,available,end}
}
const worlds={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
export function validateSet(m){
 guard(m?.stageRef===project&&typeof m.run==='string'&&/^[0-9a-f]{10}$/.test(m.run)&&isDeepStrictEqual(m.worlds,worlds))
 guard(Array.isArray(m.accounts)&&m.accounts.length===9&&new Set(m.accounts.map(a=>a.id)).size===9)
 for(const [i,a] of m.accounts.entries())guard(accountUuid(a.id)&&a.login==='fixture_'+m.run+'_'+i&&
  typeof a.password==='string'&&/^[0-9a-f]{48}$/.test(a.password))
}
export function approvedActor(m,seat){
 guard([0,1,2].includes(seat))
 const worldId=seat===2?'janghowon':'dkrc',index=worlds[worldId][seat]
 return {index,worldId,role:seat,account:m.accounts[index]}
}
