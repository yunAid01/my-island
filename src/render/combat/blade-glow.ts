import type {Style} from '../../world/combat/moves.ts'
/** Colours of a blow: the bright edge of its streak, the tail it leaves and the two tones of its burst. */
export type Glow={edge:number,tail:number,spark:number,ember:number}
export const glows:Record<Style,Glow>={
 sword:{edge:0xfff6cf,tail:0x5f86b8,spark:0xffd76a,ember:0xff9a5a},
 spear:{edge:0xe6fbff,tail:0x2f8fb5,spark:0x9fe9ff,ember:0x4fb4e8},
 lava:{edge:0xffd25e,tail:0xe0331a,spark:0xffa52e,ember:0xf0421f},
 amazon:{edge:0xe2ff8a,tail:0x1c9a58,spark:0xa8f05a,ember:0x2fae63},
 desert:{edge:0xffeab0,tail:0xc77a2c,spark:0xffd98a,ember:0xe59a45},
 moon:{edge:0xf6e8ff,tail:0x6a4fd8,spark:0xffe98f,ember:0xb79bff},
 sky:{edge:0xfffbc0,tail:0x4a86ff,spark:0xfff06a,ember:0x8fc4ff},
 ice:{edge:0xf2ffff,tail:0x2fa8e0,spark:0xd8fbff,ember:0x7fdcff},
 deep:{edge:0xfff0fa,tail:0x2a6fd6,spark:0xffc4dc,ember:0x6fd0ff},
 squirrel:{edge:0xffefb8,tail:0xb5762a,spark:0xffcf5a,ember:0x8cc95a}
}
