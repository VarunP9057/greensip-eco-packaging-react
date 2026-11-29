import { useGreenBot } from '../../hooks/useGreenBot.js'

export default function SuggestedQuestions({ questions = [] }) {
  const { sendMessage } = useGreenBot()
  if (!questions || questions.length === 0) return null

  return (
    <div className="greenbot-suggestions-grid" style={{ marginTop: 6, justifyContent: 'flex-start' }}>
      {questions.map((q, idx) => (
        <button
          key={idx}
          className="greenbot-chip"
          onClick={() => sendMessage(q)}
        >
          {q}
        </button>
      ))}
    </div>
  )
}
