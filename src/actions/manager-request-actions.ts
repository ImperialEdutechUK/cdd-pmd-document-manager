"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { isCddManager } from "@/lib/cdd-managers";

export async function deleteManagerRequestAction(
  requestId: string,
) {
  const session = await requireSession(["CDD"]);

  if (!isCddManager(session.name)) {
    redirect("/requests?error=not-authorized");
  }

  const client = await db.connect();

  let result:
    | "deleted"
    | "not-found"
    | "failed" = "failed";

  try {
    await client.query("BEGIN");

    const current = await client.query(
      `SELECT id
       FROM requests
       WHERE id = $1
       FOR UPDATE`,
      [requestId],
    );

    if (current.rowCount !== 1) {
      result = "not-found";
      await client.query("ROLLBACK");
    } else {
      /*
       * Remove related comments first.
       */
      await client.query(
        `DELETE FROM comments
         WHERE request_id = $1`,
        [requestId],
      );

      /*
       * Remove related activity history.
       */
      await client.query(
        `DELETE FROM activity_log
         WHERE request_id = $1`,
        [requestId],
      );

      /*
       * Finally remove the request itself.
       */
      await client.query(
        `DELETE FROM requests
         WHERE id = $1`,
        [requestId],
      );

      await client.query("COMMIT");

      result = "deleted";
    }
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Ignore rollback errors.
    }

    console.error(
      "Manager request deletion failed:",
      error,
    );

    throw error;
  } finally {
    client.release();
  }

  if (result === "not-found") {
    redirect("/requests?error=not-found");
  }

  revalidatePath("/dashboard");
  revalidatePath("/requests");
  revalidatePath("/my-work");
  revalidatePath("/completed");

  redirect("/requests?removed=1");
}
