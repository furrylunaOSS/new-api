/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { api } from '@/lib/api'

export interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
}

export interface PendingEmptyReplyItem {
  id: number
  created_at: number
  model_name: string
  token_name: string
  prompt_tokens: number
  completion_tokens: number
  quota: number
  use_time: number
  is_stream: boolean
}

export interface EmptyReplyRefundRecord {
  log_id: number
  user_id: number
  model_name: string
  prompt_tokens: number
  quota: number
  created_at: number
}

export interface UserEmptyReplyStatusPayload {
  window_days: number
  pending_count: number
  pending_quota: number
  total_refunded_count: number
  total_refunded_quota: number
  pending_logs: PendingEmptyReplyItem[]
  recent_refunds: EmptyReplyRefundRecord[]
}

export interface EmptyReplyCompensateResult {
  count: number
  quota: number
  failed: number
  skipped: number
}

export interface AdminEmptyReplyPreview {
  count: number
  quota: number
}

export async function fetchUserEmptyReplyStatus(): Promise<
  ApiEnvelope<UserEmptyReplyStatusPayload>
> {
  const { data } = await api.get<ApiEnvelope<UserEmptyReplyStatusPayload>>(
    '/api/user/empty-reply/status'
  )
  return data
}

export async function compensateUserEmptyReplies(
  logIds?: number[]
): Promise<ApiEnvelope<EmptyReplyCompensateResult>> {
  const body = logIds && logIds.length > 0 ? { log_ids: logIds } : {}
  const { data } = await api.post<ApiEnvelope<EmptyReplyCompensateResult>>(
    '/api/user/empty-reply/compensate',
    body
  )
  return data
}

export async function fetchAdminEmptyReplyPreview(): Promise<
  ApiEnvelope<AdminEmptyReplyPreview>
> {
  const { data } = await api.get<ApiEnvelope<AdminEmptyReplyPreview>>(
    '/api/log/compensate-empty/preview'
  )
  return data
}

export async function compensateAdminAllEmptyReplies(): Promise<
  ApiEnvelope<EmptyReplyCompensateResult>
> {
  const { data } = await api.post<ApiEnvelope<EmptyReplyCompensateResult>>(
    '/api/log/compensate-empty',
    {}
  )
  return data
}
