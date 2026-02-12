import { useAtomValue, useSetAtom } from "jotai";
import { useEffect } from "react";
import {
  anthropicOnboardingCompletedAtom,
  apiKeyOnboardingCompletedAtom,
  billingMethodAtom,
} from "../lib/atoms";
import { trpc } from "../lib/trpc";

export function useOnboardingStatus() {
  const billingMethod = useAtomValue(billingMethodAtom);
  const setBillingMethod = useSetAtom(billingMethodAtom);
  const anthropicOnboardingCompleted = useAtomValue(
    anthropicOnboardingCompletedAtom,
  );
  const apiKeyOnboardingCompleted = useAtomValue(apiKeyOnboardingCompletedAtom);
  const setApiKeyOnboardingCompleted = useSetAtom(
    apiKeyOnboardingCompletedAtom,
  );

  // Check if user has existing CLI config (API key or proxy)
  // Based on PR #29 by @sa4hnd
  const { data: cliConfig, isLoading: isLoadingCliConfig } =
    trpc.claudeCode.hasExistingCliConfig.useQuery();

  // Migration: If user already completed Anthropic onboarding but has no billing method set,
  // automatically set it to "claude-subscription" (legacy users before billing method was added)
  useEffect(() => {
    if (!billingMethod && anthropicOnboardingCompleted) {
      setBillingMethod("claude-subscription");
    }
  }, [billingMethod, anthropicOnboardingCompleted, setBillingMethod]);

  // Auto-skip onboarding if user has existing CLI config (API key or proxy)
  // This allows users with ANTHROPIC_API_KEY to use the app without OAuth
  useEffect(() => {
    if (cliConfig?.hasConfig && !billingMethod) {
      console.log(
        "[App] Detected existing CLI config, auto-completing onboarding",
      );
      setBillingMethod("api-key");
      setApiKeyOnboardingCompleted(true);
    }
  }, [
    cliConfig?.hasConfig,
    billingMethod,
    setBillingMethod,
    setApiKeyOnboardingCompleted,
  ]);

  return {
    billingMethod,
    anthropicOnboardingCompleted,
    apiKeyOnboardingCompleted,
    isLoadingCliConfig,
  };
}
