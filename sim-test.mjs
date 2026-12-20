// Bot proof: autopilot flies 1,000 pylon-racing heats through the
// same world physics the browser game uses.
import { simBot, DEPTH } from './game/src/world.js';

const r = simBot(1000);
console.log(
  `REDLINE CANYON sim: ${DEPTH.heats} heats · ${DEPTH.aircraft} aircraft · ` +
  `${DEPTH.gates} gates · ${DEPTH.refits} refits · ${DEPTH.medals} medals · ${DEPTH.canyons} canyons`,
);
console.log(
  `1000 heats: gate rate ${(r.gateRate * 100).toFixed(1)}%, ` +
  `safe ${(r.safeRate * 100).toFixed(1)}%, avg score ${r.avgScore}`,
);
