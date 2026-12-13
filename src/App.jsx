import { useState, useRef, useEffect } from 'react'
import './App.css'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function App() {
  const [prompt, setPrompt] = useState('')
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [historyItems, setHistoryItems] = useState([])
  const [showSplash, setShowSplash] = useState(true)
  const messageTimeoutRef = useRef(null)

  const showTemporaryMessage = (text, duration = 3000) => {
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current)
    }

    setMessage(text)

    messageTimeoutRef.current = setTimeout(() => {
      setMessage('')
    }, duration)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false)
    }, 4000)

    return () => clearTimeout(timer)
  }, [])

  const handleGenerate = async () => {
    if (isGenerating) return

    if (!prompt.trim()) {
      setMessage('Please enter your idea first.')
      return
    }

    setIsGenerating(true)
    setMessage('')

    try {
      const response = await fetch('https://riteprompt.onrender.com/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.')
      }

      if (!Array.isArray(data.prompts) || data.prompts.length !== 3) {
        throw new Error('The server did not return three prompts. Please try again.')
      }

      setResults(data.prompts)
      showTemporaryMessage('Your three prompts are ready!')
    } catch (error) {
      console.error('Generation error:', error)
      setMessage(error.message || 'Unable to generate prompts. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }


  const handleOpenHistory = () => {
    try {
      const history = JSON.parse(
        localStorage.getItem('riteprompt-history') || '[]'
      )

      setHistoryItems(history)
      setShowHistory(true)
    } catch (error) {
      setMessage('Unable to load your history.')
    }
  }

  const handleSaveGeneration = () => {
    if (!prompt.trim() || results.length !== 3) {
      setMessage('Generate three prompts before saving.')
      return
    }

    const savedGeneration = {
      id: Date.now(),
      originalIdea: prompt,
      prompts: results,
      savedAt: new Date().toISOString(),
    }

    try {
      const history = JSON.parse(
        localStorage.getItem('riteprompt-history') || '[]'
      )

      history.unshift(savedGeneration)

      localStorage.setItem(
        'riteprompt-history',
        JSON.stringify(history)
      )

      showTemporaryMessage('Generation saved to your history!', 4000)
    } catch (error) {
      setMessage('Unable to save this generation.')
    }
  }

  const handleNewPrompt = () => {
    // Clear the original idea
    setPrompt('')

    // Clear the three generated prompts
    setResults([])

    // Clear messages
    setMessage('')
  }

  return (
    <>
      {showSplash && (
        <div className="splash-screen">
          <div className="splash-brand">
            <span className="splash-initial">🆁</span>
            <span className="splash-word">itePrompt</span>
          </div>

          <p className="splash-subtitle">
            Your thought. The right prompt.
          </p>
        </div>
      )}

      <div className="app-container">

      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">R</span>
          <span>RitePrompt</span>
        </a>

        <div className="navbar-actions">
          <button
            type="button"
            className="history-button"
            onClick={handleOpenHistory}
          >
            History
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="hero-section">
          <span className="eyebrow">THINK CLEARER. PROMPT BETTER.</span>
          <h1>
            Your thoughts deserve
            <br />
            <span>better prompts.</span>
          </h1>
        </section>

        <section className="input-section">
          <div className="input-heading">
            <label htmlFor="prompt-input">Your idea</label>
          </div>

          <div className="prompt-composer">
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                setMessage('')
              }}
              placeholder="I want to create....."
            />
          </div>

          <div className="input-footer">
            <button
              type="button"
              className="generate-button"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Generate prompts'}
            </button>
          </div>

          {message && (
            <div className="status-message">
              <span className="status-check">✓</span>
              <span>{message}</span>
            </div>
          )}
        </section>

        <section className="results-section">
          <div className="results-heading">
            <div>
              <h2>Three ways to express it.</h2>
            </div>
            <div className="results-actions">

              {results.length > 0 && (
                <>
                  

                  <button
                    type="button"
                    className="new-prompt-button"
                    onClick={handleNewPrompt}
                  >
                    + New Prompt
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="results-grid">
            {[1, 2, 3].map((number) => (
              <article className="result-card" key={number}>
                <span className="card-number">0{number}</span>

                {results[number - 1] ? (
                  <div className="generated-result">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {results[number - 1]}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div className="empty-result">
                    <span className="empty-icon">✳</span>
                    <p>Your prompt will appear here.</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          {results.length > 0 && (
            <div className="save-generation-wrapper">
              <button
                type="button"
                className="save-generation-button"
                onClick={handleSaveGeneration}
              >
                Save
              </button>
            </div>
          )}
        </section>

        {showHistory && (
          <div 
            className="history-overlay"
            onClick={() => setShowHistory(false)}
          >
            <div 
              className="history-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="history-header">
                <div>
                  <span className="eyebrow">YOUR SAVED GENERATIONS</span>
                  <h2>Prompt History</h2>
                </div>

                <button
                  type="button"
                  className="history-close-button"
                  onClick={() => setShowHistory(false)}
                >
                  ×
                </button>
              </div>

              {historyItems.length === 0 ? (
                <p className="history-empty">
                  No saved generations yet.
                </p>
              ) : (
                <div className="history-list">
                  {historyItems.map((item) => (
                    <article className="history-card" key={item.id}>
                      <h3>{item.originalIdea}</h3>

                      <span className="history-date">
                        Saved on {new Date(item.savedAt).toLocaleString()}
                      </span>

                      <div className="history-prompts">
                        {item.prompts.map((savedPrompt, index) => (
                          <div key={index} className="history-prompt">
                            <h4>Prompt 0{index + 1}</h4>

                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {savedPrompt}
                            </ReactMarkdown>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="history-delete-button"
                        onClick={() => {
                          const updatedHistory = historyItems.filter(
                            (generation) => generation.id !== item.id
                          )

                          localStorage.setItem(
                            'riteprompt-history',
                            JSON.stringify(updatedHistory)
                          )

                          setHistoryItems(updatedHistory)
                        }}
                      >
                        Delete generation
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>RitePrompt © 2026</span>
        <span>Your thought. The right prompt.</span>
      </footer>
    </div>
    </>
  )
}

export default App
