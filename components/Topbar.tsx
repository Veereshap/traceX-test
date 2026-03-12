"use client";

import React, { useState, memo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, MessageCircle, LogOut, User, House, BarChart3, FolderOpen } from 'lucide-react';
import { IconButton } from '@chakra-ui/react';
import { useChatbot } from '../context/ChatbotContext';

const ConnectButton = dynamic(
    () => import('@rainbow-me/rainbowkit').then((mod) => mod.ConnectButton),
    { ssr: false }
);

// FIX #7/#8: Renamed Case-List -> Cases, added icon per link
const NAV_LINKS = [
    { href: "/", label: "Home", icon: House },
    { href: "/nyayamitra", label: "NyayaMitra", icon: MessageCircle },
    { href: "/statistics", label: "Statistics", icon: BarChart3 },
    { href: "/cases", label: "Cases", icon: FolderOpen },
];

const TopBar = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { toggleChatbot } = useChatbot();
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [userEmail, setUserEmail] = useState("");
    const [showLogout, setShowLogout] = useState(false);

    // FIX: usePathname for active nav state
    const pathname = usePathname();

    // SSR hydration fix: only render auth UI after mount
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        if (typeof window !== 'undefined') {
            setUserEmail(window.localStorage.getItem("userEmail") || "");
        }
    }, []);
    useEffect(() => {
        if (!mounted) return;
        const syncEmail = () => setUserEmail(window.localStorage.getItem("userEmail") || "");
        window.addEventListener('storage', syncEmail);
        return () => window.removeEventListener('storage', syncEmail);
    }, [mounted]);

    const handleLogout = () => {
        window.localStorage.removeItem("userEmail");
        setUserEmail("");
        setShowLogout(false);
        window.location.href = '/get-started';
    };

    // FIX: Helper to check if a nav link is active
    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname.startsWith(href);
    };

    return (
        <div className="relative bg-background/80 border-b border-border shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
            {/* Mobile TopBar */}
            <div className="flex items-center justify-between px-4 py-2 md:hidden">
                <Image src="/tracex1.png" alt="CCITR Logo" width={120} height={90} />
                <div className="flex items-center gap-2">
                    {/* FIX: Chatbot button -- clear icon + tooltip instead of confusing video */}
                    <button
                        onClick={toggleChatbot}
                        aria-label="Open NyayaMitra Chat"
                        title="Open NyayaMitra Chat"
                        className="p-2 hover:bg-accent rounded-md transition-colors text-primary"
                    >
                        <MessageCircle size={22} />
                    </button>
                    <button onClick={() => setIsSidebarOpen(true)} aria-label="Open Sidebar" className="p-2 hover:bg-accent rounded-md transition-colors">
                        <Menu size={24} className="text-foreground" />
                    </button>
                </div>
            </div>

            {/* Sidebar */}
            <div
                className={`fixed inset-0 z-50 transition-transform duration-300 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Overlay */}
                <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>

                {/* Sidebar Content */}
                <div className="relative bg-card w-3/4 max-w-xs h-full shadow-xl flex flex-col">
                    <div className="flex items-center justify-between p-6 border-b border-border">
                        <Image src="/tracex1.png" alt="CCITR Logo" width={100} height={75} />
                        <button onClick={() => setIsSidebarOpen(false)} aria-label="Close Sidebar" className="p-2 hover:bg-accent rounded-md transition-colors">
                            <X size={24} className="text-foreground" />
                        </button>
                    </div>
                    {/* FIX #9/#10: Mobile sidebar now has icons, active bg, and font-semibold on active */}
                    <nav className="flex flex-col px-4 py-4 space-y-1">
                        {NAV_LINKS.map((link) => {
                            const Icon = link.icon;
                            const active = isActive(link.href);
                            return (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className={`nav-link-icon px-4 py-2.5 rounded-md transition-colors ${
                                        active
                                            ? "bg-accent text-accent-foreground font-semibold"
                                            : "text-foreground/70 hover:bg-accent/50 hover:text-foreground font-medium"
                                    }`}
                                >
                                    <Icon size={18} className={active ? "text-primary" : "text-muted-foreground"} />
                                    {link.label}
                                </a>
                            );
                        })}
                    </nav>
                    {/* Show email and logout if signed in, else show Get Started */}
                    <div className="px-4 pt-6 pb-2">
                        {mounted && userEmail ? (
                            <div className="flex flex-col gap-2">
                                <span className="bg-secondary px-3 py-2 rounded-md text-secondary-foreground break-all text-sm font-medium">{userEmail}</span>
                                <button
                                    className="btn btn-md bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors font-medium w-full"
                                    onClick={handleLogout}
                                >
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <button
                                className="btn btn-md bg-primary text-primary-foreground w-full rounded-md hover:bg-primary/90 transition-colors font-medium"
                                onClick={() => window.location.href = '/get-started'}
                            >
                                Get Started
                            </button>
                        )}
                    </div>
                    {/* ConnectButton at the bottom of the sidebar */}
                    <div className="mt-auto px-4 pb-6">
                        <ConnectButton />
                    </div>
                </div>
            </div>

            {/* Desktop TopBar */}
            <div className="hidden md:flex items-center justify-between px-8 py-4">
                {/* Left Section */}
                <div className="flex items-center gap-6">
                    <Image src="/tracex1.png" alt="CCITR Logo" width={200} height={150} className="object-contain" />
                    {/* Chatbot button */}
                    <button
                        onClick={toggleChatbot}
                        aria-label="Open NyayaMitra Chat"
                        title="Open NyayaMitra Chat"
                        className="btn btn-md bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all gap-2 border border-primary/20"
                    >
                        <MessageCircle className="h-5 w-5" />
                        <span className="text-sm font-medium">NyayaMitra</span>
                    </button>
                </div>

                {/* Navigation Links -- FIX #8/#10: Icons + font-semibold on active */}
                <nav className="flex items-center gap-1">
                    {NAV_LINKS.map((link) => {
                        const Icon = link.icon;
                        const active = isActive(link.href);
                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                className={`nav-link-icon text-base px-4 py-2 relative group transition-colors duration-200 ${
                                    active
                                        ? "text-foreground font-semibold"
                                        : "text-foreground/60 hover:text-foreground font-medium"
                                }`}
                            >
                                <Icon size={16} className={active ? "text-primary" : "text-muted-foreground group-hover:text-foreground/80"} />
                                {link.label}
                                {/* Underline: always visible on active, animates on hover for others */}
                                <span
                                    className={`absolute bottom-0 left-0 h-0.5 bg-primary transition-all duration-200 ${
                                        active ? "w-full" : "w-0 group-hover:w-full"
                                    }`}
                                ></span>
                            </a>
                        );
                    })}
                </nav>

                {/* Right Section */}
                <div className="flex items-center gap-3">
                    <ConnectButton />
                    {mounted && userEmail && (
                        <div className="relative">
                            <button
                                className="btn btn-md bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors font-medium text-sm gap-2 border border-border"
                                onClick={() => setShowLogout(!showLogout)}
                                aria-label="Account menu"
                            >
                                <User className="h-4 w-4" />
                                {userEmail}
                            </button>
                            {showLogout && (
                                <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-md shadow-lg py-1 min-w-[140px] z-50">
                                    <button
                                        className="w-full px-4 py-2 text-left text-sm text-destructive hover:bg-muted transition-colors flex items-center gap-2"
                                        onClick={handleLogout}
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    {!mounted || !userEmail ? (
                        <button
                            className="btn btn-md bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors font-medium"
                            onClick={() => window.location.href = '/get-started'}
                        >
                            Get Started
                        </button>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default TopBar;