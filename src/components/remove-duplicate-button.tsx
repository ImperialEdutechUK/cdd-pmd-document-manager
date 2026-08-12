"use client";

import { useFormStatus } from "react-dom";

export function RemoveDuplicateButton() {
  const { pending } = useFormStatus();

  function confirmDelete(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    const confirmed = window.confirm(
      "Remove this duplicate request?\n\nThis permanently removes the request and cannot be undone.",
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={confirmDelete}
      style={{
        border: "1px solid #dc2626",
        background: pending ? "#f3f4f6" : "#ffffff",
        color: "#b91c1c",
        borderRadius: "8px",
        padding: "10px 16px",
        fontWeight: 700,
        cursor: pending ? "not-allowed" : "pointer",
        opacity: pending ? 0.7 : 1,
      }}
    >
      {pending ? "Removing..." : "Remove Duplicate"}
    </button>
  );
}
