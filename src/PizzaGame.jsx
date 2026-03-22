import { useState, useRef } from "react";

// ─── SOUND ────────────────────────────────────────────────────────────────────
function useSound() {
  const ctxRef = useRef(null);
  const ac = () => {
    if (!ctxRef.current)
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    return ctxRef.current;
  };
  const tone = (freq, dur = 0.2, type = "sine", vol = 0.3) => {
    try {
      const ctx = ac();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = freq; o.type = type;
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  };
  return {
    knead:  () => tone(100, 0.18, "sine",     0.45),
    sauce:  () => tone(380, 0.10, "sine",     0.25),
    pop:    () => { tone(600, 0.07, "sine", 0.4); setTimeout(() => tone(900, 0.10, "sine", 0.3), 55); },
    sizzle: () => tone(180, 0.35, "sawtooth", 0.07),
    win:    () => [523,659,784,1047].forEach((f,i) => setTimeout(() => tone(f, 0.38, "sine", 0.5), i*175)),
  };
}

// ─── SEEDED PRNG ──────────────────────────────────────────────────────────────
function makeRand(seed) {
  let s = Math.abs(Math.round(seed) % 2147483647) || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// ─── TOP-DOWN PIZZA TOPPING RENDERERS ─────────────────────────────────────────
function renderPizzaTopping(type, uid, size) {
  const rand = makeRand(uid);
  const gid  = `G${type}${uid}`;
  const cx   = size / 2;
  const cy   = size / 2;

  if (type === "pe") {
    const speckles = Array.from({ length: 8 }, () => {
      const a = rand() * Math.PI * 2;
      const d = rand() * cx * 0.72;
      return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: 0.8 + rand() * 1.4 };
    });
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        <defs>
          <radialGradient id={gid} cx="44%" cy="40%" r="56%">
            <stop offset="0%"   stopColor="#D94040"/>
            <stop offset="60%"  stopColor="#9B1C1C"/>
            <stop offset="100%" stopColor="#5C0808"/>
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={cx * 0.88} fill={`url(#${gid})`}/>
        <circle cx={cx} cy={cy} r={cx * 0.88} fill="none" stroke="rgba(30,0,0,0.3)" strokeWidth="1.5"/>
        {speckles.map((sp,i) => (
          <circle key={i} cx={sp.x} cy={sp.y} r={sp.r} fill="rgba(255,215,195,0.70)"/>
        ))}
        <ellipse cx={cx * 0.72} cy={cy * 0.68} rx={cx * 0.28} ry={cy * 0.18}
          fill="rgba(255,160,120,0.18)" transform={`rotate(-20,${cx * 0.72},${cy * 0.68})`}/>
      </svg>
    );
  }

  if (type === "mu") {
    const capRx = cx * 0.87, capRy = cy * 0.83;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        <defs>
          <radialGradient id={gid} cx="42%" cy="36%" r="60%">
            <stop offset="0%"   stopColor="#DDB870"/>
            <stop offset="55%"  stopColor="#A07830"/>
            <stop offset="100%" stopColor="#6B4520"/>
          </radialGradient>
        </defs>
        <ellipse cx={cx} cy={cy} rx={capRx} ry={capRy} fill={`url(#${gid})`}/>
        {Array.from({ length: 9 }, (_,i) => {
          const a = (i / 9) * Math.PI * 2 + rand() * 0.18;
          return (
            <line key={i}
              x1={cx + Math.cos(a)*capRx*0.95} y1={cy + Math.sin(a)*capRy*0.95}
              x2={cx + Math.cos(a)*capRx*0.20} y2={cy + Math.sin(a)*capRy*0.20}
              stroke="rgba(55,28,0,0.28)" strokeWidth="0.9"/>
          );
        })}
        <circle cx={cx} cy={cy} r={cx * 0.17} fill="rgba(70,35,5,0.60)"/>
        <ellipse cx={cx} cy={cy} rx={capRx} ry={capRy} fill="none" stroke="rgba(50,25,0,0.25)" strokeWidth="1"/>
      </svg>
    );
  }

  if (type === "pp") {
    const shades = ["#2ECC40","#27AE35","#1E9628"];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        {[0,1,2].map(i => {
          const angle = rand() * 150 + i * 42;
          const len   = size * (0.44 + rand() * 0.30);
          const w     = size * 0.145;
          const ox    = (rand() - 0.5) * size * 0.26;
          const oy    = (rand() - 0.5) * size * 0.26;
          return (
            <g key={i} transform={`rotate(${angle},${cx+ox},${cy+oy})`}>
              <rect x={cx-len/2+ox} y={cy-w/2+oy} width={len} height={w} rx={w/2} fill={shades[i]}/>
              <rect x={cx-len/2+ox+3} y={cy-w/2+oy+2} width={len-6} height={w*0.28} rx={w*0.14}
                fill="rgba(255,255,255,0.18)"/>
            </g>
          );
        })}
      </svg>
    );
  }

  if (type === "ch") {
    const count = 3 + Math.floor(rand() * 2);
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        {Array.from({ length: count }, (_,i) => {
          const angle = rand() * 180;
          const len   = size * (0.55 + rand() * 0.38);
          const w     = size * (0.09 + rand() * 0.07);
          const ox    = (rand() - 0.5) * size * 0.32;
          const oy    = (rand() - 0.5) * size * 0.32;
          const l     = 88 + rand() * 8;
          const s     = 45 + rand() * 25;
          return (
            <g key={i} transform={`rotate(${angle},${cx+ox},${cy+oy})`}>
              <rect x={cx-len/2+ox} y={cy-w/2+oy} width={len} height={w} rx={w/2}
                fill={`hsl(52,${s}%,${l}%)`} stroke="rgba(190,160,60,0.22)" strokeWidth="0.5"/>
              <rect x={cx-len/2+ox+3} y={cy-w/2+oy+1} width={len-6} height={w*0.30} rx={w*0.15}
                fill="rgba(255,255,255,0.38)"/>
            </g>
          );
        })}
      </svg>
    );
  }

  if (type === "st") {
    const pts = Array.from({ length: 10 }, (_,i) => {
      const a = (i * Math.PI / 5) - Math.PI / 2;
      const r = i % 2 === 0 ? cx * 0.86 : cx * 0.38;
      return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
    }).join(" ");
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        <defs>
          <radialGradient id={gid} cx="44%" cy="38%" r="58%">
            <stop offset="0%"   stopColor="#FFE566"/>
            <stop offset="100%" stopColor="#E0A000"/>
          </radialGradient>
        </defs>
        <polygon points={pts} fill={`url(#${gid})`} stroke="rgba(150,70,0,0.4)" strokeWidth="0.9"/>
        <circle cx={cx} cy={cy} r={cx * 0.18} fill="rgba(255,255,200,0.45)"/>
      </svg>
    );
  }

  if (type === "ol") {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display:"block", overflow:"visible" }}>
        <defs>
          <radialGradient id={gid} cx="40%" cy="36%" r="58%">
            <stop offset="0%"   stopColor="#3D4A30"/>
            <stop offset="100%" stopColor="#141A0C"/>
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={cx * 0.86} fill={`url(#${gid})`}/>
        <circle cx={cx} cy={cy} r={cx * 0.60} fill="#252E1A"/>
        <circle cx={cx} cy={cy} r={cx * 0.38} fill="#8B1A1A"/>
        <circle cx={cx} cy={cy} r={cx * 0.24} fill="#CC2200"/>
        <ellipse cx={cx * 0.74} cy={cy * 0.70} rx={cx * 0.22} ry={cy * 0.14}
          fill="rgba(255,255,255,0.12)" transform={`rotate(-25,${cx * 0.74},${cy * 0.70})`}/>
        <circle cx={cx} cy={cy} r={cx * 0.86} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="1"/>
      </svg>
    );
  }

  return null;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const TOPPINGS = [
  { id: "pe", label: "Pepperoni", sizeFactor: 0.165 },
  { id: "mu", label: "Mushroom",  sizeFactor: 0.175 },
  { id: "pp", label: "Pepper",    sizeFactor: 0.175 },
  { id: "ch", label: "Cheese",    sizeFactor: 0.230 },
  { id: "st", label: "Star",      sizeFactor: 0.165 },
  { id: "ol", label: "Olive",     sizeFactor: 0.135 },
];

