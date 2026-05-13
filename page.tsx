'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import Overview from '@/components/Overview'
import Predict from '@/components/Predict'
import Features from '@/components/Features'
import Models from '@/components/Models'
import DataTable from '@/components/DataTable'
import Upload from '@/components/Upload'

type View = 'overview' | 'predict' | 'features' | 'models' | 'data' | 'upload'

export default function Home() {
  const [view, setView] = useState<View>('overview')
  const [uploadKey, setUploadKey] = useState(0)

  const handleUploaded = () => {
    setUploadKey(k => k + 1)
    setView('overview')
  }

  return (
    <div className="app-grid">
      <Sidebar active={view} onChange={setView} />
      <main className="main-content">
        {view === 'overview'  && <Overview key={uploadKey} />}
        {view === 'predict'   && <Predict />}
        {view === 'features'  && <Features key={uploadKey} />}
        {view === 'models'    && <Models key={uploadKey} />}
        {view === 'data'      && <DataTable key={uploadKey} />}
        {view === 'upload'    && <Upload onUploaded={handleUploaded} />}
      </main>
    </div>
  )
}
