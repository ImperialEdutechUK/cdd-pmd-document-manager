"use client";

import { useFormStatus } from "react-dom";

export function RemoveRequestButton() {
  const { pending } = useFormStatus();

  function handleClick(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently remove this request?\n\nUse this only for requests added by mistake, test requests, or duplicates. This action cannot be undone.",
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={handleClick}
      style={{
        border: "1px solid #dc2626",
        background: "#ffffff",
        color: "#b91c1c",
        borderRadius: "7px",
        padding: "7px 12px",
        fontSize: "13px",
        fontWeight: 600,
        cursor: pending
          ? "not-allowed"
          : "pointer",
        opacity: pending ? 0.6 : 1,
        whiteSpace: "nowrap",
      }}
    >
      {pending
        ? "Removing..."
        : "Remove Request"}
    </button>
  );
}
