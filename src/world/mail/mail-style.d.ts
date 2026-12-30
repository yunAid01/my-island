export type MailStyle='cream'|'blossom'|'ocean'|'woodland'|'starlight'|'winter'
export const mailStyles:readonly MailStyle[]
export function validMailStyle(value:unknown):value is MailStyle
export function mailStyle(value:unknown):MailStyle
