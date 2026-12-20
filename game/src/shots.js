// Staged screenshot states: cover decision, gate burst, final approach, canyon run.
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'cover') {
    Object.assign(s, { t: 14.2, heat: 11, stage: 2, score: 21450, combo: 8, heading: 87, speed: 142, alt: 486, vs: -180, bank: 14, fuel: 38, boost: 64, gatesDone: 10, gateDist: 240, clock: 287, decision: true, callTimer: 11, x: 0, y: 0, messageT: 0 });
  } else if (name === 'ring') {
    Object.assign(s, { t: 31.7, heat: 11, stage: 3, score: 26650, combo: 8, heading: 94, speed: 156, alt: 612, vs: 140, bank: -17, fuel: 33, boost: 73, gatesDone: 11, gateDist: 88, clock: 216, decision: false, message: 'GATE 11 CLEAN — CLOCK −2 SEC!', messageT: 2, x: 0.16, y: -0.08 });
  } else if (name === 'landing') {
    Object.assign(s, { t: 52.4, heat: 12, stage: 3, score: 33800, combo: 6, heading: 90, speed: 108, alt: 264, vs: -420, bank: 4, fuel: 26, boost: 41, gatesDone: 12, gateDist: 0, clock: 98, decision: false, message: 'FINAL — RWY 09 · GEAR DOWN · 3 GREEN', messageT: 2, x: 0, y: 0.1, throttle: 0.52, flaps: 2 });
  } else {
    Object.assign(s, { t: 8.9, heat: 5, stage: 1, score: 9800, combo: 4, heading: 63, speed: 164, alt: 820, vs: -60, bank: 23, fuel: 66, boost: 88, gatesDone: 5, gateDist: 480, clock: 402, decision: true, callTimer: 9, x: -0.2, y: -0.16 });
  }
  return s;
}
