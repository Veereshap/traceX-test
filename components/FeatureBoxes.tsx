// FeatureBoxes.tsx  (components/FeatureBoxes.tsx)
"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Briefcase, FileUp, Search, ArrowRight } from "lucide-react";
import { getAllCases } from "@/utils/helpers";

// ---------------------------------------------------------------
// Count-up hook: animates a number from 0 to `end` when the
// element scrolls into view. Uses IntersectionObserver + rAF.
// ---------------------------------------------------------------
function useCountUp(end: number, duration = 1200) {
    const [value, setValue] = useState(0);
    const [started, setStarted] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !started) {
                    setStarted(true);
                }
            },
            { threshold: 0.3 }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [started]);

    useEffect(() => {
        if (!started) return;
        const numEnd = typeof end === "string" ? parseFloat(end) : end;
        if (numEnd === 0) { setValue(0); return; }
        const isFloat = numEnd % 1 !== 0;
        let start = 0;
        const startTime = performance.now();
        const step = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // ease-out quad
            const eased = 1 - (1 - progress) * (1 - progress);
            const current = eased * numEnd;
            setValue(isFloat ? parseFloat(current.toFixed(2)) : Math.round(current));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [started, end, duration]);

    return { ref, value };
}

// ---------------------------------------------------------------
// Hover Tooltip (replaces the old click-toggle Tooltip)
// ---------------------------------------------------------------
function HoverTooltip({ text, children }: { text: string; children: React.ReactNode }) {
    return (
        <div className="relative inline-block group/tip">
            {children}
            <div
                role="tooltip"
                className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-popover text-popover-foreground
                           border border-border rounded-md text-xs shadow-lg whitespace-nowrap
                           opacity-0 pointer-events-none translate-y-1
                           group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-hover/tip:pointer-events-auto
                           transition-all duration-200 z-20"
            >
                {text}
                {/* Arrow */}
                <span className="absolute top-full right-4 -mt-px border-4 border-transparent border-t-border" />
            </div>
        </div>
    );
}

// ---------------------------------------------------------------
// Skeleton loader shown while data is being fetched
// ---------------------------------------------------------------
function FeatureBoxSkeleton() {
    return (
        <div className="bg-card border border-border p-8 rounded-xl shadow-sm w-full md:w-[30%] min-w-[320px]">
            <div className="skeleton h-16 w-16 rounded-full mb-6" />
            <div className="skeleton h-6 w-3/4 mb-3" />
            <div className="skeleton h-10 w-1/2 mb-4" />
            <div className="skeleton h-4 w-full mb-2" />
            <div className="skeleton h-4 w-2/3" />
        </div>
    );
}

// ---------------------------------------------------------------
// Card accent configs -- unique color per card (FIX #1)
// ---------------------------------------------------------------
const CARD_CONFIGS = [
    {
        icon: "/regcase.png",
        LucideIcon: Briefcase,
        heading: "Register a Case",
        link: "/register-case",
        cta: "Register Now",
        description: "Registered Today",
        info: "Initiate a new contract and register your case details.",
        // Emerald
        accentBg: "bg-emerald-50 dark:bg-emerald-950/40",
        accentBorder: "border-l-emerald-500",
        accentIcon: "text-emerald-600 dark:text-emerald-400",
        accentRing: "bg-emerald-100 dark:bg-emerald-900/50",
        numberKey: "registeredToday" as const,
    },
    {
        icon: "/submitevd.png",
        LucideIcon: FileUp,
        heading: "Submit Evidence",
        link: "/submit-evidence",
        cta: "Submit Evidence",
        description: "Avg Evidences / Case",
        info: "Upload and submit evidence securely on the blockchain.",
        // Amber
        accentBg: "bg-amber-50 dark:bg-amber-950/40",
        accentBorder: "border-l-amber-500",
        accentIcon: "text-amber-600 dark:text-amber-400",
        accentRing: "bg-amber-100 dark:bg-amber-900/50",
        numberKey: "averageEvidencesPerCase" as const,
    },
    {
        icon: "/getevd.png",
        LucideIcon: Search,
        heading: "Explore Cases",
        link: "/cases",
        cta: "Browse Cases",
        description: "Total Cases",
        info: "Browse and review the evidences & cases submitted to the system.",
        // Blue
        accentBg: "bg-blue-50 dark:bg-blue-950/40",
        accentBorder: "border-l-blue-500",
        accentIcon: "text-blue-600 dark:text-blue-400",
        accentRing: "bg-blue-100 dark:bg-blue-900/50",
        numberKey: "totalCases" as const,
    },
];

