import { useState } from 'react'
import { useGreenBot } from '../../hooks/useGreenBot.js'

export default function FeedbackButtons({ messageId, currentFeedback }) {
  const { submitFeedback } = useGreenBot()
  const [rated, setRated] = useState(currentFeedback || 'none')

  const handleRate = (rating) => {
    if (rated !== 'none') return
    setRated(rating)
    submitFeedback(messageId, rating)
  }

  return (
    <div className="greenbot-feedback-row">
      <button
        className="greenbot-feedback-btn"
        onClick={() => handleRate('up')}
        disabled={rated !== 'none'}
        title="Helpful"
        style={{ fontWeight: rated === 'up' ? 700 : 400 }}
      >
        👍 {rated === 'up' && 'Thanks!'}
      </button>
      <button
        className="greenbot-feedback-btn"
        onClick={() => handleRate('down')}
        disabled={rated !== 'none'}
        title="Not helpful"
        style={{ fontWeight: rated === 'down' ? 700 : 400 }}
      >
        👎 {rated === 'down' && 'Noted'}
      </button>
    </div>
  )
}
