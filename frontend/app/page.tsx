'use client'

import { useState, useEffect } from 'react'
import ChatInterface from '@/components/ChatInterface'
import Sidebar from '@/components/Sidebar'
import NDimensionalVisualizer from '@/components/NDimensionalVisualizer'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Brain, Sparkles } from 'lucide-react'

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [apiKey, setApiKey] = useState<string>('')
  const [isConfigured, setIsConfigured] = useState(false)

  useEffect(() => {
    const savedKey = localStorage.getItem('openai_api_key')
    if (savedKey) {
      setApiKey(savedKey)
      setIsConfigured(true)
    }
  }, [])

  const handleApiKeySubmit = (key: string) => {
    setApiKey(key)
    setIsConfigured(true)
    localStorage.setItem('openai_api_key', key)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-black/20 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Brain className="w-8 h-8 text-purple-400" />
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  n-Dimensional Linear Algebra Tutor
                </h1>
                <p className="text-sm text-gray-400">Powered by Multimodal AI</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-gray-300">ℝⁿ Mathematics</span>
              </div>
              
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 transition-colors"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <AnimatePresence mode="wait">
            {(sidebarOpen || window.innerWidth >= 768) && (
              <motion.div
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -300, opacity: 0 }}
                className="fixed md:relative inset-y-0 left-0 z-20 w-80 md:w-64 lg:w-80"
              >
                <Sidebar 
                  onApiKeySubmit={handleApiKeySubmit}
                  isConfigured={isConfigured}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat interface */}
          <div className="flex-1">
            {isConfigured ? (
              <ChatInterface apiKey={apiKey} />
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center h-[80vh]"
              >
                <div className="text-center max-w-2xl p-8 bg-black/40 backdrop-blur-xl rounded-2xl border border-purple-500/30">
                  <Brain className="w-20 h-20 text-purple-400 mx-auto mb-6" />
                  <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                    Welcome to n-Dimensional Math
                  </h2>
                  <p className="text-gray-300 mb-8">
                    Configure your OpenAI API key to start exploring linear algebra 
                    in ℝⁿ with interactive visualizations and AI-powered explanations.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {['Vectors in ℝⁿ', 'Matrices', 'Eigenvalues'].map((item) => (
                      <div key={item} className="p-4 bg-purple-600/20 rounded-xl border border-purple-500/30">
                        <p className="text-sm text-purple-300">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-purple-500/20 bg-black/20 backdrop-blur-md mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-400">
            Exploring mathematics from ℝ² to ℝⁿ • All expressions rendered in LaTeX • Powered by GPT-4
          </p>
        </div>
      </footer>
    </div>
  )
}