// The lobby directory, stair signs and room numbers all use this inventory.
export const roomsOn = (floor) => Array.from({ length: 8 }, (_, i) => floor * 100 + i + 1)
export function roomRange(floor) {
  const rooms = roomsOn(floor)
  return rooms[0] + ' – ' + rooms.at(-1)
}

// Building coordinates relative to 507. The front bay is interrupted by two
// light wells. The passage turns beside the stair, then crosses behind them.
export const hall = {
  west: -3.54,
  east: 3.54,
  core: 1.22,
  end: 12.52,
  near: 10.38,
  far: 12.62,
  elbow: 2.38,
  axis: 11.5,
}
export const neighbours = [
  { number: 508, x: -2.74, z: 7, side: -1, wood: '765042', detail: 'newspaper' },
  { number: 506, x: 6.06, z: hall.far, side: -1, wood: '654031', detail: 'quiet' },
  { number: 505, x: 6.56, z: hall.near, side: 1, wood: '784d3a', detail: 'tray' },
  { number: 504, x: 8.61, z: hall.far, side: -1, wood: '805943', detail: 'newspaper' },
  { number: 503, x: 9.01, z: hall.near, side: 1, wood: '683d34', detail: 'quiet' },
  { number: 502, x: 11.13, z: hall.far, side: -1, wood: '734639', detail: 'tray' },
  { number: 501, x: 11.59, z: hall.near, side: 1, wood: '805240', detail: 'newspaper' },
]
export const inWing = (x, z) => x > hall.core && z >= 7
// Keep the circle of the walker clear of frames, wall returns and mailboxes.
// The two openings at z = 5 and z = 7 lead to 507 and the stair respectively.
export function moveInHall(px, pz, dx, dz, doorX, roomOpen, fireOpen) {
  const clip = (v, a, b) => Math.max(a, Math.min(v, b))
  const inside = (v, a, b) => v >= a && v <= b
  const pad = 0.39
  const { west, east, core, end, near, far } = hall
  const across = inside(pz, near + pad, far - pad)
  let x = clip(
    px + dx,
    pz > 7 - pad && px >= core + pad ? core + pad : west + pad,
    across ? end - pad : east - pad,
  )
  if (pz > 7 - pad && px < core + pad) x = clip(x, doorX - 0.396, doorX + 0.396)
  const aligned = Math.abs(x - doorX) < 0.397
  const room = aligned && roomOpen,
    stair = aligned && fireOpen
  const bottom = x > east - pad ? near + pad : room ? 4.71 : 5 + pad
  const top = x >= core + pad ? far - pad : stair ? 7.29 : 7 - pad
  return [x, clip(pz + dz, bottom, top)]
}
