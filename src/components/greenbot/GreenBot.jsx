import GreenBotButton from './GreenBotButton.jsx'
import ChatWindow from './ChatWindow.jsx'
import { useGreenBot } from '../../hooks/useGreenBot.js'
import './GreenBot.css'

export default function GreenBot() {
  const { isOpen } = useGreenBot()

  return (
    <>
      {!isOpen && <GreenBotButton />}
      <ChatWindow />
    </>
  )
}
