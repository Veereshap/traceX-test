"use client";
import React, { useState, useEffect } from "react";
import { Shield } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

declare global {
    interface Window {
        google: any;
        googleTranslateInit: () => void;
    }
}

const Header = () => {
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [fontScale, setFontScale] = useState<number>(1);

    // Update clock every 60s (no seconds shown)
    useEffect(() => {
        setCurrentTime(new Date());
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const savedScale = localStorage.getItem("fontScale");
        if (savedScale) {
            setFontScale(parseFloat(savedScale));
        }
    }, []);

    useEffect(() => {
        document.documentElement.style.fontSize = `${fontScale * 100}%`;
        localStorage.setItem("fontScale", fontScale.toString());
    }, [fontScale]);

    useEffect(() => {
        const scriptId = "google-translate-script";
        if (!document.getElementById(scriptId)) {
            const script = document.createElement("script");
            script.id = scriptId;
            script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateInit";
            script.async = true;
            document.body.appendChild(script);
        }

        window.googleTranslateInit = () => {
            if (window.google) {
                new window.google.translate.TranslateElement(
                    { pageLanguage: "en", includedLanguages: "en,kn,hi,mr,ta", autoDisplay: false },
                    "google_translate_element"
                );
            }
        };
    }, []);

    const changeLanguage = (lang: string) => {
        const select = document.querySelector(".goog-te-combo") as HTMLSelectElement;
        if (select) {
            select.value = lang;
            select.dispatchEvent(new Event("change"));
        }
    };

    const increaseFont = () => setFontScale((prev) => Math.min(prev + 0.1, 1.5));
    const decreaseFont = () => setFontScale((prev) => Math.max(prev - 0.1, 0.8));
    const resetFont = () => setFontScale(1);

    // FIX: Removed seconds from clock display -- reduces visual noise
    const formatDateTime = (date: Date) => {
        const day = date.getDate();
        const month = date.toLocaleString("default", { month: "long" });
        const year = date.getFullYear();
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        return `${day} ${month}, ${year} | ${hours}:${minutes} ${ampm}`;
    };

    // FIX: Show font scale as percentage for user feedback
    const fontScalePercent = Math.round(fontScale * 100);

    return (
        <div className="w-full bg-background/80 border-b border-border text-foreground font-medium text-sm sticky top-0 z-50 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center justify-between px-6 py-3">
                <div className="text-sm text-muted-foreground font-normal">
                    {currentTime ? formatDateTime(currentTime) : "Loading..."}
                </div>
                <div className="flex items-center gap-4">
                    {/* FIX: Replaced emoji with Shield icon -- consistent cross-platform rendering */}
                    <a href="/" className="text-foreground no-underline hover:text-primary font-semibold transition-colors inline-flex items-center gap-1.5">
                        <Shield className="h-4 w-4 text-primary" />
                        SecureX
                    </a>
                    <div className="h-4 w-px bg-border"></div>

                    {/* Language Selector */}
                    <select 
                        className="text-xs bg-card border border-border rounded-md px-3 py-1.5 text-foreground hover:border-ring/40 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring/50 transition-colors cursor-pointer"
                        onChange={(e) => changeLanguage(e.target.value)}
                        aria-label="Select language"
                    >
                        <option value="en">English</option>
                        <option value="kn">Kannada</option>
                        <option value="hi">Hindi</option>
                        <option value="mr">Marathi</option>
                        <option value="ta">Tamil</option>
                    </select>

                    <ThemeToggle />

                    <div className="h-4 w-px bg-border"></div>

                    {/* Font Size Controls -- FIX: Added scale indicator, focus-visible rings, consistent btn classes */}
                    <div className="flex items-center gap-1">
                        <button 
                            onClick={decreaseFont} 
                            className="btn btn-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors font-medium border border-border"
                            title="Decrease font size"
                            aria-label="Decrease font size"
                        >
                            -A
                        </button>
                        <button 
                            onClick={resetFont} 
                            className="btn btn-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors font-medium border border-border min-w-[3rem]"
                            title={`Reset font size (currently ${fontScalePercent}%)`}
                            aria-label={`Reset font size, currently ${fontScalePercent}%`}
                        >
                            {fontScalePercent}%
                        </button>
                        <button 
                            onClick={increaseFont} 
                            className="btn btn-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80 transition-colors font-medium border border-border"
                            title="Increase font size"
                            aria-label="Increase font size"
                        >
                            +A
                        </button>
                    </div>
                </div>
            </div>

            <div id="google_translate_element" className="hidden"></div>
        </div>
    );
};

export default Header;