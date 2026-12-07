import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FILMS, getVideoPoster, REELS } from "../data";

const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/* Soft studio light behind the subject + vignette, so the black has depth */
const BG_COLOR = "#09090b";
const BG_LIGHT = [
    "radial-gradient(ellipse 58% 54% at 50% 36%, rgba(150,152,168,0.13) 0%, rgba(96,98,112,0.06) 40%, rgba(9,9,11,0) 74%)",
    "radial-gradient(ellipse 120% 90% at 50% 40%, #0f0f12 0%, #0a0a0c 60%, #050507 100%)",
].join(", ");

function preloadImage(src: string) {
    return new Promise<void>((resolve) => {
        const image = new Image();
        let settled = false;
        const finish = (loaded: boolean) => {
            if (settled) return;
            settled = true;
            if (!loaded) console.error(`Failed to load video poster: ${src}`);
            resolve();
        };

        image.addEventListener("load", () => finish(true), { once: true });
        image.addEventListener("error", () => finish(false), { once: true });
        image.src = src;
        if (image.complete) finish(image.naturalWidth > 0);
    });
}

function PlayIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 translate-x-px fill-orange-600" aria-hidden="true">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
        </svg>
    );
}

const FRAME_TONES = [
    ["#2a231c", "#15110d"],
    ["#b5421e", "#2a1208"],
    ["#d9a441", "#3a260c"],
    ["#8a8c6c", "#23241a"],
    ["#c95f2b", "#2b140a"],
];

/*
  One 35mm film strip. The perforations are real cut-outs (SVG mask),
  so where two strips cross you see the lower one through the holes.
  `id` must be unique per strip; `offset` changes which frame tones it starts with.
*/
function FilmStrip({ id, offset = 0, className = "" }: { id: string; offset?: number; className?: string }) {
    return (
        <svg viewBox="0 0 3200 240" className={`h-auto max-w-none ${className}`} aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#222" />
                    <stop offset="1" stopColor="#121212" />
                </linearGradient>
                {FRAME_TONES.map(([from, to], i) => (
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
                <rect
                    key={i}
                    x={i * 160 + 6}
                    y="44"
                    width="148"
                    height="152"
                    rx="6"
                    fill={`url(#${id}-t${(i + offset) % FRAME_TONES.length})`}
                    fillOpacity="0.7"
                    stroke="#fff"
                    strokeOpacity="0.08"
                    strokeWidth="2"
                />
            ))}
        </svg>
    );
}

