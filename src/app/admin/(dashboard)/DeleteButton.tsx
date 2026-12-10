"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteArticle } from "../actions";

export function DeleteButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm("确定要删除这篇内容吗？此操作不可撤销。")) return;
    setBusy(true);
    const res = await deleteArticle(id);
    if (res.error) {
      window.alert(res.error);
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      className="btn btn-danger btn-sm"
      onClick={handleDelete}
      disabled={busy}
    >
      {busy ? "删除中..." : "删除"}
    </button>
  );
}
