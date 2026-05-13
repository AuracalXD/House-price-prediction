'use client'

import { useState } from 'react'
import { apiPost, FEATURE_LABELS, FEATURE_DEFAULTS, FEATURE_RANGES } from '@/lib/api'

const FEATURES = Object.keys(FEATURE_DEFAULTS)

export default function Predict() {
  const [values, setValues] = useState<Record<string, number>>({ ...FEATURE_DEFAULTS })
  const [result, setResult] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const predict = async () => {
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await apiPost('/predict', values)
      setResult(data.prediction)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => setValues({ ...FEATURE_DEFAULTS })

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Live Prediction</div>
        <div className="page-subtitle">Adjust feature sliders to predict median home value</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Sliders */}
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            {FEATURES.map(f => {
              const [min, max, step] = FEATURE_RANGES[f]
              const pct = ((values[f] - min) / (max - min)) * 100
              return (
                <div key={f}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <label className="input-label">{FEATURE_LABELS[f]}</label>
                    <span className="mono" style={{ fontSize: '0.75rem', color: '#c8401e', fontWeight: 500 }}>
                      {values[f].toFixed(step < 1 ? (step < 0.01 ? 3 : 2) : 0)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="mono" style={{ fontSize: '0.6rem', color: '#8a8070', width: 28 }}>{min}</span>
                    <input
                      type="range"
                      min={min} max={max} step={step}
                      value={values[f]}
                      onChange={e => setValues(v => ({ ...v, [f]: parseFloat(e.target.value) }))}
                      style={{
                        flex: 1,
                        accentColor: '#c8401e',
                        cursor: 'pointer',
                      }}
                    />
                    <span className="mono" style={{ fontSize: '0.6rem', color: '#8a8070', width: 28, textAlign: 'right' }}>{max}</span>
                  </div>
                  {/* mini track fill indicator */}
                  <div style={{ height: 2, background: '#f0ece3', borderRadius: 1, marginTop: '0.2rem' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: '#c8401e', borderRadius: 1 }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Result panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '1.5rem' }}>
          <div className="prediction-display">
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', color: 'rgba(245,240,232,0.4)',
                          textTransform: 'uppercase', marginBottom: '1rem' }}>
              Predicted Value
            </div>
            {result !== null ? (
              <>
                <div className="prediction-value">${result.toFixed(1)}k</div>
                <div className="prediction-unit">Median Home Value</div>
              </>
            ) : (
              <div style={{ color: 'rgba(245,240,232,0.3)', fontSize: '0.85rem', padding: '1rem 0' }}>
                {loading ? 'Computing…' : 'Press Predict'}
              </div>
            )}
          </div>

          {error && (
            <div style={{ background: 'rgba(200,64,30,0.1)', border: '1px solid var(--accent)',
                          borderRadius: 8, padding: '0.75rem', fontSize: '0.8rem', color: 'var(--accent)' }}>
              {error}
            </div>
          )}

          <button className="btn-primary" onClick={predict} disabled={loading}>
            {loading ? 'Predicting…' : '▶ Run Prediction'}
          </button>
          <button className="btn-ghost" onClick={reset}>Reset to defaults</button>

          <div className="card" style={{ fontSize: '0.75rem' }}>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: '0.75rem', fontSize: '0.8rem' }}>
              Key Drivers
            </div>
            {[['RM', 'Avg rooms — biggest positive driver'],
              ['LSTAT', 'Low-status % — biggest negative driver'],
              ['NOX', 'Air quality — strongly negative'],
            ].map(([f, desc]) => (
              <div key={f} style={{ marginBottom: '0.6rem', display: 'flex', gap: '0.6rem' }}>
                <span className="tag">{f}</span>
                <span style={{ color: '#8a8070', fontSize: '0.7rem', lineHeight: 1.4 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
