'use client'

import { useEffect, useRef } from 'react'
import Plotly from 'plotly.js-dist'
import { motion } from 'framer-motion'
import { Maximize2, Minimize2 } from 'lucide-react'

interface Props {
  data: any
  className?: string
}

export default function NDimensionalVisualizer({ data, className = '' }: Props) {
  const plotRef = useRef<HTMLDivElement>(null)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    if (plotRef.current && data) {
      Plotly.newPlot(plotRef.current, data.data, data.layout || {}, {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
      })
    }

    return () => {
      if (plotRef.current) {
        Plotly.purge(plotRef.current)
      }
    }
  }, [data])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative ${className}`}
    >
      <div className="absolute top-2 right-2 z-10 flex space-x-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 bg-black/50 rounded hover:bg-black/70 transition-colors"
        >
          {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
      
      <div
        ref={plotRef}
        className={`w-full ${isExpanded ? 'h-[600px]' : 'h-[400px]'}`}
      />
      
      {data.explanation && (
        <div className="mt-2 text-xs text-gray-400 text-center">
          {data.explanation}
        </div>
      )}
    </motion.div>
  )
}