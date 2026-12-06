// npm i gsap   (ScrollTrigger ships inside the gsap package)
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GRADES } from "../data";

gsap.registerPlugin(ScrollTrigger);

const SLANT = 18; // how much the divider rises from left to right, in % of the card height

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
const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* One layer of the comparison: the image, or a colour block when there is no image yet */
function Frame({ src, alt, raw = false, index }: { src: string; alt: string; raw?: boolean; index: number }) {
    const [failed, setFailed] = useState(false);
    if (src && !failed) {
        return <img src={src} alt={alt} draggable="false" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />;
    }
    const [from, to] = TONES[index % TONES.length];
    return (
        <div
            className="absolute inset-0"
            style={{ background: raw ? "linear-gradient(160deg, #77777a 0%, #2c2c2f 80%)" : `linear-gradient(160deg, ${from} 0%, ${to} 75%)` }}
        >
            <span className={`absolute text-7xl font-bold leading-none tracking-tighter text-white/15 ${raw ? "left-5 top-1/3" : "bottom-24 right-5"}`}>{raw ? "Raw" : "Graded"}</span>
        </div>
    );
}

function GradeCard({ g, index, reduce }: { g: (typeof GRADES)[number]; index: number; reduce: boolean }) {
    const box = useRef<HTMLDivElement | null>(null);
    const sweep = useRef<gsap.core.Tween | null>(null);
    const dragging = useRef(false);
    const [p, setP] = useState(reduce ? 50 : 100); // divider position at the centre, % from the top
    const [grab, setGrab] = useState(false);

    const yl = p + SLANT / 2; // divider height at the left edge
    const yr = p - SLANT / 2; // divider height at the right edge
    const rawClip = `polygon(0% 0%, 100% 0%, 100% ${yr}%, 0% ${yl}%)`;
    const rawVis = clamp((yl - 14) / 8, 0, 1);
    const afterVis = clamp((80 - yl) / 8, 0, 1);

    /* Intro: when the card scrolls in, the divider sweeps from "all raw" up to the middle */
    useEffect(() => {
        if (reduce || !box.current) return;
        const o = { v: 100 };
        const st = ScrollTrigger.create({
            trigger: box.current,
            start: "top 78%",
            once: true,
            onEnter: () => {
                sweep.current = gsap.to(o, { v: 50, duration: 2, delay: 0.5, ease: "power3.inOut", onUpdate: () => setP(o.v) });
            },
        });
        return () => {
            st.kill();
            sweep.current?.kill();
        };
    }, [reduce]);

    const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
        const element = box.current;
        if (!element) return;
        const r = element.getBoundingClientRect();
        setP(clamp(((e.clientY - r.top) / r.height) * 100, 3, 97));
    };

    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        // Mouse: drag anywhere on the card. Touch: only from the handle, so the page can still scroll.
        if (e.pointerType !== "mouse" && !(e.target instanceof Element && e.target.closest("[data-handle]"))) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        sweep.current?.kill();
        dragging.current = true;
        setGrab(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e);
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (dragging.current) fromPointer(e);
    };
    const endDrag = () => {
        dragging.current = false;
        setGrab(false);
    };
    const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
        const step = e.shiftKey ? 15 : 5;
        if (e.key === "ArrowDown") setP((v) => clamp(v + step, 3, 97));
        else if (e.key === "ArrowUp") setP((v) => clamp(v - step, 3, 97));
        else return;
        e.preventDefault();
        sweep.current?.kill();
    };

    return (
        <figure data-k="card">
            <div
                ref={box}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className={`relative aspect-[5/6] touch-pan-y select-none overflow-hidden rounded-2xl bg-neutral-900 ring-1 ring-white/10 ${grab ? "cursor-grabbing" : "cursor-ns-resize"}`}
            >
                {/* Bottom layer: the graded result */}
                <Frame src={g.after} alt={`${g.title}, after grading`} index={index} />

                {/* Top layer: the raw footage, visible only above the diagonal divider */}
                <div className="absolute inset-0" style={{ clipPath: rawClip }}>
                    <Frame src={g.before} alt={`${g.title}, raw footage`} raw index={index} />
                </div>

                {/* Diagonal divider */}
                <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <line x1="0" y1={yl} x2="100" y2={yr} stroke="rgba(255,255,255,0.9)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>

                {/* Labels fade out when their side is almost fully covered */}
                <span style={{ opacity: rawVis }} className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-neutral-300" />
                    Raw footage
                </span>
                <span style={{ opacity: afterVis }} className="pointer-events-none absolute bottom-14 left-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    Edited
                </span>

                {/* Handle */}
                <button
                    type="button"
                    data-handle
                    role="slider"
                    aria-orientation="vertical"
                    aria-label={`${g.title}: drag down for the raw footage, up for the edited image`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(p)}
                    aria-valuetext={`${Math.round(p)}% raw footage showing`}
                    onKeyDown={onKey}
                    style={{ top: `${p}%` }}
                    className={`absolute left-1/2 z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center rounded-full bg-orange-600 text-white shadow-[0_12px_40px_-12px_rgba(234,88,12,0.85)] ring-4 ring-black/30 transition-[transform,background-color] duration-200 ${grab ? "scale-110" : "hover:scale-105"} ${focusRing}`}
                >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 9l5-5 5 5M7 15l5 5 5-5" />
                    </svg>
                </button>
            </div>

            <figcaption className="mt-5">
                <p className="text-sm font-semibold text-orange-500">{g.category}</p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight md:text-2xl">{g.title}</h3>
                <p className="mt-2 max-w-sm text-base leading-relaxed text-neutral-300">{g.description}</p>
            </figcaption>
        </figure>
    );
}

