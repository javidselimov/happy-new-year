#!/usr/bin/env node
// Terminal fireworks + "HAPPY NEW YEAR" banner. Zero dependencies.
// Default: opens a new terminal window and returns at once (one short line of output).
// --play: play the animation in the current terminal.  --name <n>: personal greeting.
// Without --name, the first name is read locally from git config, the OS account's full name
// or the login name. It is only shown on screen; nothing leaves the machine.
'use strict';
const { spawn, spawnSync } = require('child_process');
const os = require('os');

const args = process.argv.slice(2);
const ni = args.indexOf('--name');
const name = ni >= 0 && args[ni + 1] ? args[ni + 1].replace(/["'`$\\]/g, '').slice(0, 40)
  : args.includes('--play') ? '' : detectName();
const now = new Date();
// January–July: the year that has just begun. August–December: the coming year.
const year = now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear();

if (args.includes('--play')) animate();
else if (launch()) console.log(`Fireworks window opened${name ? ` for ${name}` : ''}.`);
else if (process.stdout.isTTY) animate();
else console.log(`No GUI terminal found. Run in a terminal: node "${__filename}" --play`);

// First word of a real-looking name: letters only, 2–20 chars. Handles like "dev42" are skipped.
function detectName() {
  const sh = (cmd, a) => {
    try { return spawnSync(cmd, a, { encoding: 'utf8', windowsHide: true, timeout: 2000 }).stdout || ''; } catch (_) { return ''; }
  };
  let user = '';
  try { user = os.userInfo().username; } catch (_) { /* no account info */ }
  const candidates = [sh('git', ['config', 'user.name'])];
  if (process.platform === 'darwin') candidates.push(sh('id', ['-F']));
  else if (process.platform !== 'win32' && user) candidates.push((sh('getent', ['passwd', user]).split(':')[4] || '').split(',')[0]);
  candidates.push(user);
  for (const c of candidates) {
    const w = String(c).trim().split(/[\s._-]+/)[0];
    if (/^\p{L}{2,20}$/u.test(w) && !/^(root|admin|administrator|user|guest|ubuntu|runner|pi|owner)$/i.test(w)) {
      return w[0].toUpperCase() + w.slice(1);
    }
  }
  return '';
}

function launch() {
  const node = process.execPath, self = __filename;
  const fwd = name ? ` --name "${name}"` : '';
  try {
    if (process.platform === 'win32') {
      // spawnSync: `start` returns at once; an async, unref'd spawn can be killed before it opens the window.
      // Windows Terminal (wt) opens in true fullscreen; the classic console opens maximized.
      const hasWt = spawnSync('where', ['wt'], { stdio: 'ignore', windowsHide: true }).status === 0;
      const run = `"${node}" "${self}" --play${fwd}`;
      const cmd = hasWt ? `start "" wt -w new -F --title "Happy New Year" ${run}` : `start "Happy New Year" /max ${run}`;
      const r = spawnSync('cmd.exe', ['/c', cmd], { stdio: 'ignore', windowsVerbatimArguments: true, windowsHide: true });
      return r.status === 0;
    }
    if (process.platform === 'darwin') {
      // Terminal.app is on every Mac. Zooming the window fills the screen without asking for Finder access.
      const cmd = `'${node}' '${self}' --play${fwd}; exit`.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const r = spawnSync('osascript', [
        '-e', 'tell application "Terminal"',
        '-e', 'activate',
        '-e', `do script "${cmd}"`,
        '-e', 'delay 0.3',
        '-e', 'try',
        '-e', 'set zoomed of front window to true',
        '-e', 'end try',
        '-e', 'end tell'], { stdio: 'ignore' });
      return r.status === 0;
    }
    if (!process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) return false;
    // Each entry: terminal, its fullscreen flag(s), and the flag that starts a command.
    const terms = [['gnome-terminal', '--full-screen', '--'], ['konsole', '--fullscreen', '-e'],
      ['xfce4-terminal', '--fullscreen', '-x'], ['kitty', '--start-as=fullscreen'],
      ['alacritty', '-o', 'window.startup_mode="Fullscreen"', '-e'], ['xterm', '-fullscreen', '-e'],
      ['x-terminal-emulator', '-e']];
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
  // Block letters; k > 1 doubles every pixel so the banner fills a fullscreen terminal.
  const big = (s, k) => [0, 1, 2, 3, 4].flatMap((r) => {
    const row = [...s].map((ch) => FONT[ch][r]).join(' ').replace(/./g, (c) => c.repeat(k));
    return Array(k).fill(row);
  });
  const words = ['HAPPY', 'NEW YEAR', String(year)];
  const wish = `Happy New Year, ${name || 'Friend'}!`;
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

    // Bigger screens get more rockets, faster climbs and wider bursts.
    const z = Math.max(1, h / 30);
    let chance = (t < BANNER_AT ? 0.3 : 0.15) * Math.max(1, w / 100);
    for (; t < END_AT - 2 * FPS && Math.random() < chance; chance--) {
      rockets.push({ x: w * (0.1 + Math.random() * 0.8), y: h - 1, vy: -(0.7 + Math.random() * 0.5) * z,
        top: 2 + Math.random() * h * 0.4, c: pick(COLORS) });
    }
    rockets = rockets.filter((r) => {
      r.y += r.vy;
      put(r.x, r.y, '|', 93);
      if (r.y > r.top) return true;
      const n = 20 + ((Math.random() * 16) | 0);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n, s = (0.5 + Math.random() * 0.8) * z;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s * 2, vy: Math.sin(a) * s, life: 12 + ((Math.random() * 10) | 0), c: r.c });
      }
      return false;
    });
    sparks = sparks.filter((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.06 * z; p.vx *= 0.95; p.life--;
      put(p.x, p.y, p.life > 14 ? '*' : p.life > 6 ? '+' : '.', p.c);
      return p.life > 0;
    });

    if (t >= BANNER_AT) {
      const rainbow = (i) => COLORS[(i + t) % COLORS.length];
      if (w >= 50 && h >= 22) {
        const k = w >= 100 && h >= 42 ? 2 : 1;
        const lines = words.flatMap((wd, i) => (i ? Array(k).fill('') : []).concat(big(wd, k)));
        let y = ((h - lines.length - 2) / 2) | 0;
        for (const ln of lines) text(ln, y++, (i) => rainbow((i / (3 * k)) | 0));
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
