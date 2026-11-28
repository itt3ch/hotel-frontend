import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminReportsApi } from '@/api'
import { CHART, ChartTooltip, axisProps } from '@/components/charts/chartTheme'
import { Card, DataTable, QueryBoundary, StatCard, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { firstDayOfMonthISO, lastDayOfMonthISO } from '@/lib/dates'
import { formatDate, formatDateRange, formatPercent } from '@/lib/format'
import type { OccupancyByCategory, OccupancyByRoom } from '@/types'
import { DateRangeFilter, PercentBar } from './shared'

const roomColumns: Column<OccupancyByRoom>[] = [
  { key: 'room_number', header: 'Номер', render: (r) => <span className="font-semibold">№ {r.room_number}</span> },
  { key: 'category', header: 'Категорія' },
  { key: 'booked_nights', header: 'Зайнято ночей', align: 'right' },
  { key: 'occupancy_percent', header: 'Завантаженість', render: (r) => <PercentBar value={r.occupancy_percent} /> },
]

const categoryColumns: Column<OccupancyByCategory>[] = [
  { key: 'category', header: 'Категорія', render: (c) => <span className="font-semibold">{c.category}</span> },
  { key: 'rooms', header: 'Номерів', align: 'right' },
  { key: 'booked_nights', header: 'Зайнято ночей', align: 'right' },
  { key: 'available_nights', header: 'Доступно ночей', align: 'right' },
  { key: 'occupancy_percent', header: 'Завантаженість', render: (c) => <PercentBar value={c.occupancy_percent} /> },
]

export function OccupancyReport() {
  const [range, setRange] = useState({ date_from: firstDayOfMonthISO(), date_to: lastDayOfMonthISO() })
  const query = useQuery({ queryKey: queryKeys.admin.occupancy(range), queryFn: () => adminReportsApi.occupancy(range) })

  return (
    <div className="space-y-6">
      <DateRangeFilter value={range} onChange={setRange} />
      <QueryBoundary query={query}>
        {(r) => {
          const bookedTotal = r.by_category.reduce((s, c) => s + c.booked_nights, 0)
          const availableTotal = r.by_category.reduce((s, c) => s + c.available_nights, 0)
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon="chart" label="Середня завантаженість" value={formatPercent(r.occupancy_percent)} hint={formatDateRange(r.date_from, r.date_to)} />
                <StatCard icon="bed" label="Номерів у фонді" value={r.total_rooms} />
                <StatCard icon="calendar" label="Продано ночей" value={bookedTotal} hint={`з ${availableTotal} доступних`} />
              </div>

              <Card>
                <Card.Header title="Зайняті номери по днях" subtitle="Кількість номерів із заселенням на кожну ніч" />
                <Card.Body>
                  <div className="h-72">
                    <ResponsiveContainer>
                      <AreaChart data={r.daily} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                        <CartesianGrid stroke={CHART.grid} vertical={false} />
                        <XAxis dataKey="date" {...axisProps} tickFormatter={(d) => formatDate(d, 'd.MM')} minTickGap={24} />
                        <YAxis {...axisProps} allowDecimals={false} domain={[0, r.total_rooms || 'auto']} />
                        <Tooltip
                          cursor={{ stroke: CHART.axis, strokeDasharray: '3 3' }}
                          content={
                            <ChartTooltip
                              labelFormat={(l) => formatDate(String(l), 'EEEEEE, d MMMM')}
                              format={(v, e) => `${v} з ${String(e.payload?.total ?? r.total_rooms)} номерів`}
                            />
                          }
                        />
                        <Area type="monotone" dataKey="occupied" stroke={CHART.series} strokeWidth={2} fill={CHART.seriesSoft} activeDot={{ r: 5 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card.Body>
              </Card>

              <div className="grid gap-6 xl:grid-cols-2">
                <Card>
                  <Card.Header title="Завантаженість за категоріями" />
                  <Card.Body>
                    <div className="h-64">
                      <ResponsiveContainer>
                        <BarChart data={r.by_category} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="30%">
                          <CartesianGrid stroke={CHART.grid} vertical={false} />
                          <XAxis dataKey="category" {...axisProps} />
                          <YAxis {...axisProps} domain={[0, 100]} unit="%" />
                          <Tooltip cursor={{ fill: '#f5efe5' }} content={<ChartTooltip format={(v) => formatPercent(v)} />} />
                          <Bar dataKey="occupancy_percent" fill={CHART.series} radius={[4, 4, 0, 0]} maxBarSize={56} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card.Body>
                </Card>
                <div>
                  <DataTable columns={categoryColumns} rows={r.by_category} rowKey={(c) => c.category} dense />
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-sans text-lg font-bold">По номерах</h3>
                <DataTable
                  columns={roomColumns}
                  rows={[...r.by_room].sort((a, b) => b.occupancy_percent - a.occupancy_percent)}
                  rowKey={(x) => x.room_id}
                  dense
                />
              </div>
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
