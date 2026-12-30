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
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  Coins,
  History,
  Inbox,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { SectionPageLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { toIntlLocale } from '@/i18n/languages'
import { getSelf } from '@/lib/api'
import { formatQuotaWithCurrency } from '@/lib/currency'
import dayjs from '@/lib/dayjs'
import { formatNumber } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'
import { ROLE } from '@/lib/roles'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import {
  compensateAdminAllEmptyReplies,
  compensateUserEmptyReplies,
  fetchAdminEmptyReplyPreview,
  fetchUserEmptyReplyStatus,
} from './api'

export function EmptyReplyCompensationPage() {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const isAdmin = (auth?.user?.role ?? 0) >= ROLE.ADMIN

  const [claimingAll, setClaimingAll] = useState(false)
  const [claimingRowId, setClaimingRowId] = useState<number | null>(null)
  const [adminRunning, setAdminRunning] = useState(false)

  const selfQuery = useQuery({
    queryKey: ['self-quota-empty-reply'],
    queryFn: async () => {
      const res = await getSelf()
      if (res.success && res.data) {
        return res.data
      }
      return null
    },
    staleTime: 15_000,
  })

  const statusQuery = useQuery({
    queryKey: ['empty-reply-status'],
    queryFn: async () => {
      const res = await fetchUserEmptyReplyStatus()
      if (res.success && res.data) {
        return res.data
      }
      throw createServerError(res, t('Failed to load empty-reply status'))
    },
    staleTime: 10_000,
  })

  const adminPreviewQuery = useQuery({
    queryKey: ['admin-empty-reply-preview'],
    queryFn: async () => {
      const res = await fetchAdminEmptyReplyPreview()
      if (res.success && res.data) {
        return res.data
      }
      return { count: 0, quota: 0 }
    },
    enabled: isAdmin,
    staleTime: 15_000,
  })

  const refreshAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['empty-reply-status'] }),
      queryClient.invalidateQueries({ queryKey: ['self-quota-empty-reply'] }),
      isAdmin
        ? queryClient.invalidateQueries({
            queryKey: ['admin-empty-reply-preview'],
          })
        : Promise.resolve(),
    ])
  }, [isAdmin, queryClient])

  const handleCompensateAll = useCallback(async () => {
    if (claimingAll || claimingRowId !== null) {
      return
    }
    setClaimingAll(true)
    try {
      const res = await compensateUserEmptyReplies()
      if (!res.success || !res.data) {
        handleServerError(res, t('Empty-reply compensation failed'))
        return
      }
      if (res.data.count <= 0) {
        toast.info(t('No eligible empty-reply logs to compensate'))
      } else {
        toast.success(
          t(
            'Compensated {{count}} empty-reply requests, refunded +{{amount}} to balance',
            {
              count: res.data.count,
              amount: formatQuotaWithCurrency(res.data.quota),
            }
          )
        )
      }
      await refreshAll()
    } catch (err) {
      handleServerError(err, t('Empty-reply compensation failed'))
    } finally {
      setClaimingAll(false)
    }
  }, [claimingAll, claimingRowId, refreshAll, t])

  const handleCompensateSingle = useCallback(
    async (logId: number) => {
      if (claimingAll || claimingRowId !== null) {
        return
      }
      setClaimingRowId(logId)
      try {
        const res = await compensateUserEmptyReplies([logId])
        if (!res.success || !res.data) {
          handleServerError(res, t('Empty-reply compensation failed'))
          return
        }
        if (res.data.count > 0) {
          toast.success(
            t('Refunded +{{amount}} for empty-reply log #{{id}}', {
              amount: formatQuotaWithCurrency(res.data.quota),
              id: logId,
            })
          )
        } else {
          toast.info(t('This record has already been compensated'))
        }
        await refreshAll()
      } catch (err) {
        handleServerError(err, t('Empty-reply compensation failed'))
      } finally {
        setClaimingRowId(null)
      }
    },
    [claimingAll, claimingRowId, refreshAll, t]
  )

  const handleAdminCompensateAll = useCallback(async () => {
    if (adminRunning) {
      return
    }
    setAdminRunning(true)
    try {
      const res = await compensateAdminAllEmptyReplies()
      if (!res.success || !res.data) {
        handleServerError(res, t('Empty-reply compensation failed'))
        return
      }
      toast.success(
        t(
          'Platform batch completed: refunded {{count}} records (+{{amount}})',
          {
            count: res.data.count,
            amount: formatQuotaWithCurrency(res.data.quota),
          }
        )
      )
      await refreshAll()
    } catch (err) {
      handleServerError(err, t('Empty-reply compensation failed'))
    } finally {
      setAdminRunning(false)
    }
  }, [adminRunning, refreshAll, t])

  const data = statusQuery.data
  const pendingCount = data?.pending_count ?? 0
  const pendingQuota = data?.pending_quota ?? 0
  const totalRefundedCount = data?.total_refunded_count ?? 0
  const totalRefundedQuota = data?.total_refunded_quota ?? 0
  const pendingLogs = data?.pending_logs ?? []
  const recentRefunds = data?.recent_refunds ?? []

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>
        {t('Empty-Reply Compensation')}
      </SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <PageTransition className='mx-auto flex w-full max-w-6xl flex-col gap-5 pb-10'>
          {/* Top Spring Festival Assurance Header */}
          <div className='border-warning/35 bg-card/85 relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xs sm:p-6'>
            <div
              aria-hidden='true'
              className='spring-ornament spring-brocade-ribbon pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90'
            />
            <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
              <div className='space-y-1.5'>
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='inline-flex items-center justify-center rounded-xs border border-[#ffd875]/65 bg-[#b81d18] px-2 py-0.5 font-serif text-[11px] leading-none font-bold tracking-widest text-[#fff3cc]'>
                    自助保障
                  </span>
                  <h1 className='font-editorial text-lg font-semibold tracking-tight sm:text-xl'>
                    {t('Self-Service Empty-Reply Quota Refund')}
                  </h1>
                  <span className='border-success/35 bg-success/12 text-success inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium'>
                    <ShieldCheck className='size-3' aria-hidden='true' />
                    <span>{t('Idempotent Single-Refund Protection')}</span>
                  </span>
                </div>
                <p className='text-muted-foreground max-w-3xl text-xs leading-relaxed sm:text-sm'>
                  {t(
                    'Automatically scans chat/text generation requests from the past 7 days where output tokens equal 0 (empty reply, stream interruption, or upstream filter cutoff) while quota was deducted, and refunds the full deducted quota back to your wallet and API key.'
                  )}
                </p>
              </div>

              <div className='flex shrink-0 flex-wrap items-center gap-2.5'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  disabled={statusQuery.isFetching || claimingAll}
                  onClick={() => {
                    void refreshAll()
                  }}
                  className='h-9 rounded-full px-3.5 text-xs'
                >
                  <RefreshCw
                    className={cn(
                      'mr-1.5 size-3.5',
                      statusQuery.isFetching && 'animate-spin'
                    )}
                    aria-hidden='true'
                  />
                  {t('Refresh Scan')}
                </Button>

                <Button
                  type='button'
                  disabled={
                    statusQuery.isLoading ||
                    claimingAll ||
                    claimingRowId !== null ||
                    pendingCount <= 0
                  }
                  onClick={() => {
                    void handleCompensateAll()
                  }}
                  className='h-9 rounded-full bg-[linear-gradient(135deg,#c9241d_0%,#d98a1e_100%)] px-4 text-xs font-semibold text-white shadow-xs hover:opacity-95'
                >
                  <RotateCcw
                    className={cn(
                      'mr-1.5 size-3.5',
                      claimingAll && 'animate-spin'
                    )}
                    aria-hidden='true'
                  />
                  {t('Compensate All Pending')}
                  {pendingCount > 0 ? ` (${pendingCount})` : ''}
                </Button>
              </div>
            </div>
          </div>

          {/* 3 Summary Stat Cards */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div className='border-warning/35 bg-card/85 rounded-2xl border p-4 sm:p-5'>
              <div className='text-muted-foreground flex items-center justify-between text-xs font-medium'>
                <span>{t('Pending Empty Replies (7d)')}</span>
                <RotateCcw className='text-warning size-4' aria-hidden='true' />
              </div>
              {statusQuery.isLoading ? (
                <Skeleton className='mt-2.5 h-8 w-28' />
              ) : (
                <div className='mt-2 flex items-baseline justify-between gap-2'>
                  <span className='font-editorial text-warning text-2xl font-bold tabular-nums'>
                    +{formatQuotaWithCurrency(pendingQuota)}
                  </span>
                  <span className='text-muted-foreground font-mono text-xs tabular-nums'>
                    {formatNumber(pendingCount, locale)} {t('records')}
                  </span>
                </div>
              )}
            </div>

            <div className='border-border/75 bg-card/85 rounded-2xl border p-4 sm:p-5'>
              <div className='text-muted-foreground flex items-center justify-between text-xs font-medium'>
                <span>{t('Total Compensated Quota')}</span>
                <Coins className='text-success size-4' aria-hidden='true' />
              </div>
              {statusQuery.isLoading ? (
                <Skeleton className='mt-2.5 h-8 w-28' />
              ) : (
                <div className='mt-2 flex items-baseline justify-between gap-2'>
                  <span className='font-editorial text-foreground text-2xl font-bold tabular-nums'>
                    {formatQuotaWithCurrency(totalRefundedQuota)}
                  </span>
                  <span className='text-muted-foreground font-mono text-xs tabular-nums'>
                    {formatNumber(totalRefundedCount, locale)} {t('records')}
                  </span>
                </div>
              )}
            </div>

            <div className='border-border/75 bg-card/85 rounded-2xl border p-4 sm:p-5'>
              <div className='text-muted-foreground flex items-center justify-between text-xs font-medium'>
                <span>{t('Current Wallet Balance')}</span>
                <Wallet className='text-primary size-4' aria-hidden='true' />
              </div>
              {selfQuery.isLoading ? (
                <Skeleton className='mt-2.5 h-8 w-28' />
              ) : (
                <div className='mt-2 flex items-baseline justify-between gap-2'>
                  <span className='font-editorial text-foreground text-2xl font-bold tabular-nums'>
                    {formatQuotaWithCurrency(selfQuery.data?.quota ?? 0)}
                  </span>
                  <span className='text-success text-xs font-medium'>
                    {t('Instant credit')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Pending Empty-Reply Logs Table */}
          <div className='border-border/75 bg-card/85 overflow-hidden rounded-2xl border'>
            <div className='border-border/60 flex items-center justify-between border-b px-5 py-3.5'>
              <h2 className='text-sm font-semibold'>
                {t('Pending Empty-Reply Requests')}
              </h2>
              <span className='text-muted-foreground text-xs'>
                {t(
                  'Excludes embedding, rerank, moderation, image, audio, and video models'
                )}
              </span>
            </div>

            {statusQuery.isLoading && (
              <div className='space-y-2.5 p-5'>
                <Skeleton className='h-12 w-full rounded-xl' />
                <Skeleton className='h-12 w-full rounded-xl' />
              </div>
            )}

            {!statusQuery.isLoading && pendingLogs.length === 0 && (
              <div className='flex flex-col items-center justify-center px-6 py-12 text-center'>
                <Inbox
                  className='text-muted-foreground mb-2 size-8'
                  aria-hidden='true'
                />
                <p className='text-foreground text-sm font-semibold'>
                  {t('No uncompensated empty-reply records found')}
                </p>
                <p className='text-muted-foreground mt-1 text-xs'>
                  {t(
                    'All requests in the past 7 days completed normally or have already been refunded.'
                  )}
                </p>
              </div>
            )}

            {!statusQuery.isLoading && pendingLogs.length > 0 && (
              <div className='overflow-x-auto'>
                <table className='w-full text-left text-xs'>
                  <thead className='border-border/60 bg-muted/35 text-muted-foreground border-b font-mono text-[11px] uppercase'>
                    <tr>
                      <th className='px-4 py-2.5'>{t('Log / Time')}</th>
                      <th className='px-4 py-2.5'>{t('Model')}</th>
                      <th className='px-4 py-2.5'>{t('API Key')}</th>
                      <th className='px-4 py-2.5 text-right'>
                        {t('Prompt / Completion')}
                      </th>
                      <th className='px-4 py-2.5 text-right'>
                        {t('Refundable Quota')}
                      </th>
                      <th className='px-4 py-2.5 text-right'>{t('Action')}</th>
                    </tr>
                  </thead>
                  <tbody className='divide-border/50 divide-y'>
                    {pendingLogs.map((row) => {
                      const isRowBusy = claimingRowId === row.id
                      return (
                        <tr
                          key={row.id}
                          className='hover:bg-primary/5 transition-colors'
                        >
                          <td className='px-4 py-3 font-mono whitespace-nowrap'>
                            <div className='text-foreground font-semibold'>
                              #{row.id}
                            </div>
                            <div className='text-muted-foreground text-[11px]'>
                              {dayjs
                                .unix(row.created_at)
                                .format('MM-DD HH:mm:ss')}
                            </div>
                          </td>
                          <td className='px-4 py-3'>
                            <span className='border-border/75 bg-background/80 inline-block rounded-md border px-2 py-0.5 font-mono text-xs font-medium'>
                              {row.model_name}
                            </span>
                          </td>
                          <td className='text-muted-foreground px-4 py-3 font-mono'>
                            {row.token_name || '-'}
                          </td>
                          <td className='px-4 py-3 text-right font-mono tabular-nums'>
                            <span>
                              {formatNumber(row.prompt_tokens, locale)}
                            </span>
                            <span className='text-muted-foreground'> / </span>
                            <strong className='text-destructive'>0</strong>
                          </td>
                          <td className='text-warning px-4 py-3 text-right font-mono font-bold tabular-nums'>
                            +{formatQuotaWithCurrency(row.quota)}
                          </td>
                          <td className='px-4 py-3 text-right'>
                            <Button
                              type='button'
                              variant='outline'
                              size='sm'
                              disabled={claimingAll || claimingRowId !== null}
                              onClick={() => {
                                void handleCompensateSingle(row.id)
                              }}
                              className='border-warning/45 text-warning hover:bg-warning/15 h-7 rounded-full px-3 text-xs'
                            >
                              {isRowBusy ? '…' : t('Refund Quota')}
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Refunded Records */}
          <div className='border-border/75 bg-card/80 rounded-2xl border p-5'>
            <div className='mb-3 flex items-center gap-2 text-sm font-semibold'>
              <History className='text-primary size-4' aria-hidden='true' />
              <h2>{t('Recent Compensated Records')}</h2>
            </div>
            {recentRefunds.length === 0 ? (
              <p className='text-muted-foreground text-xs'>
                {t('No compensation history yet.')}
              </p>
            ) : (
              <div className='flex flex-wrap gap-2'>
                {recentRefunds.map((rec) => (
                  <div
                    key={rec.log_id}
                    className='border-success/30 bg-success/8 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs'
                  >
                    <CheckCircle2
                      className='text-success size-3.5 shrink-0'
                      aria-hidden='true'
                    />
                    <span className='font-mono font-semibold'>
                      #{rec.log_id}
                    </span>
                    {rec.model_name && (
                      <span className='text-muted-foreground font-mono text-[11px]'>
                        {rec.model_name}
                      </span>
                    )}
                    <strong className='text-warning font-mono tabular-nums'>
                      +{formatQuotaWithCurrency(rec.quota)}
                    </strong>
                    <span className='text-muted-foreground/75 font-mono text-[10px]'>
                      {dayjs.unix(rec.created_at).format('MM-DD HH:mm')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Admin Global Empty-Reply Batch Inspection Card */}
          {isAdmin && (
            <div className='border-primary/35 bg-primary/6 flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center'>
              <div className='space-y-1'>
                <div className='flex items-center gap-2 text-sm font-semibold'>
                  <ShieldAlert
                    className='text-primary size-4'
                    aria-hidden='true'
                  />
                  <span>
                    {t('Admin Global Empty-Reply Inspection')}
                  </span>
                </div>
                <p className='text-muted-foreground text-xs'>
                  {t(
                    'Platform-wide uncompensated empty-reply logs: {{count}} records, total {{amount}}',
                    {
                      count: adminPreviewQuery.data?.count ?? 0,
                      amount: formatQuotaWithCurrency(
                        adminPreviewQuery.data?.quota ?? 0
                      ),
                    }
                  )}
                </p>
              </div>
              <Button
                type='button'
                variant='outline'
                disabled={
                  adminRunning ||
                  adminPreviewQuery.isLoading ||
                  (adminPreviewQuery.data?.count ?? 0) <= 0
                }
                onClick={() => {
                  void handleAdminCompensateAll()
                }}
                className='border-primary/45 hover:bg-primary/15 h-9 shrink-0 rounded-full px-4 text-xs font-semibold'
              >
                <RotateCcw
                  className={cn(
                    'mr-1.5 size-3.5',
                    adminRunning && 'animate-spin'
                  )}
                  aria-hidden='true'
                />
                {t('Batch Refund Platform Empty Replies')}
              </Button>
            </div>
          )}
        </PageTransition>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
