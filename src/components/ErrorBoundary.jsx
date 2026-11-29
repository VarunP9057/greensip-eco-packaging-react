import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('GreenSip UI Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '60px 24px',
          textAlign: 'center',
          backgroundColor: '#F3EBDD',
          color: '#354B32',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'Inter', sans-serif"
        }}>
          <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: '2rem', marginBottom: '16px' }}>
            GreenSip
          </h2>
          <p style={{ maxWidth: '480px', marginBottom: '24px', opacity: 0.9 }}>
            A temporary component error occurred while rendering this page. You can reload to continue exploring.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 28px',
              backgroundColor: '#354B32',
              color: '#F3EBDD',
              border: 'none',
              borderRadius: '999px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '15px'
            }}
          >
            Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
