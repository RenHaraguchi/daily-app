import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";

type Props = {
  entryId?: number;
  onDone: () => void;
  onCancel: () => void;
};

export default function DiaryForm({ entryId, onDone, onCancel }: Props) {
  const isEdit = entryId !== undefined;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const { data: existing, isLoading: loadingEntry } = trpc.diary.get.useQuery(
    { id: entryId! },
    { enabled: isEdit }
  );

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setContent(existing.content);
    }
  }, [existing]);

  const createMutation = trpc.diary.create.useMutation({ onSuccess: onDone });
  const updateMutation = trpc.diary.update.useMutation({ onSuccess: onDone });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError("タイトルを入力してください"); return; }
    if (!content.trim()) { setError("本文を入力してください"); return; }
    setError("");
    if (isEdit) {
      updateMutation.mutate({ id: entryId!, title: title.trim(), content: content.trim() });
    } else {
      createMutation.mutate({ title: title.trim(), content: content.trim() });
    }
  };

  if (isEdit && loadingEntry) {
    return <div style={{ padding: "2rem" }}>読み込み中...</div>;
  }

  return (
    <div style={{ padding: "1.5rem", maxWidth: "700px", margin: "0 auto" }}>
      <h2 style={{ marginBottom: "1.25rem", fontSize: "1.2rem" }}>
        {isEdit ? "日記を編集" : "新しい日記"}
      </h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem" }}>
            タイトル
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="タイトルを入力"
            style={{
              width: "100%",
              padding: "0.5rem 0.75rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1rem",
              boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem" }}>
            本文
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="今日の出来事を書きましょう..."
            rows={12}
            style={{
              width: "100%",
              padding: "0.5rem 0.75rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1rem",
              resize: "vertical",
              boxSizing: "border-box",
            }}
          />
        </div>
        {error && (
          <p style={{ color: "#e57373", marginBottom: "0.75rem", fontSize: "0.9rem" }}>{error}</p>
        )}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="submit"
            disabled={isPending}
            style={{
              padding: "0.5rem 1.2rem",
              background: "#333",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.7 : 1,
            }}
          >
            {isPending ? "保存中..." : isEdit ? "更新" : "保存"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: "0.5rem 1.2rem",
              background: "transparent",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
}
