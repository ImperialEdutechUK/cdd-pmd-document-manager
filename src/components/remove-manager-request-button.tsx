"use client";

import type { MouseEvent } from "react";
import { useFormStatus } from "react-dom";

export function RemoveManagerRequestButton() {
  const { pending } = useFormStatus();

  function handleClick(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently remove this request?\n\nThis will also remove its comments and activity history. This action cannot be undone.",
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      onClick={handleClick}
      disabled={pending}
      style={{
        border: "1px solid #dc2626",
        background: "#ffffff",
        color: "#b91c1c",
        borderRadius: "8px",
        padding: "7px 12px",
        fontSize: "13px",
        fontWeight: 700,
        whiteSpace: "nowrap",
        cursor: pending
          ? "not-allowed"
          : "pointer",
        opacity: pending ? 0.6 : 1,
      }}
    >
      {pending ? "Removing..." : "Remove"}
    </button>
  );
}
