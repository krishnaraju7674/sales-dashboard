import { useMemo, useState } from 'react'

const months = [
  { month: 'Jan', revenue: 82000, conversion: 2.8 },
  { month: 'Feb', revenue: 91000, conversion: 3.1 },
  { month: 'Mar', revenue: 104000, conversion: 3.4 },
  { month: 'Apr', revenue: 98000, conversion: 3.2 },
  { month: 'May', revenue: 117000, conversion: 3.8 },
  { month: 'Jun', revenue: 124000, conversion: 4.1 },
  { month: 'Jul', revenue: 139000, conversion: 4.5 },
  { month: 'Aug', revenue: 146000, conversion: 4.7 },
  { month: 'Sep', revenue: 132000, conversion: 4.2 },
  { month: 'Oct', revenue: 158000, conversion: 5.1 },
  { month: 'Nov', revenue: 171000, conversion: 5.4 },
  { month: 'Dec', revenue: 196000, conversion: 5.9 },
]

const regions = [
  { name: 'West', sales: 420000, color: '#2563eb' },
  { name: 'South', sales: 365000, color: '#14b8a6' },
  { name: 'Northeast', sales: 318000, color: '#f97316' },
  { name: 'Midwest', sales: 282000, color: '#f59e0b' },
]

const categories = [
  { name: 'Apparel', value: 34, color: '#2563eb' },
  { name: 'Home', value: 24, color: '#14b8a6' },
  { name: 'Beauty', value: 18, color: '#f97316' },
  { name: 'Electronics', value: 14, color: '#f59e0b' },
  { name: 'Sports', value: 10, color: '#64748b' },
]

const products = [
  ['Core Denim Jacket', 142000],
  ['CloudKnit Hoodie', 128000],
  ['Metro Travel Tote', 116000],
  ['Ceramic Cook Set', 104000],
  ['Linen Sheet Bundle', 97000],
  ['Glow Serum Duo', 89000],
  ['Trail Runner Pro', 83000],
  ['Studio Desk Lamp', 76000],
  ['Air Brew Maker', 71000],
  ['Everyday Chinos', 65000],
]

const dateRanges = {
  'YTD': { monthStart: 0, multiplier: 1 },
  'Last 90 days': { monthStart: 9, multiplier: 0.34 },
  'Last 6 months': { monthStart: 6, multiplier: 0.58 },
}

const regionMultipliers = {
  All: 1,
  West: 1.13,
  South: 0.98,
  Northeast: 0.88,
  Midwest: 0.79,
}

const categoryMultipliers = {
  All: 1,
  Apparel: 1.16,
  Home: 0.92,
  Beauty: 0.84,
  Electronics: 0.78,
  Sports: 0.64,
}

function money(value, compact = false) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value)
}

