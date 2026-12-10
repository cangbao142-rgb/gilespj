"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      className="container"
      style={{ textAlign: "center", padding: "96px 24px" }}
    >
      <p className="kicker">Error</p>
      <h1
        className="serif"
        style={{ fontSize: 34, fontWeight: 700, margin: "16px 0 12px" }}
      >
        出错了
      </h1>
      <p style={{ color: "var(--text-3)", marginBottom: 28 }}>
        页面加载出现问题，请稍后重试。
      </p>
      <button className="btn btn-outline" onClick={() => reset()}>
        重试
      </button>
    </div>
  );
}
