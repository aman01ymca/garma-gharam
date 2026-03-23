"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body style={{ background: "#041704", margin: 0, fontFamily: "sans-serif" }}>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <div style={{ fontSize: "4rem", marginBottom: "1.5rem" }}>🍲</div>
          <h2 style={{ color: "#cfeac8", fontSize: "1.75rem", fontWeight: 700, marginBottom: "0.75rem" }}>
            Something went wrong
          </h2>
          <p style={{ color: "#bfcab7", marginBottom: "2rem", fontSize: "0.9rem" }}>
            {error.message || "An unexpected error occurred."}
          </p>
          <button
            onClick={reset}
            style={{
              padding: "0.625rem 1.25rem",
              borderRadius: "0.75rem",
              background: "linear-gradient(135deg, #89d0ed, #005d75)",
              color: "#041704",
              fontWeight: 600,
              border: "none",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
