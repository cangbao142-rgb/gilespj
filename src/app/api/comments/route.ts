import { NextRequest, NextResponse } from "next/server";
import { getComments, createComment } from "@/lib/comments";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const NICKNAME_MAX = 30;
const CONTENT_MAX = 1000;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const articleId = searchParams.get("articleId");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
  const pageSize = Math.min(
    50,
    Math.max(1, parseInt(searchParams.get("pageSize") || "20") || 20)
  );

  if (!articleId) {
    return NextResponse.json({ error: "articleId required" }, { status: 400 });
  }

  try {
    const { comments, total, totalAll } = await getComments(
      articleId,
      page,
      pageSize
    );
    return NextResponse.json({ comments, total, totalAll, page, pageSize });
  } catch {
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // 每 IP 每分钟最多 5 条评论
  if (!rateLimit(`comment:${getClientIp(request)}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "评论太频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const { articleId, nickname, content, parentId } = await request.json();

  const nick = typeof nickname === "string" ? nickname.trim() : "";
  const text = typeof content === "string" ? content.trim() : "";

  if (!articleId || !nick || !text) {
    return NextResponse.json(
      { error: "articleId, nickname, and content required" },
      { status: 400 }
    );
  }

  if (nick.length > NICKNAME_MAX || text.length > CONTENT_MAX) {
    return NextResponse.json(
      { error: `nickname <= ${NICKNAME_MAX}, content <= ${CONTENT_MAX}` },
      { status: 400 }
    );
  }

  try {
    const comment = await createComment(articleId, nick, text, parentId);
    return NextResponse.json({ comment });
  } catch {
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
