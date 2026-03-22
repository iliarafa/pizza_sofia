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

// ─── SPREAD PLACEMENT ─────────────────────────────────────────────────────────
function nextSpreadPos(existingToppings) {
  const rings  = [0.22, 0.44, 0.65, 0.82];
  const slices = [8, 10, 12, 8];
  const cx = 50, cy = 50, maxR = 41;
  const candidates = [];
  rings.forEach((r, ri) => {
    const n = slices[ri];
    for (let s = 0; s < n; s++) {
      const angle  = ((s / n) + ri * 0.13) * Math.PI * 2;
      const jitter = (Math.random() - 0.5) * 0.08;
      const dist   = (r + jitter) * maxR;
      candidates.push({ x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) });
    }
  });
  if (existingToppings.length === 0)
    return candidates[Math.floor(Math.random() * candidates.length)];
  let best = null, bestDist = -1;
  for (const c of candidates) {
    const minD = Math.min(...existingToppings.map(t => Math.hypot(t.x - c.x, t.y - c.y)));
    if (minD > bestDist) { bestDist = minD; best = c; }
  }
  return best;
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
  @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@700;800&display=swap');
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
`;

// ─── PIZZA COMPONENT ──────────────────────────────────────────────────────────
function Pizza({ size=280, sauceFill=0, toppings=[], bakeGlow=0, onClick, cursor="default" }) {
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

      {/* ── Sauce: cooked down = darker, more caramelised ── */}
      {sauceFill > 0 && (
        <div style={{
          position:"absolute", inset:crustW, borderRadius:"50%",
          background: baked
            ? [
                "radial-gradient(circle at 36% 30%, rgba(180,60,20,0.30) 0%, transparent 44%)",
                "radial-gradient(circle at 50% 50%, #B02A14 0%, #7A1A08 62%, #4A0E06 100%)",
              ].join(", ")
            : [
                "radial-gradient(circle at 36% 30%, rgba(255,110,70,0.26) 0%, transparent 46%)",
                "radial-gradient(circle at 50% 50%, #D83B2A 0%, #9A1A0A 62%, #5C0A04 100%)",
              ].join(", "),
          opacity:Math.min(sauceFill,1),
          transition:"background 1.8s ease",
          boxShadow:"inset 0 4px 14px rgba(0,0,0,0.38)",
        }}/>
      )}

      {/* ── Toppings: filter shifts to cooked tone when baked ── */}
      {toppings.map(t => {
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
    <div style={{ width:270, height:18, background:"#E8DAC8", borderRadius:10,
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
        border: selected ? "3px solid #F0B429" : "3px solid transparent",
        background: selected ? "#FFFBEA" : "#F5EDE2",
        boxShadow: selected ? "0 5px 18px rgba(240,180,41,0.48)" : "0 2px 7px rgba(0,0,0,0.08)",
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
        color: selected ? "#B8860B" : "#8B6914",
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
  const [confetti,     setConfetti]     = useState([]);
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

  const handlePizzaClick = () => {
    if (!selectedT) return;
    sound.pop();
    setToppings(prev => {
      const pos = nextSpreadPos(prev);
      return [...prev, { uid: Date.now() + prev.length, type: selectedT.id, x: pos.x, y: pos.y }];
    });
  };

  const handleStartBake = () => {
    if (isBaking) return;
    setIsBaking(true);
    let prog = 0;
    const iv = setInterval(() => {
      prog += 2; setBakeProgress(prog);
      if (prog % 20 === 0) sound.sizzle();
      if (prog >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          setStep("done");
          setConfetti(Array.from({ length: 38 }, (_,i) => ({
            id:i, x:Math.random()*100, delay:Math.random()*0.7,
            size:8+Math.random()*10, round:Math.random()>0.5,
            color:["#E8473F","#F5A623","#5CB85C","#3498DB","#FF69B4","#F1C40F","#9B59B6"][i%7],
          })));
          sound.win();
        }, 300);
      }
    }, 60);
  };

  const reset = () => {
    setStep("dough"); setKneadCount(0); setSquishing(false);
    setSauceCount(0); setToppings([]); setSelectedT(null);
    setBakeProgress(0); setIsBaking(false); setConfetti([]);
  };

  const bp = {
    sauceFill: ["sauce","toppings","bake","done"].includes(step) ? sauceCount/SAUCE_MAX : 0,
    toppings:  ["toppings","bake","done"].includes(step) ? toppings : [],
    bakeGlow:  step==="bake" ? bakeProgress/100 : step==="done" ? 1 : 0,
  };

  return (
    <>
      <style>{CSS}</style>
      <div style={{
        minHeight:"100dvh",
        background:"linear-gradient(160deg,#FFF8EE 0%,#FFF2E4 100%)",
        fontFamily:"'Fredoka One',cursive",
        display:"flex", flexDirection:"column", alignItems:"center",
        overflowX:"hidden", position:"relative",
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

        <div style={{ padding:"26px 20px 10px", textAlign:"center" }}>
          <h1 style={{ fontSize:40,color:"#E8473F",textShadow:"2px 4px 0 rgba(232,71,63,0.18)",display:"inline-block",animation:"bounce 2.8s ease-in-out infinite" }}>
            🍕 Pizza Chef!
          </h1>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:4, paddingBottom:22 }}>
          {STEP_INFO.map((info,i) => {
            const done=i<stepIdx, active=i===stepIdx;
            return (
              <div key={i} style={{ display:"flex", alignItems:"center" }}>
                <div style={{
                  width:42, height:42, borderRadius:"50%",
                  background:done?"#E8473F":active?"#F5A623":"#E0D4C4",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:done?17:20, color:done||active?"#FFF":"#B0A090",
                  fontFamily:done?"'Nunito',sans-serif":undefined, fontWeight:800,
                  boxShadow:active?"0 0 0 5px rgba(245,166,35,0.30)":"none",
                  transition:"all 0.4s cubic-bezier(0.34,1.56,0.64,1)",
                }}>
                  {done?"✓":info.emoji}
                </div>
                {i<STEP_INFO.length-1 && (
                  <div style={{ width:16,height:3,borderRadius:2,background:i<stepIdx?"#E8473F":"#E0D4C4",transition:"background 0.4s" }}/>
                )}
              </div>
            );
          })}
        </div>

        {step==="dough" && (() => {
          // SVG-based spreading dough — rx grows wider than ry to simulate flattening
          const BASE_RX = 85, BASE_RY = 85;
          const rx = BASE_RX + kneadCount * 6;
          const ry = BASE_RY + kneadCount * 3;
          const emojiOpacity = Math.max(0, 1 - kneadCount * 0.1);
          const done = kneadCount >= KNEAD_MAX;
          return (
            <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:20,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
              <p style={{ fontSize:20,color: done ? "#FF6B00" : "#A07840",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center",transition:"color 0.4s" }}>
                {done ? "Dough is ready! ✨" : `Tap the dough to knead it! (${kneadCount}/${KNEAD_MAX})`}
              </p>

              <svg viewBox="0 0 300 300" width="300" height="300"
                   onClick={handleKnead}
                   style={{ cursor:"pointer", WebkitTapHighlightColor:"transparent", userSelect:"none", display:"block" }}>
                <defs>
                  <radialGradient id="doughGradient" cx="40%" cy="30%" r="60%" fx="35%" fy="30%">
                    <stop offset="0%"   stopColor="#FFF0D4"/>
                    <stop offset="70%"  stopColor="#E2C19D"/>
                    <stop offset="100%" stopColor="#CFA77F"/>
                  </radialGradient>
                  <filter id="doughShadow" x="-25%" y="-25%" width="150%" height="150%">
                    <feDropShadow dx="0" dy="12" stdDeviation="14"
                      floodColor="#D4BBA3" floodOpacity="0.55"/>
                  </filter>
                </defs>

                {/* Dough ellipse: spreads wider with each tap */}
                <ellipse
                  cx="150" cy="150"
                  rx={rx} ry={ry}
                  fill="url(#doughGradient)"
                  filter="url(#doughShadow)"
                  className={squishing ? "squish-anim" : ""}
                  style={{
                    transition:"rx 0.3s cubic-bezier(0.25,0.8,0.25,1), ry 0.3s cubic-bezier(0.25,0.8,0.25,1)",
                    transformOrigin:"center",
                  }}
                />

                {/* Hands emoji fades as dough flattens */}
                <text x="150" y="155" fontSize={48} textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ opacity: emojiOpacity, transition:"opacity 0.3s", pointerEvents:"none" }}>
                  🙌
                </text>
              </svg>

              <ProgressBar value={kneadCount} max={KNEAD_MAX} gradient="linear-gradient(90deg,#FF6B00,#FFB800)"/>
            </div>
          );
        })()}

        {step==="sauce" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:26,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
            <p style={{ fontSize:20,color:"#A07840",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center" }}>
              Tap the pizza to spread sauce! 🍅 ({sauceCount}/{SAUCE_MAX})
            </p>
            <Pizza {...bp} size={275} onClick={handleSauceClick} cursor="pointer"/>
            <ProgressBar value={sauceCount} max={SAUCE_MAX} gradient="linear-gradient(90deg,#E74C3C,#8E1A12)"/>
          </div>
        )}

        {step==="toppings" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:14,flex:1,padding:"0 16px 24px" }}>
            <p style={{ fontSize:18,color:"#A07840",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center",minHeight:28 }}>
              {!selectedT
                ? "Pick an ingredient, then tap the pizza!"
                : toppings.length >= TOPPING_MIN
                  ? `Keep spreading ${selectedT.label.toLowerCase()} or bake! 🔥`
                  : `Tap the pizza to spread ${selectedT.label.toLowerCase()}! (${toppings.length}/${TOPPING_MIN})`}
            </p>
            <Pizza {...bp} size={248} onClick={handlePizzaClick} cursor={selectedT?"pointer":"default"}/>
            <div style={{
              background:"#FFFAF4", borderRadius:26, padding:"12px 16px",
              display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center",
              maxWidth:370,
              boxShadow:"0 4px 24px rgba(0,0,0,0.08)", border:"2px solid rgba(232,71,63,0.07)",
            }}>
              {TOPPINGS.map(t => (
                <ToppingBtn key={t.id} topping={t} selected={selectedT?.id===t.id}
                  onSelect={() => { const now=selectedT?.id===t.id; setSelectedT(now?null:t); if(!now) sound.pop(); }}/>
              ))}
            </div>
            {toppings.length >= TOPPING_MIN && (
              <button className="mbtn" onClick={()=>setStep("bake")} style={{
                padding:"15px 44px",fontSize:24,fontFamily:"'Fredoka One',cursive",
                background:"linear-gradient(135deg,#E8473F,#B03025)",
                color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
                boxShadow:"0 7px 22px rgba(232,71,63,0.45)",
                animation:"bounce 1.7s ease-in-out infinite",marginTop:4,
              }}>Bake it! 🔥</button>
            )}
          </div>
        )}

        {step==="bake" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:26,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
            {!isBaking ? (
              <>
                <p style={{ fontSize:20,color:"#A07840",fontFamily:"'Nunito',sans-serif",fontWeight:800,textAlign:"center" }}>
                  Your pizza looks amazing! Ready to bake? 🍕
                </p>
                <Pizza {...bp} size={250}/>
                <button className="mbtn" onClick={handleStartBake} style={{
                  padding:"17px 46px",fontSize:24,fontFamily:"'Fredoka One',cursive",
                  background:"linear-gradient(135deg,#F5A623,#E8473F)",
                  color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
                  boxShadow:"0 8px 26px rgba(232,71,63,0.4)",
                  animation:"bounce 1.7s ease-in-out infinite",
                }}>Put in Oven! 🔥</button>
              </>
            ) : (
              <>
                <p style={{ fontSize:22,color:"#E8473F",fontFamily:"'Nunito',sans-serif",fontWeight:800 }}>
                  {bakeProgress<38?"🔥 Heating up...":bakeProgress<74?"🍕 Baking nicely...":"✨ Almost done!"}
                </p>
                <div style={{
                  width:295,height:215,
                  background:"linear-gradient(180deg,#4A4A4A,#282828)",
                  borderRadius:24,position:"relative",overflow:"hidden",
                  boxShadow:"0 12px 44px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.07)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                }}>
                  <div style={{ position:"absolute",inset:0,background:`radial-gradient(circle, rgba(255,120,10,${bakeProgress/155}) 0%, transparent 68%)`,animation:"heatPulse 0.9s ease-in-out infinite" }}/>
                  {[38,62].map(y=>(<div key={y} style={{ position:"absolute",left:18,right:18,top:`${y}%`,height:2,background:"rgba(255,255,255,0.07)" }}/>))}
                  <div style={{ position:"relative",zIndex:1,transform:`scale(${0.54+bakeProgress*0.0021})`,transition:"transform 0.5s" }}>
                    <Pizza {...bp} size={172} bakeGlow={bakeProgress/100}/>
                  </div>
                  <div style={{ position:"absolute",inset:8,border:"3px solid rgba(255,255,255,0.08)",borderRadius:18,pointerEvents:"none" }}/>
                  {[-30,30].map(offset=>(<div key={offset} style={{ position:"absolute",bottom:14,left:`calc(50% + ${offset}px)`,transform:"translateX(-50%)",width:18,height:18,borderRadius:"50%",background:"radial-gradient(circle,#888,#444)",boxShadow:"0 2px 4px rgba(0,0,0,0.4)" }}/>))}
                </div>
                <ProgressBar value={bakeProgress} max={100} gradient="linear-gradient(90deg,#F5C842,#F5A623,#E8473F)"/>
                <p style={{ fontFamily:"'Nunito',sans-serif",color:"#C0A888",fontSize:17 }}>{bakeProgress}% done</p>
              </>
            )}
          </div>
        )}

        {step==="done" && (
          <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:20,flex:1,justifyContent:"center",padding:"0 20px 50px" }}>
            <h2 style={{ fontSize:40,color:"#E8473F",textAlign:"center",textShadow:"2px 4px 0 rgba(232,71,63,0.18)",animation:"tada 0.9s ease-in-out, bounce 2.2s 0.9s ease-in-out infinite" }}>
              🎉 Pizza's Ready!
            </h2>
            <p style={{ fontFamily:"'Nunito',sans-serif",fontSize:20,color:"#A07840",fontWeight:800,textAlign:"center" }}>
              You made an AMAZING pizza! 😋🤩
            </p>
            <div style={{ animation:"bounce 3s ease-in-out infinite" }}>
              <Pizza {...bp} size={280}/>
            </div>
            <button className="mbtn" onClick={reset} style={{
              padding:"17px 46px",fontSize:22,fontFamily:"'Fredoka One',cursive",
              background:"linear-gradient(135deg,#5CB85C,#27AE60)",
              color:"#FFF",border:"none",borderRadius:50,cursor:"pointer",
              boxShadow:"0 8px 26px rgba(39,174,96,0.45)",
              animation:"bounce 1.7s 0.3s ease-in-out infinite",marginTop:6,
            }}>Make Another! 🍕</button>
          </div>
        )}
      </div>
    </>
  );
}
