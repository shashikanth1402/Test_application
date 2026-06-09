"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteButton({
  url,
  redirectTo,
  label = "Delete",
}: {
  url: string;
  redirectTo: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this? This cannot be undone.")) return;
    setLoading(true);
    try {
      const res = await fetch(url, { method: "DELETE" });
      if (res.ok) {
        router.push(redirectTo);
        router.refresh();
      } else {
        alert("Delete failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:underline text-xs disabled:opacity-50"
    >
      {loading ? "..." : label}
    </button>
  );
}
