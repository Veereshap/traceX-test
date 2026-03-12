// PageTransition.tsx  (components/PageTransition.tsx)
// Wraps page content with a fade-in + slide-up animation on mount.
// Uses the .page-fade keyframes from global.css.
//
// Usage in layout.tsx or any page:
//   import PageTransition from "@/components/PageTransition";
//   <PageTransition>{children}</PageTransition>
//
// Or use the CSS class directly:
//   <div className="page-fade">...content...</div>
//
// This component adds usePathname() tracking so the animation
// re-triggers on every route change in Next.js App Router.
"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

interface PageTransitionProps {
    children: ReactNode;
    /** Custom CSS class override. Defaults to "page-fade". */
    className?: string;
}

export default function PageTransition({ children, className = "page-fade" }: PageTransitionProps) {
    const pathname = usePathname();
    const [key, setKey] = useState(pathname);

    // Re-trigger the animation on route change by updating the key
    useEffect(() => {
        setKey(pathname);
    }, [pathname]);

    return (
        <div key={key} className={className}>
            {children}
        </div>
    );
}