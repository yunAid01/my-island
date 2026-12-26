// Preview-only legacy drain fence. Enable only after all old saves/receipts
// are backed up and reconciled, and canonical UX is available.
export function legacyGardenAllowed(env,flag,member,op){
 return env!=='preview'||flag!=='1'||!!member||['read','water','harvest'].includes(op)
}
