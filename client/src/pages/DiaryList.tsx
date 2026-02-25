import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import DiaryForm from "./DiaryForm";

export default function DiaryList() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: entries, isLoading, refetch } = trpc.diary.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteMutation = trpc.diary.delete.useMutation({
    onSuccess: () => refetch(),
  });

  if (loading) {
    return <div style={{ padding: "2rem" }}>読み込み中...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div style={{ padding: "2rem", maxWidth: "400px", margin: "0 auto", textAlign: "center" }}>
        <h1 style={{ marginBottom: "1rem" }}>日記アプリ</h1>
        <p style={{ marginBottom: "1.5rem", color: "#555" }}>
          日記を書くにはログインしてください。
        </p>
        <a
          href={getLoginUrl()}
          style={{
            display: "inline-block",
            padding: "0.6rem 1.4rem",
            background: "#333",
            color: "#fff",
            borderRadius: "4px",
            textDecoration: "none",
          }}
        >
          Manusでログイン
        </a>
      </div>
    );
  }

  if (editingId !== null) {
    return (
      <DiaryForm
        entryId={editingId}
        onDone={() => {
          setEditingId(null);
          refetch();
        }}
        onCancel={() => setEditingId(null)}
      />
    );
  }

  if (showCreate) {
    return (
      <DiaryForm
        onDone={() => {
          setShowCreate(false);
          refetch();
        }}
        onCancel={() => setShowCreate(false)}
      />
    );
  }

  return (
    <div style={{ padding: "1.5rem", maxWidth: "700px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.4rem" }}>日記</h1>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.85rem", color: "#555" }}>{user?.name}</span>
          <button
            onClick={() => setShowCreate(true)}
            style={{
              padding: "0.4rem 0.9rem",
              background: "#333",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            新規作成
          </button>
          <button
            onClick={() => logout()}
            style={{
              padding: "0.4rem 0.9rem",
              background: "transparent",
              color: "#555",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            ログアウト
          </button>
        </div>
      </div>

      {isLoading ? (
        <p>読み込み中...</p>
      ) : !entries || entries.length === 0 ? (
        <p style={{ color: "#777" }}>日記がまだありません。「新規作成」から書き始めましょう。</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {entries.map((entry) => (
            <li
              key={entry.id}
              style={{
                borderBottom: "1px solid #e0e0e0",
                padding: "1rem 0",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: "bold", marginBottom: "0.25rem" }}>{entry.title}</div>
                  <div
                    style={{
                      color: "#444",
                      whiteSpace: "pre-wrap",
                      overflow: "hidden",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      fontSize: "0.9rem",
                    }}
                  >
                    {entry.content}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#999", marginTop: "0.35rem" }}>
                    {new Date(entry.createdAt).toLocaleString("ja-JP")}
                    {entry.updatedAt > entry.createdAt && (
                      <span style={{ marginLeft: "0.5rem" }}>
                        （更新: {new Date(entry.updatedAt).toLocaleString("ja-JP")}）
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", marginLeft: "1rem", flexShrink: 0 }}>
                  <button
                    onClick={() => setEditingId(entry.id)}
                    style={{
                      padding: "0.3rem 0.7rem",
                      background: "transparent",
                      border: "1px solid #aaa",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                    }}
                  >
                    編集
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("この日記を削除しますか？")) {
                        deleteMutation.mutate({ id: entry.id });
                      }
                    }}
                    style={{
                      padding: "0.3rem 0.7rem",
                      background: "transparent",
                      border: "1px solid #e57373",
                      color: "#e57373",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                    }}
                  >
                    削除
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
