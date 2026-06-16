// Shared hooks — safe for any client component.
// Feature-specific hooks live inside src/features/*/hooks/ instead.
export { useInstitution } from "./use-institution";
export { usePwaInstall } from "./use-pwa-install";
export type { UsePwaInstallReturn, PwaInstallStatus } from "./use-pwa-install";
