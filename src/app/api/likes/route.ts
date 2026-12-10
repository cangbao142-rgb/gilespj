import { NextRequest, NextResponse } from "next/server";
import { getLikeCount, hasLiked, toggleLike } from "@/lib/likes";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const articleId = searchParams.get("articleId");
  const fingerprint = searchParams.get("fp");

  if (!articleId) {
    return NextResponse.json({ error: "articleId required" }, { status: 400 });
  }

  try {
    const count = await getLikeCount(articleId);
    let liked = false;
    if (fingerprint) {
      liked = await hasLiked(articleId, fingerprint);
    }
    return NextResponse.json({ count, liked });
  } catch {
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // 每 IP 每分钟最多 30 次点赞切换
  if (!rateLimit(`like:${getClientIp(request)}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "操作太频繁，请稍后再试" },
      { status: 429 }
    );
  }

  const { articleId, fingerprint } = await request.json();

  if (!articleId || !fingerprint) {
    return NextResponse.json(
      { error: "articleId and fingerprint required" },
      { status: 400 }
    );
  }

  try {
    const result = await toggleLike(articleId, fingerprint);
    const count = await getLikeCount(articleId);
    return NextResponse.json({ ...result, count });
  } catch {
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
