'use client'

import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const METRIC_LABELS: Record<string, string> = {
  RMSE: 'Root Mean Sq. Error',
  MAE: 'Mean Absolute Error',
  R2: 'R² Score',
}

export default function Models() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    apiGet('/models').then(setData).catch(console.error)
  }, [])

  if (!data) return <div className="skeleton" style={{ height: 400 }} />

  const comparison = data.comparison as Record<string, { RMSE: number; MAE: number; R2: number }>
  const modelNames = Object.keys(comparison)
  const best = data.best
  const cv = data.cv

  const r2Data = modelNames.map(m => ({ name: m, R2: comparison[m].R2 }))
  const rmseData = modelNames.map(m => ({ name: m, RMSE: comparison[m].RMSE }))

  const shortName = (n: string) =>
    n.replace('Gradient Boosting', 'Grad. Boost')
     .replace('Random Forest', 'Rand. Forest')
     .replace('Linear Regression', 'Linear Reg.')

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Model Comparison</div>
        <div className="page-subtitle">5 algorithms evaluated on 20% test holdout</div>
      </div>

      {/* CV stats */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'CV R² (5-fold)', val: `${cv.r2_mean.toFixed(4)}`, sub: `±${cv.r2_std.toFixed(4)}` },
          { label: 'CV RMSE', val: `${cv.rmse_mean.toFixed(4)}`, sub: `±${cv.rmse_std.toFixed(4)}` },
          { label: 'Test R²', val: `${data.best_test.R2.toFixed(4)}`, sub: 'best model' },
          { label: 'Test RMSE', val: `${data.best_test.RMSE.toFixed(4)}`, sub: 'gradient boosting' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-number" style={{ fontSize: '1.6rem' }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
            <div style={{ fontSize: '0.65rem', color: '#8a8070', marginTop: '0.2rem', fontFamily: 'DM Mono' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* R² chart */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">R² Score</span>
            <span className="section-sub">Higher is better (max = 1.0)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={r2Data} layout="vertical" margin={{ left: 0 }}>
              <XAxis type="number" domain={[0, 1]} tick={{ fontSize: 9, fontFamily: 'DM Mono' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fontFamily: 'DM Mono' }}
                     tickFormatter={shortName} width={90} />
              <Tooltip
                contentStyle={{ background: '#0d0d0d', border: 'none', borderRadius: 8,
                                fontSize: 12, fontFamily: 'DM Mono', color: '#f5f0e8' }}
              />
              <Bar dataKey="R2" radius={[0,4,4,0]}>
                {r2Data.map(entry => (
                  <Cell key={entry.name} fill={entry.name === best ? '#c8401e' : '#c49a2a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* RMSE chart */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">RMSE</span>
            <span className="section-sub">Lower is better ($1k units)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={rmseData} layout="vertical" margin={{ left: 0 }}>
              <XAxis type="number" tick={{ fontSize: 9, fontFamily: 'DM Mono' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fontFamily: 'DM Mono' }}
                     tickFormatter={shortName} width={90} />
              <Tooltip
                contentStyle={{ background: '#0d0d0d', border: 'none', borderRadius: 8,
                                fontSize: 12, fontFamily: 'DM Mono', color: '#f5f0e8' }}
              />
              <Bar dataKey="RMSE" radius={[0,4,4,0]}>
                {rmseData.map(entry => (
                  <Cell key={entry.name} fill={entry.name === best ? '#c8401e' : '#c49a2a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full table */}
      <div className="card">
        <div className="section-header">
          <span className="section-title">Full Results Table</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>RMSE ↓</th>
              <th>MAE ↓</th>
              <th>R² ↑</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {modelNames
              .sort((a, b) => comparison[b].R2 - comparison[a].R2)
              .map(name => (
                <tr key={name}>
                  <td style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: '0.82rem' }}>{name}</td>
                  <td>{comparison[name].RMSE}</td>
                  <td>{comparison[name].MAE}</td>
                  <td style={{ color: '#c8401e', fontWeight: 500 }}>{comparison[name].R2}</td>
                  <td>{name === best && <span className="tag best">★ Best</span>}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
