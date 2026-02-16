'use client'

import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { Send, Loader2, Sparkles, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import NDimensionalVisualizer from './NDimensionalVisualizer'
import MathRenderer from './MathRenderer'

interface Message {
  role: 'user' | 'assistant'
  content: string
  visualizations?: any[]
  latexExpressions?: string[]
}

interface Props {
  apiKey: string
}

export default function ChatInterface({ apiKey }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `# 🎓 Welcome to the n-Dimensional Math Tutor!

I can explain linear algebra concepts in **any dimension** using proper LaTeX formatting. Ask me about vectors, matrices, eigenvalues, and more in ℝⁿ!

Try asking:
- "Explain vectors in ℝ⁵"
- "What's the dot product in n-dimensions?"
- "Show me basis vectors in ℝ⁴"`,
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = { role: 'user', content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
        messages: [...messages, userMessage].map(({ role, content }) => ({ role, content })),
        api_key: apiKey,
      })

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.data.message,
        visualizations: response.data.visualizations,
        latexExpressions: response.data.latex_expressions,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to get response from AI')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[80vh] bg-black/20 backdrop-blur-xl rounded-2xl border border-purple-500/30 overflow-hidden">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] ${
                  message.role === 'user' ? 'chat-message-user' : 'chat-message-assistant'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="flex items-center space-x-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-400">AI Tutor • ℝⁿ</span>
                  </div>
                )}
                
                <ReactMarkdown
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                  className="prose prose-invert max-w-none"
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      )
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>

                {/* Visualizations */}
                {message.visualizations?.map((viz, idx) => (
                  <div key={idx} className="mt-4 visualization-container">
                    <NDimensionalVisualizer data={viz} />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="chat-message-assistant">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span className="text-sm text-gray-300">Thinking in n-dimensions...</span>
              </div>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center"
          >
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm text-red-300">{error}</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-purple-500/30">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about linear algebra in ℝⁿ..."
            className="flex-1 bg-black/50 border border-purple-500/30 rounded-lg px-4 py-3 
                     text-white placeholder-gray-400 focus:outline-none focus:border-purple-500
                     transition-colors"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white 
                     rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all
                     disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center space-x-2"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  )
}