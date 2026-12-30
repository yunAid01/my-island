// Durable IDs: append new stationery only; absence means the original cream.
export const mailStyles=Object.freeze(['cream','blossom','ocean','woodland','starlight','winter'])
export const validMailStyle=value=>typeof value==='string'&&mailStyles.includes(value)
export const mailStyle=value=>validMailStyle(value)?value:'cream'
