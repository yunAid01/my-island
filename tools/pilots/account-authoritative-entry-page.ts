import {startAccountPreview} from '../../src/app/session/account-preview-entry.ts'
import type {AccountEntryTicket} from '../../src/app/session/account-preview-session.ts'
import {accountBrowserAdapter} from './account-authoritative-browser-adapter.ts'
let running:Awaited<ReturnType<typeof startAccountPreview>>|undefined
async function open(ticket:AccountEntryTicket){
 running=await startAccountPreview({parent:document.querySelector('main')!,ticket,adapter:accountBrowserAdapter(ticket)})
 return running.ready()
}
Object.assign(window,{pilot:{open,stop:()=>running?.stop()}})
