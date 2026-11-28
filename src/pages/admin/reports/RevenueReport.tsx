import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminReportsApi } from '@/api'
import { CHART, ChartTooltip, axisProps } from '@/components/charts/chartTheme'
import { Card, DataTable, QueryBoundary, StatCard, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { formatNumber, formatPrice } from '@/lib/format'
import type { RevenueMonth } from '@/types'

const compact = new Intl.NumberFormat('uk-UA', { notation: 'compact', maximumFractionDigits: 1 })

const columns: Column<RevenueMonth>[] = [
  { key: 'label', header: 'Місяць', render: (m) => <span className="font-semibold">{m.label}</span> },
  { key: 'bookings', header: 'Бронювань', align: 'right' },
  { key: 'revenue', header: 'Дохід', align: 'right', render: (m) => formatPrice(m.revenue) },
  { key: 'avg', header: 'Середній чек', align: 'right', render: (m) => (m.bookings ? formatPrice(Math.round(m.revenue / m.bookings)) : '—') },
]

export function RevenueReport() {
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)
  const query = useQuery({
    queryKey: queryKeys.admin.revenue(year),
    queryFn: () => adminReportsApi.revenue(year),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <span className="text-xs font-semibold text-ink-500 uppercase">Рік</span>
        <div className="flex gap-1">
          {[currentYear - 3, currentYear - 2, currentYear - 1, currentYear, currentYear + 1].map((y) => (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={
                y === year
                  ? 'rounded-lg bg-ink-900 px-3 py-1.5 text-sm font-semibold text-white'
                  : 'rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-500 hover:bg-sand-100'
              }
            >
              {y}
            </button>
          ))}
        </div>
      </div>
      <QueryBoundary query={query}>
        {(r) => {
          const best = r.months.reduce<RevenueMonth | null>((acc, m) => (!acc || m.revenue > acc.revenue ? m : acc), null)
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon="wallet" label={`Дохід за ${r.year}`} value={formatPrice(r.total)} />
                <StatCard icon="calendar" label="Бронювань" value={formatNumber(r.bookings)} />
                <StatCard icon="tag" label="Середній чек" value={formatPrice(r.average_check)} />
                <StatCard icon="star" label="Найкращий місяць" value={best && best.revenue > 0 ? best.label : '—'} hint={best && best.revenue > 0 ? formatPrice(best.revenue) : undefined} />
              </div>
              <Card>
                <Card.Header title="Дохід по місяцях" subtitle="Сума бронювань (без скасованих) за датою заїзду" />
                <Card.Body>
                  <div className="h-80">
                    <ResponsiveContainer>
                      <BarChart data={r.months} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="25%">
                        <CartesianGrid stroke={CHART.grid} vertical={false} />
                        <XAxis dataKey="label" {...axisProps} tickFormatter={(l: string) => l.slice(0, 3)} />
                        <YAxis {...axisProps} tickFormatter={(v: number) => compact.format(v)} width={56} />
                        <Tooltip
                          cursor={{ fill: '#f5efe5' }}
                          content={<ChartTooltip format={(v, e) => `${formatPrice(v)} · ${String(e.payload?.bookings ?? 0)} бронювань`} />}
                        />
                        <Bar dataKey="revenue" fill={CHART.series} radius={[4, 4, 0, 0]} maxBarSize={44} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card.Body>
              </Card>
              <DataTable columns={columns} rows={r.months} rowKey={(m) => m.month} dense />
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
