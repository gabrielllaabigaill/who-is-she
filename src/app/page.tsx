"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimationControls, useMotionValue, useScroll, useSpring } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { X } from "lucide-react";
import { albums, details, face, letter, me, photos, sides } from "@/data/gabriella";
const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

// Scene 3D dilewati jika perangkat tidak mendukung WebGL
class Safe extends Component<{ children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

// Reaksi saat benda diketuk: [partikel, warna, gerakan]
const fx: Record<string, [string, string, Record<string, number[]>]> = {
  bow: ["♥", "#e8639a", { rotate: [0, -20, 20, -10, 0], scale: [1, 1.25, 1] }],
  ribbon: ["♥", "#9275B9", { skewX: [0, 20, -20, 10, 0], y: [0, -20, 0] }],
  moon: ["☾", "#9275B9", { rotate: [0, 360] }],
  star: ["★", "#f0a93b", { rotate: [0, 720], scale: [1, 1.5, 1] }],
  planet: ["✦", "#7d6bd0", { rotateY: [0, 360], scale: [1, 1.2, 1] }],
  butterfly: ["✿", "#e8639a", { x: [0, 60, -40, 0], y: [0, -70, -30, 0], scaleX: [1, 0.4, 1, 0.4, 1] }],
  flower: ["❀", "#e8639a", { scale: [1, 0.4, 1.4, 1], rotate: [0, 180, 360] }],
  notes: ["♫", "#9275B9", { y: [0, -35, 0, -18, 0] }],
  headphones: ["♪", "#e8639a", { scale: [1, 1.2, 0.9, 1.2, 0.9, 1] }],
  heart: ["♥", "#e2365f", { scale: [1, 1.5, 1, 1.3, 1] }],
  key: ["✧", "#d69a2d", { rotate: [0, 90, 0] }],
  bottle: ["★", "#e8639a", { rotate: [0, -25, 25, -25, 25, 0] }],
  shooting: ["✦", "#f0a93b", { x: [0, 160, -120, 0], y: [0, -80, 60, 0], opacity: [1, 0, 0, 1] }],
  bubble: ["○", "#7d6bd0", { scale: [1, 1.8, 0, 1], opacity: [1, 0, 0, 1] }],
  sparkle: ["✧", "#d69a2d", { rotate: [0, 180], scale: [1, 2, 1] }],
  petal: ["❀", "#e8639a", { y: [0, 90, 0], rotate: [0, 360] }],
};
function Art({ n, c, d = 0 }: { n: string; c: string; d?: number }) {
  const [burst, setBurst] = useState(0), ctl = useAnimationControls();
  const [icon, color, move] = fx[n] ?? ["✦", "#9275B9", { rotate: [0, -12, 12, 0], scale: [1, 1.2, 1] }];
  useEffect(() => { if (!burst) return; const t = setTimeout(() => setBurst(0), 1500); return () => clearTimeout(t); }, [burst]);
  return <button type="button" aria-label={`Mainkan ${n}`} className={`art absolute z-[15] ${c}`} onClick={() => { setBurst(v => v + 1); ctl.start(move, { duration: 1.2 }); }}>
    <motion.span className="block" animate={ctl}><img src={`/assets/deco/${n}.png`} alt="" className={`a-${n} w-full`} style={{ animationDelay: `${d}s` }} /></motion.span>
    {burst > 0 && Array.from({ length: 10 }, (_, i) => <motion.span key={`${burst}-${i}`} className="pointer-events-none absolute left-1/2 top-1/2 text-2xl" style={{ color }}
      initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }} animate={{ x: Math.cos(i * 0.63) * (60 + (i % 3) * 20), y: Math.sin(i * 0.63) * (60 + (i % 3) * 20) - 30, opacity: 0, scale: 1.4 }} transition={{ duration: 1.4 }}>{icon}</motion.span>)}
  </button>;
}
function Magnetic({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  const x = useSpring(0), y = useSpring(0);
  return <motion.button className="btn relative" style={{ x, y }} onClick={onClick}
    onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.x - r.width / 2) * 0.3); y.set((e.clientY - r.y - r.height / 2) * 0.3); }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.button>;
}
function Tilt({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  const x = useSpring(0), y = useSpring(0);
  return <motion.button onClick={onClick} className="glass p-6 w-72" style={{ rotateX: x, rotateY: y, transformPerspective: 800 }}
    onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); y.set(((e.clientX - r.x) / r.width - 0.5) * 20); x.set(-((e.clientY - r.y) / r.height - 0.5) * 20); }}
    onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</motion.button>;
}
function Cursor() {
  const x = useMotionValue(-99), y = useMotionValue(-99), sx = useSpring(x, { stiffness: 400, damping: 30 }), sy = useSpring(y, { stiffness: 400, damping: 30 });
  const tx = useSpring(x, { stiffness: 90, damping: 18 }), ty = useSpring(y, { stiffness: 90, damping: 18 });
  const [on, setOn] = useState(false), [big, setBig] = useState(false);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    setOn(true);
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setBig(!!(e.target as Element).closest("button")); };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, [x, y]);
  if (!on) return null;
  return <>
    <motion.div className="fixed left-0 top-0 z-[99] pointer-events-none text-pink-400" style={{ x: tx, y: ty }}>✦</motion.div>
    <motion.div className="fixed left-0 top-0 z-[99] pointer-events-none size-4 -ml-2 -mt-2 rounded-full bg-[#B9A1E5] shadow-[0_0_20px_8px_#B9A1E5aa]" style={{ x: sx, y: sy }} animate={{ scale: big ? 2.2 : 1 }} />
  </>;
}
// Tampilkan foto jika file-nya ada, jika belum tampilkan placeholder
function Photo({ src, alt, fit = "bg-cover" }: { src: string; alt: string; fit?: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { setOk(false); const i = new window.Image(); i.onload = () => setOk(true); i.src = src; return () => { i.onload = null; }; }, [src]);
  return ok ? <div role="img" aria-label={alt} onContextMenu={e => e.preventDefault()} onDragStart={e => e.preventDefault()} className={`size-full select-none bg-center bg-no-repeat [-webkit-touch-callout:none] ${fit}`} style={{ backgroundImage: `url(${src})` }} /> : <span className="p-3 text-center text-sm">Foto: {src.split("/").pop()}</span>;
}
const menu = [["home", "Home"], ["universe", "Her universe"], ["world", "Her world"], ["music", "Music"], ["memories", "Memories"], ["letter", "Letter"]];

