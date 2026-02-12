import { Provider as JotaiProvider } from "jotai";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { TRPCProvider } from "./contexts/TRPCProvider";
import { WindowProvider } from "./contexts/WindowContext";
import { AgentsLayout } from "./features/layout/agents-layout";
import {
  AnthropicOnboardingPage,
  ApiKeyOnboardingPage,
  BillingMethodPage,
  SelectRepoPage,
} from "./features/onboarding";
import { useOnboardingStatus } from "./hooks/useOnboardingStatus";
import { useProjectValidation } from "./hooks/useProjectValidation";
import { useWindowParams } from "./hooks/useWindowParams";
import { identify, initAnalytics, shutdown } from "./lib/analytics";
import { appStore } from "./lib/jotai-store";
import { VSCodeThemeProvider } from "./lib/themes/theme-provider";

/**
 * Custom Toaster that adapts to theme
 */
function ThemedToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme as "light" | "dark" | "system"}
      closeButton
    />
  );
}

/**
 * Main content router - decides which page to show based on onboarding state
 */
function AppContent() {
  useWindowParams();
  const {
    billingMethod,
    anthropicOnboardingCompleted,
    apiKeyOnboardingCompleted,
  } = useOnboardingStatus();

  const { validatedProject, isLoadingProjects } = useProjectValidation();

  // Determine which page to show:
  // 1. No billing method selected -> BillingMethodPage
  // 2. Claude subscription selected but not completed -> AnthropicOnboardingPage
  // 3. API key or custom model selected but not completed -> ApiKeyOnboardingPage
  // 4. No valid project selected -> SelectRepoPage
  // 5. Otherwise -> AgentsLayout
  if (!billingMethod) {
    return <BillingMethodPage />;
  }

  if (
    billingMethod === "claude-subscription" &&
    !anthropicOnboardingCompleted
  ) {
    return <AnthropicOnboardingPage />;
  }

  if (
    (billingMethod === "api-key" || billingMethod === "custom-model") &&
    !apiKeyOnboardingCompleted
  ) {
    return <ApiKeyOnboardingPage />;
  }

  if (!validatedProject && !isLoadingProjects) {
    return <SelectRepoPage />;
  }

  return <AgentsLayout />;
}

export function App() {
  // Initialize analytics on mount
  useEffect(() => {
    initAnalytics();

    // Sync analytics opt-out status to main process
    const syncOptOutStatus = async () => {
      try {
        const optOut =
          localStorage.getItem("preferences:analytics-opt-out") === "true";
        await window.desktopApi?.setAnalyticsOptOut(optOut);
      } catch (error) {
        console.warn("[Analytics] Failed to sync opt-out status:", error);
      }
    };
    syncOptOutStatus();

    // Identify user if already authenticated
    const identifyUser = async () => {
      try {
        const user = await window.desktopApi?.getUser();
        if (user?.id) {
          identify(user.id, { email: user.email, name: user.name });
        }
      } catch (error) {
        console.warn("[Analytics] Failed to identify user:", error);
      }
    };
    identifyUser();

    // Cleanup on unmount
    return () => {
      shutdown();
    };
  }, []);

  return (
    <WindowProvider>
      <JotaiProvider store={appStore}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <VSCodeThemeProvider>
            <TooltipProvider delayDuration={100}>
              <TRPCProvider>
                <div
                  data-agents-page
                  className="h-screen w-screen bg-background text-foreground overflow-hidden"
                >
                  <AppContent />
                </div>
                <ThemedToaster />
              </TRPCProvider>
            </TooltipProvider>
          </VSCodeThemeProvider>
        </ThemeProvider>
      </JotaiProvider>
    </WindowProvider>
  );
}
