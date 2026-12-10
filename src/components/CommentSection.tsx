"use client";

import { useState, useEffect, useCallback } from "react";

interface Comment {
  id: string;
  article_id: string;
  parent_id: string | null;
  nickname: string;
  content: string;
  created_at: string;
  replies: Comment[];
}

function CommentItem({
  comment,
  depth,
  onReply,
}: {
  comment: Comment;
  depth: number;
  onReply: (parentId: string) => void;
}) {
  return (
    <div className="comment-item" style={{ marginLeft: depth > 0 ? 24 : 0 }}>
      <div className="comment-header">
        <span className="comment-nickname">{comment.nickname}</span>
        <span className="comment-time">
          {new Date(comment.created_at).toLocaleString("zh-CN")}
        </span>
      </div>
      <div className="comment-body">{comment.content}</div>
      {depth < 2 && (
        <button
          className="comment-reply-btn"
          onClick={() => onReply(comment.id)}
        >
          回复
        </button>
      )}
      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          depth={depth + 1}
          onReply={onReply}
        />
      ))}
    </div>
  );
}

const PAGE_SIZE = 20;

export function CommentSection({ articleId }: { articleId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [nickname, setNickname] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem("comment_nickname") ?? "";
    } catch {
      return "";
    }
  });
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [total, setTotal] = useState(0); // 顶层评论总数
  const [totalAll, setTotalAll] = useState(0); // 全部评论数（含回复）
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(
    async (p: number) => {
      try {
        const res = await fetch(
          `/api/comments?articleId=${articleId}&page=${p}&pageSize=${PAGE_SIZE}`
        );
        const d = await res.json();
        return {
          comments: (d.comments ?? []) as Comment[],
          total: d.total ?? 0,
          totalAll: d.totalAll ?? 0,
        };
      } catch {
        return { comments: [] as Comment[], total: 0, totalAll: 0 };
      }
    },
    [articleId]
  );

  useEffect(() => {
    let cancelled = false;
    fetchPage(1).then((r) => {
      if (cancelled) return;
      setComments(r.comments);
      setTotal(r.total);
      setTotalAll(r.totalAll);
      setPage(1);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchPage]);

  async function loadMore() {
    if (loadingMore) return;
    setLoadingMore(true);
    const r = await fetchPage(page + 1);
    setComments((prev) => [...prev, ...r.comments]);
    setTotal(r.total);
    setTotalAll(r.totalAll);
    setPage((p) => p + 1);
    setLoadingMore(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim() || !content.trim() || submitting) return;

    setSubmitting(true);
    try {
      localStorage.setItem("comment_nickname", nickname.trim());
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId,
          nickname: nickname.trim(),
          content: content.trim(),
          parentId: replyTo,
        }),
      });
      if (res.ok) {
        setContent("");
        setReplyTo(null);
        // 重新加载第一页（最新在前，新评论会出现在顶部）
        const r = await fetchPage(1);
        setComments(r.comments);
        setTotal(r.total);
        setTotalAll(r.totalAll);
        setPage(1);
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const hasMore = comments.length < total;

  return (
    <div className="comment-section">
      <h3 className="comment-title">评论 ({totalAll})</h3>

      <form className="comment-form" onSubmit={handleSubmit}>
        <div className="comment-form-row">
          <input
            type="text"
            placeholder="昵称"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
            required
          />
          {replyTo && (
            <span className="comment-reply-tag">
              回复中
              <button type="button" onClick={() => setReplyTo(null)}>
                取消
              </button>
            </span>
          )}
        </div>
        <textarea
          placeholder="写下你的评论..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
          rows={3}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "发送中..." : "发表评论"}
        </button>
      </form>

      <div className="comment-list">
        {comments.length === 0 ? (
          <div className="comment-empty">还没有评论，来说点什么吧</div>
        ) : (
          comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              depth={0}
              onReply={(parentId) => setReplyTo(parentId)}
            />
          ))
        )}
      </div>

      {hasMore && (
        <div className="comment-more">
          <button
            className="btn btn-outline"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "加载中..." : "加载更多评论"}
          </button>
        </div>
      )}
    </div>
  );
}
