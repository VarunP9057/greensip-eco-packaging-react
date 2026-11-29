import { useState, useCallback } from 'react'

/**
 * Hook to simulate token streaming for smooth typing visualization
 */
export function useChatStream() {
  const [streamingText, setStreamingText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)

  const streamText = useCallback((fullText, onComplete) => {
    if (!fullText) {
      if (onComplete) onComplete()
      return
    }

    setIsStreaming(true)
    let currentIdx = 0
    const chunkSize = 4
    const intervalMs = 15

    const timer = setInterval(() => {
      currentIdx += chunkSize
      if (currentIdx >= fullText.length) {
        clearInterval(timer)
        setStreamingText(fullText)
        setIsStreaming(false)
        if (onComplete) onComplete()
      } else {
        setStreamingText(fullText.slice(0, currentIdx))
      }
    }, intervalMs)

    return () => clearInterval(timer)
  }, [])

  return { streamingText, isStreaming, streamText }
}

export default useChatStream