export default function Grading() {
    const root = useRef(null);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Section intro, then each card unrolls as it scrolls in */
    useLayoutEffect(() => {
        if (reduce) return;
        const ctx = gsap.context(() => {
            gsap
                .timeline({ defaults: { ease: "power4.out" }, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } })
                .fromTo('[data-k="line"]', { yPercent: 115 }, { yPercent: 0, duration: 1.4 }, 0)
                .fromTo('[data-k="rule"]', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out" }, 0.15)
                .fromTo('[data-k="fade"]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 }, 0.3);

            const items = gsap.utils.toArray<HTMLElement>('[data-k="card"]');
            gsap.set(items, { clipPath: "inset(100% 0% 0% 0%)", y: 50 });
            ScrollTrigger.batch(items, {
                start: "top 90%",
                once: true,
                onEnter: (batch) => gsap.to(batch, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.4, ease: "expo.out", stagger: 0.12, clearProps: "clipPath" }),
            });
        }, root);
        return () => ctx.revert();
    }, [reduce]);

    return (
        <section
            ref={root}
            id="grading"
            style={{ backgroundColor: BG_COLOR }}
            className={`relative isolate overflow-hidden border-t border-white/5 py-20 text-white md:py-28 ${FONT}`}
        >
            {/* Ambient light */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{ background: "radial-gradient(ellipse 60% 40% at 50% 25%, rgba(150,152,168,0.10) 0%, rgba(9,9,11,0) 70%)" }}
            />

            <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
                <h2 className="text-5xl font-bold leading-none tracking-[-0.03em] md:text-7xl">
                    <span className="block overflow-hidden py-[0.08em]">
                        <span data-k="line" className="block">
                            The Finishing Touch
                        </span>
                    </span>
                </h2>
                <div data-k="rule" className="mt-5 h-px w-24 origin-left bg-orange-600" />
                <p data-k="fade" className="mt-5 max-w-md text-base leading-relaxed text-neutral-300">
                    Color, retouching and design, from the raw footage to the finished ad. Drag the handle down for the raw, up for the edit.
                </p>

                <div className="mt-12 grid gap-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-8">
                    {GRADES.map((g, i) => (
                        <GradeCard key={g.id} g={g} index={i} reduce={reduce} />
                    ))}
                </div>
            </div>
        </section>
    );
}
