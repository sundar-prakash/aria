'use client'

import { useState, useCallback } from 'react'

interface UsePipDragResult {
  pipPos: { x: number; y: number }
  handleMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void
}

/**
 * Hook to manage dragging logic for Picture-in-Picture (PiP) video overlays.
 */
export function usePipDrag(initialPos = { x: 24, y: 24 }): UsePipDragResult {
  const [pipPos, setPipPos] = useState(initialPos)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.preventDefault()
      const startX = e.clientX
      const startY = e.clientY
      const startPos = { ...pipPos }

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = startX - moveEvent.clientX
        const deltaY = startY - moveEvent.clientY

        setPipPos({
          x: Math.max(10, Math.min(window.innerWidth - 170, startPos.x + deltaX)),
          y: Math.max(10, Math.min(window.innerHeight - 130, startPos.y + deltaY)),
        })
      }

      const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [pipPos]
  )

  return {
    pipPos,
    handleMouseDown,
  }
}
