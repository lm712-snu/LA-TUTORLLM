'use client'

import 'katex/dist/katex.min.css'
import katex from 'katex'
import { useEffect, useRef } from 'react'

interface Props {
  expression: string
  displayMode?: boolean
  className?: string
}

export default function MathRenderer({ expression, displayMode = false, className = '' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(expression, containerRef.current, {
          displayMode,
          throwOnError: false,
          output: 'html',
        })
      } catch (error) {
        console.error('KaTeX error:', error)
        containerRef.current.innerHTML = expression
      }
    }
  }, [expression, displayMode])

  return <div ref={containerRef} className={className} />
}