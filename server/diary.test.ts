import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getDiaryEntriesByUserId: vi.fn().mockResolvedValue([
    {
      id: 1,
      userId: 1,
      title: "テスト日記",
      content: "テスト本文",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    },
  ]),
  getDiaryEntryById: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    title: "テスト日記",
    content: "テスト本文",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  }),
  createDiaryEntry: vi.fn().mockResolvedValue(undefined),
  updateDiaryEntry: vi.fn().mockResolvedValue(undefined),
  deleteDiaryEntry: vi.fn().mockResolvedValue(undefined),
}));

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("diary router", () => {
  it("list: 日記一覧を返す", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.diary.list();
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("テスト日記");
  });

  it("get: 指定IDの日記を返す", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.diary.get({ id: 1 });
    expect(result.id).toBe(1);
    expect(result.title).toBe("テスト日記");
  });

  it("create: 日記を作成できる", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.diary.create({ title: "新しい日記", content: "本文" });
    expect(result.success).toBe(true);
  });

  it("update: 日記を更新できる", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.diary.update({ id: 1, title: "更新タイトル", content: "更新本文" });
    expect(result.success).toBe(true);
  });

  it("delete: 日記を削除できる", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.diary.delete({ id: 1 });
    expect(result.success).toBe(true);
  });
});
