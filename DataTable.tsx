'use client'

import { useEffect, useState, useCallback } from 'react'
import { apiGet } from '@/lib/api'

const COLS = ['CRIM','ZN','INDUS','CHAS','NOX','RM','AGE','DIS','RAD','TAX','PTRATIO','B','LSTAT','MEDV']

export default function DataTable() {
  const [data, setData] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [sortCol, setSortCol] = useState('MEDV')
  const [sortDir, setSortDir] = useState<'asc'|'desc'>('desc')
  const [filters, setFilters] = useState({ min_medv: '', max_medv: '', min_rm: '', max_rm: '' })
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        page_size: '20',
        sort_col: sortCol,
        sort_dir: sortDir,
        ...(filters.min_medv ? { min_medv: filters.min_medv } : {}),
        ...(filters.max_medv ? { max_medv: filters.max_medv } : {}),
        ...(filters.min_rm   ? { min_rm:   filters.min_rm   } : {}),
        ...(filters.max_rm   ? { max_rm:   filters.max_rm   } : {}),
      })
      const d = await apiGet(`/data?${params}`)
      setData(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [page, sortCol, sortDir, filters])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSort = (col: string) => {
    if (col === sortCol) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('desc') }
    setPage(1)
  }

  const medvColor = (v: number) => {
    if (v >= 35) return '#c49a2a'
    if (v >= 20) return '#c8401e'
    return '#8a8070'
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dataset Browser</div>
        <div className="page-subtitle">Filter, sort, and explore all 506 properties</div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
          {[
            { key: 'min_medv', label: 'Min MEDV ($k)' },
            { key: 'max_medv', label: 'Max MEDV ($k)' },
            { key: 'min_rm',   label: 'Min Avg Rooms' },
            { key: 'max_rm',   label: 'Max Avg Rooms' },
          ].map(f => (
            <div key={f.key}>
              <div className="input-label">{f.label}</div>
              <input
                className="input-field"
                type="number"
                placeholder="—"
                value={(filters as any)[f.key]}
                onChange={e => {
                  setFilters(fv => ({ ...fv, [f.key]: e.target.value }))
                  setPage(1)
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.8rem', color: '#8a8070' }}>
            {data ? `${data.total} rows · page ${data.page} of ${data.pages}` : 'Loading…'}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <button className="btn-ghost" disabled={!data || page >= data.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        </div>

        <div className="scroll-x">
          <table className="data-table">
            <thead>
              <tr>
                {COLS.map(col => (
                  <th key={col} onClick={() => handleSort(col)}>
                    {col}
                    {sortCol === col && (
                      <span style={{ color: '#c8401e', marginLeft: 4 }}>
                        {sortDir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i}>
                      {COLS.map(c => (
                        <td key={c}><div className="skeleton" style={{ height: 12, width: 40 }} /></td>
                      ))}
                    </tr>
                  ))
                : data?.rows?.map((row: any, i: number) => (
                    <tr key={i}>
                      {COLS.map(col => (
                        <td key={col} style={col === 'MEDV' ? { color: medvColor(row[col]), fontWeight: 600 } : {}}>
                          {typeof row[col] === 'number' ? row[col].toFixed(col === 'CHAS' || col === 'RAD' ? 0 : 2) : row[col]}
                        </td>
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
