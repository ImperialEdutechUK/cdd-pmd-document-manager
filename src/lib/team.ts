import type { Role } from "./types";

export function getTeamMembers(role: Role): string[] {
  const raw = role === "PMD" ? process.env.PMD_TEAM_MEMBERS : process.env.CDD_TEAM_MEMBERS;
  if (!raw) return [];

  return Array.from(
    new Set(
      raw
        .split(",")
        .map((name: string) => name.trim())
        .filter(Boolean),
    ),
  );
}

export function isAllowedTeamMember(role: Role, name: string): boolean {
  const members = getTeamMembers(role);
  return members.length === 0 || members.some((member) => member.toLowerCase() === name.toLowerCase());
}
