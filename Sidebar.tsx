'use client'

type View = 'overview' | 'predict' | 'features' | 'models' | 'data' | 'upload'

interface Props {
  active: View
  onChange: (v: View) => void
}

const NAVS: { id: View; icon: string; label: string }[] = [
  { id: 'overview',  icon: '◈', label: 'Overview'    },
  { id: 'predict',   icon: '◎', label: 'Predict'     },
  { id: 'features',  icon: '◇', label: 'Features'    },
  { id: 'models',    icon: '▲', label: 'Models'      },
  { id: 'data',      icon: '≡', label: 'Dataset'     },
  { id: 'upload',    icon: '↑', label: 'Upload CSV'  },
]

export default function Sidebar({ active, onChange }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        BOSTON<br /><span>HOUSING</span><br />
        <span style={{ fontSize: '0.65rem', fontWeight: 400, opacity: 0.5, letterSpacing: '0.05em' }}>
          ML DASHBOARD
        </span>
      </div>

      <nav>
        {NAVS.map(n => (
          <div
            key={n.id}
            className={`nav-item ${active === n.id ? 'active' : ''}`}
            onClick={() => onChange(n.id)}
          >
            <span style={{ fontFamily: 'monospace', fontSize: '1rem' }}>{n.icon}</span>
            {n.label}
          </div>
        ))}
      </nav>

      <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', right: '1.5rem',
                    fontSize: '0.65rem', color: 'rgba(245,240,232,0.25)', lineHeight: 1.6 }}>
        Gradient Boosting<br />
        506 samples · 13 features<br />
        scikit-learn + FastAPI
      </div>
    </aside>
  )
}
