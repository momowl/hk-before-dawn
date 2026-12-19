// Clockwise along the two pavements. The last number is relative frontage,
// not a fixed width. Each uninterrupted row ends exactly at its corner.
export const tenants = [
  ['七號', 'NO. 7', 'studio', 4],
  ['佳信冷氣水電工程', 'KAI SHUN', 'shutter', 6],
  ['海角粥店', 'CAPE CONGEE', 'counter', 5, ['粥', '魚片粥  30', '油炸鬼  10', '腸粉  20']],
  ['藥安堂', 'ON TONG', 'auto', 7],
  ['南岸花藝', 'SOUTH SHORE', 'florist', 5],
  ['明日照相館', 'TOMORROW STUDIO', 'wood', 5],
  ['海星影城', 'STAR CINEMA', 'marquee', 9],
  ['鋪仔', 'STORE', 'shutter', 4],
  ['阿水麵包西餅', 'SHUI & CO.', 'bakery', 6],

  ['碧浪', 'BLUE WAVE', 'studio', 4],
  ['祥記鮮蝦雲吞麵', 'CHEUNG KEE', 'counter', 6, ['麵', '雲吞麵  36', '魚蛋粉  32', '凍奶茶  18']],
  ['渡口', 'FERRY FLORIST', 'florist', 4],
  ['光島大戲院', 'ISLE GRAND', 'marquee', 8],
  ['榮興鎖業', 'WING HING', 'shutter', 4],
  ['海風冰廳', 'SEA BREEZE', 'bakery', 6],
  ['東岸大藥房', 'EAST PHARMACY', 'auto', 6],
  ['墨', 'INK', 'wood', 4],
  ['良友士多', 'LEUNG YAU', 'shutter', 5],
  ['艇家魚蛋粉', 'BOAT NOODLES', 'counter', 6, ['粉', '魚蛋粉  32', '墨丸麵  38', '紅豆冰  21']],
  ['潮間帶唱片', 'INTERTIDAL', 'studio', 5],
  ['恆發洋服', 'HANG FAT TAILOR', 'wood', 5],

  ['海棠', 'BEGONIA', 'florist', 4],
  ['德昌電器維修', 'TAK CHEONG', 'shutter', 5],
  ['西貢碼頭茶餐廳', 'PIER CAFE', 'counter', 7, ['茶', '常餐  38', '沙嗲麵  32', '檸茶  18']],
  ['青鳥書房', 'BLUEBIRD BOOKS', 'wood', 5],
  ['星海', 'STELLA', 'marquee', 7],
  ['新港西藥行', 'NEW HARBOUR', 'auto', 6],
  ['片刻', 'INSTANT', 'studio', 4],
  ['晨光餅家', 'DAWN BAKERY', 'bakery', 6],

  ['金記燒味', 'KAM KEE', 'counter', 5, ['燒', '叉燒飯  42', '燒鵝飯  48', '雙拼  52']],
  ['漁歌', 'FISHERMAN', 'wood', 4],
  ['榮華印刷裝訂公司', 'WING WAH', 'shutter', 7],
  ['翌日速遞', 'NEXT DAY', 'studio', 5],
  ['浮光', 'GLIMMER', 'florist', 4],
  ['海逸藥房', 'SEASIDE', 'auto', 6],

  ['樂聲', 'REPLAY', 'marquee', 7],
  ['鄭記補鞋配匙', 'CHENG KEE', 'shutter', 4],
  ['新一代眼鏡', 'GEN OPTICAL', 'studio', 5],
  ['懂花', 'FLEUR', 'florist', 4],
  ['松林藥業', 'PINE', 'auto', 6],
  ['浦頭茶寮', 'TEA ROOM', 'wood', 5],
  ['陳伯手打牛丸', 'CHAN PAK', 'counter', 6, ['丸', '牛丸湯  34', '牛腩麵  40', '河粉  28']],
  ['月半', 'HALF MOON', 'bakery', 4],
  ['捷利單車修理', 'JET BIKES', 'shutter', 5],

  ['春見', 'SPRING', 'florist', 4],
  ['九龍東二手書店', 'EAST KOWLOON', 'wood', 6],
  ['喜樂園', 'EDEN', 'marquee', 8],
  ['開記五金', 'HOI KEE', 'shutter', 4],
  ['藍調', 'BLUE NOTE', 'studio', 5],
  ['小鳳冰室', 'PHOENIX', 'bakery', 6],
  ['永泰中西大藥房', 'WING TAI', 'auto', 7],
  ['八方', 'EIGHT', 'wood', 4],
  ['上海生煎包', 'SHENG JIAN', 'counter', 5, ['包', '生煎包  26', '酸辣湯  22', '豆漿  10']],
  ['柚子', 'POMELO', 'florist', 4],
  ['偉明家居工程', 'WAI MING', 'shutter', 6],
  ['早安西餅店', 'MORNING', 'bakery', 5],

  ['紫荊藥局', 'BAUHINIA', 'auto', 6],
  ['九記', 'NINTH', 'counter', 4, ['九', '車仔麵  28', '豬紅  12', '蘿蔔  10']],
  ['隧道黑膠唱片行', 'TUNNEL VINYL', 'studio', 5],
  ['紅磡書局', 'HUNG HOM BOOKS', 'wood', 6],

  ['發記車房', 'FAT KEE', 'shutter', 6],
  ['南洋麵包公司', 'NANYANG', 'bakery', 5],
  ['滿天星', 'ASTER', 'florist', 4],
  ['大千', 'PANORAMA', 'marquee', 7],
  ['長洲魚蛋王', 'CHEUNG CHAU', 'counter', 5, ['魚', '大魚蛋  16', '咖喱魷魚  28', '魚皮  22']],
  ['拾光文具', 'LIGHT YEARS', 'wood', 5],
]

export function* frontages() {
  let id = 0
  for (const side of [-1, 1]) {
    for (const [start, end, count] of [
      [-6, 50, 9],
      [74, 149, 12],
      side === 1 ? [176, 198, 4] : [149, 198, 8],
      [220, 263, 6],
    ]) {
      const row = tenants.slice(id, id + count)
      const scale = (end - start) / row.reduce((total, t) => total + t[3], 0)
      let cursor = start
      for (const [, , kind, weight] of row) {
        const w = weight * scale
        yield { side, z: cursor + w / 2, w, id: id++, kind }
        cursor += w
      }
    }
  }
}
