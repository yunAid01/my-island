import type {CoreShop} from '../../world/shops/shop-interiors.ts'
import type {RoomLook} from './shop-room.ts'
export const looks:Record<CoreShop,RoomLook>={
 fishing:{floor:'board',floorColors:[0xdcb27c,0xe4bd89,0xd3a670],wall:0xf4e6c8,panel:0x3f8a84,trim:0x9a663f,rug:[0xf5e9c8,0x7fb5ab,0xa9d2c6],back:0x3f5c62},
 cafe:{floor:'tile',floorColors:[0xf3e2c4,0xc98d62],wall:0xf7e8cd,stripe:0xf0d9b4,panel:0x9b6242,trim:0x71452f,back:0x5b4339,windows:[-3.35,3.35]},
 furniture:{floor:'board',floorColors:[0xc99562,0xd3a270,0xbf8a58],wall:0xe9ecd2,panel:0xb98450,trim:0x7f5433,rug:[0xfff0cf,0x7fa06a,0xa9c48c],back:0x4d5a49,windows:[-1.9,1.9]},
 tailor:{floor:'board',floorColors:[0xe2bb95,0xe9c6a2,0xd9b08a],wall:0xfbe3dd,stripe:0xf6d2cd,panel:0xfff2e4,trim:0xb06a5c,rug:[0xfff4e2,0xdc8792,0xf2b8b6],back:0x6b4a52},
 supplies:{floor:'board',floorColors:[0xd0a673,0xdab17f,0xc79b68],wall:0xf6ecc9,panel:0x86ab72,trim:0x80583a,rug:[0xfff2d0,0xd98b5a,0xf0b97c],back:0x4d5d4c},
 garage:{floor:'tile',floorColors:[0xf6e8cc,0xf0c2ab],wall:0xfff3dc,panel:0x2f8c86,trim:0xc4553f,back:0x4b4148,windows:[-6.2,6.4]},
 boats:{floor:'board',floorColors:[0xc6a27a,0xd0ad86,0xbb966e],wall:0xeef3ea,panel:0x4f9db0,trim:0xf7f1de,back:0x39606e},
 flowers:{floor:'board',floorColors:[0xe0c29a,0xe8cfab],wall:0xffeee0,panel:0x8cbb9d,trim:0xa77c55,back:0x546755,rug:[0xffe0d8,0xe6a0b0,0xf7c1cc],windows:[-3.1,3.1]},
 market:{floor:'tile',floorColors:[0xdfeaea,0xa9cbd4],wall:0xf4f2e4,panel:0x3f7ea3,trim:0x2f5f80,back:0x33505f,windows:[-3.6,3.6]}
}
