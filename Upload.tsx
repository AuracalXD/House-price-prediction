'use client'

import { useState, useRef } from 'react'
import { apiUpload } from '@/lib/api'

const REQUIRED_COLS = ['CRIM','ZN','INDUS','CHAS','NOX','RM','AGE','DIS','RAD','TAX','PTRATIO','B','LSTAT','MEDV']

export default function Upload({ onUploaded }: { onUploaded?: () => void }) {
  const [drag, setDrag] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<'idle'|'loading'|'success'|'error'>('idle')
  const [message, setMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.csv')) {
      setStatus('error'); setMessage('Only .csv files are supported'); return
    }
    setFile(f); setStatus('idle'); setMessage('')
  }

  const upload = async () => {
    if (!file) return
    setStatus('loading'); setMessage('')
    try {
      const res = await apiUpload('/upload', file)
      setStatus('success')
      setMessage(`✓ Uploaded ${res.rows} rows. All models retrained!`)
      onUploaded?.()
    } catch (e: any) {
      setStatus('error')
      setMessage(e.message || 'Upload failed')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Upload CSV</div>
        <div className="page-subtitle">Replace the dataset and retrain all models instantly</div>
      </div>

      <div style={{ maxWidth: 600 }}>
        {/* Drop zone */}
        <div
          className={`upload-zone ${drag ? 'drag-over' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => {
            e.preventDefault(); setDrag(false)
            const f = e.dataTransfer.files[0]
            if (f) handleFile(f)
          }}
          style={{ marginBottom: '1.5rem', cursor: 'pointer' }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
          />

          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem', opacity: 0.4 }}>↑</div>

          {file ? (
            <div>
              <div style={{ fontFamily: 'DM Mono', fontSize: '0.9rem', fontWeight: 500 }}>{file.name}</div>
              <div style={{ fontSize: '0.75rem', color: '#8a8070', marginTop: '0.25rem' }}>
                {(file.size / 1024).toFixed(1)} KB · Click to replace
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 600, marginBottom: '0.25rem' }}>
                Drop CSV file here
              </div>
              <div style={{ fontSize: '0.8rem', color: '#8a8070' }}>or click to browse</div>
            </div>
          )}
        </div>

        {/* Status message */}
        {message && (
          <div style={{
            padding: '0.85rem 1rem',
            borderRadius: 8,
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            fontFamily: 'DM Mono',
            background: status === 'success'
              ? 'rgba(196,154,42,0.1)'
              : 'rgba(200,64,30,0.1)',
            border: `1px solid ${status === 'success' ? '#c49a2a' : '#c8401e'}`,
            color: status === 'success' ? '#c49a2a' : '#c8401e',
          }}>
            {message}
          </div>
        )}

        <button
          className="btn-primary"
          onClick={upload}
          disabled={!file || status === 'loading'}
          style={{ marginBottom: '2rem' }}
        >
          {status === 'loading' ? '⏳ Uploading & retraining…' : '↑ Upload & Retrain Models'}
        </button>

        {/* Required columns */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Required CSV Format</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: '#8a8070', marginBottom: '1rem', lineHeight: 1.6 }}>
            Your CSV must contain the following columns (header row required). All values should be numeric.
            Rows with missing values will be dropped.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {REQUIRED_COLS.map(col => (
              <span key={col} className={`tag ${col === 'MEDV' ? 'best' : ''}`}>
                {col}{col === 'MEDV' ? ' (target)' : ''}
              </span>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem', background: '#f0ece3', borderRadius: 8, padding: '0.75rem 1rem',
                        fontFamily: 'DM Mono', fontSize: '0.7rem', color: '#8a8070', overflowX: 'auto' }}>
            CRIM,ZN,INDUS,CHAS,NOX,RM,AGE,DIS,RAD,TAX,PTRATIO,B,LSTAT,MEDV<br />
            0.02731,0.0,7.07,0,0.469,6.421,78.9,4.9671,2,242,17.8,396.9,9.14,21.6<br />
            0.02729,0.0,7.07,0,0.469,7.185,61.1,4.9671,2,242,17.8,392.83,4.03,34.7
          </div>
        </div>
      </div>
    </div>
  )
}
