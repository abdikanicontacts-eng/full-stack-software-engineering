export interface PlatformModule {
  id: string;
  name: string;
  path: string;
  enabled: boolean;
}

export function getEnabledModules(
  modules: PlatformModule[],
): PlatformModule[] {
  return modules.filter((module) => module.enabled);
}