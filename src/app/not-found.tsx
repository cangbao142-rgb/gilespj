import Link from "next/link";

export default function NotFound() {
  return (
    <div
      className="container"
      style={{ textAlign: "center", padding: "104px 24px" }}
    >
      <p className="kicker">404</p>
      <h1
        className="serif"
        style={{ fontSize: 44, fontWeight: 700, margin: "16px 0 12px" }}
      >
        页面不存在
      </h1>
      <p style={{ color: "var(--text-3)", marginBottom: 32 }}>
        你访问的内容可能已被移除，或地址有误。
      </p>
      <Link href="/" className="btn btn-outline">
        ← 返回首页
      </Link>
    </div>
  );
}
