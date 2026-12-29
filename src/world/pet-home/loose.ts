// A friend's page learns only since when the pets run free, in whole seconds
// of the island clock. A trip to the kindergarten starts after that moment.
export const validLoose=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>1.6e9&&v<1e10
