"use client";
// src/app/page.jsx  –– WhiteEvents v2 · Enhanced UI

import { useState, useEffect, useCallback, useRef } from "react";
import { getWeddings } from "../lib/store";

/* ─── STATIC DATA ───────────────────────────────────────── */
const SERVICES = [
  { n:"01", ic:"◈", title:"Full Wedding Planning",
    body:"End-to-end orchestration from concept to curtain call. Every thread managed so your day unfolds with effortless grace.",
    img:"https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&q=75",
    tags:["Venue Curation","Vendor Management","Timeline Design","Day-of Direction"] },
  { n:"02", ic:"✦", title:"Decoration & Design",
    body:"We sculpt environments from light, texture, and bloom — transforming raw space into a cinematic setting unique to your story.",
    img:"https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=600&q=75",
    tags:["Floral Architecture","Custom Centrepieces","Lighting Design","Fabric & Draping"] },
  { n:"03", ic:"❋", title:"Venue Coordination",
    body:"Deep partnerships with Lebanon's finest venues. We navigate every spatial detail so nothing is left to chance.",
    img:"https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=75",
    tags:["Site Walkthroughs","Layout Planning","Vendor Access","Contingency Planning"] },
  { n:"04", ic:"✿", title:"Event Management",
    body:"Our on-site team runs point from first arrival to final farewell, so you and your guests can be fully present.",
    img:"https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=75",
    tags:["Guest Experience","Timeline Execution","Supplier Liaison","Emergency Response"] },
];
const TESTIMONIALS = [
  { name:"Layla & Karim", date:"June 2024",
    text:"Farah didn't just plan a wedding — she created a world. Every detail felt pulled from our imagination and made real.",
    img:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&q=80" },
  { name:"Sara & Ahmad", date:"September 2024",
    text:"From the very first call, we felt completely held. The level of care and craftsmanship is unlike anything we've experienced.",
    img:"https://images.unsplash.com/photo-1521119989659-a83eee488004?w=120&q=80" },
  { name:"Nour & Ziad", date:"May 2024",
    text:"We simply showed up and fell in love with what was created for us. Farah made it look effortless — though we know it was anything but.",
    img:"https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=120&q=80" },
];

/* ─── UTILITIES ─────────────────────────────────────────── */
function addRipple(e) {
  const btn = e.currentTarget;
  const d = Math.max(btn.clientWidth, btn.clientHeight);
  const r = d / 2;
  const rect = btn.getBoundingClientRect();
  const circle = document.createElement("span");
  circle.className = "ripple-circle";
  circle.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - rect.left - r}px;top:${e.clientY - rect.top - r}px;`;
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 700);
}

/* ─── HOOKS ─────────────────────────────────────────────── */
function useTheme() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("we_theme");
    if (saved === "light") { setLight(true); document.body.classList.add("light"); }
  }, []);
  const toggle = useCallback(() => {
    setLight(prev => {
      const next = !prev;
      document.body.classList.toggle("light", next);
      localStorage.setItem("we_theme", next ? "light" : "dark");
      return next;
    });
  }, []);
  return { light, toggle };
}

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal,.reveal-left,.reveal-right,.reveal-scale");
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -16px 0px" });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useCountUp(target, duration, active) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active || !Number.isInteger(target)) return;
    const start = performance.now();
    const raf = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.floor(ease * target));
      if (t < 1) requestAnimationFrame(raf); else setVal(target);
    };
    requestAnimationFrame(raf);
  }, [active, target, duration]);
  return val;
}

/* ─── ATOMS ──────────────────────────────────────────────── */
function Label({ children, style }) {
  return (
    <div style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.38em", textTransform:"uppercase",
                  color:"var(--gold)", display:"flex", alignItems:"center", gap:14, ...style }}>
      <span style={{ display:"inline-block", width:26, height:1, background:"var(--gold)", flexShrink:0 }}/>
      {children}
    </div>
  );
}

function BtnGold({ onClick, children, disabled, style }) {
  return (
    <button
      onClick={(e) => { if (!disabled) { addRipple(e); onClick && onClick(); } }}
      disabled={disabled}
      style={{ display:"inline-flex", alignItems:"center", gap:12, fontWeight:300,
               fontSize:"0.7rem", letterSpacing:"0.22em", textTransform:"uppercase",
               color:"var(--bg)", background:"var(--gold)", padding:"15px 34px",
               border:"none", cursor:"pointer", position:"relative", overflow:"hidden",
               transition:"background 0.25s, transform 0.2s", opacity:disabled?0.7:1, ...style }}
      onMouseEnter={e => { e.currentTarget.style.background="var(--gold2)"; e.currentTarget.style.transform="translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.background="var(--gold)";  e.currentTarget.style.transform="translateY(0)"; }}
    >{children}</button>
  );
}

function BtnGoldLine({ onClick, children, style }) {
  return (
    <button onClick={onClick}
      style={{ display:"inline-flex", alignItems:"center", gap:10, fontWeight:200,
               fontSize:"0.7rem", letterSpacing:"0.22em", textTransform:"uppercase",
               color:"var(--gold)", background:"transparent", padding:"14px 32px",
               border:"1px solid var(--border)", cursor:"pointer", transition:"all 0.25s", ...style }}
      onMouseEnter={e => { e.currentTarget.style.background="var(--gold)"; e.currentTarget.style.color="var(--bg)"; e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.transform="translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="var(--gold)"; e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.transform="translateY(0)"; }}
    >{children}</button>
  );
}

function BtnGhostSm({ onClick, children }) {
  return (
    <button onClick={onClick}
      style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.2em", textTransform:"uppercase",
               background:"none", border:"1px solid var(--border)", color:"var(--text-muted)",
               padding:"9px 18px", cursor:"pointer", transition:"all 0.22s" }}
      onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.color="var(--gold)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.color="var(--text-muted)"; }}
    >{children}</button>
  );
}

/* ─── MAGNETIC BUTTON ────────────────────────────────────── */
function MagneticButton({ children, onClick, style, disabled }) {
  const wrapRef = useRef(null);
  const onMove = (e) => {
    const el = wrapRef.current; if (!el || disabled) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width  / 2)) * 0.32;
    const y = (e.clientY - (rect.top  + rect.height / 2)) * 0.32;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => { if (wrapRef.current) wrapRef.current.style.transform = "translate(0,0)"; };
  return (
    <div ref={wrapRef} style={{ display:"inline-block", transition:"transform 0.55s cubic-bezier(0.23,1,0.32,1)" }}
      onMouseMove={onMove} onMouseLeave={onLeave}>
      <BtnGold onClick={onClick} disabled={disabled} style={style}>{children}</BtnGold>
    </div>
  );
}

/* ─── CUSTOM CURSOR ──────────────────────────────────────── */
function CustomCursor() {
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  const pos     = useRef({ x: -100, y: -100 });
  const smooth  = useRef({ x: -100, y: -100 });
  const rafRef  = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover:hover)").matches) return;
    document.body.classList.add("cursor-active");

    const lerp = (a, b, t) => a + (b - a) * t;

    const onMove = ({ clientX: x, clientY: y }) => {
      pos.current = { x, y };
      if (dotRef.current) { dotRef.current.style.left = x + "px"; dotRef.current.style.top = y + "px"; }
    };

    const tick = () => {
      smooth.current.x = lerp(smooth.current.x, pos.current.x, 0.1);
      smooth.current.y = lerp(smooth.current.y, pos.current.y, 0.1);
      if (ringRef.current) {
        ringRef.current.style.left = smooth.current.x + "px";
        ringRef.current.style.top  = smooth.current.y + "px";
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    window.addEventListener("mousemove", onMove, { passive: true });

    const expand   = (e) => { if (e.target.closest("a,button,[onClick],[style*='cursor']")) ringRef.current?.classList.add("cur-hover"); };
    const contract = (e) => { if (e.target.closest("a,button,[onClick],[style*='cursor']")) ringRef.current?.classList.remove("cur-hover"); };
    const click    = ()  => {
      ringRef.current?.classList.add("cur-click");
      setTimeout(() => ringRef.current?.classList.remove("cur-click"), 200);
    };

    document.addEventListener("mouseover",  expand,   true);
    document.addEventListener("mouseout",   contract, true);
    document.addEventListener("mousedown",  click,    true);

    return () => {
      document.body.classList.remove("cursor-active");
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener("mouseover",  expand,   true);
      document.removeEventListener("mouseout",   contract, true);
      document.removeEventListener("mousedown",  click,    true);
    };
  }, []);

  return (
    <>
      <div ref={dotRef}  className="cur-dot"  aria-hidden="true" />
      <div ref={ringRef} className="cur-ring" aria-hidden="true" />
    </>
  );
}

/* ─── SCROLL PROGRESS ────────────────────────────────────── */
function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const h = () => {
      const doc = document.documentElement;
      const scrolled = window.scrollY;
      const max = doc.scrollHeight - window.innerHeight;
      setPct(max > 0 ? (scrolled / max) * 100 : 0);
    };
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return <div className="scroll-progress" style={{ width: pct + "%" }} aria-hidden="true" />;
}

/* ─── LIGHTBOX ───────────────────────────────────────────── */
function Lightbox({ images, index, onClose, onPrev, onNext, onJump }) {
  const [dir, setDir]         = useState(1);
  const [animKey, setAnimKey] = useState(0);
  const touchStart             = useRef(null);
  const thumbsRef              = useRef(null);

  const goPrev = useCallback(() => { setDir(-1); setAnimKey(k => k+1); onPrev(); }, [onPrev]);
  const goNext = useCallback(() => { setDir(1);  setAnimKey(k => k+1); onNext(); }, [onNext]);
  const goJump = useCallback((i) => {
    if (i === index) return;
    setDir(i > index ? 1 : -1);
    setAnimKey(k => k+1);
    onJump(i);
  }, [index, onJump]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, goPrev, goNext]);

  /* scroll active thumb into view */
  useEffect(() => {
    if (!thumbsRef.current) return;
    const el = thumbsRef.current.children[index];
    if (el) el.scrollIntoView({ behavior:"smooth", block:"nearest", inline:"center" });
  }, [index]);

  const anim = dir > 0 ? "lbSlideLeft 0.38s cubic-bezier(0.16,1,0.3,1)" : "lbSlideRight 0.38s cubic-bezier(0.16,1,0.3,1)";

  return (
    <div
      onClick={onClose}
      onTouchStart={e => { touchStart.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (dx > 50) goPrev(); else if (dx < -50) goNext();
        touchStart.current = null;
      }}
      style={{ position:"fixed", inset:0, zIndex:2000,
               background:"rgba(4,3,2,0.97)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
               display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
               animation:"fadeIn 0.3s ease" }}>

      {/* ── Top bar ── */}
      <div style={{ position:"absolute", top:0, left:0, right:0, padding:"20px 28px",
                    display:"flex", alignItems:"center", justifyContent:"space-between",
                    background:"linear-gradient(to bottom,rgba(4,3,2,0.7),transparent)",
                    pointerEvents:"none" }}>
        <div style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.28em",
                      textTransform:"uppercase", color:"rgba(244,239,230,0.38)" }}>
          WhiteEvents
        </div>
        <div style={{ fontFamily:"'Fraunces',serif", fontWeight:300, fontSize:"0.95rem",
                      color:"rgba(244,239,230,0.5)", fontStyle:"italic" }}>
          <span style={{ color:"var(--gold)", fontStyle:"normal" }}>{index + 1}</span>
          <span style={{ margin:"0 6px", color:"rgba(200,169,110,0.35)" }}>/</span>
          {images.length}
        </div>
      </div>

      {/* ── Close ── */}
      <button onClick={onClose}
        style={{ position:"absolute", top:16, right:20, zIndex:10,
                 background:"rgba(8,7,6,0.5)", border:"1px solid rgba(200,169,110,0.18)",
                 color:"rgba(244,239,230,0.55)", width:40, height:40, cursor:"pointer",
                 fontSize:"0.85rem", display:"flex", alignItems:"center", justifyContent:"center",
                 transition:"all 0.22s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.color="var(--gold)"; e.currentTarget.style.background="rgba(200,169,110,0.1)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(200,169,110,0.18)"; e.currentTarget.style.color="rgba(244,239,230,0.55)"; e.currentTarget.style.background="rgba(8,7,6,0.5)"; }}
      >✕</button>

      {/* ── Main image ── */}
      <div onClick={e => e.stopPropagation()}
        style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center",
                 width:"100%", padding:"64px 80px 12px", minHeight:0 }}>
        <img key={animKey} src={images[index]} alt=""
          style={{ maxHeight:"68vh", maxWidth:"78vw", objectFit:"contain",
                   boxShadow:"0 40px 120px rgba(0,0,0,0.8)",
                   animation:anim }} />
      </div>

      {/* ── Prev / Next ── */}
      {["left","right"].map(side => (
        <button key={side}
          onClick={e => { e.stopPropagation(); side==="left" ? goPrev() : goNext(); }}
          style={{ position:"absolute", top:"50%", transform:"translateY(-50%)",
                   [side]:20, background:"rgba(8,7,6,0.45)",
                   border:"1px solid rgba(200,169,110,0.15)",
                   color:"rgba(244,239,230,0.6)", width:50, height:50, cursor:"pointer",
                   fontSize:"1.5rem", display:"flex", alignItems:"center", justifyContent:"center",
                   transition:"all 0.22s", backdropFilter:"blur(8px)" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.color="var(--gold)"; e.currentTarget.style.background="rgba(200,169,110,0.12)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(200,169,110,0.15)"; e.currentTarget.style.color="rgba(244,239,230,0.6)"; e.currentTarget.style.background="rgba(8,7,6,0.45)"; }}
        >{side==="left" ? "‹" : "›"}</button>
      ))}

      {/* ── Thumbnail strip ── */}
      <div ref={thumbsRef} onClick={e => e.stopPropagation()}
        className="lb-thumbs"
        style={{ display:"flex", gap:4, padding:"12px 60px 20px", overflowX:"auto",
                 width:"100%", alignItems:"center",
                 background:"linear-gradient(to top,rgba(4,3,2,0.85),transparent)" }}>
        {images.map((img, i) => (
          <div key={i} onClick={() => goJump(i)}
            style={{ flexShrink:0, cursor:"pointer",
                     width:i===index ? 70 : 48, height:i===index ? 46 : 34,
                     overflow:"hidden", transition:"all 0.32s cubic-bezier(0.16,1,0.3,1)",
                     border:i===index ? "1.5px solid var(--gold)" : "1.5px solid rgba(200,169,110,0.1)",
                     opacity:i===index ? 1 : 0.38,
                     outline:i===index ? "0 0 0 3px rgba(200,169,110,0.12)" : "none" }}>
            <img src={img} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── THEME TOGGLE ───────────────────────────────────────── */
function ThemeToggle({ light, toggle }) {
  return (
    <button onClick={toggle} title={light ? "Dark mode" : "Light mode"}
      style={{ display:"flex", alignItems:"center", justifyContent:"center",
               width:36, height:36, background:"var(--toggle-bg)",
               border:"1px solid var(--border)", cursor:"pointer",
               fontSize:"0.9rem", color:"var(--gold)", flexShrink:0 }}
      onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.background="rgba(200,169,110,0.18)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.background="var(--toggle-bg)"; }}
    >{light ? "☾" : "☀"}</button>
  );
}

/* ─── NAV ────────────────────────────────────────────────── */
function Nav({ page, setPage, light, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    const onResize = () => { if (window.innerWidth > 768) setOpen(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  const go = (p) => { setPage(p); setOpen(false); window.scrollTo(0, 0); };

  const filled = scrolled || page !== "home";

  // When transparent over the dark hero, always use light colours regardless of theme
  const onHero   = !filled;
  const linkOn   = onHero ? "rgba(250,250,248,0.95)" : "var(--text)";
  const linkOff  = onHero ? "rgba(250,250,248,0.46)" : "var(--nav-link)";
  const logoCol  = onHero ? "rgba(250,250,248,0.95)" : "var(--text)";
  const hamCol   = onHero ? "rgba(250,250,248,0.85)" : "var(--text)";

  return (
    <>
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:500,
                    padding:filled ? "14px 48px" : "22px 48px",
                    display:"flex", alignItems:"center", justifyContent:"space-between",
                    background:filled ? "var(--nav-bg)" : "transparent",
                    backdropFilter:filled ? "blur(22px)" : "none",
                    WebkitBackdropFilter:filled ? "blur(22px)" : "none",
                    borderBottom:filled ? "1px solid var(--border)" : "1px solid transparent",
                    transition:"all 0.4s ease" }}>

        {/* Logo */}
        <div onClick={() => go("home")}
          style={{ fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:"1.1rem",
                   color:logoCol, cursor:"pointer", lineHeight:1, transition:"color 0.35s, opacity 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.opacity="0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity="1"}
        >
          WhiteEvents
          <span style={{ fontStyle:"normal", fontSize:"0.57rem", letterSpacing:"0.32em",
                         textTransform:"uppercase", display:"block", color:"var(--gold)",
                         fontFamily:"'DM Sans',sans-serif", fontWeight:200, marginTop:2 }}>by Farah</span>
        </div>

        {/* Desktop */}
        <div style={{ display:"flex", gap:34, alignItems:"center" }} className="hide-mob">
          {["home","gallery","about","services"].map(l => (
            <span key={l} onClick={() => go(l)}
              style={{ fontWeight:200, fontSize:"0.7rem", letterSpacing:"0.18em",
                       textTransform:"capitalize", color:page===l ? linkOn : linkOff,
                       cursor:"pointer", position:"relative", transition:"color 0.35s" }}
              onMouseEnter={e => e.currentTarget.style.color=linkOn}
              onMouseLeave={e => e.currentTarget.style.color=page===l ? linkOn : linkOff}
            >
              {l}
              {page===l && (
                <span style={{ position:"absolute", bottom:-5, left:0, right:0, height:1,
                               background:"var(--gold)", display:"block",
                               animation:"lineGrow 0.35s ease" }}/>
              )}
            </span>
          ))}
          <button
            style={{ fontWeight:300, fontSize:"0.68rem", letterSpacing:"0.2em", textTransform:"uppercase",
                     color:"var(--bg)", background:"var(--gold)", padding:"10px 26px",
                     border:"none", cursor:"pointer", position:"relative", overflow:"hidden",
                     transition:"background 0.25s, transform 0.2s" }}
            onClick={e => { addRipple(e); go("booking"); }}
            onMouseEnter={e => { e.currentTarget.style.background="var(--gold2)"; e.currentTarget.style.transform="translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="var(--gold)";  e.currentTarget.style.transform="translateY(0)"; }}
          >Book Now</button>
        </div>

        {/* Mobile */}
        <div style={{ display:"flex", gap:10, alignItems:"center" }} className="show-mob">
          <button onClick={() => setOpen(true)}
            style={{ background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", gap:5, padding:4 }}>
            {[22,22,14].map((w,i) => <div key={i} style={{ width:w, height:1, background:hamCol, transition:"background 0.35s" }}/>)}
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay — rendered only when open; CSS class keeps it invisible on desktop */}
      {open && (
        <div className="show-mob"
          style={{ position:"fixed", inset:0, zIndex:600, background:"var(--bg)",
                   flexDirection:"column", alignItems:"center",
                   justifyContent:"center", gap:28, animation:"fadeIn 0.28s ease" }}>
          <button onClick={() => setOpen(false)}
            style={{ position:"absolute", top:22, right:22, background:"none", border:"none",
                     color:"var(--text-muted)", fontSize:"1.2rem", cursor:"pointer", transition:"color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color="var(--gold)"}
            onMouseLeave={e => e.currentTarget.style.color="var(--text-muted)"}
          >✕</button>
          <div style={{ fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:"1.3rem", color:"var(--gold)" }}>WhiteEvents by Farah</div>
          {["home","gallery","about","services","booking"].map((l, i) => (
            <span key={l} onClick={() => go(l)}
              style={{ fontFamily:"'Fraunces',serif", fontWeight:300, fontSize:"2rem",
                       color:page===l ? "var(--gold)" : "var(--text)", cursor:"pointer",
                       textTransform:"capitalize", transition:"color 0.2s",
                       animation:`slideUp 0.5s cubic-bezier(0.16,1,0.3,1) ${i * 0.07}s both` }}
            >{l}</span>
          ))}
        </div>
      )}

      <style>{`
        @keyframes lineGrow { from{transform:scaleX(0);transform-origin:left} to{transform:scaleX(1);transform-origin:left} }
        @keyframes slideUp  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </>
  );
}

