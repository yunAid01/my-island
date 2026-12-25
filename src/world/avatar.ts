// Selection is cosmetic. Authentication, inventory and house ownership stay on the seat.
export const avatars=['hyoseon','hyerin','kyungmin'] as const
export type Avatar=typeof avatars[number]
export function validAvatar(value:unknown):value is Avatar{return avatars.some(id=>id===value)}
