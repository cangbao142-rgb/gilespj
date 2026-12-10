import { createServerSupabaseClient } from './supabase'

export interface Comment {
  id: string
  article_id: string
  parent_id: string | null
  nickname: string
  content: string
  created_at: string
}

export interface CommentWithReplies extends Comment {
  replies: CommentWithReplies[]
}

export interface CommentsPage {
  comments: CommentWithReplies[]
  total: number // 顶层评论总数
  totalAll: number // 全部评论总数（含回复）
}

const DEFAULT_PAGE_SIZE = 20

export async function getComments(
  articleId: string,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE
): Promise<CommentsPage> {
  const supabase = createServerSupabaseClient()

  // 1. 顶层评论（最新在前），分页
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  const { data: roots, count, error } = await supabase
    .from('comments')
    .select('*', { count: 'exact' })
    .eq('article_id', articleId)
    .is('parent_id', null)
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw error

  const rootList = (roots as Comment[]) ?? []
  const rootIds = rootList.map((c) => c.id)

  // 2. 两层回复（UI 最多两层嵌套）
  let level1: Comment[] = []
  let level2: Comment[] = []

  if (rootIds.length > 0) {
    const { data: d1 } = await supabase
      .from('comments')
      .select('*')
      .in('parent_id', rootIds)
      .order('created_at', { ascending: true })
    level1 = (d1 as Comment[]) ?? []

    const level1Ids = level1.map((c) => c.id)
    if (level1Ids.length > 0) {
      const { data: d2 } = await supabase
        .from('comments')
        .select('*')
        .in('parent_id', level1Ids)
        .order('created_at', { ascending: true })
      level2 = (d2 as Comment[]) ?? []
    }
  }

  // 3. 全部评论数（含回复），用于标题展示
  const { count: totalAll } = await supabase
    .from('comments')
    .select('*', { count: 'exact', head: true })
    .eq('article_id', articleId)

  return {
    comments: buildTree(rootList, level1, level2),
    total: count ?? 0,
    totalAll: totalAll ?? 0,
  }
}

function buildTree(
  roots: Comment[],
  level1: Comment[],
  level2: Comment[]
): CommentWithReplies[] {
  const level2ByParent = new Map<string, CommentWithReplies[]>()
  for (const c of level2) {
    if (!c.parent_id) continue
    const list = level2ByParent.get(c.parent_id) ?? []
    list.push({ ...c, replies: [] })
    level2ByParent.set(c.parent_id, list)
  }

  const level1ByParent = new Map<string, CommentWithReplies[]>()
  for (const c of level1) {
    if (!c.parent_id) continue
    const node: CommentWithReplies = {
      ...c,
      replies: level2ByParent.get(c.id) ?? [],
    }
    const list = level1ByParent.get(c.parent_id) ?? []
    list.push(node)
    level1ByParent.set(c.parent_id, list)
  }

  return roots.map((c) => ({
    ...c,
    replies: level1ByParent.get(c.id) ?? [],
  }))
}

export async function createComment(
  articleId: string,
  nickname: string,
  content: string,
  parentId?: string
) {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('comments')
    .insert({
      article_id: articleId,
      nickname,
      content,
      parent_id: parentId || null,
    })
    .select()
    .single()

  if (error) throw error
  return data as Comment
}
