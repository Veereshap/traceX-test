// providers.tsx
"use client";

import * as React from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThirdwebProvider } from "@thirdweb-dev/react";

export interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThirdwebProvider clientId={process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID}>
      <NextThemesProvider defaultTheme="light">
        <ChakraProvider>
          {children}
        </ChakraProvider>
      </NextThemesProvider>
    </ThirdwebProvider>
  );
}