export default function Hero() {
    const root = useRef(null);
    const portraitRef = useRef<HTMLImageElement | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [showLoader, setShowLoader] = useState(true);

    /*
      Page-load intro (GSAP). Slow, soft ease-outs with small offsets:
      portrait first, then text + buttons (each line / button staggered), then the
      name. The four grid strips slide in together, same start and same duration
      (left from below, top from the left, right from above, bottom from the right).
      Distances scale with the viewport so it also fits on phones.
      Skipped for users who prefer reduced motion.
    */
    useLayoutEffect(() => {
        if (!isReady || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const ctx = gsap.context(() => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            const dx = Math.min(90, w * 0.12);
            const dy = Math.min(110, h * 0.14);

            // Grid strips slide in along their own length (almost a full screen)
            const gx = w * 0.9;
            const gy = h * 0.9;

            gsap.set('[data-anim="portrait"]', { transformOrigin: "50% 100%" });

            gsap.timeline({ defaults: { ease: "power4.out" } })
                .fromTo('[data-anim="portrait"]', { y: dy, scale: 1.04, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 1.9 }, 0)
                .fromTo('[data-anim="left"] > *', { x: -dx, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, stagger: 0.12 }, 0.2)
                .fromTo('[data-anim="right"] > *', { x: dx, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, stagger: 0.12 }, 0.2)
                .fromTo('[data-anim="name"]', { y: dy, opacity: 0 }, { y: 0, opacity: 1, duration: 1.7 }, 0.35)
                // left vertical strip rises up
                .fromTo('[data-anim="grid-left"]', { y: gy, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
                // top horizontal strip slides in from the left
                .fromTo('[data-anim="grid-top"]', { x: -gx, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 0)
                // right vertical strip drops in from above
                .fromTo('[data-anim="grid-right"]', { y: -gy, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0)
                // bottom horizontal strip slides in from the right
                .fromTo('[data-anim="grid-bottom"]', { x: gx, opacity: 0 }, { x: 0, opacity: 1, duration: 1 }, 0);
        }, root);

        return () => ctx.revert();
    }, [isReady]);

    useEffect(() => {
        const portrait = portraitRef.current;
        const videoPostersReady = Promise.all(
            [...REELS, ...FILMS].map((video) => preloadImage(video.poster || getVideoPoster(video.src)))
        );
        let cancelled = false;

        const finishLoading = () => {
            void Promise.all([document.fonts.ready, videoPostersReady]).then(() => {
                if (!cancelled) setIsReady(true);
            });
        };

        if (!portrait || portrait.complete) {
            finishLoading();
            return () => {
                cancelled = true;
            };
        }

        portrait.addEventListener("load", finishLoading, { once: true });
        portrait.addEventListener("error", finishLoading, { once: true });

        return () => {
            cancelled = true;
            portrait.removeEventListener("load", finishLoading);
            portrait.removeEventListener("error", finishLoading);
        };
    }, []);

    useEffect(() => {
        if (!isReady) return;

        const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350;
        const timeout = window.setTimeout(() => setShowLoader(false), delay);
        return () => window.clearTimeout(timeout);
    }, [isReady]);

    return (
        <>
            {showLoader && (
                <div
                    role="status"
                    aria-label="Loading portfolio"
                    className={`fixed inset-0 z-[100] grid place-items-center bg-[#09090b] transition-opacity duration-300 motion-reduce:transition-none ${isReady ? "pointer-events-none opacity-0" : "opacity-100"}`}
                >
                    <div className="flex flex-col items-center gap-4">
                        <span className="relative h-20 w-20 text-orange-500">
                            <svg viewBox="0 0 48 48" className="h-full w-full" fill="none" aria-hidden="true">
                                <path
                                    d="M8 15.5h8l3-4h10l3 4h8a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-15a3 3 0 0 1 3-3Z"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinejoin="round"
                                />
                                <circle cx="24" cy="26" r="9" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.7" />
                            </svg>
                            <span
                                aria-hidden="true"
                                className="absolute left-1/2 top-[54%] h-6 w-6 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-neutral-700 border-t-orange-400 motion-reduce:animate-none"
                            />
                        </span>
                        <span className="text-xs font-medium tracking-[0.24em] text-neutral-400">LOADING PORTFOLIO</span>
                    </div>
                </div>
            )}

            <section
                ref={root}
                id="home"
                style={{ backgroundColor: BG_COLOR, backgroundImage: BG_LIGHT }}
                className="relative isolate flex min-h-svh flex-col overflow-hidden font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif] text-white"
            >
            {/* Film strips: two crossing in an X behind the portrait */}
            {/* <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 opacity-90">
                <div data-anim="strip-a" className="absolute inset-0">
                    <FilmStrip
                        id="fs-a"
                        offset={0}
                        className="absolute left-1/2 top-[52%] w-[170vmax] -translate-x-1/2 -translate-y-1/2 rotate-[38deg] md:top-[40%] md:rotate-[28deg]"
                    />
                </div>
                <div data-anim="strip-b" className="absolute inset-0">
                    <FilmStrip
                        id="fs-b"
                        offset={2}
                        className="absolute left-1/2 top-[52%] w-[170vmax] -translate-x-1/2 -translate-y-1/2 -rotate-[38deg] md:top-[40%] md:-rotate-[28deg]"
                    />
                </div>
            </div> */}

            {/* Film strips: camera grid. Each strip sits in a wrapper so GSAP can move it
                without touching the strip's own centering / rotation classes. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 opacity-90">
                <div data-anim="grid-top" className="absolute inset-0">
                    <FilmStrip
                        id="fs-a"
                        offset={0}
                        className="h-auto max-w-none absolute w-[104vmax] md:w-[130vmax] lg:w-[110vmax] -translate-x-1/2 -translate-y-1/2 left-1/2 top-[30%] md:top-[24%]"
                    />
                </div>
                <div data-anim="grid-bottom" className="absolute inset-0">
                    <FilmStrip
                        id="fs-b"
                        offset={0}
                        className="h-auto max-w-none absolute w-[104vmax] md:w-[130vmax] lg:w-[110vmax] -translate-x-1/2 -translate-y-1/2 left-1/2 top-[60%] md:top-[62%]"
                    />
                </div>
                <div data-anim="grid-left" className="absolute inset-0">
                    <FilmStrip
                        id="fs-c"
                        offset={0}
                        className="h-auto max-w-none absolute w-[104vmax] md:w-[130vmax] lg:w-[110vmax] -translate-x-1/2 -translate-y-1/2 top-[48%] md:top-[40%] left-[calc(33.333%_-_1.3vmax)] md:left-[33vw] -rotate-90"
                    />
                </div>
                <div data-anim="grid-right" className="absolute inset-0">
                    <FilmStrip
                        id="fs-d"
                        offset={0}
                        className="h-auto max-w-none absolute w-[104vmax] md:w-[130vmax] lg:w-[110vmax] -translate-x-1/2 -translate-y-1/2 top-[48%] md:top-[40%] left-[calc(66.667%_+_1.3vmax)] md:left-[66vw] rotate-90"
                    />
                </div>
            </div>

            {/* Portrait: centered, anchored to the bottom edge */}
            <div data-anim="portrait" className="absolute inset-x-0 bottom-0 -z-10 flex justify-center">
                <img
                    ref={portraitRef}
                    src="/images/ahmed-960.webp"
                    srcSet="/images/ahmed-960.webp 960w, /images/ahmed-1440.webp 1440w"
                    sizes="100vw"
                    alt="Ahmed Elbary, film maker and video editor"
                    draggable="false"
                    width={2400}
                    height={1802}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-[74svh] -translate-x-2 w-auto max-w-none select-none md:h-[100svh]"
                />
            </div>

            {/* Fades the shirt into the background so the name stays legible */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-transparent"
            />

            {/*
        Below lg: role text on top, buttons underneath, everything on the left.
        lg and up: a 3-column grid whose middle column is the portrait's width,
        so the text and buttons sit right next to the person at any screen size.
        (Widen the gap by increasing the middle column: min(44svh,38vw).)
      */}
            <div className="relative z-10 flex flex-1 flex-col items-center justify-between gap-10 px-5 pb-[22vw] pt-12 md:px-10 md:pt-16 lg:grid lg:grid-cols-[1fr_min(44svh,38vw)_1fr] lg:items-center lg:gap-0 lg:pb-[7vw] lg:pt-0">
                <div data-anim="left" className="max-w-[24rem] lg:col-start-1 lg:justify-self-center text-center lg:text-left">
                    <h2 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-5xl xl:text-6xl">
                        Film Maker
                        <br />
                        &amp; Video Editor
                    </h2>
                    <p className="mt-5 font-bold text-base leading-relaxed text-neutral-300">
                        I capture real moments and turn them into visual stories. Passionate about events,
                        travel, and authentic human stories.
                    </p>
                    <p className="mt-4 text-base font-semibold text-orange-500">3+ Years of Experience</p>
                </div>

                <div data-anim="right" className="flex flex-col gap-3 lg:col-start-3 lg:justify-self-center">
                    {/* Each button sits in its own wrapper so GSAP can animate it
                        without fighting the button's hover transition */}
                    <div>
                        <a
                            href="#work"
                            className={`inline-flex w-56 items-center gap-3 rounded-full bg-orange-600 p-1.5 pr-6 text-lg font-bold text-white shadow-[0_12px_40px_-12px_rgba(234,88,12,0.75)] transition hover:bg-orange-700 ${focusRing}`}
                        >
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-white">
                                <PlayIcon />
                            </span>
                            Watch my work
                        </a>
                    </div>
                    <div>
                        <a
                            href="#contact"
                            className={`inline-flex w-56 items-center justify-center rounded-full bg-neutral-800 px-6 py-3.5 text-base font-semibold text-white ring-1 ring-white/10 transition hover:bg-neutral-700 ${focusRing}`}
                        >
                            Contact me
                        </a>
                    </div>
                </div>
            </div>

            {/* Name: centered, large, below the face */}
            <h1
                data-anim="name"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 select-none whitespace-nowrap pb-[min(7vw,9svh)] text-center text-[length:min(14vw,24svh)] font-bold leading-[0.9] tracking-[-0.04em]"
            >
                Ahmed Elbery
            </h1>
            </section>
        </>
    );
}

