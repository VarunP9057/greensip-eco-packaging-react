import ProductCarousel from './ProductCarousel.jsx'
import ProductComparison from './ProductComparison.jsx'
import ActionCard from './ActionCard.jsx'
import SourceReferences from './SourceReferences.jsx'
import FeedbackButtons from './FeedbackButtons.jsx'
import SuggestedQuestions from './SuggestedQuestions.jsx'
import { formatTimestamp } from '../../utils/messageFormatter.js'

export default function ChatMessage({ message }) {
  if (!message) return null
  const isBot = message.sender === 'bot'

  return (
    <div className={`greenbot-message-row ${message.sender}`}>
      <div className="greenbot-bubble">
        <div style={{ whiteSpace: 'pre-wrap' }}>{message.text}</div>

        {/* Product Carousel */}
        {isBot && message.products?.length > 0 && (
          <ProductCarousel products={message.products} />
        )}

        {/* Product Comparison Table */}
        {isBot && message.comparison && (
          <ProductComparison comparison={message.comparison} />
        )}

        {/* Action Cards */}
        {isBot && message.actions?.length > 0 && (
          <div className="greenbot-actions-row">
            {message.actions.map((act, i) => (
              <ActionCard key={i} action={act} />
            ))}
          </div>
        )}

        {/* Source References */}
        {isBot && message.sources?.length > 0 && (
          <SourceReferences sources={message.sources} />
        )}

        {/* Suggested Questions */}
        {isBot && message.suggestions?.length > 0 && (
          <SuggestedQuestions questions={message.suggestions} />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {isBot && (
          <FeedbackButtons
            messageId={message.id}
            currentFeedback={message.feedback}
          />
        )}
        <span className="greenbot-timestamp">{formatTimestamp(message.createdAt)}</span>
      </div>
    </div>
  )
}
