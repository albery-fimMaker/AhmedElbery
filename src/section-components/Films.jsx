// npm i gsap   (ScrollTrigger ships inside the gsap package)
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FILMS, getVideoPoster } from "../data";

gsap.registerPlugin(ScrollTrigger);

/* Same palette as the rest of the site: rust, amber, sage, terracotta, khaki, olive */
const TONES = [
    ["#b5421e", "#2a1208"],
    ["#d9a441", "#3a260c"],
    ["#8a8c6c", "#23241a"],
    ["#c95f2b", "#2b140a"],
    ["#a8906a", "#1f1810"],
    ["#4f5037", "#14150d"],
];

const BG_COLOR = "#09090b";
const pad = (n) => String(n).padStart(2, "0");
const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const PlayIcon = ({ className }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
);

const SoundIcon = ({ on }) => (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6m0-6-5 6" />}
    </svg>
);

function Placeholder({ index, poster }) {
    const [from, to] = TONES[index % TONES.length];
    return (
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 70%)` }}>
            {poster ? <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
            <span className="absolute bottom-8 left-6 text-[22vw] font-bold leading-none tracking-tighter text-white/15 md:left-10 md:text-[11rem]">{pad(index + 1)}</span>
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/30 ring-1 ring-white/20 backdrop-blur-sm md:h-20 md:w-20">
                <PlayIcon className="h-6 w-6 translate-x-px fill-white md:h-7 md:w-7" />
            </span>
        </div>
    );
}

/* One card of the stack. Viewfinder corners instead of film tape. */
function FilmCard({ film, index, total, isActive, muted, paused, onToggleSound, onTogglePause, cardRef, videoRef }) {
    const bar = useRef(null);
    const [broken, setBroken] = useState(false);
    const hasVideo = Boolean(film.src) && !broken;
    const poster = film.poster || getVideoPoster(film.src);

    return (
        <article
            ref={cardRef}
            data-f="card"
            aria-label={`Film ${index + 1} of ${total}: ${film.title}`}
            onClick={isActive ? onTogglePause : undefined}
            className={`absolute inset-0 overflow-hidden rounded-xl bg-black ring-1 ring-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] md:rounded-2xl ${isActive && hasVideo ? "cursor-pointer" : ""}`}
        >
            <div data-f="media" className="absolute inset-0">
                {hasVideo ? (
                    <video
                        ref={videoRef}
                        src={film.src}
                        poster={poster || undefined}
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
                    <Placeholder index={index} poster={poster} />
                )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-black/60 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />

            {/* Viewfinder corners */}
            <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-white/60 md:left-5 md:top-5 md:h-6 md:w-6" />
            <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-white/60 md:right-5 md:top-5 md:h-6 md:w-6" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-white/60 md:bottom-5 md:left-5 md:h-6 md:w-6" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-white/60 md:bottom-5 md:right-5 md:h-6 md:w-6" />

            <div className="absolute left-7 top-6 flex items-center gap-2 text-xs font-semibold text-white md:left-11 md:top-9 md:text-sm">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                {film.category}
            </div>
            {film.duration ? <span className="absolute bottom-6 right-8 text-xs font-semibold tabular-nums text-white/85 md:bottom-9 md:right-12 md:text-sm">{film.duration}</span> : null}

            {/* Dims the cards waiting underneath */}
            <div data-f="dim" className="pointer-events-none absolute inset-0 bg-black opacity-0" />

            {isActive && hasVideo ? (
                <>
                    <button
                        type="button"
                        aria-label={muted ? "Turn sound on" : "Turn sound off"}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleSound();
                        }}
                        className={`absolute right-6 top-5 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-black/75 md:right-10 md:top-8 md:h-10 md:w-10 ${focusRing}`}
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
        </article>
    );
}

export default function Films() {
    const root = useRef(null);
    const cardRefs = useRef([]);
    const videoRefs = useRef([]);
    const firstInfo = useRef(true);

    const [active, setActive] = useState(0);
    const [muted, setMuted] = useState(true);
    const [paused, setPaused] = useState(false);
    const [inView, setInView] = useState(false);

    const n = FILMS.length;
    const film = FILMS[active];
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /*
      Scroll-driven stack: the section pins, and scrolling swipes the top card away
      (alternating left / right) while the cards underneath move up one place.
    */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            const cards = gsap.utils.toArray('[data-f="card"]');
            const dims = gsap.utils.toArray('[data-f="dim"]');
            const medias = gsap.utils.toArray('[data-f="media"]');
            const pose = (d) => ({ y: -18 * d, scale: 1 - 0.06 * d, opacity: d <= 3 ? 1 : 0 });
            const dimAt = (d) => Math.min(d * 0.2, 0.6);

            cards.forEach((c, i) => {
                gsap.set(c, { ...pose(i), zIndex: n - i, transformOrigin: "50% 100%" });
                gsap.set(dims[i], { opacity: dimAt(i) });
                gsap.set(medias[i], { scale: i === 0 ? 1 : 1.12 });
            });
            gsap.set('[data-f="bar"]', { scaleX: 1 / n, transformOrigin: "0% 50%" });

            const tl = gsap.timeline({
                defaults: { ease: "power2.inOut", immediateRender: false },
                scrollTrigger: {
                    trigger: root.current,
                    start: "top top",
                    end: `+=${(n - 1) * 90}%`,
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
                },
            });

            for (let t = 0; t < n - 1; t++) {
                const dir = t % 2 === 0 ? -1 : 1;
                tl.to(cards[t], { xPercent: dir * 115, rotation: dir * 7, opacity: 0, duration: 1 }, t);
                for (let j = t + 1; j < n; j++) {
                    const d = j - t - 1;
                    tl.to(cards[j], { ...pose(d), duration: 1 }, t).to(dims[j], { opacity: dimAt(d), duration: 1 }, t);
                }
                tl.to(medias[t + 1], { scale: 1, duration: 1, ease: "power2.out" }, t);
            }
            tl.to('[data-f="bar"]', { scaleX: 1, duration: n - 1, ease: "none" }, 0);
        }, root);
        return () => ctx.revert();
    }, [reduce, n]);

    /* Section intro, played once as the section scrolls in */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            gsap
                .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: root.current, start: "top 75%", once: true } })
                .fromTo('[data-f="line"]', { yPercent: 115 }, { yPercent: 0, duration: 1.4 }, 0)
                .fromTo('[data-f="fade"]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12 }, 0.25)
                .fromTo('[data-f="stack"]', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.7, ease: "expo.out" }, 0.2);
        }, root);
        return () => ctx.revert();
    }, [reduce]);

    /* Info text eases in again whenever the top card changes */
    useLayoutEffect(() => {
        if (firstInfo.current) {
            firstInfo.current = false;
            return;
        }
        if (reduce) return;
        const q = gsap.utils.selector(root);
        gsap.fromTo(q('[data-f="info"] > *'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power4.out", stagger: 0.08, overwrite: true });
    }, [active, reduce]);

    useEffect(() => setPaused(false), [active]);

    /* Only the top, visible card plays; sound only on that one */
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
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
        io.observe(root.current);
        return () => io.disconnect();
    }, []);

    const font = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";

    /* Reduced motion: no pinning or swiping, just a plain list with native controls */
    if (reduce) {
        return (
            <section ref={root} id="films" style={{ backgroundColor: BG_COLOR }} className={`border-t border-white/5 text-white ${font}`}>
                <div className="mx-auto max-w-5xl px-5 py-20 md:px-10">
                    <h2 className="text-4xl font-bold tracking-[-0.03em] md:text-6xl">Featured Films</h2>
                    <div className="mt-10 grid gap-12">
                        {FILMS.map((f, i) => (
                            <figure key={f.id}>
                                <div className="relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
                                    {f.src ? (
                                        <video src={f.src} poster={f.poster || getVideoPoster(f.src) || undefined} controls playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
                                    ) : (
                                        <Placeholder index={i} poster={f.poster || getVideoPoster(f.src)} />
                                    )}
                                </div>
                                <figcaption className="mt-4">
                                    <p className="text-sm font-semibold text-orange-500">{[f.category, f.year, f.duration].filter(Boolean).join(" · ")}</p>
                                    <h3 className="mt-2 text-2xl font-semibold tracking-tight">{f.title}</h3>
                                    <p className="mt-2 text-base leading-relaxed text-neutral-300">{f.description}</p>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            ref={root}
            id="films"
            style={{ backgroundColor: BG_COLOR, "--vw-card": "max(260px, min(88vw, calc((100svh - 380px) * 16 / 9), 1100px))" }}
            className={`relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden border-t border-white/5 py-8 text-white ${font}`}
        >
            {/* Ambient light, no film tape here */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{ background: "radial-gradient(ellipse 55% 50% at 50% 48%, rgba(150,152,168,0.10) 0%, rgba(9,9,11,0) 70%)" }}
            />

            <div className="flex w-[var(--vw-card)] flex-col gap-6">
                {/* Header + scroll progress */}
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    <h2 className="text-4xl font-bold leading-none tracking-[-0.03em] md:text-6xl">
                        <span className="block overflow-hidden py-[0.08em]">
                            <span data-f="line" className="block">
                                Featured Films
                            </span>
                        </span>
                    </h2>
                    <div data-f="fade" className="w-36 text-right md:w-44">
                        <p className="text-sm tabular-nums text-neutral-400">
                            <span className="font-semibold text-white">{pad(active + 1)}</span> / {pad(n)}
                        </p>
                        <div className="mt-2 h-[2px] w-full bg-white/15">
                            <div data-f="bar" className="h-full w-full origin-left bg-orange-500" />
                        </div>
                    </div>
                </div>

                {/* The stack */}
                <div data-f="stack" className="relative mt-12 aspect-video w-full md:mt-14">
                    {FILMS.map((f, i) => (
                        <FilmCard
                            key={f.id}
                            film={f}
                            index={i}
                            total={n}
                            isActive={i === active}
                            muted={muted}
                            paused={paused}
                            cardRef={(el) => (cardRefs.current[i] = el)}
                            videoRef={(el) => (videoRefs.current[i] = el)}
                            onToggleSound={() => setMuted((m) => !m)}
                            onTogglePause={() => setPaused((p) => !p)}
                        />
                    ))}
                </div>

                {/* Info for the top card */}
                <div data-f="fade" className="min-h-[7rem]">
                    <div data-f="info" aria-live="polite" className="grid gap-3 md:grid-cols-2 md:items-end md:gap-10">
                        <div>
                            <p className="text-sm font-semibold text-orange-500">
                                {[film.category, film.year, film.duration].filter(Boolean).join(" · ")}
                            </p>
                            <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">{film.title}</h3>
                        </div>
                        <p className="text-base leading-relaxed text-neutral-300">{film.description}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
