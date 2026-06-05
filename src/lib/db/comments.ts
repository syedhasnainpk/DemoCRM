import { supabase } from '../supabase'
import type { Comment } from '../../types'

export async function addComment(taskId: string, userId: string, content: string): Promise<Comment> {
  const { data, error } = await supabase
    .from('comments')
    .insert({ task_id: taskId, user_id: userId, content })
    .select('*, user:profiles(*)')
    .single()
  if (error) throw error
  return data as Comment
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', id)
  if (error) throw error
}
