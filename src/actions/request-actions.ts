export async function deleteCddRequestAction(
  requestId: string,
) {
  await requireSession(["CDD"]);

  const client = await db.connect();

  let result:
    | "deleted"
    | "not-found"
    | "cannot-delete" = "cannot-delete";

  try {
    await client.query("BEGIN");

    const current = await client.query(
      `SELECT
         status,
         assigned_to
       FROM requests
       WHERE id = $1
       FOR UPDATE`,
      [requestId],
    );

    if (current.rowCount !== 1) {
      result = "not-found";
    } else {
      const request = current.rows[0];

      /*
       * CDD may only remove a request that has
       * not yet been assigned or started.
       */
      if (
        request.status !== "RECEIVED" ||
        request.assigned_to
      ) {
        result = "cannot-delete";
      } else {
        await client.query(
          `DELETE FROM comments
           WHERE request_id = $1`,
          [requestId],
        );

        await client.query(
          `DELETE FROM activity_log
           WHERE request_id = $1`,
          [requestId],
        );

        await client.query(
          `DELETE FROM requests
           WHERE id = $1`,
          [requestId],
        );

        result = "deleted";
      }
    }

    if (result === "deleted") {
      await client.query("COMMIT");
    } else {
      await client.query("ROLLBACK");
    }
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (result === "not-found") {
    redirect("/dashboard");
  }

  if (result === "cannot-delete") {
    redirect(
      "/dashboard?error=cannot-remove",
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/requests");
  revalidatePath("/my-work");
  revalidatePath("/completed");

  redirect("/dashboard?removed=1");
}
