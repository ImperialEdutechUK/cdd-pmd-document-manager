"use client";

import { useFormStatus } from "react-dom";

export function SubmitRequestButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className="primary-button"
      type="submit"
      disabled={pending}
      aria-disabled={pending}
    >
      {pending ? "Submitting..." : "Submit to CDD"}
    </button>
  );
}
