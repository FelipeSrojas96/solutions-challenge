import './index.css'
import { validateAccess } from './config'
import Navbar from './components/LandingPage/Navbar/Navbar'
import Hero from './components/LandingPage/Hero/Hero'
import Services from './components/LandingPage/Services/Services'
import Metrics from './components/LandingPage/Metrics/Metrics'
import Pitch from './components/LandingPage/Pitch/Pitch'
import Footer from './components/LandingPage/Footer/Footer'

function getAuthState(): { authorized: boolean; error: string | null } {
  try {
    validateAccess()
    return { authorized: true, error: null }
  } catch (e) {
    return { authorized: false, error: e instanceof Error ? e.message : 'Unauthorized' }
  }
}

const { error: authError } = getAuthState()

export default function App() {
  if (authError) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1a1a1a',
        color: '#f9f7fa',
        fontFamily: 'monospace',
        padding: '32px',
        textAlign: 'center',
      }}>
        <p style={{ fontSize: '4rem', marginBottom: '16px' }}>⛔</p>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '12px', color: '#ff6b6b' }}>
          Error 401 — Unauthorized
        </h1>
        <p style={{ fontSize: '0.95rem', color: '#aaa', maxWidth: '480px', lineHeight: 1.6 }}>
          {authError}
        </p>
        <p style={{ marginTop: '24px', fontSize: '0.82rem', color: '#666' }}>
          Revisa la configuración del proyecto antes de continuar.
        </p>
      </div>
    )
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Metrics />
        <Pitch />
      </main>
      <Footer />
    </>
  )
}
