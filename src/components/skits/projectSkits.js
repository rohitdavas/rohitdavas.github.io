/* eslint-disable */
// Ported from the approved theme mockup.
// One skit per project, built from the project list, so a new project shows up by itself.
// The act comes from the project's "art" field or the words in its name and tags.
// A project that matches nothing still gets a delivery skit with its own name and icon.
const buildSkits = (fun, projects, skills) => {
  const { sin, cos, max, min, abs, floor, PI } = Math;
  const RIGHT = PI / 2, LEFT = -PI / 2, YOU = PI, AWAY = 0;
  const who = (x, z, action, o = {}) => ({ x, z, action, heading: YOU, phase: 0, p: 0, ...o });

  // Drawing in world space: every helper takes points as [x, height, depth].
  const pen = (g, { place, scale }) => ({
    path(points, color, width = 2, fill) {
      g.beginPath(); points.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...place(q)));
      if (fill) { g.fillStyle = fill; g.closePath(); g.fill(); }
      g.strokeStyle = color; g.lineWidth = width; g.stroke();
    },
    text(words, at, size, color) {
      const s = place(at);
      g.font = `700 ${Math.max(10, scale(at[2]) * size)}px ui-monospace, monospace`;
      g.textAlign = 'center'; g.fillStyle = color; g.fillText(words, s[0], s[1]); g.textAlign = 'left';
    }
  });
  const card = (p, x, y, z, w, h, color, fill) => p.path([[x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z], [x - w, y - h, z]], color, 2, fill);

  const acts = {
    reading: { len: 12, // readers, one nods off over the book and wakes with a jump
      actors: () => t => [
        who(-.9, 5, 'read', { phase: t * 2, say: t > 2 && t < 4 ? 'page 12...' : undefined }),
        who(.1, 5.6, t > 5 && t < 8.5 ? 'doze' : t >= 8.5 && t < 9.4 ? 'startle' : 'read', { phase: t * 2 + 2, p: min(1, max(0, t - 8.5) / .9), say: t > 5.6 && t < 8.5 ? 'zzz' : t >= 8.5 && t < 9.6 ? 'spoilers?!' : undefined }),
        who(1.1, 5, 'read', { phase: t * 2 + 4, say: t > 9.6 ? 'saved my page' : undefined })
      ],
      extras(p, t, { poses, colors }) {
        poses.forEach(o => { const [x, y, z] = o.world('handL', 'handR'); [-1, 1].forEach(s => p.path([[x, y - .12, z], [x + s * .28, y - .04, z], [x + s * .28, y + .24, z], [x, y + .16, z], [x, y - .12, z]], colors.accent, 2, colors.bg)); });
      } },

    translating: { len: 13, // many languages go in, English comes out, then an audiobook
      actors: () => t => {
        const hello = ['Bonjour!', 'नमस्ते!', 'こんにちは', 'Hola!', 'Hallo!'][floor(t / 1.3) % 5];
        const talk = t % 2.6 < 1.3, listen = t > 8;
        return [
          who(-1.5, 5.4, listen ? 'dance' : talk ? 'wave' : 'idle', { heading: RIGHT, phase: t * 6, say: !listen && talk ? hello : undefined }),
          who(0, 5, listen ? 'idle' : 'read', { phase: t * 2, say: !listen && !talk ? 'Hello!' : listen && t < 10.5 ? 'now as audio' : undefined }),
          who(1.5, 5.4, listen ? 'dance' : talk ? 'idle' : 'laugh', { heading: LEFT, phase: t * 6 + 2, say: listen && t > 10.5 ? 'oh, I get it!' : undefined })
        ];
      },
      extras(p, t, { poses, colors }) {
        if (t > 8) for (let i = 0; i < 7; i++) { const k = ((t * .5 + i / 7) % 1); p.text(i % 2 ? '♪' : '♫', [sin(i * 2.4 + k * 3) * 1.6, 1.1 + k * 1.4, 5.2], .2, i % 2 ? colors.accent : colors.accent2); }
        else if (poses[1]) { const [x, y, z] = poses[1].world('handL', 'handR'); card(p, x, y + .05, z, .22, .15, colors.accent, colors.bg); }
      } },

    route: { len: 12, // parcels go round every stop by the shortest way
      stops: [[-1.9, 5], [-.6, 8], [1.1, 4.6], [2, 7.5]],
      actors: act => t => {
        const at = s => { const i = floor(s), k = s - i, a = act.stops[i % 4], b = act.stops[(i + 1) % 4]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
        const s = t / 2.4, [x, z] = at(s), [nx, nz] = at(s + .02);
        return [who(x, z, 'reach', { heading: Math.atan2(nx - x, nz - z), phase: t * 9, say: t > 9.7 ? 'shortest way!' : undefined }),
          who(.1, 9.5, t > 9.7 ? 'jacks' : 'wave', { phase: t * 4 })];
      },
      extras(p, t, { poses, colors, act }) {
        const done = floor(t / 2.4);
        act.stops.forEach(([x, z], i) => {
          const [nx, nz] = act.stops[(i + 1) % 4];
          for (let k = 0; k < 10; k += 2) p.path([[x + (nx - x) * k / 10, 0, z + (nz - z) * k / 10], [x + (nx - x) * (k + 1) / 10, 0, z + (nz - z) * (k + 1) / 10]], colors.accent2, 2);
          p.path([[x, 0, z], [x, .9, z], [x + .3, .76, z], [x, .62, z]], colors.accent, 2);
          if (i <= done) p.text('✓', [x, 1.15, z], .24, colors.accent);
        });
        if (poses[0]) { const [x, y, z] = poses[0].world('handL', 'handR'); card(p, x, y, z, .18, .14, colors.head, colors.bg); }
      } },

    painting: { len: 12, // the painter copies a pose in someone else's style
      actors: () => t => [
        who(-1.1, 5, t < 8 ? 'paint' : 'laugh', { heading: RIGHT - .5, phase: t * 9, say: t > 8 && t < 10 ? 'masterpiece!' : undefined }),
        who(1.25, 5.3, t < 4 ? 'flamingo' : t < 8 ? 'dab' : 'startle', { p: min(1, max(0, t - 8) / .8), say: t > 2 && t < 3.6 ? 'hurry up...' : t > 9.4 ? "that's ME?" : undefined })
      ],
      extras(p, t, { colors }) {
        card(p, .05, 1.25, 5, .55, .45, colors.head, colors.bg);
        p.path([[-.4, .8, 5], [-.55, 0, 5]], colors.head); p.path([[.5, .8, 5], [.65, 0, 5]], colors.head);
        const hues = ['#e8655c', '#3498db', '#d9a520', '#4caf6e', '#a86fd0'];
        for (let i = 0; i < min(40, floor(t * 5)); i++) { const x = .05 + sin(i * 7.3) * .4, y = 1.25 + cos(i * 3.1) * .3; p.path([[x, y, 5], [x + .12, y + sin(i + t) * .06, 5]], hues[i % 5], 3); }
      } },

    fitting: { len: 12, // fitting a curve to points; a student dozes
      actors: () => t => [
        who(-1.5, 5.2, t < 7 ? 'paint' : 'wave', { heading: RIGHT - .7, phase: t * 7, say: t < 2.5 ? 'so, the data...' : t > 7 && t < 9 ? 'it fits!' : undefined }),
        who(1.2, 4.6, 'sit', { heading: AWAY - .5, say: t > 3.5 && t < 7 ? 'zzz' : undefined }),
        who(2, 5.4, t > 7.5 ? 'jacks' : 'sit', { heading: AWAY - .5, phase: t * 5, say: t > 9 ? 'again!' : undefined })
      ],
      extras(p, t, { colors }) {
        const curve = x => .8 + 1.1 * Math.exp(-x * x * 5);
        for (let i = 0; i < 16; i++) { const x = -.85 + i * .115; p.text('•', [x, curve(x) + sin(i * 9.7) * .16, 5.2], .16, colors.accent2); }
        const upto = min(1, max(0, t - 2) / 5);
        p.path(Array.from({ length: 30 }, (_, i) => { const x = -.9 + 1.8 * upto * i / 29; return [x, curve(x), 5.2]; }), colors.accent, 3);
        p.path([[-.95, 2.1, 5.2], [-.95, .65, 5.2], [.95, .65, 5.2]], colors.head);
      } },

    radar: { len: 12, // an intruder creeps in, the guard spots them
      actors: () => t => {
        const seen = t > 6;
        return [
          who(-1, 5, !seen ? 'ready' : t < 7 ? 'startle' : 'reach', { x: t < 7 ? -1 : -1 + min(2.6, (t - 7) * .9), heading: seen ? RIGHT : YOU, phase: t * 8, p: min(1, max(0, t - 6) / .8), say: seen && t < 8 ? 'INTRUDER!' : undefined }),
          who(t < 6 ? 2.8 - t * .33 : .8 + min(3.2, (t - 6) * 1.2), 5.4, t < 6 ? 'sneak' : 'carry', { heading: t < 6 ? LEFT : RIGHT, phase: t * (t < 6 ? 4 : 10), say: t > 2 && t < 4 ? 'easy...' : t > 6.3 && t < 8 ? 'uh oh' : undefined })
        ];
      },
      extras(p, t, { colors }) {
        for (let r = 1; r <= 3; r++) p.path(Array.from({ length: 25 }, (_, i) => [-1 + cos(i / 24 * PI * 2) * r * .5, .01, 5 + sin(i / 24 * PI * 2) * r * .5]), colors.accent, 1);
        p.path([[-1, .01, 5], [-1 + cos(t * 3) * 1.5, .01, 5 + sin(t * 3) * 1.5]], colors.accent, 3);
      } },

    faking: { len: 11, // one forges, one judges, until the fake passes
      actors: () => t => [
        who(-1.2, 5, 'paint', { heading: RIGHT - .6, phase: t * 9, say: t > 8 ? 'got you!' : undefined }),
        who(1.2, 5, t < 8 ? 'ready' : 'facepalm', { heading: LEFT + .6, say: t > 8 ? 'looks real...' : t % 2.6 > 1.6 ? 'FAKE!' : undefined })
      ],
      extras(p, t, { colors }) {
        card(p, 0, 1.3, 5, .45, .45, colors.head, colors.bg);
        const good = min(1, t / 8);
        for (let i = 0; i < 25; i++) { const x = -.32 + (i % 5) * .16, y = .98 + floor(i / 5) * .16; if (sin(i * 5.1 + floor(t * 4) * (1 - good) * 7) > -.2 * good) p.text('■', [x, y, 5], .16 * (.5 + good / 2), i % 3 ? colors.accent : colors.accent2); }
      } },

    drone: { len: 11,
      actors: () => t => [
        who(-.9, 5.2, t < 7 ? 'reach' : t < 9.5 ? 'faceplant' : 'laugh', { heading: RIGHT - .8, p: min(1, max(0, t - 7) / .35), phase: t * 4, say: t < 2 ? 'take off!' : t > 7.4 && t < 9.4 ? 'too low!' : undefined, dizzy: t > 7.4 && t < 9.5 }),
        who(1.3, 6, t > 7 ? 'laugh' : 'wave', { phase: t * 8 })
      ],
      extras(p, t, { colors }) {
        const x = t < 7 ? sin(t * 1.3) * 1.6 : -.9 + (t - 7) * 1.2, y = t < 7 ? 2 + sin(t * 3) * .2 : 1.1 + abs(t - 7.4) * .5, z = 5.2;
        p.path([[x - .35, y, z], [x + .35, y, z]], colors.head, 3); card(p, x, y - .08, z, .1, .06, colors.head, colors.bg);
        [-.35, .35].forEach(s => p.path([[x + s - .2 * abs(cos(t * 30)), y + .08, z], [x + s + .2 * abs(cos(t * 30)), y + .08, z]], colors.accent, 3));
      } },

    maze: { len: 12,
      walls: [[-1.6, 4.4, 1, 4.4], [-1, 5.6, 1.6, 5.6], [-1.6, 6.8, .8, 6.8], [1.6, 4.4, 1.6, 6.8], [-1.6, 5.6, -1.6, 8]],
      actors: () => t => {
        const way = [[-2, 3.8], [1.3, 3.8], [1.3, 5], [-1.3, 5], [-1.3, 6.2], [1.2, 6.2], [1.2, 7.6]];
        const s = min(way.length - 1.001, t / 1.5), i = floor(s), k = s - i, [a, b] = [way[i], way[i + 1]], out = t > 9;
        return [who(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, out ? 'jacks' : 'walk', { heading: out ? YOU : Math.atan2(b[0] - a[0], b[1] - a[1]), phase: t * 8, say: out ? 'found it!' : t > 4 && t < 5.5 ? 'left? left.' : undefined })];
      },
      extras(p, t, { colors, act }) { act.walls.forEach(([x1, z1, x2, z2]) => card2(p, x1, z1, x2, z2, colors.accent2)); } },

    delivery: { len: 11, // the act for a project with no act of its own yet
      actors: () => t => {
        const k = min(1, t / 3.5), open = t > 4.2;
        return [-1, 1].map(s => who(s * (3 - k * 2.3), 5, k < 1 ? 'reach' : open ? 'jacks' : 'ready', { heading: k < 1 ? -s * RIGHT : YOU, phase: t * (k < 1 ? 8 : 5), say: s < 0 && open && t < 6.5 ? 'new project!' : undefined }));
      },
      extras(p, t, { colors, project }) {
        card(p, 0, .45, 5, .4, .4, colors.head, colors.bg);
        if (t > 4.2) p.text(project.icon || '★', [0, .9 + min(1.1, (t - 4.2) * 1.2), 5], .42, colors.accent);
        else p.text('?', [0, .35, 5], .35, colors.accent);
      } }
  };
  const card2 = (p, x1, z1, x2, z2, color) => p.path([[x1, 0, z1], [x1, .45, z1], [x2, .45, z2], [x2, 0, z2]], color, 2);

  const words = [['translating', /translat|language/], ['reading', /read|epub|book|markdown/], ['route', /rout|vehicle|optimi|logistic/], ['painting', /style|paint|art\b|drawing/],
    ['radar', /secur|surveil|alarm/], ['faking', /\bgans?\b|generat|diffusion/], ['drone', /drone|quadcopter|fly/], ['maze', /maze|navigat|path/], ['fitting', /machine learning|pattern|jupyter|regression/]];
  const actFor = project => acts[project.art] ? project.art
    : (words.find(([, re]) => re.test(`${project.name} ${project.description} ${(project.tags || []).join(' ')}`.toLowerCase())) || ['delivery'])[0];

  const projectSkits = projects.map((project, n) => {
    const act = acts[actFor(project)];
    const run = act.actors(act);
    return {
      id: 'project-' + n, name: `${project.icon || '★'} ${project.name}`, len: act.len, project: true,
      actors: () => {
        let time, all; // every actor of one moment is worked out together
        const at = t => { if (t !== time) { time = t; all = run(max(0, t)); } return all; };
        return at(0).map((_, i) => t => at(t)[i]);
      },
      extras(g, t, view) {
        const p = pen(g, view);
        act.extras(p, t, { ...view, project, act });
        p.text(`${project.icon || '★'} ${project.name}`, [0, -.3, 5], .17, view.colors.head);
      }
    };
  });

  // Skills: a training run, and a parade carrying every skill on the list.
  const training = { id: 'training', name: '🧠 Training a model', len: 13,
    actors: () => {
      const at = t => {
        const epoch = t > 8.5 ? 2 : t > 4.5 ? 1 : 0;
        return [
          who(-1.1, 5, epoch === 2 ? 'highfive' : 'walk', { heading: epoch === 2 ? RIGHT : YOU, phase: t * 5, p: (t % 1.6) / 1.6, say: t < 2.5 ? 'walk like me' : t > 9 && t < 11 ? 'ship it!' : undefined }),
          who(epoch === 2 ? -.3 : 1, 5, epoch === 0 ? 'faceplant' : epoch === 1 ? 'conga' : 'highfive', { heading: epoch === 2 ? LEFT : YOU, p: epoch === 0 ? min(1, (t % 1.5) / .5) : (t % 1.6) / 1.6, phase: t * 9,
            say: ['loss 2.31', 'loss 0.40', 'loss 0.02'][epoch] })
        ];
      };
      return [0, 1].map(i => t => at(t)[i]);
    } };
  const skillNames = Object.values(skills).flat();
  const parade = { id: 'skills', name: '🪧 Skill parade', len: max(16, skillNames.length),
    actors: u => skillNames.map((skill, i) => t => {
      const span = skillNames.length * 1.25;
      const x = ((t * 1.1 - i * 1.25 + u + 1) % span + span) % span - u - 1;
      return who(x, i % 2 ? 6.6 : 5, 'hold', { heading: YOU + .5 * sin(t + i), phase: t * 5 + i });
    }),
    extras(g, t, view) {
      const p = pen(g, view);
      view.poses.forEach((o, i) => { if (!o) return; const [x, , z] = o.world('handL', 'handR'); const wide = .09 + skillNames[i].length * .045;
        card(p, x, 2.2, z, wide, .17, view.colors.accent, view.colors.bg); p.path([[x, 2.03, z], [x, 1.45, z]], view.colors.head); p.text(skillNames[i], [x, 2.14, z], .14, view.colors.head); });
    } };

  // Play them in turns with the other skits.
  const work = [...projectSkits, training, parade];
  const all = [];
  for (let i = 0; i < max(fun.length, work.length); i++) all.push(...[work[i], fun[i]].filter(Boolean));
  return all;
};

export default buildSkits;
