
import { useEffect, useRef, useState } from 'react'
import './App.css'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function App() {
  const [prompt, setPrompt] = useState('')
  const [attachments, setAttachments] = useState([])
  const [showAttachMenu, setShowAttachMenu] = useState(false)
  const [message, setMessage] = useState('')
  const [results, setResults] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [historyItems, setHistoryItems] = useState([])

  const photoInput = useRef(null)
  const pdfInput = useRef(null)
  const pptInput = useRef(null)
  const attachMenuRef = useRef(null)

  useEffect(() => {
    if (!showAttachMenu) return

    const handleOutsideClick = (event) => {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(event.target)
      ) {
        setShowAttachMenu(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowAttachMenu(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [showAttachMenu])

  const handleFilesSelected = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    const remainingSlots = 10 - attachments.length
    const filesToAdd = selectedFiles.slice(0, remainingSlots)

    const newAttachments = filesToAdd.map((file) => ({
      file,
      name: file.name,
      preview: file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : null,
      type: file.type.startsWith('image/')
        ? 'image'
        : file.type === 'application/pdf'
          ? 'pdf'
          : 'ppt',
    }))

    setAttachments((previous) => [...previous, ...newAttachments])

    if (selectedFiles.length > remainingSlots) {
      setMessage('You can attach up to 10 files.')
    } else {
      setMessage('')
    }

    event.target.value = ''
  }

  const removeAttachment = (index) => {
    setAttachments((previous) => {
      const item = previous[index]
      if (item.preview) URL.revokeObjectURL(item.preview)
      return previous.filter((_, i) => i !== index)
    })
  }


const handleGenerate = async () => {
  if (isGenerating) return

  if (!prompt.trim()) {
    setMessage('Please enter your idea first.')
    return
  }

  setIsGenerating(true)
  setMessage('')

  try {
    const response = await fetch('http://localhost:5050/api/generate', {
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
    setMessage('Your three prompts are ready!')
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

    setMessage('Generation saved to your history!')
    setTimeout(() => {
      setMessage('')
    }, 3000)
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

  // Remove attached files and release image previews
  attachments.forEach((item) => {
    if (item.preview) URL.revokeObjectURL(item.preview)
  })

  setAttachments([])
  setShowAttachMenu(false)

  // Reset file inputs so the same files can be selected again
  if (photoInput.current) photoInput.current.value = ''
  if (pdfInput.current) pdfInput.current.value = ''
  if (pptInput.current) pptInput.current.value = ''
}

  return (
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
              placeholder="I want to create a website that helps students..."
            />

            {attachments.length > 0 && (
              <div className="attachment-list">
                {attachments.map((item, index) => (
                  <div className="attachment-item" key={`${item.name}-${index}`}>
                    {item.preview ? (
                      <img src={item.preview} alt={item.name} />
                    ) : (
                      <span className={`file-icon ${item.type}`}>
                        {item.type === 'pdf' ? 'PDF' : 'PPT'}
                      </span>
                    )}

                    <span className="attachment-name" title={item.name}>
                      {item.name}
                    </span>

                    <button
                      type="button"
                      className="remove-attachment"
                      onClick={() => removeAttachment(index)}
                      aria-label={`Remove ${item.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="composer-toolbar">
              <div className="attach-menu-wrapper" ref={attachMenuRef}>
                <button
                  type="button"
                  className="attach-button"
                  onClick={() => setShowAttachMenu((previous) => !previous)}
                  aria-label="Attach files"
                  title="Attach files"
                >
                  +
                </button>

                {showAttachMenu && (
                  <div className="attach-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAttachMenu(false)
                        photoInput.current?.click()
                      }}
                    >
                      <span>▧</span>
                      <span>
                        <strong>Add photos or files</strong>
                        <small>PNG, JPG, WEBP</small>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAttachMenu(false)
                        pdfInput.current?.click()
                      }}
                    >
                      <span>▤</span>
                      <span>
                        <strong>Add PDF</strong>
                        <small>PDF documents</small>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAttachMenu(false)
                        pptInput.current?.click()
                      }}
                    >
                      <span>▧</span>
                      <span>
                        <strong>Add PowerPoint</strong>
                        <small>PPT, PPTX</small>
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <span className="attachment-count">
                {attachments.length}/10
              </span>
            </div>
          </div>

          <input
            ref={photoInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            hidden
            onChange={handleFilesSelected}
          />

          <input
            ref={pdfInput}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            hidden
            onChange={handleFilesSelected}
          />

          <input
            ref={pptInput}
            type="file"
            accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            multiple
            hidden
            onChange={handleFilesSelected}
          />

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

          {message && <p className="status-message">{message}</p>}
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
  )
}

export default App
