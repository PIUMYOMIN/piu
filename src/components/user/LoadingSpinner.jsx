import React from "react";

export default function LoadingSpinner({ label = "Loading content" }) {
  return (
    <div
      className="flex min-h-40 w-full items-center justify-center py-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-green-700"
      />
    </div>
  );
}
