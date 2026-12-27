/* eslint-disable */
// Ported from the approved theme mockup.
// Background motion: 3D skeletons seen through one perspective camera, so they can walk
// in any direction, including towards the visitor. Each keeps fading "exposures" behind it.
const createMotion = Skits => {
  const { sin, cos, max, abs, PI } = Math;
  const TAU = PI * 2;
  const wrap = (v, n) => ((v % n) + n) % n;

  // A limb segment. swing: 0 hangs down, +PI/2 points forward. spread: outwards from the body.
  const seg = (from, len, swing, spread = 0, side = 1) =>
    [from[0] + side * sin(spread) * len, from[1] - cos(swing) * cos(spread) * len, from[2] + sin(swing) * cos(spread) * len];

  // Two-bone reach (knee or elbow) from a to b in the forward/up plane.
  const bendTo = (a, b, l1, l2, dir) => {
    const dy = b[1] - a[1], dz = b[2] - a[2], d = Math.min(Math.hypot(dy, dz), l1 + l2 - .001);
    const base = Math.atan2(dy, dz), off = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1));
    return [(a[0] + b[0]) / 2, a[1] + sin(base + dir * off) * l1, a[2] + cos(base + dir * off) * l1];
  };

  // Builds a whole body from a few angles. Arrays are [left, right].
  function body(o = {}) {
    const { lean = 0, sway = 0, thigh = [0, 0], knee = [.05, .05], legOut = [.04, .04],
      arm = [0, 0], elbow = [.2, .2], armOut = [.12, .12], foreOut, lift = 0 } = o;
    const pelvis = [sway, 0, 0];
    const chest = [sway * .5, cos(lean) * .52, sin(lean) * .52];
    const head = [chest[0], chest[1] + .27, chest[2] + sin(lean) * .15];
    const j = { pelvis, chest, head };
    ['L', 'R'].forEach((s, i) => {
      const side = i ? 1 : -1;
      j['hip' + s] = [pelvis[0] + side * .11, 0, 0];
      j['knee' + s] = seg(j['hip' + s], .45, thigh[i], legOut[i], side);
      j['foot' + s] = seg(j['knee' + s], .44, thigh[i] - knee[i], legOut[i] * .6, side);
      j['sho' + s] = [chest[0] + side * .2, chest[1], chest[2]];
      j['elb' + s] = seg(j['sho' + s], .31, arm[i], armOut[i], side);
      j['hand' + s] = seg(j['elb' + s], .29, arm[i] + elbow[i], foreOut ? foreOut[i] : armOut[i], side);
    });
    // Stand on the ground, then add any jump.
    const low = Math.min(j.footL[1], j.footR[1]);
    Object.values(j).forEach(p => { p[1] += lift - low; });
    return j;
  }

  const gait = (p, stride, bend, swing, elbow, lean, bounce = 0) => body({
    lean, lift: abs(sin(p)) * bounce,
    thigh: [sin(p) * stride, -sin(p) * stride],
    knee: [max(0, cos(p)) * bend + .05, max(0, -cos(p)) * bend + .05],
    arm: [-sin(p) * swing, sin(p) * swing], elbow: [elbow, elbow]
  });

  const actions = {
    walk: p => gait(p, .45, .95, .45, .35, .05),
    run: p => gait(p, .85, 1.8, .95, 1.6, .24, .12),
    hike: p => ({ ...gait(p, .38, .9, .55, .9, .2), poles: true }),
    dance: p => body({ sway: sin(p) * .12, thigh: [.15, .15], knee: [.25 + max(0, sin(p)) * .7, .25 + max(0, -sin(p)) * .7], legOut: [.2, .2],
      arm: [0, 0], elbow: [.3, .3], armOut: [1.7 + sin(p) * 1.2, 1.7 - sin(p) * 1.2], foreOut: [2.4 + sin(p * 2) * .7, 2.4 - sin(p * 2) * .7] }),
    jacks: p => { const k = (1 - cos(p)) / 2; return body({ legOut: [.05 + k * .38, .05 + k * .38], armOut: [.2 + k * 2.7, .2 + k * 2.7], lift: sin(p) * sin(p) * .14 }); },
    squat: p => { const k = (1 - cos(p)) / 2; return body({ lean: k * .55, thigh: [k * 1.45, k * 1.45], knee: [k * 2.3, k * 2.3], legOut: [.18, .18], arm: [k * 1.5, k * 1.5], elbow: [.1, .1] }); },
    jump: p => { const up = max(0, sin(p)), down = max(0, -sin(p)); return body({ lift: up * .6, lean: down * .4, thigh: [down * 1.1 + up * .2, down * 1.1 + up * .5], knee: [down * 1.9 + up * .3, down * 1.9 + up * 1.1], armOut: [.15 + up * 2.6, .15 + up * 2.6], arm: [-down * .8, -down * .8] }); },
    wave: p => body({ sway: sin(p / 4) * .05, armOut: [.12, 2.0], foreOut: [.12, 2.9 + sin(p * 2) * .5], elbow: [.15, 0] }),
    kick: p => { const k = max(0, sin(p)); return body({ lean: -k * .25, thigh: [-k * .15, k * 1.7], knee: [.1, max(0, cos(p)) * 1.4 * k + .05], armOut: [.5 + k, .5 + k] }); },
    guitar: p => ({ ...body({ sway: sin(p / 4) * .04, legOut: [.18, .18], knee: [.08, .08 + max(0, sin(p / 2)) * .25],
      arm: [.5, .15], armOut: [.9, .3], elbow: [1.2, 1.5 + sin(p * 2) * .25], foreOut: [1.35, -.7] }), prop: 'guitar' }),
    violin: p => ({ ...body({ sway: sin(p / 4) * .05, legOut: [.14, .14], arm: [1.0, .7], armOut: [.5, .6], elbow: [1.5, 1.1 + sin(p) * .45], foreOut: [-.2, -.55 + sin(p) * .25] }), prop: 'violin' }),
    cycle: p => {
      const j = body({ lean: .75 });
      const rise = .88 - j.pelvis[1];
      Object.values(j).forEach(q => { q[1] += rise; });
      ['L', 'R'].forEach((s, i) => {
        const a = p + i * PI, x = (i ? 1 : -1) * .13;
        j['foot' + s] = [x, .36 + sin(a) * .17, .14 + cos(a) * .17];
        j['knee' + s] = bendTo(j['hip' + s], j['foot' + s], .45, .44, 1);
        j['hand' + s] = [x * 1.6, .98, .66];
        j['elb' + s] = bendTo(j['sho' + s], j['hand' + s], .31, .29, -1);
      });
      j.bike = true;
      return j;
    },
    cartwheel: p => {
      const j = body({ legOut: [.55, .55], armOut: [2.45, 2.45] });
      const c = cos(p), s = sin(p);
      let low = 9;
      Object.values(j).forEach(q => { const x = q[0], y = q[1] - .9; q[0] = x * c - y * s; q[1] = x * s + y * c; low = Math.min(low, q[1]); });
      Object.values(j).forEach(q => { q[1] -= low; });
      return j;
    }
  };

  // Tips the whole body over around its feet: negative falls backwards, positive forwards.
  const tip = (j, angle) => {
    const c = cos(angle), s = sin(angle);
    Object.values(j).forEach(q => { const y = q[1], z = q[2]; q[1] = y * c - z * s; q[2] = z * c + y * s; });
    const low = Math.min(...Object.values(j).map(q => q[1]));
    Object.values(j).forEach(q => { q[1] -= low; });
    return j;
  };
  const sitting = k => body({ lean: -.25 * k, thigh: [1.55 * k, 1.45 * k], knee: [.3 * k, .9 * k], legOut: [.2, .25], arm: [-.6 * k, -.6 * k], elbow: [.2, .2], armOut: [.35, .35] });

  Object.assign(actions, {
    idle: p => body({ sway: sin(p / 3) * .03 }),
    ready: p => body({ lean: .25, thigh: [.25, .25], knee: [.5, .5], legOut: [.2, .2], armOut: [.5, .5], lift: max(0, sin(p)) * .05 }),
    highfive: (p, k = .5) => body({ arm: [0, 2.5], elbow: [.2, .25], armOut: [.15, .1], lift: max(0, sin(k * PI * 2)) * .3 }),
    phone: p => ({ ...gait(p, .35, .8, 0, 0, .12), ...(() => { const g = gait(p, .35, .8, 0, 0, .12); const q = body({ lean: .12, arm: [.5, .5], elbow: [1.5, 1.5], armOut: [.05, .05], foreOut: [-.25, -.25] });
      return { elbL: q.elbL, handL: q.handL, elbR: q.elbR, handR: q.handR, head: [g.head[0], g.head[1] - .07, g.head[2] + .1] }; })() }),
    fall: (p, k = 1) => tip(body({ armOut: [1.6 * k, 1.6 * k], arm: [k, k], thigh: [k * .5, k * .2] }), -k * .9),
    faceplant: (p, k = 1) => tip(body({ arm: [3 * k, 3 * k], armOut: [.3, .3] }), k * 1.5),
    sit: () => sitting(1),
    getup: (p, k = 1) => sitting(1 - k),
    fist: p => body({ lean: .18, legOut: [.15, .15], arm: [0, 1.7], elbow: [.2, 1.3 + sin(p) * .7], armOut: [.45, .2] }),
    laugh: p => body({ lean: -.12 + abs(sin(p)) * .3, knee: [.25, .25], thigh: [.12, .12], legOut: [.16, .16], arm: [.4, .4], elbow: [1.5, 1.5], armOut: [.35, .35], lift: abs(sin(p)) * .04 }),
    peer: (p, k = 1) => { const q = sin(Math.min(1, k * 2) * PI / 2); return body({ lean: .6 * q, sway: sin(p / 2) * .15, knee: [.3 * q, .3 * q], thigh: [.15 * q, .15 * q], arm: [-.5 * q, -.5 * q], elbow: [.9 * q, .9 * q] }); },
    sneak: p => ({ ...body({ lean: .45, lift: abs(sin(p)) * .06, thigh: [.35 + sin(p) * .7, .35 - sin(p) * .7], knee: [.7 + max(0, cos(p)) * .9, .7 + max(0, -cos(p)) * .9], arm: [1.1, 1.1], elbow: [1.6, 1.6], armOut: [.45, .45] }) }),
    boo: (p, k = 1) => body({ lift: max(0, sin(k * PI)) * .35, armOut: [2.0, 2.0], foreOut: [2.6, 2.6], legOut: [.35, .35], arm: [.5, .5] }),
    startle: (p, k = .5) => body({ lift: max(0, sin(k * PI)) * .65, legOut: [.5, .5], knee: [.6, .6], armOut: [2.5, 2.5] }),
    carry: p => { const j = gait(p, .85, 1.8, 0, 0, .15, .12), up = body({ lean: .15, arm: [2.9, 2.9], elbow: [.1, .1], armOut: [.1, .1], foreOut: [-.2, -.2] });
      ['elbL', 'handL', 'elbR', 'handR'].forEach(n => { j[n] = [up[n][0], j.chest[1] + up[n][1] - up.chest[1], up[n][2]]; }); return j; },
    reach: p => { const j = gait(p, .85, 1.8, 0, 0, .24, .12), out = body({ lean: .24, arm: [1.7, 1.7], elbow: [.15, .15] });
      ['elbL', 'handL', 'elbR', 'handR'].forEach(n => { j[n] = [out[n][0], j.chest[1] + out[n][1] - out.chest[1], out[n][2]]; }); return j; },
    pull: p => body({ lean: -.45 - sin(p) * .1, thigh: [.9, .45], knee: [.35, .7], arm: [1.3, 1.3], elbow: [.35 + sin(p) * .2, .35 + sin(p) * .2], armOut: [.05, .05], foreOut: [-.2, -.2] }),
    flamingo: () => body({ thigh: [0, 1.4], knee: [.05, 2.2], armOut: [1.55, 1.55] }),
    dab: () => body({ lean: .2, legOut: [.3, .3], armOut: [2.1, 1.6], foreOut: [2.1, -1.2], elbow: [0, .6], arm: [0, .5] }),
    facepalm: () => body({ lean: .15, arm: [1.0, 1.0], elbow: [2.0, 2.0], armOut: [.2, .2], foreOut: [-.45, -.45] }),
    conga: p => { const beat = Math.floor(p / PI) % 4 === 3; return body({ lean: .1, thigh: [beat ? .1 : sin(p) * .35, beat ? .2 : -sin(p) * .35], legOut: [beat ? .9 : .05, .05], knee: [.2, .2 + max(0, sin(p)) * .4], arm: [1.45, 1.45], elbow: [.1, .1], armOut: [.15, .15] }); }
  });

  Object.assign(actions, {
    read: p => body({ lean: .12 + sin(p / 2) * .03, legOut: [.12, .12], arm: [.55, .55], elbow: [1.35, 1.35], armOut: [.12, .12], foreOut: [-.2, -.2] }),
    doze: p => body({ lean: .45 + sin(p) * .08, knee: [.2, .2], thigh: [.1, .1], arm: [.3, .3], elbow: [.6, .6] }),
    paint: p => body({ lean: .08, legOut: [.15, .15], arm: [.2, 1.6 + sin(p) * .35], elbow: [1.2, .5 + sin(p * 1.7) * .35], armOut: [.35, .15] }),
    hold: p => { const j = gait(p, .4, .9, 0, 0, .05), up = body({ arm: [1.5, 1.5], elbow: [1.2, 1.2], armOut: [.1, .1], foreOut: [-.35, -.35] });
      ['elbL', 'handL', 'elbR', 'handR'].forEach(n => { j[n] = [up[n][0], j.chest[1] + up[n][1] - up.chest[1], up[n][2]]; }); return j; }
  });

  const BONES = [['head', 'chest'], ['chest', 'pelvis'], ['chest', 'shoL'], ['shoL', 'elbL'], ['elbL', 'handL'], ['chest', 'shoR'], ['shoR', 'elbR'], ['elbR', 'handR'],
    ['pelvis', 'hipL'], ['hipL', 'kneeL'], ['kneeL', 'footL'], ['pelvis', 'hipR'], ['hipR', 'kneeR'], ['kneeR', 'footR']];

  // Scenes. `u` is half of the visible width, in metres, at a depth of 6 m.
  // Heading 0 faces away, PI faces the visitor, +-PI/2 walks sideways.
  const towards = (action, lane, offset, speed, rate) => (t) => ({ action, x: lane, z: 15 - wrap(t * speed + offset, 12.6), heading: PI, phase: t * rate + offset * 3, far: 15, near: 2.4 });
  const across = (action, z, offset, speed, rate, dir, u) => (t) => {
    const half = u * z / 6 + 1.5;
    return { action, x: dir * (wrap(t * speed + offset, half * 2) - half), z, heading: dir * PI / 2, phase: t * rate + offset * 3 };
  };
  const stand = (action, x, z, rate, offset, heading = PI) => t => ({ action, x, z, heading: heading + sin(t * .4 + offset) * .35, phase: t * rate + offset });

  const moves = [
    { id: 'toward', name: 'Walking to you', actors: u => [-.8, .55, -.25, .85, -.55, .15, .35].map((l, i) => towards('walk', l * u, i * 1.85, 1.15, 5.2)) },
    { id: 'across', name: 'Crossing', actors: u => [[4.5, 0, 1], [6.5, 4, -1], [8.5, 9, 1], [11, 2, -1], [5.5, 8, 1]].map(([z, o, d]) => across('walk', z, o, 1.1, 5, d, u)) },
    { id: 'run', name: 'Running', actors: u => [...[-.7, .7, -.2, .3].map((l, i) => towards('run', l * u, i * 3.1, 2.8, 9)), across('run', 9, 0, 3, 9, 1, u), across('run', 12, 5, 2.6, 9, -1, u)] },
    { id: 'dance', name: 'Dancing', actors: u => [[-.7, 5], [.7, 5], [0, 7.5], [-.45, 9], [.45, 9]].map(([l, z], i) => stand('dance', l * u * z / 6, z, 4, i * 1.3)) },
    { id: 'band', name: 'Instruments', actors: u => [['guitar', -.68, 4.6], ['violin', .68, 4.6], ['violin', -.3, 8], ['guitar', .3, 8]].map(([a, l, z], i) => stand(a, l * u * z / 6, z, 5, i * 1.7)) },
    { id: 'workout', name: 'Workout', actors: u => [['jacks', -.72, 5], ['squat', .72, 5], ['jump', -.3, 7.5], ['kick', .3, 7.5], ['jacks', 0, 11]].map(([a, l, z], i) => stand(a, l * u * z / 6, z, 3.6, i * 1.1)) },
    { id: 'cycle', name: 'Cycling', actors: u => [[4.8, 0, 1], [7, 5, -1], [9.5, 2, 1], [13, 9, -1]].map(([z, o, d]) => across('cycle', z, o, 2.4, 5.5, d, u)) },
    { id: 'hike', name: 'Hiking', actors: u => [0, 1, 2, 3, 4, 5].map(i => t => { const k = wrap(t * .8 + i * 2.1, 12.6), z = 15 - k; return { action: 'hike', x: u * (-1.1 + k * .15), z, heading: PI - .5, phase: t * 4.4 + i * 2, far: 15, near: 2.4 }; }) },
    { id: 'cartwheel', name: 'Cartwheels', actors: u => [[5, 0, 1], [8, 4, -1], [12, 7, 1]].map(([z, o, d]) => t => ({ ...across('cartwheel', z, o, 1.7, 0, d, u)(t), heading: PI, phase: -d * t * 2.4 + o })) },
    { id: 'mixed', name: 'Everyone', actors: u => [towards('walk', -.55 * u, 0, 1.1, 5), towards('run', .6 * u, 5, 2.6, 9), across('cycle', 9, 2, 2.4, 5.5, 1, u), stand('dance', -.8 * u, 6, 4, 1), stand('violin', .85 * u * 1.4, 8.5, 5, 2), stand('wave', .2 * u, 11, 4, 0), across('cartwheel', 13, 0, 1.6, 2.2, -1, u)] }
  ];

  const scenes = [...Skits, ...moves];
  const total = Skits.reduce((sum, s) => sum + s.len, 0);
  let choice = 'auto', startedAt = null, jolt = -9, clock = 0;

  // Which scene shows at time t, and how far into it we are. Auto plays the skits in turn.
  function at(t) {
    if (choice !== 'auto') {
      const scene = scenes.find(s => s.id === choice) || scenes[0];
      if (startedAt === null) startedAt = t;
      return { scene, into: scene.len ? (t - startedAt) % scene.len : t, fade: 1 };
    }
    let into = t % total, i = 0;
    while (into >= Skits[i].len) into -= Skits[i++].len;
    return { scene: Skits[i], into, fade: Math.min(1, into / .7, (Skits[i].len - into) / .7) };
  }
  let lead = null; // head of the nearest skeleton, on screen

  // The camera: horizon height, focal length and camera height.
  const camera = (w, h) => ({ cx: w / 2, horizon: h * .38, f: h * .9, height: 1.9 });
  const project = (cam, p) => [cam.cx + cam.f * p[0] / p[2], cam.horizon + cam.f * (cam.height - p[1]) / p[2]];

  function draw(g, w, h, time, colors) {
    const cam = camera(w, h), u = (w / 2) * 6 / cam.f;
    const { scene, into, fade } = at(time);
    clock = time;
    const hop = (time - jolt) / .8; // a click makes everyone jump
    const scale = z => cam.f / Math.max(1.2, z);
    const toScreen = p => project(cam, [p[0], p[1], Math.max(1.2, p[2])]);
    const poses = [];

    const actors = scene.actors(u).map((f, i) => ({ f, i, now: f(into) })).sort((a, b) => b.now.z - a.now.z);
    g.lineCap = 'round';
    lead = null;
    const notes = [];
    actors.forEach(({ f, i, now }) => {
      if (now.hidden) return;
      const color = i % 3 === 2 ? colors.accent2 : i % 3 === 1 ? colors.accent : colors.head;
      // Walkers that come closer fade in far away and fade out before they fill the screen.
      const edge = now.far ? Math.max(0, Math.min(1, (now.far - now.z) / 2, (now.z - now.near) / 1.6)) : 1;
      const depth = Math.max(.45, Math.min(1, 1.4 - now.z / 16));
      for (let k = 5; k >= 0; k--) {
        const s = k ? f(into - k * .14) : now;
        if (s.hidden || abs(s.x - now.x) + abs(s.z - now.z) > 4) continue; // it just wrapped round
        const startled = hop >= 0 && hop < 1;
        const pose = startled ? actions.startle(0, hop) : actions[s.action](s.phase, s.p);
        const c = cos(s.heading), sn = sin(s.heading);
        const world = q => [s.x + q[0] * c + q[2] * sn, q[1], s.z - q[0] * sn + q[2] * c];
        const place = q => toScreen(world(q));
        const size = scale(s.z);
        g.globalAlpha = colors.strength * depth * edge * fade * (k ? .28 * (1 - k / 6) : 1);
        g.strokeStyle = g.fillStyle = color;
        g.lineWidth = Math.max(1, size * (k ? .012 : .028));
        g.beginPath();
        BONES.forEach(([a, b]) => { g.moveTo(...place(pose[a])); g.lineTo(...place(pose[b])); });
        if (pose.prop) props(g, pose, place, s.phase);
        if (pose.bike) bike(g, place, s.phase);
        if (pose.poles) ['L', 'R'].forEach(side => { const hand = pose['hand' + side]; g.moveTo(...place(hand)); g.lineTo(...place([hand[0], 0, hand[2] + .25])); });
        g.stroke();
        const head = place(pose.head);
        g.beginPath(); g.arc(head[0], head[1], size * .12, 0, TAU); g.fill();
        if (!k) {
          Object.entries(pose).forEach(([name, q]) => {
            if (!Array.isArray(q) || name === 'head') return;
            const p = place(q); g.beginPath(); g.arc(p[0], p[1], Math.max(1.2, size * .028), 0, TAU); g.fill();
          });
          // Where two joints of this actor are, halfway, for balls and ropes.
          poses[i] = { world: (a, b) => world([(pose[a][0] + pose[b][0]) / 2, (pose[a][1] + pose[b][1]) / 2, (pose[a][2] + pose[b][2]) / 2]) };
          if (edge * fade > .5) lead = head;
          notes.push({ head, size, color, say: startled ? (hop < .6 ? '!' : '') : s.say, dizzy: s.dizzy && !startled });
        }
      }
    });
    g.globalAlpha = Math.min(1, colors.strength * 1.6) * fade;
    if (scene.extras) scene.extras(g, into, { place: toScreen, scale, colors, poses, u });
    // Speech bubbles and dizzy stars sit on top.
    notes.forEach(({ head, size, color, say, dizzy }) => {
      if (dizzy) for (let n = 0; n < 3; n++) {
        const a = time * 5 + n * TAU / 3;
        g.fillStyle = colors.accent; g.font = `${Math.max(10, size * .13)}px sans-serif`;
        g.fillText('✦', head[0] + cos(a) * size * .22 - 5, head[1] - size * .18 + sin(a) * size * .06);
      }
      if (!say) return;
      g.font = `700 ${Math.round(Math.max(12, Math.min(26, size * .085)))}px ${colors.mono || 'sans-serif'}`;
      const wide = g.measureText(say).width + 18, high = Math.max(24, Math.min(40, size * .15));
      const x = head[0] + size * .1, y = head[1] - size * .2 - high;
      g.fillStyle = colors.bg || '#fff'; g.strokeStyle = color; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(x, y, wide, high, high / 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x + 10, y + high); g.lineTo(head[0] + size * .08, head[1] - size * .09); g.stroke();
      g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(say, x + 9, y + high / 2 + 1); g.textBaseline = 'alphabetic';
    });
    g.globalAlpha = 1;
  }

  // Guitar or violin, held in the hands.
  function props(g, pose, place, phase) {
    const path = pts => pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...place(p)));
    const oval = (c, rx, ry) => path(Array.from({ length: 13 }, (_, i) => [c[0] + cos(i / 12 * TAU) * rx, c[1] + sin(i / 12 * TAU) * ry, c[2]]));
    if (pose.prop === 'guitar') {
      const b = [pose.pelvis[0] + .08, pose.pelvis[1] + .16, .2];
      oval(b, .2, .15);
      path([b, pose.handL]);
    } else {
      const chin = [pose.head[0] - .07, pose.head[1] - .15, .08], hand = pose.handL;
      path([chin, hand]);
      oval([(chin[0] + hand[0]) / 2, (chin[1] + hand[1]) / 2, (chin[2] + hand[2]) / 2], .09, .06);
      const r = pose.handR;
      path([r, [r[0] - .55, r[1] + .12 + sin(phase) * .06, r[2]]]);
    }
  }

  function bike(g, place, phase) {
    const path = pts => pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...place(p)));
    [-.42, .72].forEach(z => {
      path(Array.from({ length: 19 }, (_, i) => [0, .34 + sin(i / 18 * TAU) * .34, z + cos(i / 18 * TAU) * .34]));
      for (let s = 0; s < 3; s++) { const a = -phase + s * PI / 3; path([[0, .34 + sin(a) * .34, z + cos(a) * .34], [0, .34 - sin(a) * .34, z - cos(a) * .34]]); }
    });
    path([[0, .34, -.42], [0, .36, .14], [0, .85, -.06], [0, .34, -.42]]);
    path([[0, .36, .14], [0, .9, .6], [0, .34, .72]]);
    path([[0, .85, -.06], [0, .9, .6], [0, .98, .66]]);
  }

  return { scenes, moves, draw, camera, project,
    set: id => { choice = id; startedAt = null; }, jump: () => { jolt = clock; },
    get choice() { return choice; }, get lead() { return lead; }, current: t => at(t).scene };
};

export default createMotion;