// ---------------------------------------------------------------
// Main component
// ---------------------------------------------------------------
let cachedNumbers: any = null;

export default function FeatureBoxes() {
    const [numbers, setNumbers] = useState({
        registeredToday: 0,
        averageEvidencesPerCase: 0,
        totalCases: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        async function fetchNumbers() {
            if (cachedNumbers) {
                if (isMounted) {
                    setNumbers(cachedNumbers);
                    setLoading(false);
                }
            } else {
                try {
                    const { cases } = await getAllCases();
                    const totalCases = cases.length;
                    const today = new Date().toISOString().slice(0, 10);
                    const registeredToday = cases.filter(
                        (caseItem: any) => caseItem.startDateTime?.slice(0, 10) === today
                    ).length;
                    let totalEvidences = 0;
                    for (const caseItem of cases) {
                        totalEvidences += caseItem.totalEvidences || 0;
                    }
                    const averageEvidencesPerCase =
                        totalCases > 0 ? parseFloat((totalEvidences / totalCases).toFixed(2)) : 0;
                    const fetchedNumbers = {
                        registeredToday,
                        averageEvidencesPerCase,
                        totalCases,
                    };
                    if (isMounted) {
                        setNumbers(fetchedNumbers);
                        cachedNumbers = fetchedNumbers;
                        setLoading(false);
                    }
                } catch (error) {
                    console.error("Error fetching data:", error);
                    if (isMounted) setLoading(false);
                }
            }
        }

        fetchNumbers();
        return () => { isMounted = false; };
    }, []);

    // FIX #17: Show skeleton while loading
    if (loading) {
        return (
            <div className="flex flex-wrap justify-center gap-8 p-12 py-8 bg-muted/40">
                {[0, 1, 2].map((i) => <FeatureBoxSkeleton key={i} />)}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap justify-center gap-8 px-8 md:px-12 py-8 pb-16 bg-muted/40">
            {CARD_CONFIGS.map((card) => (
                <FeatureCard key={card.link} card={card} number={numbers[card.numberKey]} />
            ))}
        </div>
    );
}

// ---------------------------------------------------------------
// Individual feature card
// ---------------------------------------------------------------
function FeatureCard({
    card,
    number,
}: {
    card: (typeof CARD_CONFIGS)[number];
    number: number;
}) {
    const { ref, value } = useCountUp(number, 1000);
    const Icon = card.LucideIcon;

    return (
        <div
            className={`bg-card border border-border border-l-4 ${card.accentBorder}
                        p-8 rounded-xl shadow-sm hover:shadow-lg
                        flex flex-col items-start justify-between
                        w-full md:w-[30%] min-w-[300px] overflow-hidden relative
                        transform transition-all duration-300 hover:-translate-y-1.5 group`}
        >
            {/* FIX #4: Hover tooltip replacing click-toggle */}
            <div className="absolute top-4 right-4 z-10">
                <HoverTooltip text={card.info}>
                    <button
                        className="p-1.5 rounded-md hover:bg-accent transition-colors border border-border bg-background/40"
                        aria-label={`Info: ${card.heading}`}
                    >
                        <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
                            <path strokeLinecap="round" d="M12 16v-4m0-4h.01" strokeWidth="2" />
                        </svg>
                    </button>
                </HoverTooltip>
            </div>

            {/* FIX #2: Colored circle icon background */}
            <div className={`mb-5 w-16 h-16 rounded-full ${card.accentRing} flex items-center justify-center`}>
                <Icon size={28} className={card.accentIcon} />
            </div>

            {/* Heading */}
            <h3 className="text-xl font-bold text-foreground mb-1">
                {card.heading}
            </h3>

            {/* FIX #3: Big hero stat number with count-up */}
            <div ref={ref} className="mb-1">
                <span className="text-4xl font-extrabold text-foreground tabular-nums count-reveal">
                    {value}
                </span>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
                {card.description}
            </p>

            {/* FIX #5: Action-specific CTA */}
            <div className="mt-auto w-full border-t border-border pt-5 group-hover:border-ring/30 transition-colors">
                <Link href={card.link} className="inline-flex items-center gap-2 group/link">
                    <span className="text-foreground font-semibold text-sm cursor-pointer transition-colors duration-200 group-hover/link:text-primary">
                        {card.cta}
                    </span>
                    <ArrowRight
                        size={16}
                        className="text-muted-foreground transition-all duration-200 group-hover/link:translate-x-1 group-hover/link:text-primary"
                    />
                </Link>
            </div>
        </div>
    );
}