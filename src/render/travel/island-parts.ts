// Everything that only a travel island needs. It follows the first download, so
// home opens without waiting for it; whoever wakes up on an island waits for it.
const load=()=>Promise.all([import('../atlas/raise-island.ts'),import('./retreat-panel.ts'),import('./retreat-ahead.ts')])
let parts:ReturnType<typeof load>|undefined
export const islandParts=()=>parts??=load()
