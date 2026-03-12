// Skeleton.tsx  (components/Skeleton.tsx)
// Reusable loading skeleton components for data-fetching states.
// Uses the .skeleton class from global.css for the pulse animation.
"use client";

import React from "react";

interface SkeletonProps {
    className?: string;
    /** Width in Tailwind class, e.g. "w-full", "w-1/2" */
    width?: string;
    /** Height in Tailwind class, e.g. "h-4", "h-10" */
    height?: string;
    /** Make it a circle (for avatars/icons) */
    circle?: boolean;
}

/**
 * Base skeleton block. Renders a pulsing placeholder.
 *
 * Usage:
 *   <Skeleton width="w-3/4" height="h-6" />
 *   <Skeleton circle width="w-12" height="h-12" />
 */
export function Skeleton({ className = "", width = "w-full", height = "h-4", circle = false }: SkeletonProps) {
    return (
        <div
            className={`skeleton ${width} ${height} ${circle ? "rounded-full" : "rounded-md"} ${className}`}
            aria-hidden="true"
        />
    );
}

/**
 * Card skeleton -- mimics a feature card or stat card while loading.
 */
export function CardSkeleton() {
    return (
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm space-y-4">
            <Skeleton circle width="w-14" height="h-14" />
            <Skeleton width="w-2/3" height="h-5" />
            <Skeleton width="w-1/3" height="h-10" />
            <Skeleton width="w-full" height="h-3" />
            <Skeleton width="w-3/4" height="h-3" />
        </div>
    );
}

/**
 * Table skeleton -- mimics a data table while loading.
 * @param rows Number of placeholder rows (default 5)
 * @param cols Number of placeholder columns (default 4)
 */
export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
    return (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Header row */}
            <div className="flex gap-4 p-4 border-b border-border bg-muted/30">
                {Array.from({ length: cols }).map((_, i) => (
                    <Skeleton key={`h-${i}`} width="w-1/4" height="h-4" />
                ))}
            </div>
            {/* Body rows */}
            {Array.from({ length: rows }).map((_, r) => (
                <div key={`r-${r}`} className="flex gap-4 p-4 border-b border-border last:border-0">
                    {Array.from({ length: cols }).map((_, c) => (
                        <Skeleton key={`r-${r}-c-${c}`} width="w-1/4" height="h-3" />
                    ))}
                </div>
            ))}
        </div>
    );
}

/**
 * Text block skeleton -- mimics a paragraph of text.
 * @param lines Number of text lines (default 3)
 */
export function TextSkeleton({ lines = 3 }: { lines?: number }) {
    return (
        <div className="space-y-2">
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    width={i === lines - 1 ? "w-2/3" : "w-full"}
                    height="h-3"
                />
            ))}
        </div>
    );
}

export default Skeleton;