/* ─── FOOTER ──────────────────────────────────────────────── */
function Footer({ setPage }) {
  const go = (p) => { setPage(p); window.scrollTo(0,0); };
  return (
    <footer style={{ background:"var(--footer-bg)", borderTop:"1px solid var(--border)", padding:"80px 60px 40px" }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:52, marginBottom:60 }}>
          <div>
            <div style={{ fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:"1.4rem", color:"#F4EFE6", marginBottom:5 }}>WhiteEvents</div>
            <div style={{ fontSize:"0.58rem", letterSpacing:"0.3em", textTransform:"uppercase", color:"var(--gold)", fontWeight:200, marginBottom:18 }}>by Farah</div>
            <p style={{ fontWeight:200, fontSize:"0.8rem", lineHeight:1.85, color:"var(--footer-text)" }}>Making extraordinary love stories unforgettable — one celebration at a time.</p>
          </div>
          <div>
            <div style={{ fontSize:"0.58rem", letterSpacing:"0.3em", textTransform:"uppercase", color:"var(--gold)", fontWeight:200, marginBottom:20 }}>Explore</div>
            {["home","gallery","about","services","booking"].map(p => (
              <div key={p} onClick={() => go(p)}
                style={{ fontWeight:200, fontSize:"0.8rem", color:"var(--footer-text)", marginBottom:11, cursor:"pointer", textTransform:"capitalize", transition:"color 0.2s" }}
                onMouseEnter={e => e.target.style.color="var(--gold)"}
                onMouseLeave={e => e.target.style.color="var(--footer-text)"}
              >{p}</div>
            ))}
          </div>
          <div>
            <div style={{ fontSize:"0.58rem", letterSpacing:"0.3em", textTransform:"uppercase", color:"var(--gold)", fontWeight:200, marginBottom:20 }}>Services</div>
            {["Full Wedding Planning","Decoration & Design","Venue Coordination","Event Management"].map(s => (
              <div key={s} style={{ fontWeight:200, fontSize:"0.8rem", color:"var(--footer-text)", marginBottom:11 }}>{s}</div>
            ))}
          </div>
          <div>
            <div style={{ fontSize:"0.58rem", letterSpacing:"0.3em", textTransform:"uppercase", color:"var(--gold)", fontWeight:200, marginBottom:20 }}>Connect</div>
            {[["📍","Beirut, Lebanon"],["✉","farah@whiteevents.com"],["🕐","Mon–Sat · 10AM–7PM"]].map(([ic,v]) => (
              <div key={v} style={{ fontWeight:200, fontSize:"0.8rem", color:"var(--footer-text)", marginBottom:11, display:"flex", gap:10 }}>
                <span style={{ opacity:.5 }}>{ic}</span>{v}
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderTop:"1px solid rgba(200,169,110,0.12)", paddingTop:26,
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                      flexWrap:"wrap", gap:12 }}>
          <div style={{ fontWeight:200, fontSize:"0.7rem", color:"var(--footer-text)" }}>© 2025 WhiteEvents by Farah · All rights reserved</div>
          <div style={{ fontFamily:"'Fraunces',serif", fontStyle:"italic", fontSize:"0.88rem", color:"var(--gold)", opacity:.6 }}>Every detail matters.</div>
        </div>
      </div>
    </footer>
  );
}

