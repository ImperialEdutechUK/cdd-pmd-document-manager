export function isCddManager(name: string) {
  const configuredManagers =
    process.env.CDD_MANAGER_NAMES || "";

  const managers = configuredManagers
    .split(",")
    .map((manager) =>
      manager.trim().toLowerCase(),
    )
    .filter(Boolean);

  return managers.includes(
    name.trim().toLowerCase(),
  );
}
