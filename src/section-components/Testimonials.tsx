import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TESTIMONIALS } from "../data";

gsap.registerPlugin(ScrollTrigger);

const AUTOPLAY_SECONDS = 7;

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
const FONT = "font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif]";
const pad = (n: number) => String(n).padStart(2, "0");
const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const Chevron = ({ dir = "right" }: { dir?: "left" | "right" }) => (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${dir === "left" ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 5l7 7-7 7" />
    </svg>
);

const QuoteMark = ({ className }: { className: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M9.6 5.5C6 6.9 4 9.9 4 13.5V19h6.5v-6.5H7.4c.2-1.9 1.4-3.2 3.4-4L9.6 5.5Zm9.5 0c-3.6 1.4-5.6 4.4-5.6 8V19H20v-6.5h-3.1c.2-1.9 1.4-3.2 3.4-4l-1.2-3Z" />
    </svg>
);

const Star = ({ filled }: { filled: boolean }) => (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${filled ? "fill-orange-500" : "fill-white/20"}`} aria-hidden="true">
        <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
    </svg>
);

function Avatar({ t, index, large = false }: { t: (typeof TESTIMONIALS)[number]; index: number; large?: boolean }) {
    const [from, to] = TONES[index % TONES.length];
    const size = large ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";
    const initials = t.name
        .split(/\s|&/)
        .filter(Boolean)
        .map((s) => s[0])
        .slice(0, 2)
        .join("");

    return t.photo ? (
        <img src={t.photo} alt="" className={`${size} shrink-0 rounded-full object-cover ring-1 ring-white/15`} />
    ) : (
        <span
            aria-hidden="true"
            className={`${size} grid shrink-0 place-items-center rounded-full font-semibold text-white ring-1 ring-white/15`}
            style={{ background: `linear-gradient(135deg, ${to} 0%, ${from} 140%)` }}
        >
            {initials}
        </span>
    );
}

export default function Testimonials() {
    const root = useRef<HTMLElement | null>(null);
    const stage = useRef<HTMLDivElement | null>(null);
    const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const tweenRef = useRef<gsap.core.Tween | null>(null);
    const busy = useRef<boolean>(false);
    const first = useRef<boolean>(true);

    const [active, setActive] = useState(0);
    const [hover, setHover] = useState(false);
    const [inView, setInView] = useState(false);

    const n = TESTIMONIALS.length;
    const t = TESTIMONIALS[active];
    const words = t.quote.split(" ");
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Change slide: the current quote slides out, then the new one is revealed (see the effect below) */
    const goTo = (i: number) => {
        const next = ((i % n) + n) % n;
        if (next === active || busy.current) return;
        busy.current = true;
        tweenRef.current?.pause();
        if (reduce || !stage.current) {
            busy.current = false;
            setActive(next);
            return;
        }
        const q = gsap.utils.selector(stage);
        gsap
            .timeline({ onComplete: () => setActive(next) })
            .to(q('[data-t="word"]'), { yPercent: -110, duration: 0.35, ease: "power3.in", stagger: { amount: 0.2 } }, 0)
            .to(q('[data-t="meta"]'), { opacity: 0, y: -12, duration: 0.35, ease: "power2.in" }, 0);
    };

    /* Section intro, played once when it scrolls in */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            gsap
                .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } })
                .fromTo('[data-t="line"]', { yPercent: 115 }, { yPercent: 0, duration: 1.4 }, 0)
                .fromTo('[data-t="rule"]', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out" }, 0.15)
                .fromTo('[data-t="fade"]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12 }, 0.3)
                .fromTo('[data-t="mark"]', { scale: 0.6, rotation: -8, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.4 }, 0.4)
                .fromTo('[data-t="word"]', { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: { amount: 0.6 } }, 0.5)
                .fromTo('[data-t="meta"]', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.12 }, 0.8)
                .fromTo('[data-t="chip"]', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 1);
        }, root);
        return () => ctx.revert();
    }, [reduce]);

    /* After the slide changes, reveal the new quote word by word */
    useLayoutEffect(() => {
        busy.current = false;
        if (first.current) {
            first.current = false;
            return;
        }
        if (reduce || !stage.current) return;
        const q = gsap.utils.selector(stage);
        gsap.fromTo(q('[data-t="word"]'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "power4.out", stagger: { amount: 0.4 }, overwrite: true });
        gsap.fromTo(q('[data-t="meta"]'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power4.out", stagger: 0.1, overwrite: true });
    }, [active, reduce]);

    /* Autoplay: the active chip's underline fills, then the next feedback shows */
    useEffect(() => {
        barRefs.current.forEach((b) => b && gsap.set(b, { scaleX: 0 }));
        const bar = barRefs.current[active];
        if (reduce || !bar) {
            if (bar) gsap.set(bar, { scaleX: 1 });
            return;
        }
        const tween = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: AUTOPLAY_SECONDS, ease: "none", paused: true, onComplete: () => goTo(active + 1) });
        tweenRef.current = tween;
        return () => {
            tween.kill();
        };
    }, [active, reduce]);

    /* Pause while hovered / focused or off-screen */
    useEffect(() => {
        tweenRef.current?.paused(hover || !inView);
    }, [hover, inView, active]);

    useEffect(() => {
        if (!root.current) return;
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
        io.observe(root.current);
        return () => io.disconnect();
    }, []);

    return (
        <section
            ref={root}
            id="testimonials"
            dir="rtl"
            style={{ backgroundColor: BG_COLOR }}
            className={`relative isolate overflow-hidden border-t border-white/5 py-20 text-white md:py-28 ${FONT}`}
        >
            {/* Ambient light */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{ background: "radial-gradient(ellipse 55% 45% at 30% 45%, rgba(150,152,168,0.10) 0%, rgba(9,9,11,0) 70%)" }}
            />

            <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
                {/* Header: title on the left, slider controls on the right (below the title on mobile) */}
                <div dir="ltr" className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h2 className="text-5xl font-bold leading-none tracking-[-0.03em] md:text-7xl">
                            <span className="block overflow-hidden py-[0.08em]">
                                <span data-t="line" className="block">
                                    Client Feedback
                                </span>
                            </span>
                        </h2>
                        <div data-t="rule" className="mt-5 h-px w-24 origin-left bg-orange-600" />
                        <p data-t="fade" className="mt-5 max-w-md text-base leading-relaxed text-neutral-300">
                            Kind words from the people behind the projects.
                        </p>
                    </div>

                    <div data-t="fade" className="flex items-center gap-5">
                        <button
                            type="button"
                            aria-label="Previous feedback"
                            onClick={() => goTo(active - 1)}
                            className={`grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-neutral-800 text-white ring-1 ring-white/10 transition hover:bg-neutral-700 ${focusRing}`}
                        >
                            <Chevron dir="left" />
                        </button>
                        <p className="min-w-[4.5rem] text-center text-sm tabular-nums text-neutral-400">
                            <span className="font-semibold text-white">{pad(active + 1)}</span> / {pad(n)}
                        </p>
                        <button
                            type="button"
                            aria-label="Next feedback"
                            onClick={() => goTo(active + 1)}
                            className={`grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-orange-600 text-white shadow-[0_12px_40px_-12px_rgba(234,88,12,0.75)] transition hover:bg-orange-700 ${focusRing}`}
                        >
                            <Chevron />
                        </button>
                    </div>
                </div>

                <div
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Client feedback"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
                    onFocus={() => setHover(true)}
                    onBlur={() => setHover(false)}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowRight") goTo(active + 1);
                        if (e.key === "ArrowLeft") goTo(active - 1);
                    }}
                >
                    {/* Featured quote */}
                    <div ref={stage} className="mt-4 grid gap-6 md:mt-20 md:grid-cols-[auto_1fr] md:gap-12">
                        <QuoteMark data-t="mark" className="h-12 w-12 text-orange-600 md:h-24 md:w-24" />

                        <figure className="min-h-[19rem] md:min-h-[17rem]">
                            <div data-t="meta" className="flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
                                {Array.from({ length: 5 }, (_, i) => (
                                    <Star key={i} filled={i < t.rating} />
                                ))}
                            </div>

                            <blockquote className="mt-5 text-2xl font-semibold leading-[1.22] tracking-tight md:text-4xl lg:text-5xl">
                                <span className="sr-only">{t.quote}</span>
                                <span aria-hidden="true">
                                    {words.map((w, i) => (
                                        <span key={`${active}-${i}`}>
                                            <span className="inline-block overflow-hidden align-bottom">
                                                <span data-t="word" className="inline-block">
                                                    {w}
                                                </span>
                                            </span>{" "}
                                        </span>
                                    ))}
                                </span>
                            </blockquote>

                            <figcaption data-t="meta" className="mt-8 flex items-center gap-4">
                                <Avatar t={t} index={active} large />
                                <div>
                                    <p className="text-lg font-semibold">{t.name}</p>
                                    <p className="mt-0.5 text-sm font-semibold text-orange-500">{t.project}</p>
                                </div>
                            </figcaption>
                        </figure>
                    </div>

                    {/* Client selector with autoplay progress + controls */}
                    <div className="mt-10 md:mt-12">
                        <div className="flex flex-wrap justify-center gap-1">
                            {TESTIMONIALS.map((c, i) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    data-t="chip"
                                    aria-label={`Show feedback from ${c.name}`}
                                    aria-current={i === active}
                                    onClick={() => goTo(i)}
                                    className={`relative flex shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-300 ${i === active ? "bg-white/5" : "opacity-60 hover:bg-white/5 hover:opacity-100"} ${focusRing}`}
                                >
                                    <Avatar t={c} index={i} />
                                    <span className="hidden sm:block">
                                        <span className="block text-sm font-semibold">{c.name}</span>
                                    </span>
                                    <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-[2px] bg-white/10">
                                        <span
                                            ref={(el) => {
                                                barRefs.current[i] = el;
                                            }}
                                            className="block h-full origin-left scale-x-0 bg-orange-500"
                                        />
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
