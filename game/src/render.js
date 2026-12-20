// REDLINE CANYON renderer: bright midday canyon air-racing, chase view.
// Palette: azure sky, sandstone mesas, turquoise river, white/teal/red UI.
const W = 1280, H = 800;
const INK = '#12303a', TEAL = '#0d4a56', TEALD = '#08323d', RED = '#d92b20', GOLD = '#ffb703', CREAM = '#fff8ea', MUTE = '#5b7a82';
let seed = 7;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function panel(c, x, y, w, h, fill = 'rgba(255,248,234,0.96)') {
  c.save(); c.shadowColor = 'rgba(8,40,50,0.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
  rr(c, x, y, w, h, 12); c.fillStyle = fill; c.fill(); c.restore();
  rr(c, x, y, w, h, 12); c.strokeStyle = TEAL; c.lineWidth = 2; c.stroke();
  rr(c, x + 3, y + 3, w - 6, h - 6, 9); c.strokeStyle = 'rgba(255,183,3,0.75)'; c.lineWidth = 1.4; c.stroke();
}
function txt(c, s, x, y, size = 14, color = INK, weight = 700, align = 'left', font = 'Arial') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function bar(c, x, y, w, frac, color) {
  rr(c, x, y, w, 9, 4); c.fillStyle = '#d9e6e2'; c.fill();
  rr(c, x, y, Math.max(9, w * Math.min(1, Math.max(0, frac))), 9, 4); c.fillStyle = color; c.fill();
}
function poly(c, pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');
  function draw(s) {
    seed = 4242;
    sky(s); terrain(s); ringAndRunway(s); aircraftShadow(s); aircraft(s); hud(s);
  }

  function sky(s) {
    c.fillStyle = grad(c, 0, 0, 0, 340, [[0, '#5b4a8a'], [0.35, '#c65d7a'], [0.65, '#f0915c'], [1, '#ffd9a0']]);
    c.fillRect(0, 0, W, 360);
    // sun + glow top-left of center
    const sg = c.createRadialGradient(640, 300, 8, 640, 300, 320);
    sg.addColorStop(0, 'rgba(255,244,190,0.95)'); sg.addColorStop(0.25, 'rgba(255,226,130,0.55)'); sg.addColorStop(1, 'rgba(255,226,130,0)');
    c.fillStyle = sg; c.fillRect(300, 60, 680, 300);
    c.beginPath(); c.arc(640, 306, 34, 0, 7); c.fillStyle = '#fff0c0'; c.fill();
    // clouds drifting
    for (let i = 0; i < 9; i++) {
      const cx = ((rnd() * 1400 + s.t * (6 + i * 2)) % 1450) - 80, cy = 46 + rnd() * 170, sc = 0.6 + rnd() * 1.1;
      cloud(cx, cy, sc);
    }
    // distant racers
    racerSil(905 + Math.sin(s.t * 0.7) * 14, 168, 0.5, '#ffffff');
    racerSil(352 + Math.cos(s.t * 0.5) * 10, 208, 0.36, '#ffe9e6');
    // birds
    c.strokeStyle = 'rgba(18,48,58,0.65)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const bx = 240 + i * 130 + Math.sin(s.t + i) * 8, by = 120 + (i % 3) * 26, f = Math.sin(s.t * 6 + i * 2) * 4;
      c.beginPath(); c.moveTo(bx - 9, by + f); c.quadraticCurveTo(bx, by - 5, bx + 1, by); c.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + f); c.stroke();
    }
  }
  function cloud(x, y, sc) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.fillStyle = 'rgba(255,214,190,0.9)';
    [[0, 0, 46], [38, 6, 34], [-40, 8, 32], [14, -14, 32]].forEach(p => { c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2] * 0.42, 0, 0, 7); c.fill(); });
    c.fillStyle = 'rgba(200,120,130,0.55)';
    c.beginPath(); c.ellipse(2, 12, 52, 12, 0, 0, 7); c.fill();
    c.restore();
  }
  function racerSil(x, y, sc, col) {
    c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = col; c.strokeStyle = 'rgba(18,48,58,0.5)'; c.lineWidth = 2;
    poly(c, [[-46, 6], [-8, -2], [34, -4], [52, 2], [34, 8], [-8, 10]], col);
    poly(c, [[-6, 2], [8, -22], [20, -22], [14, 2]], RED);
    poly(c, [[-44, 4], [-58, -14], [-46, -16], [-34, 2]], RED);
    c.restore();
  }

  function mesa(x, base, w, h, colA, colB) {
    poly(c, [[x, base], [x + w * 0.12, base - h], [x + w * 0.88, base - h], [x + w, base]], colA);
    poly(c, [[x + w * 0.12, base - h], [x + w * 0.88, base - h], [x + w * 0.8, base - h * 0.82], [x + w * 0.2, base - h * 0.82]], colB);
    c.strokeStyle = 'rgba(120,45,20,0.35)'; c.lineWidth = 3;
    [0.62, 0.42, 0.22].forEach(f => { c.beginPath(); c.moveTo(x + w * (0.5 - f * 0.42), base - h * f); c.lineTo(x + w * (0.5 + f * 0.42), base - h * f); c.stroke(); });
  }
  function terrain(s) {
    // far mesa range
    mesa(-60, 348, 430, 150, '#c96f4a', '#e08a5c');
    mesa(300, 348, 380, 118, '#d97e52', '#eda06e');
    mesa(640, 348, 420, 140, '#c96f4a', '#e08a5c');
    mesa(980, 348, 400, 165, '#bd6238', '#dd8452');
    // ground plane
    c.fillStyle = grad(c, 0, 330, 0, H, [[0, '#e0a05e'], [0.4, '#c97e42'], [1, '#9c5a2e']]);
    c.fillRect(0, 330, W, H - 330);
    // converging field strips
    const cols = ['#d99a4e', '#eab877', '#c9853f', '#e2a55c', '#d18a42'];
    for (let i = 0; i < 9; i++) {
      const tx = 640 + (i - 4) * 46, bx = 640 + (i - 4) * 330;
      poly(c, [[tx, 336], [tx + 46, 336], [bx + 330, H], [bx, H]], cols[i % cols.length]);
    }
    // scrub speckle rows (perspective)
    for (let r = 0; r < 26; r++) {
      const y = 344 + Math.pow(r / 26, 1.7) * 430, sc = 0.4 + (y - 330) / 220;
      for (let i = 0; i < 34; i++) {
        const x = rnd() * W; if (Math.abs(x - 640) < 60 + (y - 330) * 0.24) continue;
        c.fillStyle = rnd() > 0.5 ? 'rgba(94,122,52,0.75)' : 'rgba(70,98,40,0.75)';
        c.beginPath(); c.ellipse(x, y + rnd() * 8, 5 * sc, 2.6 * sc, 0, 0, 7); c.fill();
      }
    }
    river(s);
    canyonWalls();
    village();
    grandstand();
    cacti();
  }
  function river(s) {
    // turquoise river sweeping from horizon left-of-center to bottom-left
    c.beginPath();
    c.moveTo(560, 336); c.bezierCurveTo(470, 430, 560, 520, 430, 620); c.bezierCurveTo(340, 690, 300, 740, 250, 800);
    c.lineTo(430, 800); c.bezierCurveTo(480, 720, 560, 650, 620, 540); c.bezierCurveTo(660, 460, 620, 390, 596, 336);
    c.closePath();
    c.fillStyle = grad(c, 0, 336, 0, H, [[0, '#5fd3d8'], [0.5, '#25b3c4'], [1, '#12879e']]); c.fill();
    c.strokeStyle = 'rgba(255,240,200,0.85)'; c.lineWidth = 5; c.stroke();
    // sparkle dashes flowing
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const f = ((i / 16) + (s.t * 0.03) % 0.0625) % 1;
      const y = 350 + f * 440, x = 578 - f * 210 + Math.sin(f * 9) * 36, len = 8 + f * 30;
      c.beginPath(); c.moveTo(x - len / 2, y); c.lineTo(x + len / 2, y); c.stroke();
    }
    // bridge
    c.strokeStyle = '#8a5a33'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(452, 566); c.quadraticCurveTo(540, 540, 636, 562); c.stroke();
    c.lineWidth = 2.4;
    for (let i = 0; i <= 6; i++) { const x = 462 + i * 27; c.beginPath(); c.moveTo(x, 562 - Math.sin(i / 6 * Math.PI) * 14); c.lineTo(x, 584 - Math.sin(i / 6 * Math.PI) * 8); c.stroke(); }
  }
  function canyonWalls() {
    poly(c, [[0, 300], [210, 336], [150, 560], [0, 700]], '#b85c33');
    poly(c, [[0, 300], [210, 336], [196, 420], [0, 430]], '#d17a45');
    poly(c, [[1280, 292], [1064, 336], [1136, 570], [1280, 710]], '#b85c33');
    poly(c, [[1280, 292], [1064, 336], [1080, 428], [1280, 436]], '#d17a45');
    c.strokeStyle = 'rgba(110,40,16,0.4)'; c.lineWidth = 4;
    [380, 440, 510].forEach(y => {
      c.beginPath(); c.moveTo(0, y); c.lineTo(196 - (y - 380) * 0.24, y + 26); c.stroke();
      c.beginPath(); c.moveTo(1280, y); c.lineTo(1084 + (y - 380) * 0.24, y + 26); c.stroke();
    });
  }
  function house(x, y, sc, wall, roof) {
    c.fillStyle = wall; c.fillRect(x - 13 * sc, y - 13 * sc, 26 * sc, 15 * sc);
    poly(c, [[x - 16 * sc, y - 13 * sc], [x, y - 25 * sc], [x + 16 * sc, y - 13 * sc]], roof);
    c.fillStyle = '#ffe9a8'; c.fillRect(x - 3 * sc, y - 9 * sc, 6 * sc, 7 * sc);
  }
  function village() {
    const walls = ['#fff3dd', '#ffe3c2', '#f7e8d0', '#ffffff'], roofs = ['#c0392b', '#a93226', '#d35450', '#8e4a2f'];
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1;
      const f = rnd(), y = 352 + f * 190, sc = 0.45 + f * 1.15;
      const x = 640 + side * (150 + rnd() * 300) * (0.55 + f * 0.8);
      if (x < 250 || x > 1030) continue;
      house(x, y, sc, walls[i % 4], roofs[i % 4]);
      // tree
      c.fillStyle = '#4e7d32'; c.beginPath(); c.arc(x + 20 * sc, y - 8 * sc, 8 * sc, 0, 7); c.fill();
      c.fillStyle = '#6da544'; c.beginPath(); c.arc(x + 17 * sc, y - 12 * sc, 5.5 * sc, 0, 7); c.fill();
    }
    // water tower right
    c.strokeStyle = '#7a4a26'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(876, 470); c.lineTo(890, 402); c.moveTo(920, 470); c.lineTo(906, 402); c.stroke();
    rr(c, 872, 368, 52, 38, 8); c.fillStyle = '#e8eef0'; c.fill(); c.strokeStyle = TEAL; c.lineWidth = 2; c.stroke();
    poly(c, [[868, 370], [898, 348], [928, 370]], RED);
    txt(c, 'RC', 898, 388, 15, RED, 900, 'center');
  }
  function grandstand() {
    // race grandstand + flags left-mid
    const x = 332, y = 446;
    poly(c, [[x, y], [x + 118, y - 16], [x + 118, y + 26], [x, y + 38]], '#e8eef0');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
      c.fillStyle = ['#d92b20', '#ffb703', '#1b7fd4', '#ffffff'][(i + r) % 4];
      c.beginPath(); c.arc(x + 8 + i * 7, y + 2 + r * 8 - i * 0.14, 2.6, 0, 7); c.fill();
    }
    poly(c, [[x - 4, y - 6], [x + 122, y - 24], [x + 122, y - 14], [x - 4, y + 4]], TEAL);
    rr(c,x+22,y-21,74,17,5);c.fillStyle='rgba(8,50,61,0.95)';c.fill();
    txt(c, 'REDLINE', x + 59, y - 12, 12, '#ffffff', 900, 'center');
    for (let i = 0; i < 5; i++) {
      const fx = x + 6 + i * 28;
      c.strokeStyle = '#5b7a82'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, y - 24 - i * 1.2); c.lineTo(fx, y - 44 - i * 1.2); c.stroke();
      poly(c, [[fx, y - 44 - i * 1.2], [fx + 17, y - 39 - i * 1.2], [fx, y - 34 - i * 1.2]], ['#d92b20', '#ffb703', '#1b7fd4', '#2a9d5c', '#ffffff'][i]);
    }
  }
  function cacti() {
    for (let i = 0; i < 14; i++) {
      const f = rnd(), y = 430 + f * 300, sc = 0.5 + f * 1.5;
      const x = rnd() > 0.5 ? 90 + rnd() * 240 : 950 + rnd() * 240;
      c.strokeStyle = '#3e7d3a'; c.lineWidth = 6 * sc; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30 * sc); c.stroke();
      c.lineWidth = 4.4 * sc;
      c.beginPath(); c.moveTo(x, y - 16 * sc); c.lineTo(x - 10 * sc, y - 16 * sc); c.lineTo(x - 10 * sc, y - 26 * sc); c.stroke();
      c.beginPath(); c.moveTo(x, y - 20 * sc); c.lineTo(x + 10 * sc, y - 20 * sc); c.lineTo(x + 10 * sc, y - 31 * sc); c.stroke();
    }
  }

  function ringAndRunway(s) {
    // runway trapezoid horizon -> foreground, dead center
    poly(c, [[618, 344], [662, 344], [772, 700], [508, 700]], '#3d4a52');
    poly(c, [[626, 344], [654, 344], [742, 700], [538, 700]], '#4a5a63');
    // centerline dashes converging
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) {
      const f = i / 9, y = 356 + Math.pow(f, 1.6) * 330, w = 3 + f * 13, h = 5 + f * 30;
      c.fillRect(640 - w / 2, y, w, h);
    }
    // threshold marks + 09
    c.fillStyle = '#ffffff';
    for (let i = -2; i <= 2; i++) if (i) c.fillRect(640 + i * 13 - 3, 352, 6, 20);
    txt(c, '09', 640, 640, 44, 'rgba(255,255,255,0.9)', 900, 'center');
    // edge lights
    for (let i = 0; i < 8; i++) {
      const f = i / 7, y = 350 + Math.pow(f, 1.7) * 340, dx = 26 + f * 118;
      [-1, 1].forEach(sd => {
        c.beginPath(); c.arc(640 + sd * dx, y, 2.5 + f * 4, 0, 7);
        c.fillStyle = (Math.floor(s.t * 3) + i) % 2 ? '#ffd166' : '#fff3c4'; c.fill();
      });
    }
    // race pylons flanking gate
    pylon(468, 452, 1); pylon(812, 452, 1); pylon(540, 372, 0.55); pylon(740, 372, 0.55);
    // gold gate ring dead-center
    const cx = 640, cy = 330, R = 112 + Math.sin(s.t * 2.4) * 3;
    c.save();
    c.shadowColor = 'rgba(255,160,0,0.85)'; c.shadowBlur = 34;
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.strokeStyle = GOLD; c.lineWidth = 15; c.stroke();
    c.restore();
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.strokeStyle = '#ffdf7e'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(cx, cy, R - 13, 0, 7); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5; c.stroke();
    // chase lights around ring
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2 + s.t * 1.8;
      c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4.6, 0, 7);
      c.fillStyle = i % 3 ? '#fff3c4' : RED; c.fill();
      c.strokeStyle = 'rgba(120,60,0,0.6)'; c.lineWidth = 1; c.stroke();
    }
    // gate label pill above ring + centre bonus inside
    rr(c, cx - 118, cy - R + 14, 236, 28, 14); c.fillStyle = 'rgba(10,10,14,0.92)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 1.8; c.stroke();
    txt(c, `◎ GATE ${s.gatesDone}/${s.gatesTotal} · ${Math.max(0, Math.round(s.gateDist))} M · ON PACE`, cx, cy - R + 29, 14, '#ffffff', 900, 'center');
    rr(c,cx-80,cy-40,160,80,12);c.fillStyle='rgba(10,10,14,0.90)';c.fill();
    c.strokeStyle='rgba(255,183,3,0.7)';c.lineWidth=1.6;c.stroke();
    txt(c, '+350', cx, cy - 18, 30, '#ffffff', 900, 'center');
    txt(c, 'CENTRE BONUS · 2/8 CLEAN', cx, cy + 6, 11, '#ffe9b8', 800, 'center');
    rr(c, cx - 68, cy + 16, 136, 20, 7); c.fillStyle = 'rgba(20,90,50,0.95)'; c.fill();
    txt(c, 'ENTRY A · DRIFT 6m', cx, cy + 27, 11.5, '#ffffff', 900, 'center');
  }
  function pylon(x, y, sc) {
    c.save(); c.translate(x, y); c.scale(sc, sc);
    poly(c, [[-17, 0], [-7, -86], [7, -86], [17, 0]], '#f4f6f7');
    poly(c, [[-13.5, -26], [13.5, -26], [11, -48], [-11, -48]], RED);
    poly(c, [[-9.5, -64], [9.5, -64], [7.5, -82], [-7.5, -82]], RED);
    c.beginPath(); c.ellipse(0, 2, 24, 6, 0, 0, 7); c.fillStyle = 'rgba(90,45,15,0.35)'; c.fill();
    c.restore();
  }

  function aircraftShadow(s) {
    const cx = 640 + s.x * 60, cy = 676;
    c.save(); c.translate(cx + 26, cy); c.rotate(-s.bank * 0.004);
    c.fillStyle = 'rgba(70,35,10,0.34)';
    c.beginPath(); c.ellipse(0, 0, 238, 26, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(0, -4, 46, 34, 0, 0, 7); c.fill();
    c.restore();
  }

  // Low-wing racer, rear chase view, 3D shading, FULLY in frame.
  function aircraft(s) {
    const cx = 640 + s.x * 60, cy = 566 + s.y * 22 + Math.sin(s.t * 2.2) * 4;
    c.save(); c.translate(cx, cy); c.rotate(s.bank * Math.PI / 180 * 0.5); c.scale(0.92, 0.92);
    // prop disc (front, peeking above/around nose)
    c.save(); c.translate(0, -96);
    c.beginPath(); c.ellipse(0, 0, 86, 92, 0, 0, 7); c.fillStyle = 'rgba(30,45,55,0.16)'; c.fill();
    c.strokeStyle = 'rgba(30,45,55,0.4)'; c.lineWidth = 3; c.stroke();
    c.rotate(s.t * 28);
    for (let i = 0; i < 3; i++) {
      c.save(); c.rotate(i * Math.PI * 2 / 3);
      poly(c, [[-7, -14], [7, -14], [4, -88], [-4, -88]], 'rgba(25,38,46,0.75)');
      poly(c, [[-4.6, -88], [4.6, -88], [4, -72], [-4, -72]], GOLD);
      c.restore();
    }
    c.restore();
    // wings (low-wing, dihedral, top surface + thickness)
    [-1, 1].forEach(sd => {
      // underside thickness
      poly(c, [[sd * 34, 26], [sd * 258, -16], [sd * 258, -4], [sd * 34, 40]], '#8f1d14');
      // top surface
      const wg = grad(c, 0, -30, 0, 44, [[0, '#ffffff'], [0.55, '#f2e9dc'], [1, '#d8cbb6']]);
      poly(c, [[sd * 30, -6], [sd * 252, -34], [sd * 262, -18], [sd * 36, 28]], wg);
      // red tip + stripe
      poly(c, [[sd * 206, -29], [sd * 252, -34], [sd * 262, -18], [sd * 214, -6]], RED);
      poly(c, [[sd * 120, -17], [sd * 150, -20], [sd * 156, -2], [sd * 128, 4]], TEAL);
      // aileron + rib lines converging
      c.strokeStyle = 'rgba(90,110,118,0.55)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sd * 60, 12); c.lineTo(sd * 248, -22); c.stroke();
      [0.35, 0.55, 0.75].forEach(f => {
        c.beginPath(); c.moveTo(sd * (36 + f * 200), -4 - f * 26); c.lineTo(sd * (40 + f * 205), 22 - f * 38); c.stroke();
      });
      // leading edge highlight
      c.strokeStyle = '#ffffff'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(sd * 32, -7); c.lineTo(sd * 250, -34); c.stroke();
      // nav light + winglet
      poly(c, [[sd * 252, -34], [sd * 266, -52], [sd * 262, -16]], RED);
      c.beginPath(); c.arc(sd * 260, -30, 5, 0, 7); c.fillStyle = sd < 0 ? '#ff3b30' : '#2ee66b'; c.fill();
      txt(c, 'RC-1', sd * 168, -8, 17, TEALD, 900, 'center');
      // gear leg + wheel spat
      c.strokeStyle = '#33454e'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(sd * 92, 30); c.lineTo(sd * 104, 74); c.stroke();
      c.save(); c.translate(sd * 106, 84);
      c.beginPath(); c.ellipse(0, 0, 15, 24, 0, 0, 7); c.fillStyle = RED; c.fill();
      c.beginPath(); c.ellipse(-3, -6, 6, 12, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fill();
      c.beginPath(); c.ellipse(0, 20, 11, 8, 0, 0, 7); c.fillStyle = '#1c262c'; c.fill();
      c.restore();
    });
    // tailplane
    [-1, 1].forEach(sd => {
      poly(c, [[sd * 14, 62], [sd * 104, 44], [sd * 108, 56], [sd * 16, 76]], '#f2e9dc');
      poly(c, [[sd * 82, 47], [sd * 104, 44], [sd * 108, 56], [sd * 86, 60]], RED);
      c.strokeStyle = 'rgba(90,110,118,0.5)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sd * 18, 68); c.lineTo(sd * 104, 52); c.stroke();
    });
    // fuselage: cylindrical shading, nose up (foreshortened)
    const fg = grad(c, -52, 0, 52, 0, [[0, '#b9a98f'], [0.22, '#f7efe0'], [0.48, '#ffffff'], [0.72, '#eadfc9'], [1, '#a08a6c']]);
    c.beginPath();
    c.moveTo(0, -118);
    c.bezierCurveTo(40, -112, 54, -66, 50, -8);
    c.bezierCurveTo(47, 40, 34, 78, 16, 96);
    c.lineTo(-16, 96);
    c.bezierCurveTo(-34, 78, -47, 40, -50, -8);
    c.bezierCurveTo(-54, -66, -40, -112, 0, -118);
    c.closePath(); c.fillStyle = fg; c.fill();
    c.strokeStyle = 'rgba(70,85,92,0.55)'; c.lineWidth = 2; c.stroke();
    // red cheatline wrapping
    c.save(); c.clip();
    c.fillStyle = RED; c.fillRect(-54, 18, 108, 15);
    c.fillStyle = GOLD; c.fillRect(-54, 33, 108, 5);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-30, -118, 17, 220); // dorsal highlight
    c.fillStyle = 'rgba(90,70,45,0.28)'; c.fillRect(34, -118, 20, 220); // flank shadow
    // panel rings
    c.strokeStyle = 'rgba(90,110,118,0.5)'; c.lineWidth = 1.6;
    [-72, -34, 52].forEach(y => { c.beginPath(); c.ellipse(0, y, 50 - Math.abs(y) * 0.14, 9, 0, 0.15, Math.PI - 0.15); c.stroke(); });
    c.restore();
    // exhausts
    [-1, 1].forEach(sd => {
      c.fillStyle = '#4a3a2c'; rr(c, sd * 44 - 5, -52, 11, 26, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath(); c.ellipse(sd * 58, -18 + Math.sin(s.t * 9 + sd) * 3, 7, 12, 0, 0, 7); c.fill();
    });
    // bubble canopy glass
    const cg = grad(c, -30, -104, 30, -30, [[0, '#bfe9f7'], [0.45, '#3d9bc4'], [1, '#14506e']]);
    c.beginPath(); c.ellipse(0, -66, 31, 42, 0, 0, 7); c.fillStyle = cg; c.fill();
    c.strokeStyle = TEALD; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(-11, -84, 10, 20, -0.4, 0, 7); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    c.strokeStyle = 'rgba(8,50,61,0.8)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -108); c.lineTo(0, -26); c.stroke();
    // spinner
    c.beginPath(); c.ellipse(0, -112, 13, 17, 0, 0, 7); c.fillStyle = RED; c.fill();
    c.beginPath(); c.ellipse(-4, -118, 4.5, 7, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fill();
    // fin (extruded, logo) — drawn over rear fuselage
    poly(c, [[3, 96], [7, 14], [26, 4], [22, 96]], '#a93226'); // side face
    poly(c, [[-7, 96], [-2, 8], [12, 0], [9, 96]], RED); // lit face
    c.strokeStyle = GOLD; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-2, 8); c.lineTo(12, 0); c.stroke();
    txt(c, '1', 4, 46, 26, '#ffffff', 900, 'center');
    txt(c, 'RC', 4, 74, 12, GOLD, 900, 'center');
    // antenna + beacon
    c.strokeStyle = '#33454e'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -44); c.stroke();
    c.beginPath(); c.arc(0, -47, 4, 0, 7); c.fillStyle = Math.floor(s.t * 2) % 2 ? '#ff3b30' : '#ffb3ad'; c.fill();
    c.restore();
  }

  // --- Reference-density HUD: black top bar, dark panels, gauge row ---
  function dpanel(x,y,w,h){ rr(c,x,y,w,h,10); c.fillStyle='rgba(12,12,16,0.88)'; c.fill(); c.strokeStyle='rgba(255,183,3,0.55)'; c.lineWidth=1.4; c.stroke(); }
  function hud(s){ topBar(s); leftCol(s); centerCol(s); rightCol(s); bottomRow(s); }
  function topBar(s){
    c.fillStyle='#0a0a0e'; c.fillRect(0,0,W,58);
    txt(c,'REDLINE CANYON',16,20,24,'#ffffff',900);
    txt(c,`HEAT ${s.heat}/20 · STAGE ${s.stage}/3 · LAST LAP`,17,44,12,GOLD,800);
    txt(c,'RACE CLOCK',512,16,11,'#cfd8dc',800,'center');
    txt(c,mmss(s.clock),640,32,46,'#ff3b30',900,'center');
    txt(c,'GATES '+s.gatesDone+'/'+s.gatesTotal,768,16,11,'#8fe3a8',800,'center');
    txt(c,'SCORE',1006,14,11,'#cfd8dc',800,'center');
    txt(c,s.score.toLocaleString('en-US'),1006,38,27,'#ffffff',900,'center');
    txt(c,'20 HEATS · 32 REFITS · 30 MEDALS',1264,16,12,'#ffffff',900,'right');
    txt(c,'CHAIN x'+s.combo+' · BANK 2,140 CR',1264,40,12,GOLD,800,'right');
    c.fillStyle='rgba(10,10,14,0.92)'; c.fillRect(0,58,W,20);
    txt(c,'SEASON 12/20 · PAR 6:40 · GOLD 1/7 · MEDALS 13/30 · NEXT: GATE '+(Math.min(12,s.gatesDone+1))+' 2.4 NM · WIND FRONT 4.0 KM · RESERVE 23% · BINGO IN 3:02',640,69,12,'#d7e6ea',700,'center');
  }
  function leftCol(s){
    dpanel(14,88,216,196);
    txt(c,'★ STAGE '+s.stage+'/3  GOALS 4/6',26,104,13.5,'#ffffff',900);
    txt(c,'THE FINAL LAP',26,122,13,GOLD,900);
    const goals=[[false,'Thread gates '+s.gatesDone+'/12','+1,200'],[true,'Clean centre at Gate 9','+650 ✓'],[true,'Stay below 600 ft','+400'],[true,'Beat the wind front','+900'],[true,'Hold chain x8','+800 ✓'],[false,'Land RWY 09 by dusk','+1,500']];
    goals.forEach((g,i)=>{const y=144+i*22;
      rr(c,26,y-8,15,15,3); c.fillStyle=g[0]?'#2a9d5c':'transparent'; c.fill(); c.strokeStyle='#cfd8dc'; c.lineWidth=1.4; c.stroke();
      if(g[0])txt(c,'✓',33.5,y,12,'#ffffff',900,'center');
      txt(c,g[1],48,y,12,g[0]?'#9fb6bc':'#ffffff',g[0]?600:800);
      txt(c,g[2],218,y,11,'#8fe3a8',800,'right');});
    bar(c,26,268,192,0.66,'#2a9d5c');
    // big speed (backing panel so text never sits on terrain)
    dpanel(10,290,196,138);
    txt(c,'SPEED',20,306,12,'#ffffff',900);
    txt(c,String(Math.round(s.speed)),18,340,52,'#ffffff',900);
    txt(c,'KT · STALL 58',120,348,12,'#ffe9b8',800);
    bar(c,20,364,150,s.speed/200,'#2ee66b');
    txt(c,'THR '+Math.round(s.throttle*100)+'% · FLAPS '+s.flaps,20,384,11.5,'#ffffff',800);
    txt(c,'BOOST [B]',20,402,11,GOLD,900); bar(c,92,397,72,s.boost/100,'#ff7a45');
    txt(c,'TRIM [T] 3°',20,418,11,'#cfd8dc',700);
    // circular minimap
    const mx=112,my=548,mr=82;
    c.beginPath();c.arc(mx,my,mr,0,7);c.fillStyle='rgba(40,26,20,0.92)';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();
    c.save();c.beginPath();c.arc(mx,my,mr-2,0,7);c.clip();
    c.strokeStyle='#25b3c4';c.lineWidth=13;c.lineCap='round';
    c.beginPath();c.moveTo(mx-60,my+78);c.bezierCurveTo(mx-10,my+10,mx+30,my-30,mx+62,my-74);c.stroke();
    c.strokeStyle='#ffd166';c.lineWidth=3;c.setLineDash([7,6]);
    c.beginPath();c.moveTo(mx-52,my+70);c.quadraticCurveTo(mx+6,my,mx+40,my-58);c.stroke();c.setLineDash([]);
    [[-34,44,'5'],[-6,8,'6'],[20,-28,'7'],[40,-58,'8']].forEach(p=>{
      c.beginPath();c.arc(mx+p[0],my+p[1],10,0,7);c.fillStyle='#0a0a0e';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();
      txt(c,p[2],mx+p[0],my+p[1],11,'#ffffff',900,'center');});
    txt(c,'★ FINISH',mx-64,my-40,11,'#ffd166',900);
    rr(c,mx-40,my-76,56,17,8);c.fillStyle='rgba(10,10,14,0.92)';c.fill();
    txt(c,'GATE '+(Math.min(12,s.gatesDone+1)),mx-12,my-67,10.5,'#ffffff',900,'center');
    poly(c,[[mx-46,my+58],[mx-34,my+66],[mx-50,my+70]],'#ffffff');
    c.restore();
    dpanel(14,634,170,38);
    txt(c,'GEAR '+(s.gear?'DN':'UP')+' · CAM CHASE',24,646,11.5,'#ffffff',800);
    txt(c,'WIND 090° · 8 KT',24,663,11.5,'#ffe9b8',800);
    // engine consequence panel
    dpanel(14,676,216,40);
    txt(c,'⚠ ENGINE ROUGH · CHT 292',24,688,11.5,'#ff9d8a',900);
    txt(c,'MIX 86% · POWER 84% · PULLS LEFT',24,705,11,'#ffffff',700);
  }
  function centerCol(s){
    // heading tape
    dpanel(492,86,296,44);
    txt(c,'HEADING',640,96,10,'#cfd8dc',800,'center');
    for(let d=-45;d<=45;d+=15){if(Math.abs(d)<30)continue;const h=((Math.round(s.heading)+d)%360+360)%360;const x=640+d*2.9;
      txt(c,String(h),x,114,11,'#9fb6bc',700,'center');}
    txt(c,String(Math.round(s.heading)).padStart(3,'0')+'°',640,114,24,'#ffffff',900,'center');
    // decision panel (always visible call)
    dpanel(408,138,464,92);
    txt(c,'⚠ WIND FRONT 0:38 — YOUR CALL, PILOT',640,154,16,GOLD,900,'center');
    const o1=s.decision, 
    bx1=422,bx2=652;
    rr(c,bx1,166,206,48,9);c.fillStyle=o1?'#8a4a12':'rgba(255,255,255,0.10)';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.8;c.stroke();
    txt(c,'1  BURN BOOST',bx1+103,182,16,'#ffffff',900,'center');
    txt(c,'+950 · +14 KT · boost −20',bx1+103,201,12,'#ffe9b8',700,'center');
    rr(c,bx2,166,206,48,9);c.fillStyle='rgba(20,60,80,0.95)';c.fill();c.strokeStyle='#5b8a94';c.lineWidth=1.6;c.stroke();
    txt(c,'2  SAFE LINE',bx2+103,182,16,'#ffffff',900,'center');
    txt(c,'+320 · safe · slower',bx2+103,201,12,'#bfe3ea',700,'center');
    bar(c,422,218,436,s.decision?Math.max(0,s.callTimer)/12:0.4,'#ff7a45');
    // tapes
    tape(252,s.speed,60,180,'KT'); tape(966,s.alt,0,900,'FT');
    // profile panel right of alt tape
    dpanel(1040,300,54,80);
    txt(c,'PROFILE',1067,311,9,'#cfd8dc',800,'center');
    c.strokeStyle='#25b3c4';c.lineWidth=3;c.beginPath();c.moveTo(1050,368);c.quadraticCurveTo(1064,340,1084,322);c.stroke();
    c.beginPath();c.arc(1066,344,5,0,7);c.fillStyle=GOLD;c.fill();
    txt(c,'RWY 09',1067,372,9,'#9fb6bc',700,'center');
    // combo bar + centre pill + banner
    dpanel(238,640,196,42);
    txt(c,'COMBO x'+s.combo+' · 4.2s',336,654,13,'#ffffff',900,'center');
    bar(c,252,666,168,0.78,'#2ee66b');
    dpanel(862,640,150,42);
    txt(c,'◎ CENTRE x2',937,654,13,GOLD,900,'center');
    txt(c,'+350 EACH · [P]',937,671,11,'#ffffff',700,'center');
    dpanel(462,668,356,48);
    txt(c,'FULL SEND!  x'+s.combo,640,686,30,GOLD,900,'center');
    txt(c,(s.messageT>0&&s.message?s.message:'CLEAN TURN · GATE +1,000'),640,706,11,'#ffffff',800,'center');
  }
  function tape(x,val,lo,hi,unit){
    dpanel(x,268,44,190);
    for(let i=0;i<=5;i++){const v=lo+(hi-lo)*i/5,y=438-i*32;
      c.strokeStyle='#5b8a94';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y);c.lineTo(x+14,y);c.stroke();
      txt(c,String(Math.round(v)),x+29,y,10,'#9fb6bc',700,'center');}
    const f=Math.min(1,Math.max(0,(val-lo)/(hi-lo))),y=438-f*160;
    rr(c,x-2,y-16,48,32,7);c.fillStyle='#8a4a12';c.fill();c.strokeStyle=GOLD;c.lineWidth=1.8;c.stroke();
    txt(c,String(Math.round(val)),x+22,y-3,17,'#ffffff',900,'center');
    txt(c,unit,x+22,y+10,9,GOLD,900,'center');
  }
  function rightCol(s){
    dpanel(1050,88,216,196);
    txt(c,'AIRFRAME',1062,104,13,'#ffffff',900);
    txt(c,s.airframe+'%',1254,104,16,'#2ee66b',900,'right');
    bar(c,1062,114,192,s.airframe/100,'#2ee66b');
    [['L WING',s.wingL],['R WING',s.wingR],['ENGINE',s.engine],['RUDDER',s.tail]].forEach((r,i)=>{
      const y=138+i*24; txt(c,r[0],1062,y,12,'#ffffff',800);
      bar(c,1140,y-5,74,r[1]/100,r[1]<85?'#ff7a45':'#25b3c4');
      txt(c,r[1]+'%',1254,y,12,'#ffffff',800,'right');});
    txt(c,'FUEL',1062,240,13,'#ffffff',900);
    txt(c,Math.round(s.fuel)+'%',1254,240,15,s.fuel<30?'#ff3b30':'#ffffff',900,'right');
    bar(c,1062,250,192,s.fuel/100,s.fuel<30?'#ff3b30':GOLD);
    txt(c,s.fuel<30?'⚠ BINGO FUEL — LAND SOON':'BOOST '+Math.round(s.boost)+'% · BANKED',1062,272,11.5,s.fuel<30?'#ff9d8a':'#8fe3a8',900);
    // big altitude (backing panel)
    dpanel(1102,290,168,92);
    txt(c,'ALTITUDE',1258,306,12,'#ffffff',900,'right');
    txt(c,String(Math.round(s.alt)),1258,340,50,'#ffffff',900,'right');
    txt(c,'FT AGL · VS '+s.vs,1258,368,12,'#ffe9b8',800,'right');
    // radio
    dpanel(1018,384,248,86);
    c.beginPath();c.arc(1046,412,17,0,7);c.fillStyle='#c65d2a';c.fill();c.strokeStyle=GOLD;c.lineWidth=2;c.stroke();
    txt(c,'DR',1046,413,13,'#ffffff',900,'center');
    txt(c,'DANA RUIZ · RACE CTRL',1072,404,13,'#ffffff',900);
    c.beginPath();c.arc(1248,404,5,0,7);c.fillStyle='#2ee66b';c.fill();
    txt(c,'"Wind front closing. Commit or climb."',1030,432,12.5,'#ffffff',700);
    txt(c,'CH 12 · CANYON TOWER · 2.4 NM',1030,452,11,'#9fb6bc',700);
    // approach
    dpanel(1018,478,248,62);
    txt(c,'APPROACH · RWY 09 · 2.4 NM',1030,494,12.5,'#ffffff',900);
    txt(c,'GLIDE 3.0° · PAPI ●●○○ · X-WIND 2 KT',1030,514,11.5,'#cfd8dc',700);
    bar(c,1030,526,150,0.82,'#2ee66b');
    txt(c,'ON PATH',1254,530,11,'#2ee66b',900,'right');
    // next gate
    dpanel(1018,548,248,72);
    txt(c,'NEXT ◎ GATE '+Math.min(12,s.gatesDone+1)+' · '+Math.max(0,Math.round(s.gateDist))+' m',1030,564,12.5,'#ffffff',900);
    c.beginPath();c.arc(1052,594,17,0,7);c.strokeStyle=GOLD;c.lineWidth=3;c.stroke();
    txt(c,String(Math.min(12,s.gatesDone+1)),1052,595,15,'#ffffff',900,'center');
    txt(c,'★ CENTRE LINE 0.8 NM',1082,586,12,GOLD,900);
    txt(c,'WIND FRONT ETA 0:38',1082,606,11.5,'#ff9d8a',800);
    // multiplier ladder right-bottom small
    dpanel(1018,628,248,26);
    txt(c,'STEADY x1 · PACE x2 · REDLINE x4',1142,642,11,'#cfd8dc',800,'center');
  }
  function gauge(cx,label,frac,val){
    const cy=752,r=24;
    c.beginPath();c.arc(cx,cy,r,0,7);c.fillStyle='#14100c';c.fill();c.strokeStyle='#c98a3a';c.lineWidth=2;c.stroke();
    for(let i=0;i<=8;i++){const a=Math.PI*0.75+i/8*Math.PI*1.5;
      c.strokeStyle=i>6?'#ff3b30':'#d7c9a8';c.lineWidth=1.8;c.beginPath();
      c.moveTo(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6));c.lineTo(cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2));c.stroke();}
    const a=Math.PI*0.75+Math.min(1,Math.max(0,frac))*Math.PI*1.5;
    c.strokeStyle='#ffffff';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*(r-8),cy+Math.sin(a)*(r-8));c.stroke();
    c.beginPath();c.arc(cx,cy,3.6,0,7);c.fillStyle=GOLD;c.fill();
    c.beginPath();c.arc(cx,cy-r-7,3,0,7);c.fillStyle='#ff3b30';c.fill();
    txt(c,val,cx,cy+14,9,'#ffffff',800,'center');
    txt(c,label,cx,cy+36,8.5,'#d7c9a8',800,'center');
  }
  function bottomRow(s){
    c.fillStyle='#0a0a0e';c.fillRect(0,720,W,80);
    c.strokeStyle=GOLD;c.lineWidth=1.4;c.beginPath();c.moveTo(0,720);c.lineTo(W,720);c.stroke();
    const items=[['RPM',0.78,'x100'],['FUEL',s.fuel/100,Math.round(s.fuel)+'%'],['AIRSPEED',s.speed/200,Math.round(s.speed)+' KT'],['CHT',0.72,'292'],['ALTIMETER',s.alt/1200,Math.round(s.alt)+' FT'],['GEAR',s.gear?1:0,s.gear?'DN':'UP'],['ATTITUDE',0.5,''],['FLAP',s.flaps/3,''+s.flaps],['HEADING',s.heading/360,Math.round(s.heading)+'°'],['BOOST',s.boost/100,Math.round(s.boost)+'%'],['VERT SPD',(s.vs+900)/1800,''+s.vs],['FUEL PRESS',0.64,'%'],['TRIM',0.45,'3°'],['CHT',0.7,'°C'],['OIL PRESS',0.6,'PSI'],['MANIFOLD',0.8,'IN HG']];
    // 13 gauges across (subset fits reference row)
    const sel=[items[0],items[2],items[4],items[6],items[8],items[10],items[11],items[13],items[14],items[15],items[1],items[9],items[12]];
    sel.forEach((g,i)=>gauge(64+i*96,g[0],g[1],g[2]));
  }

  return { draw };
}
