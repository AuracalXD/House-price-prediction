'use client'

import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, CartesianGrid,
} from 'recharts'

export default function Overview() {
  const [stats, setStats] = useState<any>(null)
  const [features, setFeatures] = useState<any>(null)

  useEffect(() => {
    apiGet('/stats').then(setStats).catch(console.error)
    apiGet('/features').then(setFeatures).catch(console.error)
  }, [])

  if (!stats || !features) return <LoadingSkeleton />

  const describe = stats.describe
  const histData = stats.medv_hist.map((v: number, i: number) => ({
    bin: `${stats.medv_bins[i].toFixed(0)}–${stats.medv_bins[i+1].toFixed(0)}`,
    count: v,
  }))

  const corrData = Object.entries(features.correlations as Record<string, number>)
    .map(([k, v]) => ({ feature: k, corr: v, abs: Math.abs(v) }))
    .sort((a, b) => b.abs - a.abs)

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dataset Overview</div>
        <div className="page-subtitle">Boston Housing — 506 properties, 13 predictors</div>
      </div>

      {/* Stat strip */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Rows', val: stats.rows, suffix: '' },
          { label: 'Median MEDV', val: describe.MEDV?.['50%']?.toFixed(1), suffix: 'k' },
          { label: 'Avg Rooms', val: describe.RM?.mean?.toFixed(2), suffix: '' },
          { label: 'Avg Crime', val: describe.CRIM?.mean?.toFixed(3), suffix: '' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-number">{s.val}{s.suffix}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* MEDV distribution */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Price Distribution</span>
            <span className="section-sub">MEDV ($1k bins)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={histData}>
              <XAxis dataKey="bin" tick={{ fontSize: 9, fontFamily: 'DM Mono' }} interval={2} />
              <YAxis tick={{ fontSize: 9, fontFamily: 'DM Mono' }} />
              <Tooltip
                contentStyle={{ background: '#0d0d0d', border: 'none', borderRadius: 8,
                                fontSize: 12, fontFamily: 'DM Mono', color: '#f5f0e8' }}
              />
              <Bar dataKey="count" fill="#c8401e" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Correlations */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Correlations with Price</span>
            <span className="section-sub">Pearson r</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {corrData.slice(0, 8).map(({ feature, corr }) => (
              <div key={feature} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="mono" style={{ width: 60, fontSize: '0.7rem', color: '#8a8070', flexShrink: 0 }}>
                  {feature}
                </span>
                <div style={{ flex: 1, background: '#f0ece3', borderRadius: 3, height: 6, overflow: 'hidden' }}>
                  <div
                    className="mini-bar"
                    style={{
                      width: `${Math.abs(corr) * 100}%`,
                      background: corr < 0 ? '#c8401e' : '#c49a2a',
                    }}
                  />
                </div>
                <span className="mono" style={{ fontSize: '0.7rem', width: 44, textAlign: 'right' }}>
                  {corr.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Describe table */}
      <div className="card">
        <div className="section-header">
          <span className="section-title">Descriptive Statistics</span>
        </div>
        <div className="scroll-x">
          <table className="data-table">
            <thead>
              <tr>
                <th>Stat</th>
                {['CRIM','RM','AGE','DIS','TAX','LSTAT','MEDV'].map(c => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['mean','std','min','50%','max'].map(stat => (
                <tr key={stat}>
                  <td style={{ fontFamily: 'DM Mono', fontSize: '0.7rem', color: '#8a8070' }}>{stat}</td>
                  {['CRIM','RM','AGE','DIS','TAX','LSTAT','MEDV'].map(col => (
                    <td key={col}>{describe[col]?.[stat]?.toFixed(2) ?? '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="skeleton" style={{ height: 32, width: 280 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
        {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {[1,2].map(i => <div key={i} className="skeleton" style={{ height: 260 }} />)}
      </div>
    </div>
  )
}
