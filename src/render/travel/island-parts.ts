// Everything that only a travel island needs. It follows the first download, so
// home opens without waiting for it; whoever wakes up on an island waits for it.
export const islandParts=()=>Promise.all([import('../atlas/raise-island.ts'),import('./retreat-panel.ts'),import('./retreat-ahead.ts')])