function MiniSelect({ label, value, options, onChange }) {
  return (
    <label className="filter-control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

function KpiCard({ label, value, change, tone }) {
  return (
    <section className="kpi-card">
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
      <span className={`kpi-change ${tone}`}>{change}</span>
    </section>
  )
}

function ChartCard({ title, meta, children, className = '' }) {
  return (
    <section className={`chart-card ${className}`}>
      <div className="chart-heading">
        <div>
          <h2>{title}</h2>
          <p>{meta}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

function LineChart({ data, valueKey, suffix = '', color = '#2563eb', areaColor = 'rgba(37, 99, 235, 0.12)' }) {
  const width = 720
  const height = 280
  const pad = 34
  const values = data.map((item) => item[valueKey])
  const min = Math.min(...values) * 0.88
  const max = Math.max(...values) * 1.08
  const points = data.map((item, index) => {
    const x = pad + (index * (width - pad * 2)) / (data.length - 1)
    const y = height - pad - ((item[valueKey] - min) / (max - min)) * (height - pad * 2)
    return { x, y, item }
  })
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`

  return (
    <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Line chart">
      {[0, 1, 2, 3].map((tick) => {
        const y = pad + tick * ((height - pad * 2) / 3)
        return <line key={tick} x1={pad} x2={width - pad} y1={y} y2={y} className="grid-line" />
      })}
      <polygon points={area} fill={areaColor} />
      <polyline points={line} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => (
        <g key={point.item.month}>
          <circle cx={point.x} cy={point.y} r={4.5} fill="#fff" stroke={color} strokeWidth="3" />
          {index % 2 === 0 && (
            <text x={point.x} y={height - 8} textAnchor="middle" className="axis-label">
              {point.item.month}
            </text>
          )}
        </g>
      ))}
      <text x={pad} y={22} className="chart-value-label">
        {valueKey === 'revenue' ? money(max, true) : `${max.toFixed(1)}${suffix}`}
      </text>
    </svg>
  )
}

function RegionChart({ data }) {
  const max = Math.max(...data.map((item) => item.sales))

  return (
    <div className="region-bars">
      {data.map((item) => (
        <div className="region-row" key={item.name}>
          <span>{item.name}</span>
          <div className="bar-track">
            <div style={{ width: `${(item.sales / max) * 100}%`, background: item.color }} />
          </div>
          <strong>{money(item.sales, true)}</strong>
        </div>
      ))}
    </div>
  )
}

function ProductChart({ data }) {
  const max = Math.max(...data.map(([, value]) => value))

  return (
    <div className="product-list">
      {data.map(([name, value], index) => (
        <div className="product-row" key={name}>
          <span className="rank">{String(index + 1).padStart(2, '0')}</span>
          <span className="product-name">{name}</span>
          <div className="product-meter">
            <div style={{ width: `${(value / max) * 100}%` }} />
          </div>
          <strong>{money(value, true)}</strong>
        </div>
      ))}
    </div>
  )
}

function DonutChart({ data }) {
  const radius = 76
  const circumference = 2 * Math.PI * radius
  const segments = data.reduce((items, item) => {
    const dash = (item.value / 100) * circumference
    const previous = items.reduce((sum, segment) => sum + segment.dash, 0)
    return [...items, { ...item, dash, offset: previous }]
  }, [])

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 220 220" className="donut-chart" role="img" aria-label="Sales by category donut chart">
        <circle cx="110" cy="110" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="24" />
        {segments.map((item) => {
          const strokeDasharray = `${item.dash} ${circumference - item.dash}`
          const strokeDashoffset = -item.offset
          return (
            <circle
              key={item.name}
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth="24"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 110 110)"
            />
          )
        })}
        <text x="110" y="104" textAnchor="middle" className="donut-total">100%</text>
        <text x="110" y="128" textAnchor="middle" className="donut-caption">sales mix</text>
      </svg>
      <div className="legend">
        {data.map((item) => (
          <span key={item.name}>
            <i style={{ background: item.color }} />
            {item.name} {item.value}%
          </span>
        ))}
      </div>
    </div>
  )
}

function App() {
  const [dateRange, setDateRange] = useState('YTD')
  const [region, setRegion] = useState('All')
  const [category, setCategory] = useState('All')

  const dashboard = useMemo(() => {
    const range = dateRanges[dateRange]
    const regionScale = regionMultipliers[region]
    const categoryScale = categoryMultipliers[category]
    const scale = regionScale * categoryScale
    const visibleMonths = months.slice(range.monthStart).map((item) => ({
      ...item,
      revenue: Math.round(item.revenue * scale),
      conversion: Number((item.conversion * (0.92 + categoryScale * 0.08)).toFixed(1)),
    }))
    const totalRevenue = visibleMonths.reduce((sum, item) => sum + item.revenue, 0)
    const orders = Math.round(totalRevenue / 74)
    const averageOrder = totalRevenue / orders
    const growthRate = ((visibleMonths.at(-1).revenue - visibleMonths[0].revenue) / visibleMonths[0].revenue) * 100

    return {
      months: visibleMonths,
      totalRevenue,
      orders,
      averageOrder,
      growthRate,
      regions: regions.map((item) => ({
        ...item,
        sales: Math.round(item.sales * range.multiplier * categoryScale * (region === 'All' || region === item.name ? 1 : 0.5)),
      })),
      products: products.map(([name, value]) => [name, Math.round(value * range.multiplier * scale)]),
      categories: categories.map((item) => ({
        ...item,
        value: category === 'All' || category === item.name ? item.value : Math.max(6, Math.round(item.value * 0.62)),
      })),
    }
  }, [category, dateRange, region])

  return (
    <main className="dashboard-shell">
      <aside className="side-nav">
        <div className="brand-mark">RV</div>
        <nav aria-label="Dashboard sections">
          {['Overview', 'Revenue', 'Regions', 'Products', 'Segments'].map((item) => (
            <button className={item === 'Overview' ? 'active' : ''} key={item}>{item}</button>
          ))}
        </nav>
      </aside>

      <section className="dashboard-main">
        <header className="topbar">
          <div>
            <p>RetailVista Analytics</p>
            <h1>Sales Performance Dashboard</h1>
          </div>
          <div className="filters">
            <MiniSelect label="Date Range" value={dateRange} options={Object.keys(dateRanges)} onChange={setDateRange} />
            <MiniSelect label="Region" value={region} options={['All', ...regions.map((item) => item.name)]} onChange={setRegion} />
            <MiniSelect label="Category" value={category} options={['All', ...categories.map((item) => item.name)]} onChange={setCategory} />
          </div>
        </header>

        <section className="kpi-grid" aria-label="Key sales metrics">
          <KpiCard label="Total Revenue" value={money(dashboard.totalRevenue)} change="+18.4%" tone="good" />
          <KpiCard label="Orders" value={dashboard.orders.toLocaleString()} change="+11.2%" tone="good" />
          <KpiCard label="Average Order Value" value={money(dashboard.averageOrder)} change="+6.1%" tone="good" />
          <KpiCard label="Growth Rate" value={`${dashboard.growthRate.toFixed(1)}%`} change="vs first period" tone="neutral" />
        </section>

        <section className="chart-grid">
          <ChartCard title="Monthly Revenue Trend" meta="Net sales across selected period" className="wide">
            <LineChart data={dashboard.months} valueKey="revenue" />
          </ChartCard>
          <ChartCard title="Sales by Region" meta="Regional contribution">
            <RegionChart data={dashboard.regions} />
          </ChartCard>
          <ChartCard title="Top 10 Products" meta="Ranked by sales">
            <ProductChart data={dashboard.products} />
          </ChartCard>
          <ChartCard title="Sales by Category" meta="Share of revenue">
            <DonutChart data={dashboard.categories} />
          </ChartCard>
          <ChartCard title="Conversion Rate Over Time" meta="Sessions to purchase">
            <LineChart data={dashboard.months} valueKey="conversion" suffix="%" color="#14b8a6" areaColor="rgba(20, 184, 166, 0.12)" />
          </ChartCard>
        </section>
      </section>
    </main>
  )
}

export default App
