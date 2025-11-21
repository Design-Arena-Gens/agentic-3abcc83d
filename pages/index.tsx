import { useState } from 'react'

export default function Home() {
  const [url, setUrl] = useState('https://youtu.be/_QItQo_TzQo?si=_YqMMrHzySiwqJJm')
  const [narrative, setNarrative] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setNarrative('')

    try {
      const response = await fetch('/api/transcript', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch transcript')
      }

      setNarrative(data.narrative)
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(narrative)
    alert('Narrative copied to clipboard!')
  }

  return (
    <div className="container">
      <h1>📝 YouTube Transcript to Narrative</h1>
      <p className="subtitle">
        Convert YouTube video transcripts into flowing narrative text
      </p>

      <div className="info-box">
        💡 Enter any YouTube URL to get its transcript converted to narrative style (without timestamps)
      </div>

      <form onSubmit={handleSubmit} className="input-section">
        <div className="input-group">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter YouTube URL..."
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : 'Convert'}
          </button>
        </div>
      </form>

      {loading && <div className="loading">⏳ Fetching and converting transcript...</div>}

      {error && <div className="error">❌ {error}</div>}

      {narrative && (
        <div className="result">
          <h2>📖 Narrative Version</h2>
          <div className="narrative">{narrative}</div>
          <button onClick={copyToClipboard} className="copy-button">
            📋 Copy to Clipboard
          </button>
        </div>
      )}
    </div>
  )
}