const KNEAD_MAX   = 10;
const SAUCE_MAX   = 8;
const TOPPING_MIN = 12;

// (nextSpreadPos removed — toppings now placed at tap position)

// ─── DOUGH BLOB PATH GENERATOR ───────────────────────────────────────────────
// Generates a smooth closed SVG path from N radial points.
// roughness shrinks with progress → shape converges from lumpy to circular.
// Each kneadCount seeds a new PRNG so every tap looks visibly different.
function makeBlobPath(kneadCount) {
  const N  = 18;                              // fixed point count (same # commands every render → CSS can interpolate d)
  const cx = 150, cy = 150;
  const progress  = kneadCount / 10;
  const baseR     = 48 + progress * 72;       // 48px → 120px as it spreads
  const roughness = 46 * Math.pow(1 - progress, 1.4); // 46 → ~0 by tap 10

  const rand = makeRand(kneadCount * 197 + 83);

  // Radial points with seeded jitter
  const pts = Array.from({ length: N }, (_, i) => {
    const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
    const r = baseR + (rand() * 2 - 1) * roughness;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  });

  // Midpoints between consecutive points — the curve passes through these
  const mids = pts.map((p, i) => {
    const q = pts[(i + 1) % N];
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  });

  // Smooth closed path: quadratic beziers through midpoints, pts as control pts
  let d = `M ${mids[0][0].toFixed(2)} ${mids[0][1].toFixed(2)}`;
  for (let i = 0; i < N; i++) {
    const ctrl = pts[(i + 1) % N];
    const end  = mids[(i + 1) % N];
    d += ` Q ${ctrl[0].toFixed(2)},${ctrl[1].toFixed(2)} ${end[0].toFixed(2)},${end[1].toFixed(2)}`;
  }
  return d + ' Z';
}


// ─── SAUCE BLOB PATH GENERATOR ────────────────────────────────────────────────
// Same quadratic-bezier blob logic as dough.
// cx/cy/maxR are in the Pizza's inner-disc coordinate space.
// Tap 1 = small rough splat from center; tap SAUCE_MAX = smooth full circle.
function makeSaucePath(sauceCount, cx, cy, maxR) {
  const N        = 18;
  const progress = sauceCount / SAUCE_MAX;
  const baseR    = maxR * (0.22 + progress * 0.78);          // 22% → 100% of inner radius
  const roughness = maxR * 0.34 * Math.pow(1 - progress, 1.4); // lumpy → smooth

  const rand = makeRand(sauceCount * 313 + 47);

  const pts = Array.from({ length: N }, (_, i) => {
    const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
    const r = baseR + (rand() * 2 - 1) * roughness;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  });

  const mids = pts.map((p, i) => {
    const q = pts[(i + 1) % N];
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  });

  let d = `M ${mids[0][0].toFixed(2)} ${mids[0][1].toFixed(2)}`;
  for (let i = 0; i < N; i++) {
    const ctrl = pts[(i + 1) % N];
    const end  = mids[(i + 1) % N];
    d += ` Q ${ctrl[0].toFixed(2)},${ctrl[1].toFixed(2)} ${end[0].toFixed(2)},${end[1].toFixed(2)}`;
  }
  return d + ' Z';
}

