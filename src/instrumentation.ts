export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PHASE !== "phase-production-build") {
    const { resolveSessionSecret } = await import("@/lib/session-secret");
    try {
      resolveSessionSecret();
    } catch (error) {
      if (process.env.NODE_ENV !== "production") throw error;
      // Next.js 16.4.3 logs preparation failures and can keep the standalone process alive.
      console.error(error);
      process.exit(1);
    }

    const { normalizeBuildSha, rememberRunningBuild } = await import("@/lib/build-info");
    rememberRunningBuild(normalizeBuildSha(process.env.TRIANGLE_BUILD_SHA));
    const { startBankScheduler } = await import("@/lib/banking-sync");
    startBankScheduler();
  }
}
