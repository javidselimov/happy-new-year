#!/usr/bin/env node
// Terminal fireworks + "HAPPY NEW YEAR" banner. Zero dependencies.
// Default: opens a new terminal window and returns at once (one short line of output).
// --play: play the animation in the current terminal.  --name <n>: personal greeting.
'use strict';
const { spawn, spawnSync } = require('child_process');

const args = process.argv.slice(2);
const ni = args.indexOf('--name');
const name = ni >= 0 && args[ni + 1] ? args[ni + 1].replace(/["'`$\\]/g, '').slice(0, 40) : '';
const now = new Date();
const year = now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();

if (args.includes('--play')) animate();
else if (launch()) console.log('Fireworks window opened.');
else if (process.stdout.isTTY) animate();
else console.log(`No GUI terminal found. Run in a terminal: node "${__filename}" --play`);

function launch() {
  const node = process.execPath, self = __filename;
  const fwd = name ? ` --name "${name}"` : '';
  try {
    if (process.platform === 'win32') {
      spawn('cmd.exe', ['/c', `start "Happy New Year" "${node}" "${self}" --play${fwd}`],
        { stdio: 'ignore', windowsVerbatimArguments: true, windowsHide: true }).unref();
      return true;
    }
    if (process.platform === 'darwin') {
      const cmd = `'${node}' '${self}' --play${fwd}; exit`.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      spawn('osascript', ['-e', `tell application "Terminal" to do script "${cmd}"`,
        '-e', 'tell application "Terminal" to activate'], { detached: true, stdio: 'ignore' }).unref();
      return true;
    }
    if (!process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) return false;
    const terms = [['x-terminal-emulator', '-e'], ['gnome-terminal', '--'], ['konsole', '-e'],
      ['xfce4-terminal', '-x'], ['kitty'], ['alacritty', '-e'], ['xterm', '-e']];
    for (const [t, ...flag] of terms) {
      if (spawnSync('sh', ['-c', `command -v ${t}`]).status !== 0) continue;
      const rest = ['--play'].concat(name ? ['--name', name] : []);
      spawn(t, [...flag, node, self, ...rest], { detached: true, stdio: 'ignore' }).unref();
      return true;
    }
  } catch (_) { /* fall through */ }
  return false;
}

function animate() {
  const out = process.stdout;
  const COLORS = [91, 92, 93, 94, 95, 96, 97];
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const FONT = {
    H: ['█   █', '█   █', '█████', '█   █', '█   █'], A: [' ███ ', '█   █', '█████', '█   █', '█   █'],
    P: ['████ ', '█   █', '████ ', '█    ', '█    '], Y: ['█   █', ' █ █ ', '  █  ', '  █  ', '  █  '],
    N: ['█   █', '██  █', '█ █ █', '█  ██', '█   █'], E: ['█████', '█    ', '████ ', '█    ', '█████'],
    W: ['█   █', '█   █', '█ █ █', '██ ██', '█   █'], R: ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
    0: [' ███ ', '█  ██', '█ █ █', '██  █', ' ███ '], 1: ['  █  ', ' ██  ', '  █  ', '  █  ', ' ███ '],
    2: [' ███ ', '█   █', '  ██ ', ' █   ', '█████'], 3: ['████ ', '    █', ' ███ ', '    █', '████ '],
    4: ['█  █ ', '█  █ ', '█████', '   █ ', '   █ '], 5: ['█████', '█    ', '████ ', '    █', '████ '],
    6: [' ███ ', '█    ', '████ ', '█   █', ' ███ '], 7: ['█████', '   █ ', '  █  ', ' █   ', ' █   '],
    8: [' ███ ', '█   █', ' ███ ', '█   █', ' ███ '], 9: [' ███ ', '█   █', ' ████', '    █', ' ███ '],
    ' ': ['     ', '     ', '     ', '     ', '     '],
  };
  const big = (s) => [0, 1, 2, 3, 4].map((r) => [...s].map((ch) => FONT[ch][r]).join(' '));
  const words = ['HAPPY', 'NEW YEAR', String(year)];
  const wish = name ? `Happy New Year, ${name}!` : 'Wishing you a bright and happy year ahead!';
  const FPS = 20, BANNER_AT = 4 * FPS, END_AT = 12 * FPS;
  let rockets = [], sparks = [], t = 0;

  const done = () => {
    out.write('\x1b[0m\x1b[?25h\x1b[?1049l');
    process.exit(0);
  };
  process.on('SIGINT', done);
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', done);
  }
  out.write('\x1b[?1049h\x1b[?25l\x1b[2J');

  setInterval(() => {
    const w = Math.max(20, (out.columns || 80) - 1), h = Math.max(10, out.rows || 24);
    const grid = Array.from({ length: h }, () => Array(w).fill(null));
    const put = (x, y, ch, c) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && x < w && y >= 0 && y < h) grid[y][x] = [ch, c];
    };
    const text = (s, y, colorOf) => {
      const x0 = ((w - s.length) / 2) | 0;
      [...s].forEach((ch, i) => ch !== ' ' && put(x0 + i, y, ch, colorOf(i)));
    };

    if (t < END_AT - 2 * FPS && Math.random() < (t < BANNER_AT ? 0.3 : 0.15)) {
      rockets.push({ x: w * (0.1 + Math.random() * 0.8), y: h - 1, vy: -(0.7 + Math.random() * 0.5),
        top: 2 + Math.random() * h * 0.4, c: pick(COLORS) });
    }
    rockets = rockets.filter((r) => {
      r.y += r.vy;
      put(r.x, r.y, '|', 93);
      if (r.y > r.top) return true;
      const n = 20 + ((Math.random() * 16) | 0);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n, s = 0.5 + Math.random() * 0.8;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s * 2, vy: Math.sin(a) * s, life: 12 + ((Math.random() * 10) | 0), c: r.c });
      }
      return false;
    });
    sparks = sparks.filter((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.vx *= 0.95; p.life--;
      put(p.x, p.y, p.life > 14 ? '*' : p.life > 6 ? '+' : '.', p.c);
      return p.life > 0;
    });

    if (t >= BANNER_AT) {
      const rainbow = (i) => COLORS[(i + t) % COLORS.length];
      if (w >= 50 && h >= 22) {
        const lines = words.flatMap((wd, i) => (i ? [''] : []).concat(big(wd)));
        let y = ((h - lines.length - 2) / 2) | 0;
        for (const ln of lines) text(ln, y++, (i) => rainbow((i / 3) | 0));
        text(wish, y + 1, () => 97);
      } else {
        const y = ((h - 3) / 2) | 0;
        text(`* HAPPY NEW YEAR ${year} *`, y, rainbow);
        text(wish, y + 2, () => 97);
      }
    }

    let s = '\x1b[H', last = 0;
    for (let y = 0; y < h; y++) {
      for (const cell of grid[y]) {
        if (!cell) { s += ' '; continue; }
        if (cell[1] !== last) { s += `\x1b[${cell[1]}m`; last = cell[1]; }
        s += cell[0];
      }
      if (y < h - 1) s += '\r\n';
    }
    out.write(s);
    if (++t >= END_AT) done();
  }, 1000 / FPS);
}
