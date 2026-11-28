import { useSearchParams } from 'react-router'
import { PageHeader, Tabs } from '@/components/ui'
import { OccupancyReport } from './reports/OccupancyReport'
import { PopularityReport } from './reports/PopularityReport'
import { RegularCustomersReport } from './reports/RegularCustomersReport'
import { RevenueReport } from './reports/RevenueReport'

type ReportKey = 'occupancy' | 'revenue' | 'popularity' | 'regulars'

/** Реєстр звітів: ключ вкладки → компонент (додати новий звіт = додати рядок). */
const REPORTS: Record<ReportKey, { label: string; icon: string; Component: () => React.ReactNode }> = {
  occupancy: { label: 'Завантаженість', icon: 'bed', Component: OccupancyReport },
  revenue: { label: 'Дохід по місяцях', icon: 'wallet', Component: RevenueReport },
  popularity: { label: 'Популярність категорій', icon: 'star', Component: PopularityReport },
  regulars: { label: 'Постійні клієнти', icon: 'users', Component: RegularCustomersReport },
}

export default function ReportsPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as ReportKey | null
  const tab: ReportKey = raw && raw in REPORTS ? raw : 'occupancy'
  const { Component } = REPORTS[tab]

  return (
    <div>
      <PageHeader eyebrow="Аналітика" title="Звіти" subtitle="Завантаженість номерів, фінансові показники та лояльність клієнтів." />
      <div className="mb-6">
        <Tabs<ReportKey>
          value={tab}
          onChange={(key) => setParams({ tab: key })}
          items={(Object.keys(REPORTS) as ReportKey[]).map((key) => ({ key, label: REPORTS[key].label, icon: REPORTS[key].icon }))}
        />
      </div>
      <Component key={tab} />
    </div>
  )
}
