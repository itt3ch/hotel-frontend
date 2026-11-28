import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminReportsApi } from '@/api'
import { CHART, ChartTooltip, axisProps } from '@/components/charts/chartTheme'
import { Card, DataTable, EmptyState, QueryBoundary, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { formatPercent, formatPrice } from '@/lib/format'
import type { CategoryPopularityItem, ReportRange } from '@/types'
import { DateRangeFilter, PercentBar } from './shared'

const columns: Column<CategoryPopularityItem>[] = [
  { key: 'category', header: 'Категорія', render: (c) => <span className="font-semibold">{c.category}</span> },
  { key: 'bookings', header: 'Бронювань', align: 'right' },
  { key: 'nights', header: 'Ночей', align: 'right' },
  { key: 'revenue', header: 'Дохід', align: 'right', render: (c) => formatPrice(c.revenue) },
  { key: 'share_percent', header: 'Частка', render: (c) => <PercentBar value={c.share_percent} /> },
]

export function PopularityReport() {
  const [range, setRange] = useState<ReportRange>({})
  const query = useQuery({ queryKey: queryKeys.admin.popularity(range), queryFn: () => adminReportsApi.categoryPopularity(range) })

  return (
    <div className="space-y-6">
      <DateRangeFilter
        allowEmpty
        value={range}
        onChange={(r) => setRange({ date_from: r.date_from || undefined, date_to: r.date_to || undefined })}
      />
      <QueryBoundary query={query}>
        {(r) => {
          if (!r.items.length) return <EmptyState icon="chart" title="Немає даних за обраний період" />
          const items = [...r.items].sort((a, b) => b.share_percent - a.share_percent)
          return (
            <>
              <Card>
                <Card.Header title="Частка бронювань за категоріями" subtitle="Яку категорію номерів обирають найчастіше" />
                <Card.Body>
                  <div style={{ height: Math.max(160, items.length * 64) }}>
                    <ResponsiveContainer>
                      <BarChart data={items} layout="vertical" margin={{ top: 0, right: 56, left: 8, bottom: 0 }} barCategoryGap="28%">
                        <CartesianGrid stroke={CHART.grid} horizontal={false} />
                        <XAxis type="number" {...axisProps} domain={[0, 100]} unit="%" />
                        <YAxis type="category" dataKey="category" {...axisProps} width={96} tick={{ fill: '#3d342c', fontSize: 13, fontWeight: 600 }} />
                        <Tooltip
                          cursor={{ fill: '#f5efe5' }}
                          content={<ChartTooltip format={(v, e) => `${formatPercent(v)} · ${String(e.payload?.bookings ?? 0)} бронювань`} />}
                        />
                        <Bar dataKey="share_percent" fill={CHART.series} radius={[0, 4, 4, 0]} maxBarSize={36}>
                          <LabelList dataKey="share_percent" position="right" formatter={(v: unknown) => formatPercent(Number(v))} fill="#3d342c" fontSize={12} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card.Body>
              </Card>
              <DataTable columns={columns} rows={items} rowKey={(c) => c.category} />
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
