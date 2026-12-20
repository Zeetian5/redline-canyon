// REDLINE CANYON world: pylon air-racing heats down a desert canyon.
// Thread a gate on speed and the race clock shaves 2 seconds while
// boost charge banks; miss the pace and the clock eats your medal.
export const DEPTH = { heats: 20, aircraft: 7, gates: 60, refits: 32, medals: 30, canyons: 7 };
export const AIRCRAFT = ['RC-1 VIPER', 'RC-4 LANCE', 'RC-2 DART', 'RC-7 SABRE', 'RC-3 KITE', 'RC-5 FALCON', 'RC-6 HORNET'];

export function createWorld(rand = Math.random) {
  const state = {
    t: 0, mode: 'fly', heat: 11, stage: 2, stages: 3,
    score: 21450, best: 21450, combo: 8, streak: 11,
    heading: 87, speed: 142, alt: 486, vs: -180, bank: 14, pitch: -2,
    fuel: 38, boost: 64, airframe: 91, engine: 88, wingL: 82, wingR: 94, tail: 96,
    gatesDone: 10, gatesTotal: 12, gateDist: 240,
    clock: 287, // seconds of race clock left
    decision: true, callTimer: 11, message: '', messageT: 0,
    x: 0, y: 0, vx: 0, vy: 0, throttle: 0.81, gear: true, flaps: 1,
    landed: false, crashed: false,
  };
  const keys = {};
  function step(dt) {
    state.t += dt;
    if (state.mode !== 'fly') return;
    const roll = (keys.a ? -1 : 0) + (keys.d ? 1 : 0);
    const pitchIn = (keys.w ? -1 : 0) + (keys.s ? 1 : 0);
    state.bank += (roll * 34 - state.bank) * Math.min(1, dt * 3);
    state.pitch += (pitchIn * 10 - state.pitch) * Math.min(1, dt * 3);
    state.x = clamp(state.x + Math.sin(state.bank * Math.PI / 180) * dt * 0.9, -1, 1);
    state.y = clamp(state.y - state.pitch * dt * 0.02, -1, 1);
    state.heading = (state.heading + state.bank * dt * 0.55 + 360) % 360;
    state.speed = clamp(state.speed + (state.throttle * 190 - state.speed) * dt * 0.25 - state.pitch * dt * 1.6, 58, 196);
    state.vs = Math.round(-state.pitch * 95 - 40);
    state.alt = clamp(state.alt + state.vs * dt / 60, 0, 2600);
    state.gateDist -= state.speed * dt * 0.62;
    state.fuel = Math.max(0, state.fuel - dt * 0.1);
    state.clock = Math.max(0, state.clock - dt);
    if (state.callTimer > 0) state.callTimer -= dt;
    if (state.gateDist <= 0) {
      state.gatesDone = Math.min(state.gatesTotal, state.gatesDone + 1);
      state.clock += 2; state.boost = Math.min(100, state.boost + 9); // gate shaves the clock
      state.combo = Math.min(8, state.combo + 1);
      state.score += 220 * state.combo;
      state.message = 'GATE ' + state.gatesDone + ' CLEAN — CLOCK −2 SEC!';
      state.messageT = 2.4;
      state.gateDist = 380 + rand() * 240;
      if (state.gatesDone >= state.gatesTotal) { state.mode = 'final'; state.message = 'FINAL — RWY 09 · GEAR DOWN'; }
    }
    if (state.messageT > 0) state.messageT -= dt;
    if (state.alt <= 0) { state.landed = state.speed < 128; state.crashed = !state.landed; state.mode = 'done'; }
  }
  function decide(n) {
    if (!state.decision) return;
    state.decision = false;
    if (n === 1) { state.score += 950; state.boost = Math.max(0, state.boost - 20); state.speed = Math.min(196, state.speed + 14); state.message = 'BOOST BURNED — +14 KT'; }
    else { state.score += 320; state.message = 'SAFE LINE — CLOCK KEEPS TICKING'; }
    state.messageT = 2.6;
  }
  return { state, keys, step, decide };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

export function simBot(heats = 1000) {
  let gates = 0, gatesTotal = 0, landed = 0, score = 0;
  for (let s = 0; s < heats; s++) {
    let seed = 987654 + s * 99991;
    const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const w = createWorld(rand);
    w.state.gatesDone = 0; w.state.gateDist = 300; w.state.alt = 900; w.state.boost = 100;
    let guard = 0, finalSteps = 0;
    while (w.state.mode === 'fly' && guard++ < 60 * 240) {
      w.state.throttle = w.state.speed < 128 ? 0.92 : w.state.speed > 158 ? 0.55 : 0.78;
      w.keys.a = w.state.x > 0.25; w.keys.d = w.state.x < -0.25;
      w.keys.w = w.state.alt < 500; w.keys.s = w.state.alt > 1300;
      if (w.state.decision && w.state.callTimer < 9) w.decide(w.state.boost > 40 ? 1 : 2);
      w.step(1 / 60);
      if (w.state.mode === 'final') { if (++finalSteps > 1) break; w.state.mode = 'fly'; w.state.alt = 280; w.state.speed = 104; w.state.pitch = 4; w.state.gateDist = 99999; }
      if (w.state.alt <= 40 && w.state.gatesDone >= w.state.gatesTotal) break;
    }
    gates += w.state.gatesDone; gatesTotal += w.state.gatesTotal;
    if (!w.state.crashed) landed++;
    score += w.state.score;
  }
  return { gateRate: gates / gatesTotal, safeRate: landed / heats, avgScore: Math.round(score / heats) };
}
