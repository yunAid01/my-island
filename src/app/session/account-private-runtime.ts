// Private ESM only. No automatic boot, global credential or legacy fallback.
// Caller must supply a separately verified, budget-accepted account transport.
import {startAccountPreview} from './account-preview-entry.ts'
import type {AccountEntryTicket,AccountPreviewAdapter} from './account-preview-session.ts'
export function open(parent:HTMLElement,ticket:AccountEntryTicket,adapter:AccountPreviewAdapter){
 return startAccountPreview({parent,ticket,adapter})
}
export {openAccountProviderObserver} from '../network/account-provider-observer.mjs'
export {openScene} from './account-scene-preview.ts'
