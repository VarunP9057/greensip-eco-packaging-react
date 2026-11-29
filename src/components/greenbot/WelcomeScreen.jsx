import { useGreenBot } from '../../hooks/useGreenBot.js'
import { LeafLogo } from '../Icons.jsx'
import { WELCOME_TITLE, WELCOME_SUBTITLE, DEFAULT_SUGGESTED_PROMPTS } from '../../utils/chatConstants.js'

export default function WelcomeScreen() {
  const { sendMessage } = useGreenBot()

  return (
    <div className="greenbot-welcome">
      <div className="greenbot-welcome-icon">
        <LeafLogo size={28} color="#F3EBDD" />
      </div>
      <h3 className="greenbot-welcome-title">{WELCOME_TITLE}</h3>
      <p className="greenbot-welcome-desc">{WELCOME_SUBTITLE}</p>

      <div className="greenbot-suggestions-grid">
        {DEFAULT_SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            className="greenbot-chip"
            onClick={() => sendMessage(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}
