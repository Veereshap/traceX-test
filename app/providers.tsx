// providers.tsx
"use client";

import * as React from "react";
import { ChakraProvider, extendTheme, type ThemeConfig } from "@chakra-ui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThirdwebProvider } from "@thirdweb-dev/react";

// ============================================================
// FIX: Chakra UI theme config to respect next-themes dark mode.
// By default ChakraProvider ignores the `class` attribute set by
// next-themes. We set colorMode config to use system and also
// provide global dark-mode-aware styles.
// ============================================================
const chakraThemeConfig: ThemeConfig = {
  initialColorMode: "system",
  useSystemColorMode: true,
};

const chakraTheme = extendTheme({
  config: chakraThemeConfig,
  styles: {
    global: {
      // Let Tailwind/next-themes handle body background and color
      // via CSS variables. Chakra should not fight for control.
      body: {
        bg: "transparent",
        color: "inherit",
      },
    },
  },
  // Override Chakra's default component styles to be dark-mode-aware
  components: {
    Modal: {
      baseStyle: {
        dialog: {
          bg: "var(--chakra-colors-chakra-body-bg, white)",
        },
      },
    },
  },
});

export interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThirdwebProvider clientId={process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <ChakraProvider theme={chakraTheme}>
          {children}
        </ChakraProvider>
      </NextThemesProvider>
    </ThirdwebProvider>
  );
}