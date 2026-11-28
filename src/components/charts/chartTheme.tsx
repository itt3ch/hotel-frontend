/** Єдина тема графіків: один бренд-тон для однорядних даних, приглушені осі та сітка. */
export const CHART = {
  series: '#b06f2e', // валідовано: достатня насиченість і контраст на світлому тлі
  seriesSoft: '#b06f2e33',
  grid: '#ebe1d2',
  axis: '#8d8279',
  font: 12,
}

export const axisProps = {
  stroke: CHART.axis,
  tick: { fill: CHART.axis, fontSize: CHART.font },
  tickLine: false,
  axisLine: false,
} as const

interface TooltipEntry {
  value?: number | string
  name?: string | number
  payload?: Record<string, unknown>
}

/** Підказка графіка у стилі застосунку; форматування значення передається ззовні. */
export function ChartTooltip({
  active,
  payload,
  label,
  format,
  labelFormat,
}: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string | number
  format: (value: number, entry: TooltipEntry) => string
  labelFormat?: (label: string | number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm shadow-pop">
      {label !== undefined && <p className="mb-1 text-xs font-semibold text-ink-400">{labelFormat ? labelFormat(label) : label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-semibold text-ink-900 tabular-nums">
          {format(Number(p.value), p)}
        </p>
      ))}
    </div>
  )
}
