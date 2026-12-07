import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Ref, SVGProps } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getVideoPoster, REELS } from "../data";

gsap.registerPlugin(ScrollTrigger);

/* Same palette as the hero strips: rust, amber, sage, terracotta, khaki, olive */
const TONES = [
    ["#b5421e", "#2a1208"],
    ["#d9a441", "#3a260c"],
    ["#8a8c6c", "#23241a"],
    ["#c95f2b", "#2b140a"],
    ["#a8906a", "#1f1810"],
    ["#4f5037", "#14150d"],
];

const BG_COLOR = "#09090b";
const pad = (n: number) => String(n).padStart(2, "0");
const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/* Sprocket-hole rail used on both sides of every reel frame */
const RAIL = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 150'%3E%3Crect x='24' y='42' width='52' height='66' rx='14' fill='%2309090b'/%3E%3C/svg%3E")`,
    backgroundSize: "100% auto",
    backgroundRepeat: "repeat-y",
};

const Chevron = ({ dir = "right" }: { dir?: "left" | "right" }) => (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${dir === "left" ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 5l7 7-7 7" />
    </svg>
);

const PlayIcon = ({ className }: { className: string }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
);

const SoundIcon = ({ on }: { on: boolean }) => (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6m0-6-5 6" />}
    </svg>
);

/* Slow-moving film band behind the slider (same construction as the hero strips) */
function FilmBand({ id, className = "", ...rest }: { id: string; className?: string } & SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 3200 240" className={`h-auto ${className}`} aria-hidden="true" focusable="false" {...rest}>
            <defs>
                <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#222" />
                    <stop offset="1" stopColor="#121212" />
                </linearGradient>
                {TONES.map(([from, to], i) => (
                    <linearGradient key={i} id={`${id}-t${i}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={from} />
                        <stop offset="1" stopColor={to} />
                    </linearGradient>
                ))}
                <pattern id={`${id}-holes`} width="40" height="240" patternUnits="userSpaceOnUse">
                    <rect x="9" y="10" width="22" height="16" rx="4" fill="#000" />
                    <rect x="9" y="214" width="22" height="16" rx="4" fill="#000" />
                </pattern>
                <mask id={`${id}-cut`}>
                    <rect width="3200" height="240" fill="#fff" />
                    <rect width="3200" height="240" fill={`url(#${id}-holes)`} />
                </mask>
            </defs>
            <rect width="3200" height="240" fill={`url(#${id}-base)`} mask={`url(#${id}-cut)`} />
            {Array.from({ length: 20 }, (_, i) => (
                <rect key={i} x={i * 160 + 6} y="44" width="148" height="152" rx="6" fill={`url(#${id}-t${i % TONES.length})`} fillOpacity="0.7" stroke="#fff" strokeOpacity="0.08" strokeWidth="2" />
            ))}
        </svg>
    );
}

function ReelCard({
    reel,
    index,
    total,
    isActive,
    muted,
    paused,
    onSelect,
    onToggleSound,
    cardRef,
    videoRef,
}: {
    reel: (typeof REELS)[number];
    index: number;
    total: number;
    isActive: boolean;
    muted: boolean;
    paused: boolean;
    onSelect: () => void;
    onToggleSound: () => void;
    cardRef: Ref<HTMLElement>;
    videoRef: Ref<HTMLVideoElement>;
}) {
    const bar = useRef<HTMLDivElement | null>(null);
    const [broken, setBroken] = useState(false);
    const [from, to] = TONES[index % TONES.length];
    const hasVideo = Boolean(reel.src) && !broken;
    const poster = reel.poster || getVideoPoster(reel.src);

    return (
        <article
            ref={cardRef}
            role="group"
            aria-label={`Reel ${index + 1} of ${total}: ${reel.title}`}
            onClick={onSelect}
            className="absolute left-1/2 top-0 h-[var(--card-h)] w-[calc(var(--card-h)_*_9_/_16)] cursor-pointer select-none shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)]"
        >
            {/* Film frame: dark base, sprocket rails left and right, picture in the middle */}
            <div
                data-r="frame"
                className={`relative h-full w-full overflow-hidden rounded-xl bg-[#17120e] ring-1 transition-shadow duration-500 ${isActive ? "ring-orange-500/60" : "ring-white/10"}`}
            >
                <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[9%]" style={RAIL} />
                <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[9%]" style={RAIL} />

                <div className="absolute inset-y-[2.5%] left-[9%] right-[9%] overflow-hidden rounded-md bg-black">
                    <div data-r="media" className="absolute inset-0">
                        {hasVideo ? (
                            <video
                                ref={videoRef}
                                src={reel.src}
                                poster={poster}
                                muted
                                loop
                                playsInline
                                preload="none"
                                onError={() => setBroken(true)}
                                onTimeUpdate={(e) => {
                                    const v = e.currentTarget;
                                    if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
                                }}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0" style={{ background: `linear-gradient(165deg, ${from} 0%, ${to} 72%)` }}>
                                {poster ? <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
                                <span className="absolute bottom-14 left-3 text-7xl font-bold leading-none tracking-tighter text-white/15">{pad(index + 1)}</span>
                                <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/30 ring-1 ring-white/20 backdrop-blur-sm">
                                    <PlayIcon className="h-5 w-5 translate-x-px fill-white" />
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="pointer-events-none absolute inset-x-0 top-0 h-1/5 bg-gradient-to-b from-black/55 to-transparent" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                    <span className="absolute left-3 top-3 text-xs font-semibold tabular-nums text-white">{pad(index + 1)}</span>
                    <div className="absolute inset-x-3 bottom-4 flex items-center justify-between text-xs font-semibold text-white">
                        <span>{reel.category}</span>
                        {reel.duration && <span className="tabular-nums text-white/80">{reel.duration}</span>}
                    </div>

                    {isActive && hasVideo ? (
                        <>
                            <button
                                type="button"
                                aria-label={muted ? "Turn sound on" : "Turn sound off"}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleSound();
                                }}
                                className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-black/75 ${focusRing}`}
                            >
                                <SoundIcon on={!muted} />
                            </button>
                            {paused ? (
                                <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/45 ring-1 ring-white/20 backdrop-blur">
                                    <PlayIcon className="h-6 w-6 translate-x-px fill-white" />
                                </span>
                            ) : null}
                            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
                                <div ref={bar} className="h-full origin-left scale-x-0 bg-orange-500" />
                            </div>
                        </>
                    ) : null}
                </div>
            </div>
        </article>
    );
}

export default function Reels() {
    const root = useRef<HTMLElement | null>(null);
    const cardRefs = useRef<(HTMLElement | null)[]>([]);
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
    const drag = useRef<{ x: number; moved: boolean }>({ x: 0, moved: false });
    const firstLayout = useRef<boolean>(true);
    const firstInfo = useRef<boolean>(true);

    const [active, setActive] = useState(0);
    const [muted, setMuted] = useState(true);
    const [paused, setPaused] = useState(false);
    const [inView, setInView] = useState(false);

    const n = REELS.length;
    const reel = REELS[active];
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const goTo = (i: number) => {
        setActive(((i % n) + n) % n);
        setPaused(false);
    };
    const next = () => goTo(active + 1);
    const prev = () => goTo(active - 1);

    /* Coverflow layout: active card centred, neighbours scaled, tilted and dimmed */
    const layout = useCallback(
        (instant: boolean) => {
            const cw = cardRefs.current[0]?.offsetWidth || 280;
            const step = cw * (window.innerWidth < 768 ? 0.6 : 0.72);
            cardRefs.current.forEach((el, i) => {
                if (!el) return;
                let d = i - active;
                if (d > n / 2) d -= n;
                if (d < -n / 2) d += n;
                const a = Math.abs(d);
                gsap.set(el, { xPercent: -50, transformPerspective: 1400, pointerEvents: a <= 2 ? "auto" : "none" });
                gsap.to(el, {
                    x: d * step,
                    scale: 1 - a * 0.13,
                    rotationY: -d * 14,
                    opacity: a === 0 ? 1 : a === 1 ? 0.55 : a === 2 ? 0.2 : 0,
                    zIndex: 10 - a,
                    duration: instant || reduce ? 0 : 1.1,
                    ease: "power4.out",
                    overwrite: "auto",
                });
            });
        },
        [active, n, reduce]
    );

    useLayoutEffect(() => {
        layout(firstLayout.current);
        firstLayout.current = false;
    }, [layout]);

    useEffect(() => {
        const onResize = () => layout(true);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [layout]);

    /* Section intro, played once when it scrolls into view */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            const dist = (i: number) => Math.min(i, n - i) * 0.12; // reveal outward from the first reel

            gsap.timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: root.current, start: "top 65%", once: true } })
                .fromTo('[data-r="line"]', { yPercent: 115 }, { yPercent: 0, duration: 1.4 }, 0)
                .fromTo('[data-r="rule"]', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out" }, 0.15)
                .fromTo('[data-r="fade"]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12 }, 0.3)
                .fromTo('[data-r="frame"]', { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.out", delay: dist, clearProps: "clipPath" }, 0.2)
                .fromTo('[data-r="media"]', { scale: 1.3 }, { scale: 1, duration: 2.2, ease: "power3.out", delay: dist }, 0.2)
                .fromTo('[data-r="band"]', { opacity: 0 }, { opacity: 1, duration: 2.2, ease: "power2.out" }, 0.4);
        }, root);
        return () => ctx.revert();
    }, [reduce, n]);

    /* Ambient motion: film band drifts sideways and shifts slightly with scroll */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            const loop = ((TONES.length * 160) / 3200) * 100; // one repeat of the frame colours
            gsap.to('[data-r="marquee"]', { xPercent: -loop, duration: 70, ease: "none", repeat: -1 });
            gsap.fromTo(
                '[data-r="band"]',
                { y: -50 },
                { y: 50, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
            );
        }, root);
        return () => ctx.revert();
    }, [reduce]);

    /* Slide change: text block eases in again */
    useLayoutEffect(() => {
        if (firstInfo.current) {
            firstInfo.current = false;
            return;
        }
        if (reduce) return;
        const q = gsap.utils.selector(root);
        gsap.fromTo(q('[data-r="info"] > *'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power4.out", stagger: 0.08, overwrite: true });
    }, [active, reduce]);

    /* Only the visible, active reel plays; sound only on the active one */
    useEffect(() => {
        videoRefs.current.forEach((v, i) => {
            if (!v) return;
            v.muted = muted || i !== active;
            if (i === active && inView && !paused) {
                v.play().catch(() => { });
            } else {
                v.pause();
                if (i !== active) v.currentTime = 0;
            }
        });
    }, [active, inView, muted, paused]);

    useEffect(() => {
        if (!root.current) return;
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
        io.observe(root.current);
        return () => io.disconnect();
    }, []);

    return (
        <section
            ref={root}
            id="work"
            style={{ backgroundColor: BG_COLOR }}
            className="relative isolate overflow-hidden border-t border-white/5 py-20 font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif] text-white md:py-28"
        >
            {/* Ambient light */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-20"
                style={{ background: "radial-gradient(ellipse 60% 45% at 50% 50%, rgba(150,152,168,0.10) 0%, rgba(9,9,11,0) 70%)" }}
            />

            {/* Film band behind the slider */}
            <div data-r="band" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-40">
                    <FilmBand id="rl-band" data-r="marquee" className="block w-[max(150vw,1800px)] max-w-none" />
                </div>
            </div>

            {/* Header: title on the left, controls on the right (below the title on mobile) */}
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 md:flex-row md:items-center md:justify-between md:px-10">
                <div>
                    <h2 className="text-5xl font-bold leading-none tracking-[-0.03em] md:text-7xl">
                        <span className="block overflow-hidden py-[0.08em]">
                            <span data-r="line" className="block">
                                Selected Reels
                            </span>
                        </span>
                    </h2>
                    <div data-r="rule" className="mt-5 h-px w-24 origin-left bg-orange-600" />
                    <p data-r="fade" className="mt-5 max-w-md text-base leading-relaxed text-neutral-300">
                        Short-form stories from events, travel, and real moments.
                    </p>
                </div>

                {/* Controls */}
                <div data-r="fade" className="flex flex-col items-center gap-4 md:items-end">
                    <div className="flex items-center gap-5">
                        <button
                            type="button"
                            aria-label="Previous reel"
                            onClick={prev}
                            className={`grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-neutral-800 text-white ring-1 ring-white/10 transition hover:bg-neutral-700 ${focusRing}`}
                        >
                            <Chevron dir="left" />
                        </button>
                        <div className="flex items-center">
                            {REELS.map((r, i) => (
                                <button
                                    key={r.id}
                                    type="button"
                                    aria-label={`Go to reel ${i + 1}: ${r.title}`}
                                    aria-current={i === active}
                                    onClick={() => goTo(i)}
                                    className={`group grid h-10 w-3.5 cursor-pointer place-items-center ${focusRing}`}
                                >
                                    <span className={`block w-[3px] rounded-full transition-all duration-500 ${i === active ? "h-8 bg-orange-500" : "h-4 bg-white/25 group-hover:bg-white/50"}`} />
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            aria-label="Next reel"
                            onClick={next}
                            className={`grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-orange-600 text-white shadow-[0_12px_40px_-12px_rgba(234,88,12,0.75)] transition hover:bg-orange-700 ${focusRing}`}
                        >
                            <Chevron />
                        </button>
                    </div>
                    <p className="text-sm tabular-nums text-neutral-400">
                        <span className="font-semibold text-white">{pad(active + 1)}</span> / {pad(n)}
                    </p>
                </div>
            </div>

            {/* Slider stage: drag, swipe, click a side reel, or use the arrow keys */}
            <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Reels"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "ArrowRight") next();
                    if (e.key === "ArrowLeft") prev();
                }}
                onPointerDown={(e) => {
                    drag.current = { x: e.clientX, moved: false };
                }}
                onPointerUp={(e) => {
                    const dx = e.clientX - drag.current.x;
                    if (Math.abs(dx) > 45) {
                        drag.current.moved = true;
                        dx < 0 ? next() : prev();
                    }
                }}
                className="relative mx-auto mt-12 h-[var(--card-h)] w-full touch-pan-y [--card-h:clamp(320px,56svh,560px)] focus-visible:outline-none"
            >
                {REELS.map((r, i) => (
                    <ReelCard
                        key={r.id}
                        reel={r}
                        index={i}
                        total={n}
                        isActive={i === active}
                        muted={muted}
                        paused={paused}
                        cardRef={(el) => {
                            cardRefs.current[i] = el;
                        }}
                        videoRef={(el) => {
                            videoRefs.current[i] = el;
                        }}
                        onToggleSound={() => setMuted((m) => !m)}
                        onSelect={() => {
                            if (drag.current.moved) return;
                            i === active ? setPaused((p) => !p) : goTo(i);
                        }}
                    />
                ))}
            </div>

            {/* Info for the active reel */}
            <div data-r="fade" className="mx-auto mt-10 max-w-xl px-5 text-center">
                <div data-r="info" aria-live="polite">
                    <p className="text-sm font-semibold text-orange-500">
                        {[reel.category, reel.year, reel.duration].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{reel.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-neutral-300">{reel.description}</p>
                </div>
            </div>
        </section>
    );
}
