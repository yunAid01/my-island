// Selection is cosmetic. Authentication, inventory and house ownership stay on the seat.
// Append only: these words are saved on devices and sent to the other players.
export const friendAvatars=['hyoseon','hyerin','kyungmin','seoyoung','subin'] as const
export const drawnAvatars=['jinju','park','seo','jjun',
 'lava-0','lava-1','lava-2','lava-3','ice-0','ice-1','ice-2','ice-3',
 'desert-0','desert-1','desert-2','desert-3','amazon-0','amazon-1','amazon-2','amazon-3','taeyoung','beomjin','seoyeon'] as const
export type FriendAvatar=typeof friendAvatars[number]
export type DrawnAvatar=typeof drawnAvatars[number]
export type Avatar=FriendAvatar|DrawnAvatar
export const avatars:readonly Avatar[]=[...friendAvatars,...drawnAvatars]
export function validAvatar(value:unknown):value is Avatar{return avatars.some(id=>id===value)}
export function isDrawn(id:Avatar):id is DrawnAvatar{return drawnAvatars.some(key=>key===id)}
