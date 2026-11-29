import { useContext } from 'react'
import { GreenBotContext } from '../context/GreenBotContext.jsx'

export function useGreenBot() {
  const context = useContext(GreenBotContext)
  if (!context) {
    throw new Error('useGreenBot must be used within a GreenBotProvider')
  }
  return context
}

export default useGreenBot