export default function Page() {
  const [open, setOpen] = useState(false), [active, setActive] = useState("home"), [wipe, setWipe] = useState(false);
  const [info, setInfo] = useState<string[] | null>(null), [album, setAlbum] = useState<number | null>(null), [photo, setPhoto] = useState<number | null>(null);
  const [mail, setMail] = useState(false), [typed, setTyped] = useState(0);
  const lenis = useRef<Lenis | null>(null), track = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null), dragged = useRef(false);
  const { scrollYProgress } = useScroll();
  const [fine, setFine] = useState(false);
  useEffect(() => { setFine(matchMedia("(pointer: fine)").matches); }, []);
  const go = (id: string) => { setOpen(false); const el = document.getElementById(id); if (!el) return; lenis.current ? lenis.current.scrollTo(el) : el.scrollIntoView(); };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (t: number) => lenis.current?.raf(t * 1000);
    if (!calm) { lenis.current = new Lenis(); lenis.current.on("scroll", ScrollTrigger.update); gsap.ticker.add(tick); }
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      gsap.to(t, { x: () => -(t.scrollWidth - innerWidth), ease: "none", scrollTrigger: { trigger: wrap.current, pin: true, scrub: 1, end: () => "+=" + (t.scrollWidth - innerWidth), invalidateOnRefresh: true } });
    });
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-50% 0px -50% 0px" });
    menu.forEach(([id]) => io.observe(document.getElementById(id)!));
    return () => { mm.revert(); io.disconnect(); gsap.ticker.remove(tick); lenis.current?.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => {
    if (!mail || typed >= letter.length) return;
    const t = setTimeout(() => setTyped(typed + 1), 28);
    return () => clearTimeout(t);
  }, [mail, typed]);

  return <MotionConfig reducedMotion="user"><main>
    <Cursor />
    <motion.div className="fixed top-0 inset-x-0 h-1 z-50 origin-left bg-gradient-to-r from-[#F2BBD8] to-[#9275B9]" style={{ scaleX: scrollYProgress }} />
    <div className={`fixed right-4 top-4 z-50 flex flex-col items-end gap-2 ${mail && active === "letter" ? "invisible" : ""}`}>
      <Magnetic onClick={() => setOpen(!open)}>{open ? "Close" : "Explore"}</Magnetic>
      <AnimatePresence>{open && <motion.nav initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="glass p-3 flex flex-col origin-top-right">
        {menu.map(([id, label]) => <button key={id} onClick={() => go(id)} className={`px-6 py-3 text-left rounded-full ${active === id ? "bg-[#D8C9F4] font-semibold" : ""}`}>{label}</button>)}
      </motion.nav>}</AnimatePresence>
    </div>
    <AnimatePresence>{wipe && <motion.div className="fixed inset-0 z-40 bg-[#D8C9F4]" initial={{ clipPath: "circle(0% at 50% 80%)" }} animate={{ clipPath: "circle(150% at 50% 80%)" }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} onAnimationComplete={() => { if (!wipe) return; go("universe"); setTimeout(() => setWipe(false), 900); }} />}</AnimatePresence>

    <section id="home" className="overflow-hidden text-center">
      <Art n="bubble" c="w-10 md:w-20 left-[18%] top-1/2" /><Art n="sparkle" c="w-8 md:w-14 right-[20%] top-1/3" />
      <Safe><Scene /></Safe>
      <Art n="moon" c="w-32 md:w-64 left-2 top-16" /><Art n="planet" c="w-28 md:w-60 right-0 top-28" d={1} /><Art n="bow" c="w-24 md:w-48 left-4 bottom-6" d={2} /><Art n="butterfly" c="w-24 md:w-44 right-6 bottom-16" d={3} /><Art n="shooting" c="w-40 md:w-72 left-1/4 top-10" d={1.5} />
      <motion.h1 initial={{ opacity: 0, letterSpacing: "0.3em" }} animate={wipe ? { scale: 1.4, opacity: 0 } : { opacity: 1, scale: 1, letterSpacing: "-0.03em" }} transition={{ duration: 1.4 }} className="relative text-[clamp(3.5rem,15vw,12rem)] font-extrabold">WHO IS SHE?</motion.h1>
      <p className="relative text-lg tracking-widest">{me.name}</p>
      <p className="relative script">Welcome to my little universe.</p>
      <p className="relative max-w-md">A little glimpse into the girl behind the story.</p>
      <Magnetic onClick={() => setWipe(true)}>Enter her world</Magnetic>
    </section>

    <section id="universe">
      <Art n="ribbon" c="w-20 md:w-44 left-2 top-6" /><Art n="speech" c="w-24 md:w-52 right-3 bottom-6" />
      <h2>Every girl has a universe of her own.</h2>
      <div className="relative w-48 md:w-64 aspect-[3/4] rounded-t-full rounded-b-3xl overflow-hidden border-8 border-white shadow-2xl bg-[#D8C9F4] grid place-items-center"><Photo src={face} alt={me.name} /></div>
      <div className="relative w-[min(90vw,34rem)] aspect-square grid place-items-center">
        <img src="/assets/deco/orbit.png" alt="" className="a-orbit absolute w-full" />
        <div className="glass !rounded-full size-56 grid place-content-center text-center p-4"><motion.div key={info?.[0] ?? "name"} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} aria-live="polite"><h3 className="text-3xl">{info ? info[0] : me.name}</h3><p className="script">{info ? info[1] : "Tap an object"}</p></motion.div></div>
        {[["moon", "Birthday", me.birthday, "left-0 top-0"], ["star", "Height", me.height, "right-0 top-4"], ["heart", "Weight", me.weight, "left-2 bottom-4"], ["planet", "Full name", me.name, "right-0 bottom-0"]].map(([n, t, v, c]) =>
          <motion.button key={n} aria-label={t} onClick={() => setInfo([t, v])} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} className={`absolute w-16 sm:w-24 ${c}`}><img src={`/assets/deco/${n}.png`} alt="" className={`a-${n}`} /></motion.button>)}
      </div>
    </section>

    <div id="world" ref={wrap} className="overflow-hidden">
      <div ref={track} className="flex flex-col md:flex-row md:w-max">
        {sides.map(([title, text, art], i) => <section key={title} className={`md:w-screen text-center ${["", "md:!items-start md:!pl-40", "!justify-end", "md:!items-end md:!pr-40", "!justify-start !pt-32"][i]}`}>
          <Art n={art} c={["w-56 left-10 top-20", "w-64 right-20", "w-48 top-24", "w-56 left-24", "w-40 bottom-24"][i]} />
          <h2 className="relative max-w-2xl">{title}</h2><p className="relative script max-w-xl">{text}</p>
        </section>)}
      </div>
    </div>

    <section id="music">
      <Art n="player" c="w-48 md:w-80 left-4 bottom-4" />
      <Art n="headphones" c="w-24 md:w-44 left-2 top-10" /><Art n="notes" c="w-20 md:w-40 right-4 top-16" d={2} />
      <h2>Her music universe</h2>
      <div className="flex flex-wrap justify-center gap-8">{albums.map((a, i) => <Tilt key={a.title} onClick={() => setAlbum(album === i ? null : i)}>
        <div className="spin mx-auto size-56 rounded-full grid place-items-center bg-[repeating-radial-gradient(#45344F_0_3px,#5b4668_4px_6px)]">
          <div className="size-28 rounded-full overflow-hidden bg-[#F2BBD8] grid place-items-center text-sm">{a.cover ? <img src={a.cover} alt={a.title} className="size-full object-cover" /> : a.artist}</div></div>
        <h3 className="mt-4 text-xl">{a.title}</h3><p>{a.artist}</p>
        {album === i && <div className="wave mt-3">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ animationDelay: `${k * 0.09}s` }} />)}</div>}
      </Tilt>)}</div>
      {album !== null && <a className="btn" target="_blank" rel="noreferrer" href={`https://open.spotify.com/search/${encodeURIComponent(albums[album].artist + " " + albums[album].title)}`}>Find {albums[album].title} on Spotify</a>}
    </section>

    <section id="memories">
      <Art n="stamp" c="w-16 md:w-32 right-4 top-8" /><Art n="window" c="w-28 md:w-60 left-4 bottom-6" />
      <h2>Memory lane</h2><p>Tap a photo to enlarge.</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-10 w-full max-w-3xl">{photos.map((p, i) => <motion.button key={i} drag={fine} dragSnapToOrigin={false} dragMomentum={false} onDragStart={() => { dragged.current = true; }} onPointerDown={() => { dragged.current = false; }} onClick={() => { if (!dragged.current) setPhoto(i); }}
        initial={{ opacity: 0, rotate: 0 }} whileInView={{ opacity: 1, rotate: [-8, 5, -3, 9][i % 4] }} whileHover={{ scale: 1.08 }} viewport={{ once: true }} className={`bg-white p-3 pb-6 shadow-xl w-full ${i % 2 ? "mt-8" : ""}`}>
        <div className="aspect-[3/4] bg-[#D8C9F4] grid place-items-center overflow-hidden"><Photo src={p.src} alt={p.caption} /></div><p className="script !text-2xl">{p.caption}</p></motion.button>)}</div>
    </section>

    <section id="details">
      <Art n="note" c="w-20 md:w-44 left-3 bottom-4" /><Art n="heart" c="w-14 md:w-24 left-8 top-10" />
      <Art n="ribbon" c="w-32 md:w-60 right-0 top-6" />
      <h2>Little details</h2>
      <div className="relative z-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 w-full max-w-4xl pt-6">{details.map(([k, v], i) => <motion.div key={k} initial={{ opacity: 0, rotate: 0 }} whileInView={{ opacity: 1, rotate: i % 2 ? 1.5 : -1.5 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} whileHover={{ y: -10, rotate: 0 }} whileTap={{ scale: 0.96 }}
        className={`relative rounded-[2rem] border-4 border-white p-3 shadow-[0_18px_40px_#9275b944] bg-gradient-to-br ${i % 2 ? "from-[#D8C9F4] to-[#FFF9FD]" : "from-[#F2BBD8] to-[#FFF9FD]"}`}>
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-3 h-7 w-24 bg-white/70 border-x-4 border-dotted border-[#E9A9CC] shadow" />
        <img src={`/assets/deco/${["flower", "heart", "stamp", "headphones", "star", "butterfly"][i]}.png`} alt="" className="absolute -top-8 -right-3 w-16 drop-shadow-lg" />
        <div className="h-full rounded-[1.4rem] border-2 border-dashed border-[#B9A1E5] px-5 py-8 text-center">
          <h3 className="text-2xl">{k}</h3><p className="my-2 text-[#E9A9CC]">✦ ♡ ✦</p><p className="font-[Cormorant_Garamond] italic text-2xl">{v}</p>
        </div>
      </motion.div>)}</div>
    </section>

    <section id="letter">
      {!mail && <><Art n="key" c="w-16 md:w-28 left-6 top-20" /><Art n="bottle" c="w-20 md:w-32 right-6 bottom-20" d={2} /></>}
      <h2>A little note for you.</h2>
      <motion.button key={mail ? "open" : "closed"} initial={{ opacity: 0, scale: 0.8, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
        aria-label={mail ? "Tutup surat" : "Buka surat"} onClick={() => { setMail(!mail); setTyped(0); }} className="relative z-10 w-[min(85vw,26rem)]">
        <img src={`/assets/deco/amplop-${mail ? "open" : "closed"}.png`} alt="" className="w-full drop-shadow-2xl" />
      </motion.button>
      <p className="relative -mt-4">{mail ? "Ketuk amplop untuk menutup" : "Ketuk amplop untuk membuka"}</p>
      {mail && <motion.div initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} onClick={() => setTyped(letter.length)}
        className="relative z-20 w-full max-w-xl bg-[#FBEDEA] border-4 border-double border-[#E58BA8] rounded-md shadow-2xl p-6 md:p-10">
        <div className="grid whitespace-pre-line font-[Cormorant_Garamond] italic text-xl md:text-2xl leading-relaxed">
          <p aria-hidden className="invisible [grid-area:1/1]">{letter}</p>
          <p className="[grid-area:1/1]">{letter.slice(0, typed)}{typed < letter.length && <span className="animate-pulse">|</span>}</p>
        </div>
      </motion.div>}
    </section>

    <section id="bye" className="text-center bg-gradient-to-b from-transparent via-[#D8C9F4] to-[#F2BBD8]">
      <Art n="moon" c="w-28 md:w-52 right-4 top-10" /><Art n="star" c="w-16 md:w-28 left-6 top-32" d={2} /><Art n="flower" c="w-20 md:w-36 left-10 bottom-16" d={1} />
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 2 }} className="relative grid gap-6 justify-items-center">
        <h2>Thank you for visiting my little universe.</h2><p className="script">There&apos;s always more to discover.</p><p className="tracking-widest">{me.name}</p>
        <Magnetic onClick={() => go("home")}>Back to top</Magnetic>
      </motion.div>
    </section>

    <AnimatePresence>{photo !== null && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-[#45344Fee] grid place-items-center p-6 text-white" onClick={() => setPhoto(null)}>
      <button aria-label="Close photo" className="absolute top-5 right-5"><X /></button>
      <div className="w-[min(80vw,22rem,52svh)] aspect-[3/4] grid place-items-center"><Photo src={photos[photo].src} alt={photos[photo].caption} fit="bg-contain" /></div>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>;
}
