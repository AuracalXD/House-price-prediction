'use client'

import { useEffect, useState } from 'react'
import { apiGet, FEATURE_LABELS } from '@/lib/api'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip,
} from 'recharts'

export default function Features() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    apiGet('/features').then(setData).catch(console.error)
  }, [])

  if (!data) return <div className="skeleton" style={{ height: 400 }} />

  const features = Object.keys(data.importances)
  const importances = data.importances as Record<string, number>
  const correlations = data.correlations as Record<string, number>

  const sorted = [...features].sort((a, b) => importances[b] - importances[a])
  const maxImp = Math.max(...Object.values(importances))

  const radarData = sorted.slice(0, 8).map(f => ({
    feature: f,
    importance: +(importances[f] * 100).toFixed(2),
  }))

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Feature Analysis</div>
        <div className="page-subtitle">Importance (Gradient Boosting) + Pearson correlations with MEDV</div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Importance bars */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Feature Importance</span>
            <span className="section-sub">GB impurity reduction</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sorted.map(f => (
              <div key={f}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <div>
                    <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 500 }}>{f}</span>
                    <span style={{ fontSize: '0.65rem', color: '#8a8070', marginLeft: '0.5rem' }}>
                      {FEATURE_LABELS[f]}
                    </span>
                  </div>
                  <span className="mono" style={{ fontSize: '0.7rem', color: '#c8401e' }}>
                    {(importances[f] * 100).toFixed(1)}%
                  </span>
                </div>
                <div style={{ height: 7, background: '#f0ece3', borderRadius: 4, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${(importances[f] / maxImp) * 100}%`,
                      height: '100%',
                      background: f === 'LSTAT' || f === 'RM' ? '#c8401e' : '#c49a2a',
                      borderRadius: 4,
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Correlation bars */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Correlation with Price</span>
            <span className="section-sub">Red = negative, Gold = positive</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sorted.map(f => {
              const c = correlations[f]
              return (
                <div key={f}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 500 }}>{f}</span>
                    <span className="mono" style={{ fontSize: '0.7rem', color: c < 0 ? '#c8401e' : '#c49a2a' }}>
                      {c > 0 ? '+' : ''}{c.toFixed(3)}
                    </span>
                  </div>
                  <div style={{ height: 7, background: '#f0ece3', borderRadius: 4, overflow: 'hidden',
                                position: 'relative' }}>
                    <div
                      style={{
                        position: 'absolute',
                        height: '100%',
                        width: `${Math.abs(c) * 100}%`,
                        left: c < 0 ? `${50 - Math.abs(c) * 50}%` : '50%',
                        background: c < 0 ? '#c8401e' : '#c49a2a',
                        borderRadius: 4,
                      }}
                    />
                    <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0,
                                  width: 1, background: '#ddd8cc' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Radar + descriptions */}
      <div className="grid-2">
        <div className="card">
          <div className="section-header">
            <span className="section-title">Top 8 Features Radar</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#ddd8cc" />
              <PolarAngleAxis dataKey="feature" tick={{ fontSize: 11, fontFamily: 'DM Mono', fill: '#8a8070' }} />
              <Radar dataKey="importance" fill="#c8401e" fillOpacity={0.2} stroke="#c8401e" strokeWidth={2} />
              <Tooltip
                contentStyle={{ background: '#0d0d0d', border: 'none', borderRadius: 8,
                                fontSize: 12, fontFamily: 'DM Mono', color: '#f5f0e8' }}
                formatter={(v: any) => [`${v}%`, 'Importance']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-header">
            <span className="section-title">Feature Reference</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {sorted.map(f => (
              <div key={f} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span className="tag" style={{ flexShrink: 0, fontFamily: 'DM Mono' }}>{f}</span>
                <span style={{ fontSize: '0.75rem', color: '#8a8070', lineHeight: 1.4 }}>
                  {data.descriptions[f]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