/* ─── STAT ITEM ──────────────────────────────────────────── */
function StatItem({ num, label, desc }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const raw = String(num);
  const numPart = parseFloat(raw.replace(/[^0-9.]/g, "")) || 0;
  const suffix  = raw.replace(/[\d.]/g, "");
  const count   = useCountUp(numPart, 1800, on);
  const display = on ? (Number.isInteger(numPart) ? `${count}${suffix}` : num) : num;

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="reveal"
      style={{ borderLeft:"2px solid var(--border)", paddingLeft:28,
               transition:"border-color 0.5s" }}
      onMouseEnter={e => e.currentTarget.style.borderColor="var(--gold)"}
      onMouseLeave={e => e.currentTarget.style.borderColor="var(--border)"}
    >
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"clamp(2rem,4vw,2.8rem)",
                    color:"var(--gold)", lineHeight:1, marginBottom:7 }}>{display}</div>
      <div style={{ fontWeight:400, fontSize:"0.82rem", color:"var(--text-head)", marginBottom:5 }}>{label}</div>
      <div style={{ fontWeight:200, fontSize:"0.72rem", color:"var(--text-muted)", lineHeight:1.55 }}>{desc}</div>
    </div>
  );
}

/* ─── SERVICE CARD ───────────────────────────────────────── */
function ServiceCard({ sv, i, showBorderRight }) {
  const ref = useRef(null);
  const [hov, setHov] = useState(false);

  const onMove = (e) => {
    const el = ref.current; if (!el || !hov) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(8px)`;
    el.style.boxShadow = `${-x * 16}px ${-y * 16}px 50px rgba(0,0,0,0.38), 0 0 36px rgba(200,169,110,0.07)`;
  };
  const onLeave = () => {
    setHov(false);
    if (ref.current) { ref.current.style.transform = ""; ref.current.style.boxShadow = "none"; }
  };

  return (
    <div ref={ref}
      className={`reveal d${i + 1}`}
      style={{ padding:"40px 32px", background:"var(--bg-card)",
               borderRight:showBorderRight ? "1px solid var(--border)" : "none",
               borderBottom:"1px solid var(--border)",
               position:"relative", overflow:"hidden",
               transition:"background-color 0.35s,border-color 0.35s,color 0.35s,box-shadow 0.5s,transform 0.5s cubic-bezier(0.23,1,0.32,1)" }}
      onMouseEnter={() => setHov(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {/* Background image reveal */}
      <div style={{ position:"absolute", inset:0,
                    backgroundImage:`url(${sv.img})`, backgroundSize:"cover", backgroundPosition:"center",
                    opacity:hov ? 0.1 : 0, transition:"opacity 0.7s ease", pointerEvents:"none" }}/>
      {/* Large decorative number */}
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"8rem", color:"var(--gold)",
                    opacity:hov ? 0.07 : 0.022, position:"absolute", top:-14, right:-6,
                    lineHeight:1, userSelect:"none", pointerEvents:"none",
                    transform:hov ? "translateY(-6px)" : "translateY(0)",
                    transition:"opacity 0.45s, transform 0.55s" }}>{sv.n}</div>

      <div style={{ position:"relative" }}>
        <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"0.7rem", letterSpacing:"0.25em",
                      color:"var(--gold)", opacity:0.38, marginBottom:18 }}>{sv.n}</div>
        <div style={{ fontSize:"1.7rem", color:"var(--gold)", marginBottom:18,
                      transform:hov ? "scale(1.15) translateY(-2px)" : "scale(1)",
                      transition:"transform 0.4s cubic-bezier(0.16,1,0.3,1)",
                      display:"inline-block" }}>{sv.ic}</div>
        <h3 style={{ fontFamily:"'Fraunces',serif", fontSize:"1.08rem", fontWeight:300,
                     color:"var(--text-head)", marginBottom:14, lineHeight:1.18 }}>{sv.title}</h3>
        <p style={{ fontWeight:200, fontSize:"0.78rem", lineHeight:1.88,
                    color:hov ? "var(--text)" : "var(--text-muted)",
                    marginBottom:24, transition:"color 0.35s" }}>{sv.body}</p>
        {sv.tags.map((t, j) => (
          <div key={j}
            style={{ display:"flex", alignItems:"center", gap:10, fontWeight:200, fontSize:"0.7rem",
                     color:"var(--text-muted)", marginBottom:8, opacity:0.72,
                     transform:hov ? `translateX(${(j + 1) * 4}px)` : "translateX(0)",
                     transition:`transform 0.45s cubic-bezier(0.16,1,0.3,1) ${j * 0.06}s` }}>
            <div style={{ width:13, height:1, background:"var(--gold)", opacity:0.45, flexShrink:0 }}/>{t}
          </div>
        ))}
        {/* Hover arrow */}
        <div style={{ position:"absolute", bottom:-6, right:0,
                      fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.2em",
                      textTransform:"uppercase", color:"var(--gold)",
                      opacity:hov ? 1 : 0,
                      transform:hov ? "translate(0,0)" : "translate(12px,-12px)",
                      transition:"all 0.45s cubic-bezier(0.16,1,0.3,1)" }}>Explore →</div>
      </div>
    </div>
  );
}

/* ─── GALLERY CARD (for horizontal strip) ─────────────────── */
function GalleryCard({ w, i, onClick }) {
  const [hov, setHov] = useState(false);
  const heights = [500, 380, 450, 500, 360, 480, 420, 400];
  const widths  = [340, 270, 300, 350, 260, 320, 290, 310];
  const h = heights[i % heights.length];
  const ww = widths[i % widths.length];

  return (
    <div
      style={{ flexShrink:0, width:ww, height:h, position:"relative", overflow:"hidden",
               border:"1px solid var(--border)", cursor:"pointer",
               borderColor:hov ? "rgba(200,169,110,0.28)" : "var(--border)",
               transition:"border-color 0.35s, box-shadow 0.45s",
               boxShadow:hov ? "0 24px 60px rgba(0,0,0,0.4), 0 0 30px rgba(200,169,110,0.06)" : "none" }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
    >
      {w.cover && (
        <img src={w.cover} alt={w.title}
          style={{ width:"100%", height:"100%", objectFit:"cover",
                   transform:hov ? "scale(1.09)" : "scale(1)",
                   transition:"transform 0.75s cubic-bezier(0.25,0.46,0.45,0.94)" }}/>
      )}
      {/* Gradient overlay */}
      <div style={{ position:"absolute", inset:0,
                    background:`linear-gradient(to top, rgba(8,7,6,${hov?0.88:0.38}) 0%, transparent 55%)`,
                    transition:"background 0.45s" }}/>
      {/* Tag */}
      <div style={{ position:"absolute", top:14, left:14, fontSize:"0.56rem", fontWeight:200,
                    letterSpacing:"0.22em", textTransform:"uppercase", color:"#fff",
                    background:"rgba(8,7,6,0.6)", backdropFilter:"blur(6px)",
                    padding:"4px 10px", border:"1px solid rgba(200,169,110,0.2)",
                    opacity:hov ? 1 : 0.65, transition:"opacity 0.3s" }}>{w.tag}</div>
      {/* Info */}
      <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"20px",
                    transform:hov ? "translateY(0)" : "translateY(10px)",
                    opacity:hov ? 1 : 0.45,
                    transition:"all 0.45s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ fontFamily:"'Fraunces',serif", fontSize:"1rem", color:"#fff", fontWeight:300 }}>{w.title}</div>
        <div style={{ fontWeight:200, fontSize:"0.58rem", letterSpacing:"0.17em",
                      textTransform:"uppercase", color:"var(--gold)", marginTop:4 }}>{w.subtitle}</div>
        <div style={{ fontWeight:200, fontSize:"0.6rem", letterSpacing:"0.14em", textTransform:"uppercase",
                      color:"rgba(244,239,230,0.38)", marginTop:10,
                      borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:8,
                      opacity:hov ? 1 : 0, transition:"opacity 0.3s 0.12s" }}>View Album →</div>
      </div>
    </div>
  );
}

/* ─── GALLERY STRIP ──────────────────────────────────────── */
function GalleryStrip({ pub, onOpen }) {
  const scrollRef  = useRef(null);
  const isDragging = useRef(false);
  const startX     = useRef(0);
  const startSL    = useRef(0);

  const onDown = (e) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startSL.current = scrollRef.current.scrollLeft;
    scrollRef.current.style.cursor = "grabbing";
  };
  const onMove = (e) => {
    if (!isDragging.current) return;
    scrollRef.current.scrollLeft = startSL.current - (e.clientX - startX.current);
  };
  const onUp = () => {
    isDragging.current = false;
    if (scrollRef.current) scrollRef.current.style.cursor = "grab";
  };

  return (
    <section style={{ padding:"96px 0 80px", background:"var(--bg-surface)" }}>
      <div style={{ padding:"0 60px 32px", display:"flex", justifyContent:"space-between",
                    alignItems:"flex-end", flexWrap:"wrap", gap:16, maxWidth:1400, margin:"0 auto" }}>
        <div className="reveal">
          <Label>Featured Work</Label>
          <h2 style={{ fontSize:"clamp(1.7rem,3.5vw,2.6rem)", fontWeight:300,
                       color:"var(--text-head)", marginTop:18 }}>Our Celebrations</h2>
        </div>
        <div className="reveal d1" style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
          <div style={{ fontWeight:200, fontSize:"0.6rem", letterSpacing:"0.22em",
                        textTransform:"uppercase", color:"var(--text-muted)" }}>← Drag to explore →</div>
          <BtnGoldLine onClick={() => {}}>View Full Gallery →</BtnGoldLine>
        </div>
      </div>
      <div ref={scrollRef}
        className="gallery-strip"
        style={{ display:"flex", gap:10, overflowX:"auto", padding:"4px 60px 12px",
                 cursor:"grab", userSelect:"none", WebkitOverflowScrolling:"touch" }}
        onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
      >
        {pub.slice(0, 8).map((w, i) => (
          <GalleryCard key={w.id} w={w} i={i} onClick={() => onOpen(w)} />
        ))}
      </div>
    </section>
  );
}

/* ─── TESTIMONIAL CAROUSEL ────────────────────────────────── */
function TestimonialCarousel() {
  const [active, setActive] = useState(0);
  const startX = useRef(0);
  const dragging = useRef(false);
  const n = TESTIMONIALS.length;
  useScrollReveal();

  useEffect(() => {
    const t = setInterval(() => setActive(i => (i + 1) % n), 5800);
    return () => clearInterval(t);
  }, [n]);

  const onDown = (e) => { dragging.current = true; startX.current = e.touches ? e.touches[0].clientX : e.clientX; };
  const onUp   = (e) => {
    if (!dragging.current) return;
    dragging.current = false;
    const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const dx = endX - startX.current;
    if (dx < -50) setActive(i => (i + 1) % n);
    else if (dx > 50) setActive(i => (i - 1 + n) % n);
  };

  return (
    <section style={{ padding:"96px 60px", background:"var(--bg)" }}>
      <div style={{ maxWidth:860, margin:"0 auto" }}>
        <div className="reveal" style={{ textAlign:"center", marginBottom:64 }}>
          <Label style={{ justifyContent:"center" }}>Kind Words</Label>
          <h2 style={{ fontSize:"clamp(1.7rem,3.5vw,2.6rem)", fontWeight:300,
                       color:"var(--text-head)", marginTop:18 }}>From Our Couples</h2>
        </div>

        {/* Carousel track */}
        <div style={{ overflow:"hidden", cursor:"grab", userSelect:"none" }}
          onMouseDown={onDown} onMouseUp={onUp} onMouseLeave={() => { dragging.current = false; }}
          onTouchStart={onDown} onTouchEnd={onUp}
        >
          <div style={{ display:"flex", transition:"transform 0.65s cubic-bezier(0.16,1,0.3,1)",
                        transform:`translateX(-${active * 100}%)` }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{ minWidth:"100%", textAlign:"center", padding:"0 24px", boxSizing:"border-box" }}>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:"6rem", color:"var(--gold)",
                              opacity:0.08, lineHeight:0.75, marginBottom:12 }}>"</div>
                <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                             fontSize:"clamp(1.1rem,2.2vw,1.4rem)", lineHeight:1.85,
                             color:"var(--testi-text)", marginBottom:40 }}>{t.text}</p>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:16 }}>
                  <img src={t.img} alt={t.name}
                    style={{ width:48, height:48, borderRadius:"50%", objectFit:"cover",
                             border:"1px solid var(--border)" }}/>
                  <div style={{ textAlign:"left" }}>
                    <div style={{ fontWeight:300, fontSize:"0.88rem", color:"var(--text-head)" }}>{t.name}</div>
                    <div style={{ fontWeight:200, fontSize:"0.65rem", letterSpacing:"0.1em",
                                  color:"var(--gold)", marginTop:2 }}>{t.date}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dots */}
        <div style={{ display:"flex", justifyContent:"center", gap:8, marginTop:44 }}>
          {TESTIMONIALS.map((_, i) => (
            <div key={i} onClick={() => setActive(i)}
              style={{ width:i===active ? 26 : 6, height:2,
                       background:i===active ? "var(--gold)" : "rgba(200,169,110,0.22)",
                       borderRadius:1, cursor:"pointer", transition:"all 0.38s ease" }}/>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── HOME ───────────────────────────────────────────────── */
function Home({ setPage, weddings, light }) {
  const [lb, setLb]   = useState(null);
  const [lbI, setLbI] = useState(0);
  const [mouse, setMouse] = useState({ x:0, y:0 });
  const pub = weddings.filter(w => w.published !== false);
  const mq  = ["Luxury Weddings","Bespoke Design","Floral Architecture","Venue Coordination","Timeless Moments"];
  useScrollReveal();

  useEffect(() => {
    if (!window.matchMedia("(hover:hover)").matches) return;
    const h = ({ clientX: cx, clientY: cy }) => setMouse({
      x: (cx / window.innerWidth  - 0.5) * 20,
      y: (cy / window.innerHeight - 0.5) * 12,
    });
    window.addEventListener("mousemove", h, { passive: true });
    return () => window.removeEventListener("mousemove", h);
  }, []);

  return (
    <div>
      {/* ── HERO ── */}
      <section style={{ height:"100vh", position:"relative", overflow:"hidden" }}>
        {/* Dot grid overlay */}
        <div className="hero-grid" style={{ position:"absolute", inset:0, zIndex:1, opacity:0.35 }}/>
        {/* Parallax image — swaps on theme change */}
        <img
          src={light
            ? "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1920&q=90"
            : "https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=90"}
          alt=""
          style={{ position:"absolute", inset:0, width:"100%", height:"110%", top:"-5%",
                   objectFit:"cover", filter:light ? "brightness(0.45)" : "brightness(0.3)",
                   transition:"filter 0.4s ease",
                   transform:`translate(${mouse.x * 0.3}px, ${mouse.y * 0.3}px) scale(1.05)`,
                   transition:"transform 0.22s ease", willChange:"transform" }}/>
        {/* Gradients */}
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg, var(--hero-dim) 0%, var(--hero-dim2) 55%, var(--hero-dim) 100%)" }}/>
        <div style={{ position:"absolute", bottom:0, left:0, right:0, height:"35%",
                      background:"linear-gradient(to top, var(--bg), transparent)" }}/>

        {/* Floating orbs */}
        <div className="orb orb-1" style={{ width:340, height:340, background:"rgba(200,169,110,0.055)", top:"10%", right:"6%" }}/>
        <div className="orb orb-2" style={{ width:240, height:240, background:"rgba(200,169,110,0.04)",  bottom:"20%", left:"3%" }}/>
        <div className="orb orb-3" style={{ width:180, height:180, background:"rgba(200,169,110,0.05)",  top:"48%",   right:"30%" }}/>

        {/* Corner decorations */}
        <div style={{ position:"absolute", top:0, right:0, width:220, height:220, zIndex:2, borderBottom:"1px solid rgba(200,169,110,0.16)", borderLeft:"1px solid rgba(200,169,110,0.16)" }}/>
        <div style={{ position:"absolute", bottom:0, left:0, width:160, height:160, zIndex:2, borderTop:"1px solid rgba(200,169,110,0.1)", borderRight:"1px solid rgba(200,169,110,0.1)" }}/>
        {/* Decorative large word */}
        <div style={{ position:"absolute", right:-24, bottom:"-7%", zIndex:1,
                      fontFamily:"'Bebas Neue',sans-serif", fontSize:"clamp(10rem,22vw,20rem)",
                      color:"rgba(200,169,110,0.03)", userSelect:"none", lineHeight:1,
                      transform:`translateX(${mouse.x * -0.25}px)`, transition:"transform 0.3s ease" }}>LOVE</div>

        {/* Hero content */}
        <div style={{ position:"relative", zIndex:3, height:"100%", display:"flex", alignItems:"center", padding:"0 60px" }}>
          <div style={{ maxWidth:820 }}>
            <div style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.38em", textTransform:"uppercase",
                          color:"var(--gold)", display:"flex", alignItems:"center", gap:14,
                          marginBottom:30, animation:"fadeUp 0.9s 0.2s both" }}>
              <span style={{ display:"inline-block", width:26, height:1, background:"var(--gold)" }}/>
              Luxury Wedding Planning · Lebanon
            </div>
            <h1 style={{ fontSize:"clamp(4rem,10vw,8.5rem)", fontWeight:300, lineHeight:0.88,
                         color:"#FAFAF8", marginBottom:12, animation:"fadeUp 0.9s 0.36s both" }}>
              White<br/>
              <em className="shimmer-gold">Events</em>
            </h1>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                        fontSize:"clamp(1rem,2.2vw,1.35rem)", color:"rgba(250,250,248,0.58)",
                        marginBottom:52, lineHeight:1.65, maxWidth:400, marginTop:18,
                        animation:"fadeUp 0.9s 0.52s both" }}>
              Turning love stories into extraordinary celebrations, crafted with intention.
            </p>
            <div style={{ display:"flex", gap:14, flexWrap:"wrap", animation:"fadeUp 0.9s 0.66s both" }}>
              <MagneticButton onClick={() => { setPage("booking"); window.scrollTo(0,0); }}>
                Book Consultation →
              </MagneticButton>
              <button
                style={{ display:"inline-flex", alignItems:"center", gap:10, fontWeight:200,
                         fontSize:"0.7rem", letterSpacing:"0.22em", textTransform:"uppercase",
                         color:"#FAFAF8", background:"transparent", padding:"14px 32px",
                         border:"1px solid rgba(250,250,248,0.2)", cursor:"pointer", transition:"all 0.28s" }}
                onClick={() => { setPage("gallery"); window.scrollTo(0,0); }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.color="var(--gold)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(250,250,248,0.2)"; e.currentTarget.style.color="#FAFAF8"; }}
              >View Gallery</button>
            </div>
          </div>

          {/* Stat badge */}
          <div className="hide-mob"
            style={{ position:"absolute", right:60, bottom:"22%",
                     background:"rgba(14,12,10,0.78)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
                     border:"1px solid var(--border)", padding:"28px 32px", textAlign:"center",
                     animation:"fadeIn 1s 1s both" }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"3.2rem", color:"var(--gold)", lineHeight:1 }}>200+</div>
            <div style={{ width:30, height:1, background:"var(--border)", margin:"8px auto" }}/>
            <div style={{ fontWeight:200, fontSize:"0.58rem", letterSpacing:"0.24em",
                          textTransform:"uppercase", color:"rgba(250,250,248,0.35)", marginTop:6 }}>Weddings<br/>Crafted</div>
          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position:"absolute", bottom:32, left:"50%", transform:"translateX(-50%)", zIndex:3,
                      display:"flex", flexDirection:"column", alignItems:"center", gap:10,
                      animation:"fadeIn 1s 1.4s both" }}>
          <div style={{ fontWeight:200, fontSize:"0.54rem", letterSpacing:"0.32em",
                        textTransform:"uppercase", color:"rgba(250,250,248,0.28)" }}>Scroll</div>
          <div style={{ width:1, height:44, background:"linear-gradient(to bottom, rgba(200,169,110,0.5), transparent)",
                        animation:"pulse 2.2s ease-in-out infinite" }}/>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="marquee-track"
        style={{ background:"var(--bg2)", padding:"28px 0", overflow:"hidden",
                 borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)" }}>
        <div style={{ display:"flex" }}>
          <div className="marquee-inner" style={{ display:"flex", animation:"marquee 32s linear infinite" }}>
            {[...mq,...mq,...mq,...mq].map((t, i) => (
              <span key={i}
                style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"clamp(2rem,5vw,4rem)",
                         color:i%3===1 ? "var(--mq-fill)" : "transparent",
                         WebkitTextStroke:i%3===1 ? "none" : "var(--mq-stroke)",
                         whiteSpace:"nowrap", padding:"0 36px", letterSpacing:"0.06em" }}>
                {t} &nbsp;·
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── STATS ── */}
      <section style={{ padding:"80px 60px", background:"var(--bg-surface)" }}>
        <div style={{ maxWidth:1100, margin:"0 auto",
                      display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))", gap:48 }}>
          {[["200+","Weddings Crafted","Since our first event in 2012"],
            ["12","Years of Excellence","A decade of unforgettable moments"],
            ["4.9★","Average Rating","From 150+ verified couples"],
            ["100%","Dedication","Every detail, without compromise"]].map(([n,l,d]) => (
            <StatItem key={l} num={n} label={l} desc={d}/>
          ))}
        </div>
      </section>

      {/* ── ABOUT SPLIT ── */}
      <section style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))" }}>
        <div className="iz reveal-left" style={{ position:"relative", minHeight:560, overflow:"hidden" }}>
          <img src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=900&q=85" alt=""
            style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.55)" }}/>
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(to right, rgba(8,7,6,0) 50%, var(--bg) 100%)" }}/>
          <div style={{ position:"absolute", bottom:44, left:44, maxWidth:280 }}>
            <div style={{ width:28, height:1, background:"var(--gold)", marginBottom:16 }}/>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                          fontSize:"1.05rem", color:"#F4EFE6", lineHeight:1.75, opacity:0.88 }}>
              "Every love story deserves to be celebrated beautifully."
            </div>
            <div style={{ fontWeight:200, fontSize:"0.6rem", letterSpacing:"0.2em",
                          textTransform:"uppercase", color:"var(--gold)", marginTop:14 }}>— Farah</div>
          </div>
        </div>
        <div className="reveal-right"
          style={{ background:"var(--bg)", padding:"88px 60px", display:"flex", flexDirection:"column", justifyContent:"center" }}>
          <Label>Meet Farah</Label>
          <h2 style={{ fontSize:"clamp(1.7rem,3.5vw,2.6rem)", fontWeight:300, lineHeight:1.1,
                       marginBottom:28, color:"var(--text-head)", marginTop:22 }}>
            Where Vision Meets<br/><em style={{ color:"var(--gold)" }}>Artistry</em>
          </h2>
          <p style={{ fontWeight:200, fontSize:"0.85rem", lineHeight:1.98, color:"var(--text-muted)", marginBottom:16 }}>
            With over a decade immersed in Lebanon's most prestigious celebrations, Farah has built WhiteEvents into a studio defined by its obsession with beauty, detail, and the deeply personal.
          </p>
          <p style={{ fontWeight:200, fontSize:"0.85rem", lineHeight:1.98, color:"var(--text-muted)", marginBottom:44 }}>
            Each wedding begins with a single question: what does this couple's love look like? Everything that follows is an answer.
          </p>
          <BtnGoldLine style={{ alignSelf:"flex-start" }} onClick={() => { setPage("about"); window.scrollTo(0,0); }}>Our Story →</BtnGoldLine>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section style={{ padding:"96px 60px", background:"var(--bg)" }}>
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div className="reveal" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end",
                                           marginBottom:60, flexWrap:"wrap", gap:20 }}>
            <div>
              <Label>What We Offer</Label>
              <h2 style={{ fontSize:"clamp(1.7rem,3.5vw,2.6rem)", fontWeight:300,
                           color:"var(--text-head)", marginTop:18 }}>Our Services</h2>
            </div>
            <BtnGoldLine onClick={() => { setPage("services"); window.scrollTo(0,0); }}>All Services →</BtnGoldLine>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))", gap:1 }}>
            {SERVICES.map((sv, i) => <ServiceCard key={i} sv={sv} i={i} showBorderRight={i < 3}/>)}
          </div>
        </div>
      </section>

      {/* ── GALLERY STRIP ── */}
      {pub.length > 0 && (
        <GalleryStrip pub={pub} onOpen={(w) => { setLb(w.images); setLbI(0); }}/>
      )}

      {/* ── TESTIMONIALS (carousel) ── */}
      <TestimonialCarousel/>

      {/* ── CTA ── */}
      <section style={{ position:"relative", overflow:"hidden", minHeight:500,
                        display:"flex", alignItems:"center", justifyContent:"center" }}>
        <img src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1800&q=85" alt=""
          style={{ position:"absolute", inset:0, width:"100%", height:"100%",
                   objectFit:"cover", filter:"brightness(0.2)" }}/>
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg, rgba(8,7,6,0.6), rgba(8,7,6,0.15))" }}/>
        <div style={{ position:"absolute", fontFamily:"'Bebas Neue',sans-serif",
                      fontSize:"clamp(5rem,20vw,16rem)", color:"rgba(200,169,110,0.035)", userSelect:"none" }}>LOVE</div>
        <div className="reveal" style={{ position:"relative", textAlign:"center", padding:"80px 40px" }}>
          <Label style={{ justifyContent:"center", marginBottom:24 }}>Begin Your Journey</Label>
          <h2 style={{ fontSize:"clamp(2rem,5vw,4rem)", fontWeight:300, color:"#FAFAF8",
                       marginBottom:18, lineHeight:1.06, marginTop:18 }}>
            Let's Create Something<br/><em style={{ color:"var(--gold)" }}>Beautiful Together</em>
          </h2>
          <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                      fontSize:"1.1rem", color:"rgba(250,250,248,0.5)", maxWidth:360,
                      margin:"0 auto 44px", lineHeight:1.72 }}>
            Your dream wedding starts with a single conversation.
          </p>
          <MagneticButton onClick={() => { setPage("booking"); window.scrollTo(0,0); }}>Book a Consultation →</MagneticButton>
        </div>
      </section>

      {lb && <Lightbox images={lb} index={lbI} onClose={() => setLb(null)}
                onPrev={() => setLbI(i => (i - 1 + lb.length) % lb.length)}
                onNext={() => setLbI(i => (i + 1) % lb.length)}
                onJump={i => setLbI(i)}/>}
    </div>
  );
}

/* ─── GALLERY ─────────────────────────────────────────────── */
function Gallery({ weddings }) {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState(null);
  const [lb, setLb]         = useState(null);
  const [lbI, setLbI]       = useState(0);
  const TAGS = ["All","Luxury","Outdoor","Indoor","Garden","Destination"];
  const pub  = weddings.filter(w => w.published !== false);
  const filtered = filter === "All" ? pub : pub.filter(w => w.tag === filter);
  useScrollReveal();

  return (
    <div style={{ paddingTop:80, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ padding:"76px 60px 56px", borderBottom:"1px solid var(--border)" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", display:"flex",
                      justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:28 }}>
          <div className="reveal-left">
            <Label>Portfolio</Label>
            <h1 style={{ fontSize:"clamp(2.5rem,6vw,4.5rem)", fontWeight:300,
                         color:"var(--text-head)", lineHeight:0.9, marginTop:18 }}>
              Wedding<br/><em style={{ color:"var(--gold)" }}>Gallery</em>
            </h1>
          </div>
          <div className="reveal-right" style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {TAGS.map(t => (
              <button key={t} onClick={() => setFilter(t)}
                style={{ fontWeight:200, fontSize:"0.65rem", letterSpacing:"0.22em",
                         textTransform:"uppercase", padding:"10px 20px", border:"1px solid",
                         borderColor:filter===t ? "var(--gold)" : "var(--border)",
                         background:filter===t ? "var(--gold)" : "transparent",
                         color:filter===t ? "var(--bg)" : "var(--text-muted)",
                         cursor:"pointer", transition:"all 0.25s" }}
                onMouseEnter={e => { if (filter!==t) { e.currentTarget.style.borderColor="var(--border-hover)"; e.currentTarget.style.color="var(--text)"; }}}
                onMouseLeave={e => { if (filter!==t) { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.color="var(--text-muted)"; }}}
              >{t}</button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding:"100px 40px", textAlign:"center" }}>
          <div style={{ fontSize:"2rem", color:"var(--gold)", opacity:.18, marginBottom:16 }}>◈</div>
          <h3 style={{ fontFamily:"'Fraunces',serif", fontSize:"1.2rem", fontWeight:300, color:"var(--text-muted)" }}>No weddings in this category</h3>
        </div>
      ) : (
        <div style={{ padding:"52px 60px 80px", maxWidth:1200, margin:"0 auto",
                      display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(275px,1fr))", gap:10 }}>
          {filtered.map((w, i) => (
            <div key={w.id}
              className={`gc reveal-scale d${Math.min(i % 4, 5)}`}
              style={{ position:"relative", overflow:"hidden", cursor:"pointer",
                       aspectRatio:i%4===0 ? "3/4" : "4/3",
                       background:"var(--bg-card)", border:"1px solid var(--border)" }}
              onClick={() => setActive(w)}
            >
              {w.cover
                ? <img src={w.cover} alt={w.title} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center",
                                justifyContent:"center", fontSize:"2rem", color:"var(--gold)", opacity:0.1 }}>◈</div>
              }
              <div style={{ position:"absolute", top:12, right:12, fontSize:"0.56rem", fontWeight:200,
                            letterSpacing:"0.22em", textTransform:"uppercase", color:"#fff",
                            background:"rgba(8,7,6,0.62)", backdropFilter:"blur(6px)",
                            padding:"4px 11px", border:"1px solid rgba(200,169,110,0.18)" }}>{w.tag}</div>
              <div className="gi" style={{ position:"absolute", bottom:0, left:0, right:0, padding:"22px",
                                           background:"linear-gradient(to top,rgba(8,7,6,0.88),transparent)",
                                           opacity:0, transform:"translateY(6px)", transition:"all 0.38s ease" }}>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:"1.05rem", color:"#fff", fontWeight:300 }}>{w.title}</div>
                <div style={{ fontWeight:200, fontSize:"0.6rem", letterSpacing:"0.17em",
                              textTransform:"uppercase", color:"var(--gold)", marginTop:4 }}>{w.subtitle}</div>
                <div style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.14em", textTransform:"uppercase",
                              color:"rgba(244,239,230,0.35)", marginTop:12,
                              borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:10 }}>View Album →</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Album detail overlay */}
      {active && (
        <div style={{ position:"fixed", inset:0, zIndex:800, background:"var(--bg)",
                      overflowY:"auto", animation:"fadeIn 0.35s ease" }}>

          {/* ── Cinematic hero ── */}
          <div style={{ position:"relative", height:"52vh", overflow:"hidden", minHeight:320 }}>
            {active.cover
              ? <img src={active.cover} alt={active.title}
                  style={{ width:"100%", height:"100%", objectFit:"cover",
                           filter:"brightness(0.32) saturate(1.1)",
                           animation:"albumHeroIn 0.9s cubic-bezier(0.16,1,0.3,1) both" }}/>
              : <div style={{ width:"100%", height:"100%", background:"var(--bg-card2)" }}/>
            }
            {/* gradient */}
            <div style={{ position:"absolute", inset:0,
                          background:"linear-gradient(160deg, rgba(8,7,6,0.0) 0%, rgba(8,7,6,0.5) 60%, rgba(8,7,6,0.95) 100%)" }}/>
            {/* decorative line */}
            <div style={{ position:"absolute", bottom:0, left:0, right:0, height:1,
                          background:"linear-gradient(90deg,transparent,var(--gold),transparent)", opacity:0.3 }}/>

            {/* Back button */}
            <button onClick={() => setActive(null)}
              style={{ position:"absolute", top:24, left:28, display:"flex", alignItems:"center",
                       gap:8, background:"rgba(8,7,6,0.5)", backdropFilter:"blur(12px)",
                       border:"1px solid rgba(200,169,110,0.2)", color:"rgba(244,239,230,0.75)",
                       padding:"9px 18px", cursor:"pointer", fontSize:"0.62rem",
                       letterSpacing:"0.2em", textTransform:"uppercase", fontWeight:200,
                       transition:"all 0.22s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="var(--gold)"; e.currentTarget.style.color="var(--gold)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(200,169,110,0.2)"; e.currentTarget.style.color="rgba(244,239,230,0.75)"; }}
            >← Gallery</button>

            {/* Title block */}
            <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"44px 60px 48px",
                          animation:"albumSlideUp 0.7s 0.2s cubic-bezier(0.16,1,0.3,1) both" }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                <div style={{ width:28, height:1, background:"var(--gold)", opacity:0.6 }}/>
                <div style={{ fontSize:"0.54rem", letterSpacing:"0.32em", textTransform:"uppercase",
                              color:"var(--gold)", fontWeight:200 }}>{active.tag}</div>
                <div style={{ width:28, height:1, background:"var(--gold)", opacity:0.6 }}/>
                <div style={{ fontSize:"0.54rem", letterSpacing:"0.22em", textTransform:"uppercase",
                              color:"rgba(244,239,230,0.3)", fontWeight:200 }}>
                  {(active.images||[]).length} photographs
                </div>
              </div>
              <h1 style={{ fontFamily:"'Fraunces',serif", fontWeight:300,
                           fontSize:"clamp(2rem,5vw,3.8rem)", color:"#FAFAF8",
                           lineHeight:1, margin:0, letterSpacing:"-0.01em" }}>
                {active.title}
              </h1>
              {active.subtitle && (
                <div style={{ fontFamily:"'Fraunces',serif", fontStyle:"italic",
                              fontSize:"clamp(0.9rem,2vw,1.15rem)", fontWeight:300,
                              color:"rgba(244,239,230,0.5)", marginTop:10 }}>
                  {active.subtitle}
                </div>
              )}
            </div>
          </div>

          {/* ── Masonry grid ── */}
          <div style={{ padding:"48px 48px 100px", maxWidth:1280, margin:"0 auto",
                        columns:"3 260px", columnGap:8 }}>
            {(active.images || []).map((img, i) => (
              <div key={i} className="gc masonry-col"
                style={{ cursor:"pointer", position:"relative", overflow:"hidden",
                         animation:`fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) ${Math.min(i*0.04,0.4)}s both` }}
                onClick={() => { setLb(active.images); setLbI(i); }}
              >
                <img src={img} alt="" style={{ width:"100%", height:"auto", display:"block",
                                               transition:"transform 0.7s cubic-bezier(0.25,0.46,0.45,0.94)" }}/>
                <div className="gi"
                  style={{ position:"absolute", inset:0,
                           background:"linear-gradient(to top,rgba(8,7,6,0.72) 0%,rgba(8,7,6,0.18) 55%,transparent 100%)",
                           opacity:0, transform:"translateY(0)", transition:"all 0.32s ease",
                           display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:18 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <div style={{ fontWeight:200, fontSize:"0.58rem", letterSpacing:"0.2em",
                                  textTransform:"uppercase", color:"rgba(244,239,230,0.55)" }}>
                      {i + 1} / {(active.images||[]).length}
                    </div>
                    <div style={{ width:28, height:28, border:"1px solid rgba(200,169,110,0.5)",
                                  borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                                  color:"var(--gold)", fontSize:"0.9rem" }}>+</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {lb && <Lightbox images={lb} index={lbI} onClose={() => setLb(null)}
               onPrev={() => setLbI(i => (i - 1 + lb.length) % lb.length)}
               onNext={() => setLbI(i => (i + 1) % lb.length)}
               onJump={i => setLbI(i)}/>}
    </div>
  );
}

/* ─── ABOUT ───────────────────────────────────────────────── */
function About({ setPage }) {
  useScrollReveal();
  return (
    <div style={{ paddingTop:80, background:"var(--bg)" }}>
      <section style={{ position:"relative", height:"62vh", overflow:"hidden" }}>
        <img src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1800&q=85" alt=""
          style={{ position:"absolute", inset:0, width:"100%", height:"100%",
                   objectFit:"cover", filter:"brightness(0.26)" }}/>
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,transparent 30%,var(--bg) 100%)" }}/>
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"flex-end", padding:"0 60px 80px" }}>
          <div className="reveal">
            <Label>Our Story</Label>
            <h1 style={{ fontSize:"clamp(3rem,8vw,6rem)", fontWeight:300,
                         color:"#FAFAF8", lineHeight:0.9, marginTop:18 }}>
              About<br/><em style={{ color:"var(--gold)" }}>WhiteEvents</em>
            </h1>
          </div>
        </div>
      </section>

      <section style={{ padding:"80px 60px", maxWidth:1100, margin:"0 auto",
                        display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))",
                        gap:76, alignItems:"center" }}>
        <div className="reveal-left">
          <Label>Meet Farah</Label>
          <h2 style={{ fontSize:"clamp(1.6rem,3.2vw,2.3rem)", fontWeight:300, lineHeight:1.1,
                       color:"var(--text-head)", marginBottom:28, marginTop:18 }}>
            The Woman Behind<br/>the <em style={{ color:"var(--gold)" }}>Magic</em>
          </h2>
          <blockquote style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                               fontSize:"1.1rem", color:"var(--quote-col)",
                               borderLeft:"2px solid var(--gold)", paddingLeft:22,
                               marginBottom:28, lineHeight:1.78 }}>
            "I started WhiteEvents with one belief: that love deserves to be celebrated beautifully, without compromise."
          </blockquote>
          <p style={{ fontWeight:200, fontSize:"0.84rem", lineHeight:1.98, color:"var(--text-muted)", marginBottom:16 }}>
            Born and raised in Beirut, Farah discovered her passion for event design while planning her sister's wedding. What began as a labour of love grew into a career defined by obsession and craft.
          </p>
          <p style={{ fontWeight:200, fontSize:"0.84rem", lineHeight:1.98, color:"var(--text-muted)" }}>
            Today, over 200 weddings later, she leads a team of creatives and coordinators who share her commitment to the extraordinary.
          </p>
        </div>
        <div className="reveal-right" style={{ position:"relative" }}>
          <img src="https://images.unsplash.com/photo-1529636444744-adffc9135a5e?w=700&q=85"
            alt="Farah" style={{ width:"100%", aspectRatio:"3/4", objectFit:"cover" }}/>
          <div style={{ position:"absolute", bottom:-20, right:-20, width:"50%", aspectRatio:"1",
                        border:"1px solid var(--border)", zIndex:-1 }}/>
        </div>
      </section>

      <section style={{ padding:"80px 60px", background:"var(--bg-surface)", borderTop:"1px solid var(--border)" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div className="reveal" style={{ textAlign:"center", marginBottom:60 }}>
            <Label style={{ justifyContent:"center" }}>What Guides Us</Label>
            <h2 style={{ fontSize:"clamp(1.6rem,3.2vw,2.3rem)", fontWeight:300,
                         color:"var(--text-head)", marginTop:18 }}>Our Values</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:2 }}>
            {[["01","Artistry","Every element treated as a considered brushstroke in the canvas of your day."],
              ["02","Integrity","Transparent communication, honest counsel, and absolute reliability."],
              ["03","Dedication","We pour ourselves entirely into every celebration we're trusted with."],
              ["04","Elegance","Refined taste and timeless design as the guiding principle of everything we create."]
            ].map(([n,t,d], i) => (
              <div key={t} className={`glow-card reveal d${i+1}`}
                style={{ padding:"36px 28px", background:"var(--bg-card)", border:"1px solid var(--border)" }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"0.7rem",
                              letterSpacing:"0.25em", color:"var(--gold)", opacity:0.38, marginBottom:14 }}>{n}</div>
                <h3 style={{ fontFamily:"'Fraunces',serif", fontSize:"1.05rem",
                             fontWeight:300, color:"var(--text-head)", marginBottom:12 }}>{t}</h3>
                <p style={{ fontWeight:200, fontSize:"0.78rem", lineHeight:1.88, color:"var(--text-muted)" }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="reveal" style={{ background:"var(--bg-surface)", borderTop:"1px solid var(--border)",
                                       padding:"76px 60px", textAlign:"center" }}>
        <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:"clamp(1.6rem,3.2vw,2.4rem)",
                     fontWeight:300, color:"var(--text-head)", marginBottom:14 }}>Ready to Begin Your Story?</h2>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                    fontSize:"1.05rem", color:"var(--text-muted)", marginBottom:40 }}>
          We'd love to be part of your most beautiful chapter.
        </p>
        <MagneticButton onClick={() => { setPage("booking"); window.scrollTo(0,0); }}>Book a Consultation →</MagneticButton>
      </div>
    </div>
  );
}

/* ─── SERVICES ────────────────────────────────────────────── */
function Services({ setPage }) {
  useScrollReveal();
  return (
    <div style={{ paddingTop:80, background:"var(--bg)" }}>
      <section style={{ position:"relative", height:"48vh", overflow:"hidden" }}>
        <img src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1800&q=85" alt=""
          style={{ position:"absolute", inset:0, width:"100%", height:"100%",
                   objectFit:"cover", filter:"brightness(0.23)" }}/>
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,transparent 35%,var(--bg) 100%)" }}/>
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"flex-end", padding:"0 60px 76px" }}>
          <div className="reveal">
            <Label>What We Do</Label>
            <h1 style={{ fontSize:"clamp(2.5rem,7vw,5.5rem)", fontWeight:300,
                         color:"#FAFAF8", lineHeight:0.9, marginTop:18 }}>
              Our<br/><em style={{ color:"var(--gold)" }}>Services</em>
            </h1>
          </div>
        </div>
      </section>

      <section style={{ padding:"80px 60px", maxWidth:1100, margin:"0 auto" }}>
        {SERVICES.map((sv, i) => (
          <div key={i} style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",
                                gap:60, alignItems:"center", paddingBottom:76, marginBottom:76,
                                borderBottom:i < SERVICES.length-1 ? "1px solid var(--border)" : "none" }}>
            <div className={i%2===0 ? "reveal-left" : "reveal-right"} style={{ order:i%2===0 ? 1 : 2 }}>
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:22 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"0.7rem",
                              letterSpacing:"0.25em", color:"var(--gold)", opacity:0.45 }}>{sv.n}</div>
                <div style={{ flex:1, height:1, background:"var(--border)" }}/>
                <div style={{ fontSize:"1.15rem", color:"var(--gold)" }}>{sv.ic}</div>
              </div>
              <h2 style={{ fontSize:"clamp(1.4rem,2.8vw,1.9rem)", fontWeight:300,
                           color:"var(--text-head)", marginBottom:18, lineHeight:1.1 }}>{sv.title}</h2>
              <p style={{ fontWeight:200, fontSize:"0.84rem", lineHeight:1.98, color:"var(--text-muted)", marginBottom:30 }}>{sv.body}</p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px 18px" }}>
                {sv.tags.map((t, j) => (
                  <div key={j} style={{ display:"flex", alignItems:"center", gap:10,
                                        fontWeight:200, fontSize:"0.7rem", color:"var(--text-muted)" }}>
                    <div style={{ width:13, height:1, background:"var(--gold)", opacity:0.45, flexShrink:0 }}/>{t}
                  </div>
                ))}
              </div>
            </div>
            <div className={`iz ${i%2===0 ? "reveal-right" : "reveal-left"}`}
              style={{ order:i%2===0 ? 2 : 1, overflow:"hidden" }}>
              <img src={sv.img} alt={sv.title}
                style={{ width:"100%", aspectRatio:"4/3", objectFit:"cover" }}/>
            </div>
          </div>
        ))}
      </section>

      <div className="reveal" style={{ padding:"76px 60px", textAlign:"center" }}>
        <h2 style={{ fontFamily:"'Fraunces',serif", fontSize:"clamp(1.6rem,3.2vw,2.4rem)",
                     fontWeight:300, color:"var(--text-head)", marginBottom:14 }}>Let's Start Planning Together</h2>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                    fontSize:"1.05rem", color:"var(--text-muted)", marginBottom:40 }}>
          Every extraordinary wedding begins with a single conversation.
        </p>
        <MagneticButton onClick={() => { setPage("booking"); window.scrollTo(0,0); }}>Book a Consultation →</MagneticButton>
      </div>
    </div>
  );
}

/* ─── BOOKING ─────────────────────────────────────────────── */
function Booking() {
  const [form, setForm]     = useState({ name:"", phone:"", email:"", date:"", service:"", message:"" });
  const [errs, setErrs]     = useState({});
  const [done, setDone]     = useState(false);
  const [loading, setLoading] = useState(false);
  useScrollReveal();

  const validate = () => {
    const e = {};
    if (!form.name.trim())  e.name  = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.date)         e.date  = "Required";
    if (!form.message.trim()) e.message = "Required";
    return e;
  };
  const submit = () => {
    const e = validate(); setErrs(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setDone(true); }, 1600);
  };

  const FI = { width:"100%", background:"transparent", border:"none",
               borderBottom:"1px solid var(--input-bdr)", padding:"13px 0",
               fontSize:"0.88rem", color:"var(--text)", fontWeight:200,
               outline:"none", transition:"border-color 0.28s" };
  const FL = { display:"block", fontSize:"0.6rem", letterSpacing:"0.28em",
               textTransform:"uppercase", color:"var(--label-col)", fontWeight:300, marginBottom:7 };
  const Field = ({ label, name, type="text", textarea }) => (
    <div style={{ marginBottom:28 }}>
      <label style={FL}>{label}</label>
      {textarea
        ? <textarea rows={4} value={form[name]}
            onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} style={{ ...FI, resize:"vertical" }}
            onFocus={e => e.target.style.borderColor="var(--gold)"}
            onBlur={e  => e.target.style.borderColor="var(--input-bdr)"}/>
        : <input type={type} value={form[name]}
            onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} style={FI}
            onFocus={e => e.target.style.borderColor="var(--gold)"}
            onBlur={e  => e.target.style.borderColor="var(--input-bdr)"}/>
      }
      {errs[name] && <div style={{ fontSize:"0.62rem", color:"#c0392b", marginTop:5, fontWeight:200 }}>{errs[name]}</div>}
    </div>
  );

  return (
    <div style={{ paddingTop:80, background:"var(--bg)", minHeight:"100vh" }}>
      <section style={{ position:"relative", height:"38vh", overflow:"hidden" }}>
        <img src="https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=1800&q=85" alt=""
          style={{ position:"absolute", inset:0, width:"100%", height:"100%",
                   objectFit:"cover", filter:"brightness(0.18)" }}/>
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,transparent 25%,var(--bg) 100%)" }}/>
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"flex-end", padding:"0 60px 66px" }}>
          <div className="reveal">
            <Label>Let's Talk</Label>
            <h1 style={{ fontSize:"clamp(2.5rem,6vw,4.5rem)", fontWeight:300,
                         color:"#FAFAF8", lineHeight:0.9, marginTop:18 }}>
              Book a<br/><em style={{ color:"var(--gold)" }}>Consultation</em>
            </h1>
          </div>
        </div>
      </section>

      <section style={{ padding:"68px 60px 96px", maxWidth:1060, margin:"0 auto",
                        display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))", gap:76 }}>
        <div className="reveal-left">
          <Label>Get in Touch</Label>
          <p style={{ fontWeight:200, fontSize:"0.84rem", lineHeight:1.98, color:"var(--text-muted)", marginBottom:44, marginTop:22 }}>
            Fill in the form and we'll respond within 24 hours to schedule your complimentary consultation.
          </p>
          {[["📍","Location","Beirut, Lebanon"],["📞","Phone","+961 71 000 000"],
            ["✉","Email","farah@whiteevents.com"],["🕐","Hours","Mon–Sat, 10AM–7PM"]].map(([ic,l,v]) => (
            <div key={l} style={{ display:"flex", gap:16, alignItems:"flex-start", marginBottom:28 }}>
              <div style={{ width:38, height:38, border:"1px solid var(--border)", display:"flex",
                            alignItems:"center", justifyContent:"center", fontSize:"0.88rem",
                            flexShrink:0, transition:"border-color 0.25s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor="var(--gold)"}
                onMouseLeave={e => e.currentTarget.style.borderColor="var(--border)"}
              >{ic}</div>
              <div>
                <div style={{ fontWeight:200, fontSize:"0.58rem", letterSpacing:"0.25em",
                              textTransform:"uppercase", color:"var(--label-col)", marginBottom:3 }}>{l}</div>
                <div style={{ fontWeight:200, fontSize:"0.83rem", color:"var(--text-muted)" }}>{v}</div>
              </div>
            </div>
          ))}
          <div style={{ marginTop:48, padding:"26px 24px", borderLeft:"2px solid var(--gold)",
                        background:"rgba(200,169,110,0.04)" }}>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                        fontSize:"1rem", color:"var(--quote-col)", lineHeight:1.82 }}>
              "Your wedding day should feel effortless, joyful, and completely you."
            </p>
            <div style={{ fontWeight:200, fontSize:"0.6rem", letterSpacing:"0.2em",
                          textTransform:"uppercase", color:"var(--gold)", marginTop:12 }}>— Farah</div>
          </div>
        </div>

        {done ? (
          <div className="reveal-right"
            style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                     textAlign:"center", padding:"56px 36px",
                     background:"var(--bg-card)", border:"1px solid var(--border)" }}>
            <div style={{ fontFamily:"'Fraunces',serif", fontSize:"3rem", color:"var(--gold)",
                          marginBottom:24, animation:"pulse 2s ease-in-out infinite" }}>✦</div>
            <h3 style={{ fontFamily:"'Fraunces',serif", fontSize:"1.5rem", fontWeight:300,
                         color:"var(--gold)", marginBottom:16 }}>Thank You</h3>
            <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", fontWeight:300,
                        fontSize:"1.05rem", color:"var(--text-muted)", lineHeight:1.85 }}>
              Your message has been received. We'll be in touch within 24 hours.
            </p>
          </div>
        ) : (
          <div className="reveal-right">
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 22px" }}>
              <Field label="Full Name *" name="name"/>
              <Field label="Phone *" name="phone" type="tel"/>
            </div>
            <Field label="Email *" name="email" type="email"/>
            <Field label="Event Date *" name="date" type="date"/>
            <div style={{ marginBottom:28 }}>
              <label style={FL}>Service</label>
              <select value={form.service}
                onChange={e => setForm(f => ({ ...f, service: e.target.value }))} style={{ ...FI }}
                onFocus={e => e.target.style.borderColor="var(--gold)"}
                onBlur={e  => e.target.style.borderColor="var(--input-bdr)"}
              >
                <option value="">Select a service...</option>
                {["Full Wedding Planning","Decoration & Design","Venue Coordination","Event Management"].map(o => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <Field label="Tell Us About Your Event *" name="message" textarea/>
            <MagneticButton onClick={submit} disabled={loading}
              style={{ width:"100%", justifyContent:"center", opacity:loading ? 0.7 : 1 }}>
              {loading ? "Sending..." : "Send Request →"}
            </MagneticButton>
            <div style={{ fontWeight:200, fontSize:"0.62rem", letterSpacing:"0.1em",
                          color:"var(--text-muted)", textAlign:"center", marginTop:16 }}>
              We respond within 24 hours · Your data is private & secure
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/* ─── APP ROOT ────────────────────────────────────────────── */
export default function App() {
  const [page, setPage]       = useState("home");
  const [pageKey, setPageKey] = useState(0);
  const [weddings, setWeddings] = useState([]);
  const { light, toggle }     = useTheme();

  const handleSetPage = useCallback((p) => {
    setPage(p);
    setPageKey(k => k + 1);
  }, []);

  useEffect(() => {
    const load = () => setWeddings(getWeddings());
    load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
  }, []);

  const pages = {
    home:     <Home     setPage={handleSetPage} weddings={weddings} light={light}/>,
    gallery:  <Gallery  weddings={weddings}/>,
    about:    <About    setPage={handleSetPage}/>,
    services: <Services setPage={handleSetPage}/>,
    booking:  <Booking/>,
  };

  return (
    <>
      <CustomCursor/>
      <ScrollProgress/>
      <Nav page={page} setPage={handleSetPage} light={light} toggleTheme={toggle}/>
      <main key={pageKey} className="page-enter">
        {pages[page]}
      </main>
      <Footer setPage={handleSetPage}/>
    </>
  );
}
