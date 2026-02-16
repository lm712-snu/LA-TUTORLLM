'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Key, BookOpen, Brain, Sparkles, X, Lock, Eye } from 'lucide-react'

interface Props {
  onApiKeySubmit: (key: string) => void
  isConfigured: boolean
}

export default function Sidebar({ onApiKeySubmit, isConfigured }: Props) {
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (apiKey.trim()) {
      onApiKeySubmit(apiKey)
    }
  }

  return (
    <div className="h-full bg-black/40 backdrop-blur-xl p-6 border-r border-purple-500/30 overflow-y-auto">
      <div className="space-y-6">
        {/* API Configuration */}
        <div className="bg-purple-600/20 rounded-xl p-4 border border-purple-500/30">
          <h3 className="text-lg font-semibold text-purple-300 mb-3 flex items-center space-x-2">
            <Key className="w-5 h-5" />
            <span>API Configuration</span>
          </h3>
          
          {!isConfigured ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter OpenAI API Key"
                  className="w-full bg-black/50 border border-purple-500/30 rounded-lg px-4 py-2 
                           text-white placeholder-gray-400 focus:outline-none focus:border-purple-500
                           pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showKey ? <Lock className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 
                         text-white rounded-lg hover:from-purple-700 hover:to-blue-700
                         transition-all font-medium"
              >
                Configure
              </button>
            </form>
          ) : (
            <div className="flex items-center space-x-2 text-green-400">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm">API Key configured successfully!</span>
            </div>
          )}
        </div>

        {/* n-Dimensional Concepts */}
        <div className="bg-purple-600/20 rounded-xl p-4 border border-purple-500/30">
          <h3 className="text-lg font-semibold text-purple-300 mb-3 flex items-center space-x-2">
            <Brain className="w-5 h-5" />
            <span>ℝⁿ Concepts</span>
          </h3>
          
          <div className="space-y-3">
            {[
              { dim: 'ℝ²', desc: '2D vectors, planes' },
              { dim: 'ℝ³', desc: '3D space, cross product' },
              { dim: 'ℝⁿ', desc: 'n-dimensional vectors' },
              { dim: 'ℝᵐˣⁿ', desc: 'Matrices as transforms' },
            ].map((item) => (
              <motion.div
                key={item.dim}
                whileHover={{ scale: 1.02 }}
                className="p-2 bg-black/30 rounded-lg border border-purple-500/20"
              >
                <span className="nd-badge">{item.dim}</span>
                <p className="text-sm text-gray-300 mt-1">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Example Questions */}
        <div className="bg-purple-600/20 rounded-xl p-4 border border-purple-500/30">
          <h3 className="text-lg font-semibold text-purple-300 mb-3 flex items-center space-x-2">
            <BookOpen className="w-5 h-5" />
            <span>Try Asking</span>
          </h3>
          
          <div className="space-y-2">
            {[
              'Explain vectors in ℝ⁵',
              'What is the dot product in n-dimensions?',
              'Show basis vectors in ℝ⁴',
              'Explain eigenvalues in ℝⁿ',
              'What is ℝ^∞?',
              'Show matrix multiplication in ℝᵐˣⁿ',
            ].map((question) => (
              <motion.button
                key={question}
                whileHover={{ x: 5 }}
                className="w-full text-left text-sm text-gray-300 hover:text-purple-300 
                         p-2 rounded-lg hover:bg-purple-600/20 transition-colors"
              >
                {question}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="bg-purple-600/20 rounded-xl p-4 border border-purple-500/30">
          <p className="text-xs text-gray-400 leading-relaxed">
            This AI tutor specializes in linear algebra across all dimensions. 
            All mathematical expressions are rendered in LaTeX for clarity.
          </p>
        </div>
      </div>
    </div>
  )
}