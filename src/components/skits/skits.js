/* eslint-disable */
// Ported from the approved theme mockup.
// Skits: short looping stories where the skeletons meet each other.
// Everything is a function of time, so the fading exposures come for free.
// x is in metres; `u` is half of the visible width at 6 m. z is the distance from the visitor.
const funSkits = () => {
  const { sin, cos, max, min, abs, PI, atan2, floor } = Math;
  const LEFT = -PI / 2, RIGHT = PI / 2, YOU = PI, AWAY = 0;

  // An actor's script: start at [x, z], then steps of [seconds, x, z, action, extras].
  const script = (from, steps) => time => {
    let t = max(0, time), [x, z] = from, start = 0, heading = YOU;
    for (let i = 0; i < steps.length; i++) {
      const [dur, tx, tz, action, o = {}] = steps[i];
      const moving = abs(tx - x) + abs(tz - z) > .05;
      if (moving) heading = atan2(tx - x, tz - z);
      if (t < start + dur || i === steps.length - 1) {
        const p = min(1, (t - start) / dur);
        return { x: x + (tx - x) * p, z: z + (tz - z) * p, heading: o.face ?? heading, action, p,
          phase: o.hold ?? t * (o.rate ?? 5.5), say: o.say, dizzy: o.dizzy, hidden: o.hidden };
      }
      start += dur; x = tx; z = tz; heading = o.face ?? heading;
    }
  };

  // Heading from how a path moves.
  const follow = (path, time, extra) => {
    const a = path(time), b = path(time + .05);
    return { ...a, heading: atan2(b.x - a.x, b.z - a.z), phase: time * 8, p: 0, ...extra };
  };

  const ball = (g, place, at, radius, scale, color) => {
    const s = place(at);
    g.beginPath(); g.arc(s[0], s[1], max(2, radius * scale(at[2])), 0, PI * 2);
    g.fillStyle = color; g.fill();
  };

  return [
    { id: 'highfive', name: 'High five', len: 11,
      actors: u => [[0, 5, 0], [1, 9, 1.6]].flatMap(([n, z, wait]) => [-1, 1].map(side =>
        script([side * (u * z / 6 + 1), z + 2], [
          [wait + 3.2, side * .42, z, 'walk'],
          [.5, side * .42, z, 'idle', { face: -side * RIGHT }],
          [1.6, side * .42, z, 'highfive', { face: -side * RIGHT, say: side < 0 ? 'yeah!' : undefined }],
          [1.2, side * .9, z, 'dance', { face: YOU }],
          [4.5, side * u * 1.3, z - 2, 'walk']
        ]))) },

    { id: 'oops', name: 'Oops!', len: 14,
      actors: u => [-1, 1].map(side => script([side * (u + 1), 5], [
        [3.4, side * .3, 5, 'phone', { rate: 4.5 }],
        [.45, side * .85, 5, 'fall', { face: -side * RIGHT, say: 'ow!' }],
        [2.8, side * .85, 5, 'sit', { face: -side * RIGHT, dizzy: true }],
        [.9, side * .85, 5, 'getup', { face: -side * RIGHT }],
        [1.8, side * .85, 5, 'fist', { face: -side * RIGHT, say: side < 0 ? 'hey!' : 'YOU hey!', rate: 9 }],
        [1.2, side * .7, 5 + side * 1.1, 'walk'],
        [3.4, -side * (u + 1), 5 + side * 1.1, 'walk']
      ])).concat([script([0, 14], [[3.6, 0, 9, 'walk'], [5, 0, 9, 'laugh', { face: YOU, say: 'ha ha', rate: 9 }], [5, 0, 14, 'walk']])]) },

    { id: 'chase', name: 'Catch me!', len: 14,
      actors: u => {
        const path = t => ({ x: sin(t * .9) * u * .95, z: 7 + cos(t * .45) * 3.6 });
        const thief = t => follow(path, t, { action: 'carry', say: t % 7 < 1.6 ? 'mine!' : undefined });
        const chasers = [.9, 1.6, 2.3].map((delay, i) => t => {
          const trip = i === 2 ? (t % 14) - 8 : -1; // the last one trips once per round
          if (trip > 0 && trip < 3) {
            const spot = path(t - trip - delay);
            return { ...spot, heading: YOU, phase: 0, p: min(1, trip / .4), action: trip < 2.2 ? 'faceplant' : 'idle', dizzy: trip < 2.2 };
          }
          return follow(path, t - delay, { action: i ? 'run' : 'reach', say: i === 0 && t % 7 > 2 && t % 7 < 3.6 ? 'give it back!' : undefined });
        });
        return [thief, ...chasers];
      },
      extras(g, t, { place, scale, colors, poses }) {
        const hand = poses[0];
        if (hand) ball(g, place, hand.world('handR', 'handL'), .17, scale, colors.accent);
      } },

    { id: 'boo', name: 'Boo!', len: 15,
      actors: u => [
        script([0, 13], [
          [3.6, -.25, 2.9, 'walk'], [1.6, -.25, 2.9, 'peer', { face: YOU }], [2.2, -.25, 2.9, 'wave', { face: YOU, say: 'hi there!', rate: 7 }],
          [1.6, -.25, 2.9, 'idle', { face: YOU }], [.7, -.25, 2.9, 'startle', { face: YOU, say: '!!!' }],
          [.6, -.25, 2.9, 'fist', { face: AWAY, rate: 10 }], [2.4, u * .5, 12, 'run', { rate: 9 }], [2.3, u * 2, 12, 'run', { rate: 9 }]
        ]),
        script([u * 1.4, 9], [
          [4.8, u * 1.4, 9, 'idle', { hidden: true }], [4.2, .55, 3.4, 'sneak', { rate: 4, say: 'shh' }],
          [1.6, .55, 3.4, 'boo', { say: 'BOO!' }], [.7, .55, 3.4, 'laugh', { face: YOU, rate: 10 }],
          [2.2, -u * .4, 11, 'run', { rate: 10 }], [1.5, -u * 2, 11, 'run', { rate: 10 }]
        ])
      ] },

    { id: 'football', name: 'Football', len: 13,
      // Passes go 0 > 1 > 2 > 0 > 1, then the last kick comes straight at the screen.
      spots: u => [[-u * .65, 5.5], [u * .65, 6.5], [0, 10]],
      actors(u) {
        const spots = this.spots(u);
        return spots.map(([x, z], i) => t => {
          const beat = floor(t / 1.5), mine = t % 1.5 < .45 && beat < 5 && beat % 3 === i;
          const next = spots[(i + 1) % 3];
          const after = t > 8.4;
          return { x, z, phase: t * 6, p: min(1, (t % 1.5) / .45),
            heading: after ? YOU : atan2(next[0] - x, next[1] - z),
            action: mine ? 'kick' : after ? (t > 9.6 ? 'facepalm' : 'idle') : 'ready',
            say: after && i === 0 && t > 9.6 ? 'oops...' : undefined };
        });
      },
      extras(g, t, { place, scale, colors, u }) {
        const s = this.spots(u), beat = floor(t / 1.5), k = (t % 1.5) / 1.5;
        let at;
        if (beat < 5) { const a = s[beat % 3], b = s[(beat + 1) % 3]; at = [a[0] + (b[0] - a[0]) * k, .16 + sin(k * PI) * 1.4, a[1] + (b[1] - a[1]) * k]; }
        else { const a = s[2], q = min(1, (t - 7.5) / 1.4); if (t > 10.5) return; at = [a[0] * (1 - q), .2 + q * 1.6 - max(0, t - 9.3) * 1.4, a[1] + (1.5 - a[1]) * q]; }
        ball(g, place, at, .17, scale, colors.accent);
      } },

    { id: 'tug', name: 'Tug of war', len: 12,
      actors: u => [-1, 1].flatMap(side => [0, 1].map(i => t => {
        const snap = t - 7.5, swing = snap < 0 ? sin(t * 1.6) * .45 : 0;
        const back = snap < 0 ? 0 : min(1, snap / .5) * .7;
        return { x: side * (.75 + i * .65) + swing + side * back, z: 5.5 + i * .15, heading: -side * RIGHT, phase: t * 5 + i, p: min(1, max(0, snap) / .5),
          action: snap < 0 ? 'pull' : snap < .5 ? 'fall' : snap < 3 ? 'sit' : 'laugh',
          dizzy: snap > .5 && snap < 3, say: side < 0 && !i && snap > 3 ? 'ha ha ha' : side > 0 && !i && t > 2 && t < 3.6 ? 'heave!' : undefined };
      })),
      extras(g, t, { colors, poses, place }) {
        if (t >= 7.5 || poses.length < 4) return;
        const ends = poses.map(p => p.world('handL', 'handR')).sort((a, b) => a[0] - b[0]);
        g.beginPath(); ends.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](...place(e)));
        g.strokeStyle = colors.accent; g.lineWidth = 2.5; g.stroke();
      } },

    { id: 'statues', name: 'Statues', len: 15,
      // The one in front looks away from the others: they creep. It looks back: they freeze.
      actors: u => {
        const cycle = 3.2, moving = 1.9;
        const caller = t => ({ x: -u * .72, z: 3.8, p: 0, phase: t * 3, heading: t % cycle < moving ? YOU : AWAY + .5, action: t % cycle < moving ? 'facepalm' : 'idle',
          say: t % cycle < moving ? undefined : t > 12.8 ? 'I saw that!' : 'freeze!' });
        const poses = ['flamingo', 'dab', 'highfive', 'ready'];
        const others = [-.35, .05, .45, .85].map((lane, i) => t => {
          const n = floor(t / cycle), inside = t % cycle, walked = n * moving + min(inside, moving);
          const out = i === 2 && t > 12.6; // one wobbles over at the end
          return { x: lane * u, z: max(4.2, 12.5 - walked * (.8 + i * .07)), heading: YOU, p: out ? min(1, (t - 12.6) / .5) : 0,
            phase: inside < moving ? t * 7 : i, action: out ? 'faceplant' : inside < moving ? 'sneak' : poses[(n + i) % 4] };
        });
        return [caller, ...others];
      } },

    { id: 'conga', name: 'Conga line', len: 12.56,
      actors: u => [0, 1, 2, 3, 4, 5].map(i => t => {
        const path = s => ({ x: sin(s) * u * .85, z: 7 - cos(s) * 3.4 });
        const s = t * .5 - i * .34;
        const a = path(s), b = path(s + .02);
        return { ...a, heading: atan2(b.x - a.x, b.z - a.z), phase: t * 6 - i * .5, p: 0, action: i ? 'conga' : 'dance', say: i === 0 && t % 4 < 1.4 ? 'conga!' : undefined };
      }) }
  ];
};

export default funSkits;
