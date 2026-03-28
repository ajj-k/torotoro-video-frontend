import { type SubmitEvent, useMemo, useState } from 'react'
import './App.css'

const MAX_LENGTH = 40
const ENDPOINT = 'https://torotorovideobackend-production.up.railway.app/comments'
const RESEND_WAIT_MS = 3000

function App() {
  const [text, setText] = useState('')
  const [user, setUser] = useState('web')
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const remaining = useMemo(() => MAX_LENGTH - text.length, [text])

  const canSubmit =
    text.trim().length > 0 &&
    text.length <= MAX_LENGTH &&
    user.trim().length > 0 &&
    !isSending

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!canSubmit) return

    setIsSending(true)
    setMessage('')
    setIsError(false)

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          user: user.trim(),
        }),
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const data = await res.json()

      setMessage(`送信成功: ${data.comment?.text ?? text.trim()}`)
      setText('')
    } catch (error) {
      console.error(error)
      setIsError(true)
      setMessage('送信に失敗しました。時間をおいて再度お試しください。')
    } finally {
      setTimeout(() => {
        setIsSending(false)
      }, RESEND_WAIT_MS)
    }
  }

  return (
    <div className="app">
      <main className="card">
        <div className="badge">Comment Sender</div>

        <h1>コメント送信</h1>
        <p className="description">
          40文字以内でコメントを送信できます。
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <input
            hidden
            className="input"
            type="text"
            value={user}
            maxLength={20}
            onChange={(e) => setUser(e.target.value)}
            placeholder="例: web"
          />

          <label className="field">
            <div className="label-row">
              <span className="label">コメント</span>
              <span className={`counter ${remaining < 0 ? 'danger' : ''}`}>
                {text.length}/{MAX_LENGTH}
              </span>
            </div>

            <textarea
              className="textarea"
              value={text}
              maxLength={MAX_LENGTH}
              onChange={(e) => setText(e.target.value)}
              placeholder="コメントを入力してください"
              rows={4}
            />
          </label>

          <button className="button" type="submit" disabled={!canSubmit}>
            {isSending ? '少し待ってください...' : '送信する'}
          </button>
        </form>

        {message && (
          <div className={`result ${isError ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
//