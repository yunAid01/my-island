// Walls, rugs and furniture dyes of the three newer homes.
export const clubRooms={
 jinju:{wall:0xffe0ee,cloth:0x4a8a96,edge:0x2c5f6b,yarn:0xffc4ec,sky:0x6a5a92},
 taeyoung:{wall:0xf1e2c8,cloth:0x8a5a2b,edge:0x4d3320,yarn:0xd9b27a,sky:0x5a6a92},
 beomjin:{wall:0xdfe6ea,cloth:0x0d6a3c,edge:0x44465a,yarn:0xf3d35a,sky:0x4a5f92}
} as const
export const clubDyes:readonly [string,[number,number]][]=[['jinju',[0x4a8a96,0xffc4dd]],['taeyoung',[0x8a5c2c,0xe8c98f]],['beomjin',[0x0d6a3c,0xffd93b]]]
