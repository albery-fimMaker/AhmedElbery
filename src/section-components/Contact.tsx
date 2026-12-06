import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CONTACTS, type ContactIconName } from "../data";

gsap.registerPlugin(ScrollTrigger);

const NAME = "Ahmed Elbery";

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
const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const ICONS = {
    whatsapp: (
        <>
            <path d="M20 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.4A8.4 8.4 0 1 1 20 11.5Z" />
            <path d="M9 8.6c.3 2.4 2.6 4.7 5 5l1.2-1.2-1.6-1-.9.6c-.9-.4-1.6-1.1-2-2l.6-.9-1-1.6L9 8.6Z" />
        </>
    ),
    instagram: (
        <>
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
        </>
    ),
    email: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m4 7.5 8 6 8-6" />
        </>
    ),
};

const Icon = ({ name }: { name: ContactIconName }) => (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[name]}
    </svg>
);

const Arrow = ({ className }: { className: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17 17 7M8 7h9v9" />
    </svg>
);

/* A single 35mm strip (same construction as the hero strips) */
function FilmStrip({ id, offset = 0, className = "" }: { id: string; offset?: number; className?: string }) {
    return (
        <svg viewBox="0 0 3200 240" className={`h-auto max-w-none ${className}`} aria-hidden="true" focusable="false">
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
                <rect key={i} x={i * 160 + 6} y="44" width="148" height="152" rx="6" fill={`url(#${id}-t${(i + offset) % TONES.length})`} fillOpacity="0.7" stroke="#fff" strokeOpacity="0.08" strokeWidth="2" />
            ))}
        </svg>
    );
}

export default function Contact() {
    const root = useRef(null);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Intro, played once as the section scrolls in. The strip rises out of the bottom edge along its diagonal. */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            const angle = (45 * Math.PI) / 180; // matches the strip's tilt
            const travel = Math.min(700, window.innerWidth * 0.55);

            gsap
                .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } })
                .fromTo('[data-c="line"]', { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0)
                .fromTo('[data-c="rule"]', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out" }, 0.2)
                .fromTo('[data-c="fade"]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 }, 0.35)
                .fromTo('[data-c="row"]', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1.3, stagger: 0.12 }, 0.3)
                .fromTo('[data-c="strip"]', { x: -Math.cos(angle) * travel, y: Math.sin(angle) * travel, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 2.1 }, 0.5);

            gsap.fromTo(
                '[data-c="footer"]',
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: '[data-c="footer"]', start: "top 98%", once: true } }
            );
        }, root);
        return () => ctx.revert();
    }, [reduce]);

    return (
        <section
            ref={root}
            id="contact"
            style={{ backgroundColor: BG_COLOR }}
            className="relative isolate overflow-hidden border-t border-white/5 font-['Bricolage_Grotesque',ui-sans-serif,system-ui,sans-serif] text-white"
        >
            {/* Ambient light */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-20"
                style={{ background: "radial-gradient(ellipse 60% 45% at 30% 40%, rgba(150,152,168,0.10) 0%, rgba(9,9,11,0) 70%)" }}
            />

            {/*
                One film strip at 45°, bottom right. It leaves the bottom edge a bit past the
                middle of the page (65%) and exits through the right edge.
                Start point x0 (%) -> left = (x0 + 100) / 2 %, top = calc(100% - (100 - x0) / 2 vw)
            */}
            <div data-c="strip" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <FilmStrip
                    id="ct-strip"
                    offset={1}
                    className="absolute right-[82.5%] top-[calc(100%_-_17.5vw)] w-[max(90vw,800px)] translate-x-1/2 -translate-y-1/2 rotate-35 opacity-90"
                />
            </div>

            <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 md:px-10 lg:grid-cols-[1.05fr_1fr] lg:items-end lg:gap-16 py-16 md:py-24">
                <div>
                    <h2 className="text-5xl font-bold leading-[1.02] tracking-[-0.03em] md:text-7xl">
                        <span className="block overflow-hidden py-[0.08em]">
                            <span data-c="line" className="block">
                                Let&rsquo;s work
                            </span>
                        </span>
                        <span className="block overflow-hidden py-[0.08em]">
                            <span data-c="line" className="block">
                                together
                            </span>
                        </span>
                    </h2>
                    <div data-c="rule" className="mt-5 h-px w-24 origin-left bg-orange-600" />
                    <p data-c="fade" className="mt-5 max-w-md text-base leading-relaxed text-neutral-300">
                        Have a story to tell, an event to cover or a project in mind? Send me a message and let&rsquo;s make it look as good as it feels.
                    </p>
                </div>

                <ul className="grid gap-3">
                    {CONTACTS.map((c) => (
                        <li key={c.id}>
                            <a
                                data-c="row"
                                href={c.href}
                                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                aria-label={`${c.label}: ${c.value}`}
                                className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-neutral-900/70 p-4 ring-1 ring-white/10 md:p-5 ${focusRing}`}
                            >
                                {/* Colour sweep on hover / focus */}
                                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-orange-700 transition-transform duration-500 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100" />
                                <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-neutral-800 text-orange-500 ring-1 ring-white/10 transition-colors duration-500 group-hover:bg-white group-hover:text-orange-700 group-focus-visible:bg-white group-focus-visible:text-orange-700">
                                    <Icon name={c.icon} />
                                </span>
                                <span className="relative min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-neutral-400 transition-colors duration-500 group-hover:text-white group-focus-visible:text-white">{c.label}</span>
                                    <span className="block truncate text-xl font-semibold tracking-tight md:text-2xl">{c.value}</span>
                                    <span className="mt-0.5 hidden text-sm text-neutral-400 transition-colors duration-500 group-hover:text-white sm:block group-focus-visible:text-white">{c.note}</span>
                                </span>
                                <Arrow className="relative h-6 w-6 shrink-0 text-neutral-500 transition duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white group-focus-visible:text-white" />
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Footer */}
            <footer className="mx-auto w-full max-w-6xl px-5 md:px-10">
                <div className="border-t border-white/10 py-6">
                    <p data-c="footer" className="text-sm text-center font-bold leading-relaxed text-neutral-400">
                        &copy; {new Date().getFullYear()} {NAME}. Every frame is made with care, because real moments deserve to be told well.
                    </p>
                </div>
            </footer>
        </section>
    );
}
