"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/auth";
import { isAllowedTeamMember } from "@/lib/team";
import type { Role } from "@/lib/types";

export async function loginAction(formData: FormData) {
  const roleValue = String(formData.get("role") || "").toUpperCase();
  const role: Role | null = roleValue === "PMD" || roleValue === "CDD" ? roleValue : null;
  const name = String(formData.get("name") || "").trim();
  const password = String(formData.get("password") || "");

  if (!role || name.length < 2 || name.length > 80 || password.length < 1) {
    return redirect("/login?error=missing");
  }

  if (!isAllowedTeamMember(role, name)) {
    return redirect(`/login?error=name&role=${role}`);
  }

  const passwordHash = role === "PMD" ? process.env.PMD_PASSWORD_HASH : process.env.CDD_PASSWORD_HASH;
  if (!passwordHash || passwordHash.includes("replace_me")) {
    return redirect(`/login?error=setup&role=${role}`);
  }

  const valid = await bcrypt.compare(password, passwordHash);
  if (!valid) {
    return redirect(`/login?error=invalid&role=${role}`);
  }

  await createSession({ role, name });
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
