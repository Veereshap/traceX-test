"use client";
import { useRouter } from "next/navigation";
import { Box, Button, Heading, VStack, Text, Tooltip } from "@chakra-ui/react";
import dynamic from "next/dynamic";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/utils/firebase";
import { useEffect, useState } from "react";

const EmailAuth = dynamic(() => import("@/components/EmailAuth"), { ssr: false });

export default function GetStarted() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    // Import chatbot context
    const { toggleChatbot } = require("@/context/ChatbotContext");

    useEffect(() => {
        setMounted(true);
        setUserEmail(typeof window !== 'undefined' ? window.localStorage.getItem("userEmail") : null);
    }, []);

    if (!mounted) return null;

    return (
        <Box minH="100vh" bgGradient="linear(to-br,rgb(238, 247, 255) 40%,rgb(255, 245, 157) 100%)" display="flex" alignItems="center" justifyContent="center" px={{ base: 2, md: 6 }}>
            <Box
                w="full"
                maxW="500px"
                bg="white"
                borderRadius="2xl"
                boxShadow="2xl"
                display="flex"
                alignItems="center"
                justifyContent="center"
                p={10}
            >
                {/* Right: Auth Form - now smaller */}
                <Box
                    w="full"
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                >
                    <Heading mb={8} textAlign="center" fontSize={{ base: '2xl', md: '2.5xl' }} color="blue.800" fontWeight="bold">
                        Get Started
                    </Heading>
                    {userEmail ? (
                        <VStack spacing={7} align="stretch" w="full">
                            <Button
                                colorScheme="red"
                                onClick={() => {
                                    window.localStorage.removeItem("userEmail");
                                    setUserEmail(null);
                                    window.location.reload();
                                }}
                                w="full"
                                size="lg"
                                borderRadius="xl"
                                fontWeight="bold"
                            >
                                Logout
                            </Button>
                            <Button
                                as="a"
                                href="/cases-viewer"
                                variant="outline"
                                colorScheme="blue"
                                fontWeight="bold"
                                fontSize={{ base: 'md', md: 'lg' }}
                                textAlign="center"
                                borderRadius="xl"
                            >
                                Go to Case Viewer
                            </Button>
                        </VStack>
                    ) : (
                        <VStack spacing={7} align="stretch" w="full">
                            <Box>
                                <Text fontWeight="bold" mb={2} fontSize={{ base: 'md', md: 'lg' }} color="gray.700">Sign in with Email</Text>
                                <Box borderWidth="2px" borderColor="blue.100" borderRadius="xl" p={{ base: 2, md: 4 }} mb={4} bg="blue.50">
                                    <EmailAuth />
                                </Box>
                                <Box mt={4} textAlign="center">
                                    <Text fontWeight="bold" mb={2} fontSize={{ base: 'md', md: 'lg' }} color="gray.700">Or sign in with Google</Text>
                                    <Button
                                        colorScheme="red"
                                        w="full"
                                        size="lg"
                                        borderRadius="xl"
                                        fontWeight="bold"
                                        onClick={async () => {
                                            try {
                                                const provider = new GoogleAuthProvider();
                                                provider.setCustomParameters({
                                                prompt: "select_account consent"
                                                });
                                                const result = await signInWithPopup(auth, provider);
                                                const user = result.user;
                                                if (user && user.email) {
                                                    window.localStorage.setItem("userEmail", user.email);
                                                    // Register user in MongoDB
                                                    await fetch("/api/users", {
                                                        method: "POST",
                                                        headers: { "Content-Type": "application/json" },
                                                        body: JSON.stringify({ email: user.email }),
                                                    });
                                                    router.push("/cases-viewer");
                                                }
                                            } catch (err) {
                                                alert("Google sign-in failed");
                                            }
                                        }}
                                    >
                                        Sign in with Google
                                    </Button>
                                </Box>
                            </Box>
                        </VStack>
                    )}
                </Box>
            </Box>
        </Box>
    );
}