const STEP_INFO = [
  { emoji: "🤲", label: "Knead"    },
  { emoji: "🍅", label: "Sauce"    },
  { emoji: "✨", label: "Toppings" },
  { emoji: "🔥", label: "Bake"     },
  { emoji: "🎉", label: "Enjoy!"   },
];
const STEPS = ["dough","sauce","toppings","bake","done"];

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Nunito:wght@700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  @keyframes bounce      { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
  @keyframes squish { 0%{transform:scale(1)} 40%{transform:scale(1.08,0.92)} 100%{transform:scale(1)} }
  @keyframes popIn       { from{transform:translate(-50%,-50%) scale(0) rotate(-25deg);opacity:0} to{transform:translate(-50%,-50%) scale(1) rotate(0);opacity:1} }
  @keyframes confettiFall{ 0%{transform:translateY(0) rotate(0) scale(1);opacity:1} 80%{opacity:1} 100%{transform:translateY(110vh) rotate(800deg) scale(0.5);opacity:0} }
  @keyframes heatPulse   { 0%,100%{opacity:0.55} 50%{opacity:1} }
  @keyframes tada        { 0%{transform:scale(1) rotate(0)} 20%{transform:scale(1.1) rotate(-4deg)} 40%{transform:scale(1.1) rotate(4deg)} 60%{transform:scale(1.1) rotate(-2deg)} 80%{transform:scale(1.1) rotate(2deg)} 100%{transform:scale(1) rotate(0)} }

  .squish-anim { animation: squish 0.18s ease; }
  .tbtn { transition:transform .12s, box-shadow .12s, border-color .12s; }
  .tbtn:active { transform:scale(0.84) !important; }
  .mbtn { transition:transform .1s; }
  .mbtn:active { transform:scale(0.94) !important; }

  @keyframes flicker {
    0%,100% { transform: scaleY(1)   scaleX(1)   translateY(0); opacity:0.95; }
    25%      { transform: scaleY(1.12) scaleX(0.88) translateY(-3px); opacity:1; }
    50%      { transform: scaleY(0.92) scaleX(1.10) translateY(1px); opacity:0.85; }
    75%      { transform: scaleY(1.08) scaleX(0.94) translateY(-2px); opacity:1; }
  }
  @keyframes smokeRise {
    0%   { transform: translateY(0) scale(1); opacity:0.55; }
    100% { transform: translateY(-38px) scale(2.2); opacity:0; }
  }
  @keyframes pizzaSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes pulseGreen {
    0%,100% { box-shadow: 0 0 0 0 rgba(80,200,80,0.55); }
    50%     { box-shadow: 0 0 0 8px rgba(80,200,80,0); }
  }
\`;`

// ─── MELTED CHEESE LAYER ──────────────────────────────────────────────────────
// Rendered only when baked. Takes all cheese topping positions and produces:
//   - one flowing mozzarella blob that roughly covers where cheese was placed
//   - golden-brown scorch spots scattered across it
// The blob is built with the same quadratic-bezier technique as dough/sauce.
function MeltedCheeseLayer({ cheesePieces, size, crustW }) {
  if (!cheesePieces.length) return null;

  const innerSize = size - 2 * crustW;
  const cx = innerSize / 2;
  const cy = innerSize / 2;

  // Seed from count + positions so same pizza always looks the same
  const seed = cheesePieces.reduce((s,t,i) => s + t.uid * (i+1), cheesePieces.length * 991);
  const rand = makeRand(seed);

  // ── Main melt blob: large, almost-full-disc with gentle undulation ──────────
  // Coverage grows with cheese count, capped at 88% of inner radius
  const coverage  = Math.min(0.55 + cheesePieces.length * 0.04, 0.88);
  const blobR     = cx * coverage;
  const roughness = cx * 0.065;   // very gentle — melted cheese is smooth
  const N = 22;

  const pts = Array.from({ length: N }, (_, i) => {
    const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
    const r = blobR + (rand() * 2 - 1) * roughness;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  });
  const mids = pts.map((p, i) => {
    const q = pts[(i + 1) % N];
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  });
  let blobD = `M ${mids[0][0].toFixed(2)} ${mids[0][1].toFixed(2)}`;
  for (let i = 0; i < N; i++) {
    const ctrl = pts[(i + 1) % N];
    const end  = mids[(i + 1) % N];
    blobD += ` Q ${ctrl[0].toFixed(2)},${ctrl[1].toFixed(2)} ${end[0].toFixed(2)},${end[1].toFixed(2)}`;
  }
  blobD += ' Z';

  // ── Golden-brown scorch spots ─────────────────────────────────────────────
  // 4–6 ellipses, seeded positions, golden→amber gradient
  const spotCount = 4 + Math.floor(rand() * 3);
  const spots = Array.from({ length: spotCount }, () => {
    const a = rand() * Math.PI * 2;
    const d = rand() * blobR * 0.72;
    return {
      x:  cx + Math.cos(a) * d,
      y:  cy + Math.sin(a) * d,
      rx: innerSize * (0.055 + rand() * 0.065),
      ry: innerSize * (0.030 + rand() * 0.045),
      rot: rand() * 360,
      opacity: 0.45 + rand() * 0.35,
    };
  });

  return (
    <svg
      width={innerSize} height={innerSize}
      viewBox={`0 0 ${innerSize} ${innerSize}`}
      style={{ position:"absolute", left:crustW, top:crustW, pointerEvents:"none",
               transition:"opacity 1.4s ease" }}>
      <defs>
        {/* Base mozzarella — warm creamy white with a subtle yellow cast */}
        <radialGradient id="meltBase" cx="42%" cy="36%" r="58%">
          <stop offset="0%"   stopColor="#FFF9E8"/>
          <stop offset="55%"  stopColor="#F2E4B0"/>
          <stop offset="100%" stopColor="#D4C070"/>
        </radialGradient>
        {/* Scorch spots — golden to amber-brown */}
        <radialGradient id="scorchGrad" cx="40%" cy="38%" r="56%">
          <stop offset="0%"   stopColor="rgba(200,130,20,0.90)"/>
          <stop offset="55%"  stopColor="rgba(160,80,10,0.70)"/>
          <stop offset="100%" stopColor="rgba(100,40,5,0.0)"/>
        </radialGradient>
        {/* Specular sheen — keeps the wet-melted look */}
        <radialGradient id="meltSheen" cx="32%" cy="28%" r="42%">
          <stop offset="0%"   stopColor="rgba(255,255,240,0.50)"/>
          <stop offset="100%" stopColor="rgba(255,255,240,0.0)"/>
        </radialGradient>
        <filter id="cheeseBlur">
          <feGaussianBlur stdDeviation="1.2"/>
        </filter>
      </defs>

      {/* Base cheese layer */}
      <path d={blobD} fill="url(#meltBase)"
        style={{ filter:"drop-shadow(0 2px 4px rgba(0,0,0,0.28))" }}/>

      {/* Scorch / golden-brown spots */}
      {spots.map((sp, i) => (
        <ellipse key={i}
          cx={sp.x} cy={sp.y} rx={sp.rx} ry={sp.ry}
          fill="url(#scorchGrad)"
          opacity={sp.opacity}
          transform={`rotate(${sp.rot},${sp.x},${sp.y})`}
          filter="url(#cheeseBlur)"
        />
      ))}

      {/* Surface sheen — melted cheese gloss */}
      <path d={blobD} fill="url(#meltSheen)"/>

      {/* Edge shadow — slight darkening at blob boundary */}
      <path d={blobD} fill="none"
        stroke="rgba(160,120,30,0.30)" strokeWidth="2.5"/>
    </svg>
  );
}

// ─── PIZZA COMPONENT ──────────────────────────────────────────────────────────
function Pizza({ size=280, sauceCount=0, toppings=[], bakeGlow=0, onClick, cursor="default" }) {
  const baked  = bakeGlow > 0.6;
  const crustW = Math.round(size * 0.082);

  // Topping filter: raw = grounding shadow only.
  // Baked = shadow + sepia warmth + slight darken + desaturate (looks cooked).
  const toppingFilter = baked
    ? "drop-shadow(0px 2px 3px rgba(0,0,0,0.55)) sepia(0.18) brightness(0.92) saturate(0.90)"
    : "drop-shadow(0px 2px 2.5px rgba(0,0,0,0.50))";

  return (
    <div onClick={onClick} style={{
      position:"relative", width:size, height:size,
      cursor, flexShrink:0,
      borderRadius:"50%", overflow:"hidden",
    }}>
      {/* ── Crust: raw = pale gold, baked = deep toasted brown ── */}
      <div style={{
        position:"absolute", inset:0,
        background: baked
          ? "radial-gradient(circle at 36% 30%, #EAC96A 0%, #B87828 52%, #7A4A18 100%)"
          : "radial-gradient(circle at 36% 30%, #FAF0D8 0%, #D8A84A 55%, #9A6018 100%)",
        boxShadow:"0 10px 36px rgba(0,0,0,0.22)",
        transition:"background 1.8s ease",
      }}/>

      {/* ── Sauce: organic blob that grows & smooths each tap ── */}
      {sauceCount > 0 && (() => {
        const innerSize = size - 2 * crustW;
        const scx = innerSize / 2;
        const scy = innerSize / 2;
        const maxR = scx * 0.97;
        // At full coverage use SAUCE_MAX so the blob is always a near-circle
        const path = makeSaucePath(Math.min(sauceCount, SAUCE_MAX), scx, scy, maxR);
        const baseColor  = baked ? "#A02010" : "#D83B2A";
        const midColor   = baked ? "#701408" : "#9A1A0A";
        const darkColor  = baked ? "#420C06" : "#5C0A04";
        const sheenColor = baked ? "rgba(180,60,20,0.25)" : "rgba(255,110,70,0.28)";
        return (
          <svg
            width={innerSize} height={innerSize}
            viewBox={`0 0 ${innerSize} ${innerSize}`}
            style={{ position:"absolute", left:crustW, top:crustW, overflow:"visible" }}>
            <defs>
              <radialGradient id="sauceGrad" cx="40%" cy="35%" r="60%">
                <stop offset="0%"   stopColor={baseColor}/>
                <stop offset="58%"  stopColor={midColor}/>
                <stop offset="100%" stopColor={darkColor}/>
              </radialGradient>
              <radialGradient id="sauceSheen" cx="36%" cy="30%" r="44%">
                <stop offset="0%"   stopColor={sheenColor}/>
                <stop offset="100%" stopColor="rgba(255,110,70,0)"/>
              </radialGradient>
            </defs>
            {/* Base sauce blob */}
            <path d={path} fill="url(#sauceGrad)"
              style={{ transition:"d 0.38s cubic-bezier(0.25,0.8,0.25,1)" }}/>
            {/* Specular sheen — top-left highlight simulates wet sauce surface */}
            <path d={path} fill="url(#sauceSheen)"
              style={{ transition:"d 0.38s cubic-bezier(0.25,0.8,0.25,1)" }}/>
            {/* Inset shadow ring — makes sauce look recessed inside crust */}
            <path d={path} fill="none"
              stroke="rgba(0,0,0,0.22)" strokeWidth="3"
              style={{ transition:"d 0.38s cubic-bezier(0.25,0.8,0.25,1)" }}/>
          </svg>
        );
      })()}

      {/* ── Toppings: cheese handled separately when baked ── */}
      {(() => {
        const cheesePieces  = toppings.filter(t => t.type === "ch");
        const otherToppings = baked
          ? toppings.filter(t => t.type !== "ch")
          : toppings;

        return (
          <>
            {/* Raw cheese strips — shown before baking, underneath other toppings */}
            {!baked && cheesePieces.map(t => {
              const tSize = Math.round(size * 0.230);
              return (
                <div key={t.uid} style={{
                  position:"absolute",
                  left:`${t.x}%`, top:`${t.y}%`,
                  transform:"translate(-50%,-50%)",
                  animation:"popIn 0.26s cubic-bezier(0.34,1.56,0.64,1) forwards",
                  pointerEvents:"none",
                  filter: toppingFilter,
                  transition:"filter 1.6s ease",
                }}>
                  {renderPizzaTopping("ch", t.uid, tSize)}
                </div>
              );
            })}

            {/* Melted cheese layer — renders before other toppings so they sit on top */}
            {baked && cheesePieces.length > 0 && (
              <MeltedCheeseLayer
                cheesePieces={cheesePieces}
                size={size}
                crustW={crustW}
              />
            )}

            {/* All non-cheese toppings — always rendered last, always on top */}
            {otherToppings.map(t => {
              const def   = TOPPINGS.find(d => d.id === t.type) || TOPPINGS[0];
              const tSize = Math.round(size * def.sizeFactor);
              return (
                <div key={t.uid} style={{
                  position:"absolute",
                  left:`${t.x}%`, top:`${t.y}%`,
                  transform:"translate(-50%,-50%)",
                  animation:"popIn 0.26s cubic-bezier(0.34,1.56,0.64,1) forwards",
                  pointerEvents:"none",
                  filter: toppingFilter,
                  transition:"filter 1.6s ease",
                }}>
                  {renderPizzaTopping(t.type, t.uid, tSize)}
                </div>
              );
            })}
          </>
        );
      })()}

      {/* ── Bake overlay:
            DURING bake  → pulsing orange heat glow
            AFTER bake   → static dark-amber char vignette, no animation ── */}
      {bakeGlow > 0 && !baked && (
        <div style={{
          position:"absolute", inset:0, pointerEvents:"none",
          background:`radial-gradient(circle, rgba(255,130,20,${Math.min(bakeGlow*0.55,0.50)}), transparent 72%)`,
          animation:"heatPulse 0.9s ease-in-out infinite",
        }}/>
      )}
      {baked && (
        <div style={{
          position:"absolute", inset:0, pointerEvents:"none",
          // Char vignette: dark at edges (like a real oven-baked pizza),
          // warm amber tint across the whole surface
          background:[
            "radial-gradient(circle at 50% 50%, rgba(200,120,20,0.06) 0%, rgba(80,30,0,0.20) 100%)",
            "radial-gradient(circle at 30% 25%, rgba(255,200,80,0.08) 0%, transparent 55%)",
          ].join(", "),
        }}/>
      )}
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ value, max, gradient }) {
  return (
    <div style={{ width:270, height:18, background:"#C8D8EA", borderRadius:10,
      overflow:"hidden", boxShadow:"inset 0 2px 5px rgba(0,0,0,0.09)" }}>
      <div style={{ height:"100%", width:`${(value/max)*100}%`, background:gradient,
        borderRadius:10, transition:"width 0.22s cubic-bezier(0.4,0,0.2,1)" }}/>
    </div>
  );
}

// ─── TOPPING SELECTOR BUTTON ──────────────────────────────────────────────────
function ToppingBtn({ topping, selected, onSelect }) {
  const PREVIEW_SIZE = 36;
  const PREVIEW_UID  = topping.id.charCodeAt(0) * 1000 + topping.id.charCodeAt(1);
  return (
    <button className="tbtn" onClick={onSelect} style={{
      display:"flex", flexDirection:"column", alignItems:"center", gap:5,
      background:"none", border:"none", padding:"2px 0", cursor:"pointer",
    }}>
      <div style={{
        width:58, height:58, borderRadius:18,
        border: selected ? "3px solid #1A6FA8" : "3px solid transparent",
        background: selected ? "#E8F2FB" : "#EDF2F8",
        boxShadow: selected ? "0 5px 18px rgba(26,111,168,0.38)" : "0 2px 7px rgba(0,0,0,0.07)",
        transform: selected ? "scale(1.12)" : "scale(1)",
        transition:"transform 0.12s, box-shadow 0.12s, border-color 0.12s",
        position:"relative", overflow:"hidden",
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        {/* Sauce swatch context */}
        <div style={{
          position:"absolute", inset:0, borderRadius:15,
          background:"radial-gradient(circle at 40% 35%, #D93B2A, #7A1008)",
          opacity:0.80,
        }}/>
        <div style={{ position:"relative", zIndex:1 }}>
          {renderPizzaTopping(topping.id, PREVIEW_UID, PREVIEW_SIZE)}
        </div>
      </div>
      <span style={{
        fontSize:10, fontFamily:"'Nunito',sans-serif", fontWeight:800,
        color: selected ? "#1A5F96" : "#5A7A96",
      }}>{topping.label}</span>
    </button>
  );
}

// ─── MAIN GAME ────────────────────────────────────────────────────────────────
export default function PizzaGame() {
  const [step,         setStep]         = useState("dough");
  const [kneadCount,   setKneadCount]   = useState(0);
  const [squishing,    setSquishing]    = useState(false);
  const [sauceCount,   setSauceCount]   = useState(0);
  const [toppings,     setToppings]     = useState([]);
  const [selectedT,    setSelectedT]    = useState(null);
  const [bakeProgress, setBakeProgress] = useState(0);
  const [isBaking,     setIsBaking]     = useState(false);
  const [pizzaAngle,   setPizzaAngle]   = useState(0);
  const [bakeResult,   setBakeResult]   = useState(null); // 'perfect'|'burned'|'undercooked'
  const [confetti,     setConfetti]     = useState([]);
  const bakeTimerRef = useRef(null);
  const sound   = useSound();
  const stepIdx = STEPS.indexOf(step);

  const handleKnead = () => {
    sound.knead();
    // Squish: remove class, force reflow via state toggle, re-add
    setSquishing(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setSquishing(true)));
    setKneadCount(c => { const n=c+1; if(n>=KNEAD_MAX) setTimeout(()=>setStep("sauce"),450); return Math.min(n,KNEAD_MAX); });
  };

  const handleSauceClick = () => {
    sound.sauce();
    setSauceCount(c => { const n=c+1; if(n>=SAUCE_MAX) setTimeout(()=>setStep("toppings"),400); return Math.min(n,SAUCE_MAX); });
  };

  const handlePizzaClick = (e) => {
    if (!selectedT) return;
    const rect = e.currentTarget.getBoundingClientRect();
    // Use changedTouches for touch events, fall back to mouse
    const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width)  * 100;
    const y = ((clientY - rect.top)  / rect.height) * 100;
    // Clip: reject taps outside the pizza circle (stays inside crust)
    const dx = x - 50, dy = y - 50;
    if (dx * dx + dy * dy > 40 * 40) return;
    sound.pop();
    setToppings(prev => [
      ...prev,
      { uid: Date.now() + prev.length, type: selectedT.id, x, y },
    ]);
  };

  // BAKE_PERFECT: 58–78 — 20-point sweet spot
  const BAKE_PERFECT_START = 58;
  const BAKE_PERFECT_END   = 78;

  const finishBake = (result) => {
    if (bakeTimerRef.current) clearInterval(bakeTimerRef.current);
    setBakeResult(result);
    setTimeout(() => {
      setStep("done");
      if (result === "perfect") {
        setConfetti(Array.from({ length: 42 }, (_,i) => ({
          id:i, x:Math.random()*100, delay:Math.random()*0.7,
          size:8+Math.random()*12, round:Math.random()>0.5,
          color:["#E8473F","#F5A623","#5CB85C","#3498DB","#FF69B4","#F1C40F","#9B59B6"][i%7],
        })));
        sound.win();
      }
    }, 600);
  };

  const handleStartBake = () => {
    if (isBaking) return;
    setIsBaking(true);
    setBakeProgress(0);
    setPizzaAngle(0);
    let prog = 0;
    bakeTimerRef.current = setInterval(() => {
      prog += 1.2;
      setBakeProgress(Math.min(prog, 100));
      // Pizza drifts slowly — player taps to counteract
      setPizzaAngle(a => a + 0.4);
      if (prog % 18 === 0) sound.sizzle();
      if (prog >= 100) finishBake("burned");
    }, 60);
  };

  // Player taps to rotate pizza away from flames
  const handleRotatePizza = () => {
    if (!isBaking) return;
    setPizzaAngle(a => a - 22);
    sound.pop();
  };

  // Player decides it's done — evaluate result
  const handleTakeOut = () => {
    if (!isBaking) return;
    const prog = bakeProgress;
    if (prog < BAKE_PERFECT_START) finishBake("undercooked");
    else if (prog <= BAKE_PERFECT_END) finishBake("perfect");
    else finishBake("burned");
  };

  const reset = () => {
    setStep("dough"); setKneadCount(0); setSquishing(false);
    setSauceCount(0); setToppings([]); setSelectedT(null);
    setBakeProgress(0); setIsBaking(false); setPizzaAngle(0); setBakeResult(null); setConfetti([]);
  };

  const bp = {
    sauceCount: ["sauce","toppings","bake","done"].includes(step) ? sauceCount : 0,
    toppings:  ["toppings","bake","done"].includes(step) ? toppings : [],
    bakeGlow:  step==="bake" ? bakeProgress/100
              : step==="done" && bakeResult !== "undercooked" ? 1 : 0,
  };

  return (
    <>
      <style>{CSS}</style>
      <div style={{
        minHeight:"100dvh",
        background:"linear-gradient(175deg,#EEF4FB 0%,#DDE8F4 60%,#CDD9EC 100%)",
        fontFamily:"'Pacifico',cursive",
        display:"flex", flexDirection:"column", alignItems:"center",
        overflowX:"hidden", position:"relative",
        paddingTop:"env(safe-area-inset-top)",
        paddingBottom:"env(safe-area-inset-bottom)",
        paddingLeft:"env(safe-area-inset-left)",
        paddingRight:"env(safe-area-inset-right)",
      }}>
        {confetti.map(c => (
          <div key={c.id} style={{
            position:"fixed", left:`${c.x}%`, top:-20,
            width:c.size, height:c.size, background:c.color,
            borderRadius:c.round?"50%":"3px",
            animation:`confettiFall ${1.5+c.delay*0.8}s ${c.delay}s ease-in both`,
            zIndex:999, pointerEvents:"none",
          }}/>
        ))}

        <div style={{ padding:"6px 20px 2px", textAlign:"center" }}>
          <h1 style={{ fontSize:34,color:"#1A5F96",textShadow:"2px 5px 0 rgba(26,95,150,0.18)",display:"inline-block",animation:"bounce 2.8s ease-in-out infinite",fontFamily:"'Pacifico',cursive",margin:0 }}>
            🍕 Pizza Sofia!
          </h1>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:8, paddingBottom:10 }}>
          <div style={{
            width:46, height:46, borderRadius:"50%",
            background:"#1A6FA8",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:22, color:"#FFF",
            boxShadow:"0 0 0 5px rgba(26,111,168,0.28)",
          }}>
            {STEP_INFO[stepIdx]?.emoji}
          </div>
          <span style={{
            fontSize:16, fontFamily:"'Nunito',sans-serif", fontWeight:800,
            color:"#2B5899", letterSpacing:0.5,
          }}>
            {STEP_INFO[stepIdx]?.label} — Step {stepIdx+1}/{STEPS.length}
          </span>
        </div>

        {step==="dough" && (() => {
          const done         = kneadCount >= KNEAD_MAX;
          const blobPath     = makeBlobPath(kneadCount);
          return (
            <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:20,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
              <p style={{ fontSize:20, color: done ? "#1A6FA8" : "#2C4A6E", fontFamily:"'Nunito',sans-serif", fontWeight:800, textAlign:"center", transition:"color 0.4s" }}>
                {done ? "Dough is ready! ✨" : `Tap the dough to knead it! (${kneadCount}/${KNEAD_MAX})`}
              </p>

              <svg viewBox="0 0 300 300" width="300" height="300"
                onClick={handleKnead}
                className={squishing ? "squish-anim" : ""}
                style={{ cursor:"pointer", WebkitTapHighlightColor:"transparent", userSelect:"none", display:"block", transformOrigin:"150px 150px" }}>
                <defs>
                  <radialGradient id="doughGradient" cx="40%" cy="30%" r="60%" fx="35%" fy="30%">
                    <stop offset="0%"   stopColor="#FFF5E0"/>
                    <stop offset="65%"  stopColor="#E8C896"/>
                    <stop offset="100%" stopColor="#CFA070"/>
                  </radialGradient>
                  {/* Extra gradient for surface texture variation */}
                  <radialGradient id="doughTexture" cx="60%" cy="65%" r="45%">
                    <stop offset="0%"   stopColor="rgba(210,160,90,0.30)"/>
                    <stop offset="100%" stopColor="rgba(210,160,90,0)"/>
                  </radialGradient>
                  <filter id="doughShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="10" stdDeviation="13"
                      floodColor="#C8A882" floodOpacity="0.50"/>
                  </filter>
                </defs>

                {/* Main dough blob — path morphs each tap, CSS interpolates d attribute */}
                <path
                  d={blobPath}
                  fill="url(#doughGradient)"
                  filter="url(#doughShadow)"
                  style={{ transition:"d 0.35s cubic-bezier(0.25,0.8,0.25,1)" }}
                />
                {/* Secondary texture layer — gives depth/unevenness to the surface */}
                <path
                  d={blobPath}
                  fill="url(#doughTexture)"
                  style={{ transition:"d 0.35s cubic-bezier(0.25,0.8,0.25,1)" }}
                />

                {/* Flour dusting dots — visible on early lumpy taps, fade as dough smooths */}
                {kneadCount < 7 && [
                  [138,143],[162,158],[147,168],[155,140],[170,148]
                ].map(([x,y],i) => (
                  <circle key={i} cx={x} cy={y} r={2.5}
                    fill="rgba(255,248,235,0.65)"
                    style={{ opacity: Math.max(0,(6-kneadCount)/6) }}/>
                ))}


              </svg>

              <ProgressBar value={kneadCount} max={KNEAD_MAX} gradient="linear-gradient(90deg,#1A6FA8,#5AB4E8)"/>
            </div>
          );
        })()}

        {step==="sauce" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:26,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
            <p style={{ fontSize:20,color:"#2C4A6E",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center" }}>
              Tap the pizza to spread sauce! 🍅 ({sauceCount}/{SAUCE_MAX})
            </p>
            <Pizza {...bp} size={275} onClick={handleSauceClick} cursor="pointer"/>
            <ProgressBar value={sauceCount} max={SAUCE_MAX} gradient="linear-gradient(90deg,#C4622D,#8E3A18)"/>
          </div>
        )}

        {step==="toppings" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:14,flex:1,padding:"0 16px 24px" }}>
            <p style={{ fontSize:18,color:"#2C4A6E",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center",minHeight:28 }}>
              {!selectedT
                ? "Pick an ingredient, then tap the pizza!"
                : toppings.length >= TOPPING_MIN
                  ? `Keep spreading ${selectedT.label.toLowerCase()} or bake! 🔥`
                  : `Tap the pizza to spread ${selectedT.label.toLowerCase()}! (${toppings.length}/${TOPPING_MIN})`}
            </p>
            <Pizza {...bp} size={248} onClick={handlePizzaClick} cursor={selectedT?"pointer":"default"}/>
            <div style={{
              background:"#F4F8FF", borderRadius:26, padding:"12px 16px",
              display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center",
              maxWidth:370,
              boxShadow:"0 4px 24px rgba(26,95,150,0.10)", border:"2px solid rgba(26,111,168,0.14)",
            }}>
              {TOPPINGS.map(t => (
                <ToppingBtn key={t.id} topping={t} selected={selectedT?.id===t.id}
                  onSelect={() => { const now=selectedT?.id===t.id; setSelectedT(now?null:t); if(!now) sound.pop(); }}/>
              ))}
            </div>
            {toppings.length >= TOPPING_MIN && (
              <button className="mbtn" onClick={()=>setStep("bake")} style={{
                padding:"15px 44px",fontSize:24,fontFamily:"'Pacifico',cursive",
                background:"linear-gradient(135deg,#1A6FA8,#2B5899)",
                color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
                boxShadow:"0 7px 22px rgba(26,111,168,0.45)",
                animation:"bounce 1.7s ease-in-out infinite",marginTop:4,
              }}>Bake it! 🔥</button>
            )}
          </div>
        )}

        {step==="bake" && (() => {
          const inPerfect = bakeProgress >= 58 && bakeProgress <= 78;
          const overcooked = bakeProgress > 78;
          return (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:16,flex:1,justifyContent:"center",padding:"0 20px 40px" }}>
            {!isBaking ? (
              <>
                <p style={{ fontSize:20,color:"#2C4A6E",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center" }}>
                  Your pizza looks amazing! Ready to bake? 🍕
                </p>
                <Pizza {...bp} size={240}/>
                <button className="mbtn" onClick={handleStartBake} style={{
                  padding:"17px 46px",fontSize:24,fontFamily:"'Pacifico',cursive",
                  background:"linear-gradient(135deg,#C4622D,#8E3A18)",
                  color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
                  boxShadow:"0 8px 26px rgba(196,98,45,0.42)",
                  animation:"bounce 1.7s ease-in-out infinite",
                }}>Put in Oven! 🔥</button>
              </>
            ) : (
              <>
                {/* Instruction */}
                <p style={{ fontSize:17,color:"#2C4A6E",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center",minHeight:24 }}>
                  {inPerfect ? "✨ Perfect! Take it out now!" : overcooked ? "🔥 It's burning! Take it out!" : "👆 Tap the pizza to rotate away from flames!"}
                </p>

                {/* ── Oven ── */}
                <div style={{
                  width:300,height:220,
                  background:"linear-gradient(180deg,#3A3A3A,#1E1E1E)",
                  borderRadius:24,position:"relative",overflow:"hidden",
                  boxShadow:"0 12px 44px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                }}>
                  {/* Oven heat glow */}
                  <div style={{
                    position:"absolute",inset:0,
                    background:`radial-gradient(circle, rgba(255,100,10,${0.15+bakeProgress/200}) 0%, transparent 70%)`,
                    animation:"heatPulse 1.1s ease-in-out infinite",
                  }}/>

                  {/* ── Flame jets — fixed in oven space ── */}
                  {[{left:"18%",bottom:"12%"},{right:"16%",top:"14%"}].map((pos,i) => (
                    <div key={i} style={{ position:"absolute", ...pos, display:"flex",flexDirection:"column",alignItems:"center",gap:1,zIndex:3 }}>
                      {/* smoke */}
                      <div style={{ width:6,height:6,borderRadius:"50%",background:"rgba(180,180,180,0.55)",
                        animation:"smokeRise 1.4s ease-out infinite",animationDelay:`${i*0.7}s` }}/>
                      {/* inner flame */}
                      <svg width={22} height={32} viewBox="0 0 22 32" style={{ animation:`flicker ${0.55+i*0.12}s ease-in-out infinite`,transformOrigin:"bottom center" }}>
                        <ellipse cx="11" cy="26" rx="7" ry="6" fill="#1A6FA8" opacity="0.95"/>
                        <path d="M11 2 C14 10,20 14,16 22 C14 27,8 27,6 22 C2 14,8 10,11 2Z" fill="#FF9500"/>
                        <path d="M11 8 C13 14,17 17,14 22 C13 25,9 25,8 22 C5 17,9 14,11 8Z" fill="#FFD000"/>
                        <ellipse cx="11" cy="20" rx="3" ry="4" fill="#FFF4A0" opacity="0.7"/>
                      </svg>
                    </div>
                  ))}

                  {/* ── Pizza — rotates as player taps ── */}
                  <div
                    onClick={handleRotatePizza}
                    style={{
                      position:"relative",zIndex:2,
                      cursor:"pointer",
                      transform:`scale(${0.62+bakeProgress*0.0016}) rotate(${pizzaAngle}deg)`,
                      transition:"transform 0.35s cubic-bezier(0.34,1.3,0.64,1)",
                      WebkitTapHighlightColor:"transparent",
                    }}>
                    <Pizza {...bp} size={158} bakeGlow={Math.min(bakeProgress/85,1)}/>
                  </div>

                  {/* Oven rack lines */}
                  {[40,65].map(y=>(<div key={y} style={{ position:"absolute",left:14,right:14,top:`${y}%`,height:2,background:"rgba(255,255,255,0.06)",zIndex:1 }}/>))}
                  {/* Door frame */}
                  <div style={{ position:"absolute",inset:8,border:"2px solid rgba(255,255,255,0.06)",borderRadius:18,pointerEvents:"none",zIndex:4 }}/>
                  {/* Knobs */}
                  {[-32,32].map(o=>(<div key={o} style={{ position:"absolute",bottom:12,left:`calc(50% + ${o}px)`,transform:"translateX(-50%)",width:16,height:16,borderRadius:"50%",background:"radial-gradient(circle,#999,#444)",boxShadow:"0 2px 4px rgba(0,0,0,0.5)",zIndex:4 }}/>))}
                </div>

                {/* ── Doneness meter ── */}
                <div style={{ width:280,position:"relative" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
                    <span style={{ fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:800,color:"#6A88A8" }}>Raw</span>
                    <span style={{ fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:800,color:"#5CB85C" }}>✨ Perfect</span>
                    <span style={{ fontSize:11,fontFamily:"'Nunito',sans-serif",fontWeight:800,color:"#E8473F" }}>Burned</span>
                  </div>
                  {/* Track */}
                  <div style={{ height:20,borderRadius:10,overflow:"hidden",position:"relative",
                    background:"linear-gradient(90deg, #E0C89A 0%, #E0C89A 57%, #5CB85C 58%, #5CB85C 79%, #E8473F 80%)",
                    boxShadow:"inset 0 2px 5px rgba(0,0,0,0.18)",
                  }}>
                    {/* Needle */}
                    <div style={{
                      position:"absolute", top:0, bottom:0,
                      left:`${bakeProgress}%`,
                      width:4, background:"#FFF",
                      borderRadius:2,
                      boxShadow:"0 0 6px rgba(0,0,0,0.5)",
                      transform:"translateX(-50%)",
                      transition:"left 0.25s linear",
                    }}/>
                  </div>
                </div>

                {/* ── Take Out button — always visible, color shifts with zone ── */}
                <button className="mbtn" onClick={handleTakeOut} style={{
                  padding:"14px 38px",fontSize:22,fontFamily:"'Pacifico',cursive",
                  background: inPerfect
                    ? "linear-gradient(135deg,#5CB85C,#27AE60)"
                    : overcooked
                      ? "linear-gradient(135deg,#E8473F,#9B1C1C)"
                      : "linear-gradient(135deg,#6A90B8,#4A6A8A)",
                  color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
                  boxShadow: inPerfect ? "0 0 0 0 rgba(80,200,80,0.55)" : "0 6px 18px rgba(0,0,0,0.22)",
                  animation: inPerfect ? "pulseGreen 0.9s ease-in-out infinite, bounce 1.4s ease-in-out infinite" : "none",
                  transition:"background 0.4s",
                }}>
                  {inPerfect ? "🍕 Take Out!" : overcooked ? "🔥 Save it!" : "🧤 Take Out"}
                </button>
              </>
            )}
          </div>
          );
        })()}

        {step==="done" && (() => {
          const RESULTS = {
            perfect:     { emoji:"🎉", title:"Pizza's Ready!",    sub:"Perfect bake! You nailed it! 🏆😋",    btnColor:"linear-gradient(135deg,#5CB85C,#27AE60)", btnShadow:"rgba(39,174,96,0.45)" },
            burned:      { emoji:"🔥", title:"A little crispy…",  sub:"It's still yummy! Burned counts! 😅🍕",  btnColor:"linear-gradient(135deg,#E8473F,#B03025)", btnShadow:"rgba(232,71,63,0.40)" },
            undercooked: { emoji:"😬", title:"Still doughy!",     sub:"Next time wait for the green zone! 🤞",  btnColor:"linear-gradient(135deg,#F5A623,#E8473F)", btnShadow:"rgba(245,166,35,0.40)" },
          };
          const r = RESULTS[bakeResult] || RESULTS.perfect;
          return (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:20,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
            <h2 style={{ fontSize:38,color:"#1A5F96",textAlign:"center",textShadow:"2px 4px 0 rgba(26,95,150,0.18)",animation:"tada 0.9s ease-in-out, bounce 2.2s 0.9s ease-in-out infinite" }}>
              {r.emoji} {r.title}
            </h2>
            <p style={{ fontFamily:"'Nunito',sans-serif",fontSize:19,color:"#2C4A6E",fontWeight:800,textAlign:"center" }}>
              {r.sub}
            </p>
            <div style={{ animation:"bounce 3s ease-in-out infinite" }}>
              <Pizza {...bp} size={272}/>
            </div>
            <button className="mbtn" onClick={reset} style={{
              padding:"17px 46px",fontSize:22,fontFamily:"'Pacifico',cursive",
              background:r.btnColor, color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
              boxShadow:`0 8px 26px ${r.btnShadow}`,
              animation:"bounce 1.7s 0.3s ease-in-out infinite",marginTop:6,
            }}>Try Again! 🍕</button>
          </div>
          );
        })()}
      </div>
    </>
  );
}
