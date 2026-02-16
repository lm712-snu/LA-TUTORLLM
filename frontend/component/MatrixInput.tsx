'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Minus, 
  Grid, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Play, 
  X,
  ArrowRight,
  ArrowLeftRight,
  RotateCw,
  Sigma,
  Divide,
  Sparkles
} from 'lucide-react'
import MathRenderer from './MathRenderer'
import axios from 'axios'

interface MatrixInputProps {
  onMatrixSubmit?: (matrix: number[][], operation: string) => void
  apiKey?: string
  className?: string
}

type MatrixOperation = 
  | 'determinant' 
  | 'inverse' 
  | 'transpose' 
  | 'eigenvalues' 
  | 'rank' 
  | 'rref'
  | 'multiply'
  | 'add'
  | 'subtract'
  | 'power'
  | 'dot'

export default function MatrixInput({ onMatrixSubmit, apiKey, className = '' }: MatrixInputProps) {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [matrix, setMatrix] = useState<number[][]>(Array(3).fill(0).map(() => Array(3).fill(0)))
  const [secondMatrix, setSecondMatrix] = useState<number[][]>(Array(3).fill(0).map(() => Array(3).fill(0)))
  const [showSecondMatrix, setShowSecondMatrix] = useState(false)
  const [operation, setOperation] = useState<MatrixOperation>('determinant')
  const [result, setResult] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [dimension, setDimension] = useState<'2d' | '3d' | 'nd'>('3d')
  const [matrixHistory, setMatrixHistory] = useState<number[][][]>([])

  // Update matrix when dimensions change
  useEffect(() => {
    setMatrix(prev => {
      const newMatrix = Array(rows).fill(0).map((_, i) => 
        Array(cols).fill(0).map((_, j) => prev[i]?.[j] || 0)
      )
      return newMatrix
    })

    setSecondMatrix(prev => {
      const newMatrix = Array(rows).fill(0).map((_, i) => 
        Array(cols).fill(0).map((_, j) => prev[i]?.[j] || 0)
      )
      return newMatrix
    })
  }, [rows, cols])

  // Handle matrix cell change
  const handleMatrixChange = (i: number, j: number, value: string, isSecond: boolean = false) => {
    const numValue = value === '' ? 0 : parseFloat(value)
    if (isNaN(numValue)) return

    if (isSecond) {
      setSecondMatrix(prev => {
        const newMatrix = [...prev]
        newMatrix[i] = [...newMatrix[i]]
        newMatrix[i][j] = numValue
        return newMatrix
      })
    } else {
      setMatrix(prev => {
        const newMatrix = [...prev]
        newMatrix[i] = [...newMatrix[i]]
        newMatrix[i][j] = numValue
        return newMatrix
      })
    }
  }

  // Generate random matrix
  const generateRandomMatrix = (isSecond: boolean = false) => {
    const newMatrix = Array(rows).fill(0).map(() => 
      Array(cols).fill(0).map(() => Math.floor(Math.random() * 10) - 5)
    )
    
    if (isSecond) {
      setSecondMatrix(newMatrix)
    } else {
      setMatrix(newMatrix)
    }
  }

  // Copy matrix to clipboard
  const copyMatrixToClipboard = (matrixToCopy: number[][]) => {
    const matrixString = matrixToCopy.map(row => row.join('\t')).join('\n')
    navigator.clipboard.writeText(matrixString)
  }

  // Paste matrix from clipboard
  const pasteMatrixFromClipboard = async (isSecond: boolean = false) => {
    try {
      const text = await navigator.clipboard.readText()
      const rows = text.split('\n').map(row => 
        row.split(/\s+/).map(Number).filter(n => !isNaN(n))
      ).filter(row => row.length > 0)
      
      if (rows.length > 0) {
        const cols = rows[0].length
        setRows(rows.length)
        setCols(cols)
        
        if (isSecond) {
          setSecondMatrix(rows)
        } else {
          setMatrix(rows)
        }
      }
    } catch (err) {
      console.error('Failed to paste:', err)
    }
  }

  // Perform matrix operation
  const performOperation = async () => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    // Save to history
    setMatrixHistory(prev => [...prev, matrix])

    // Simulate API call or perform local calculation
    try {
      let result: any = null
      
      switch (operation) {
        case 'determinant':
          if (rows === cols) {
            result = calculateDeterminant(matrix)
          } else {
            throw new Error('Matrix must be square for determinant')
          }
          break
        
        case 'transpose':
          result = transposeMatrix(matrix)
          break
        
        case 'multiply':
          if (showSecondMatrix) {
            if (cols === secondMatrix.length) {
              result = multiplyMatrices(matrix, secondMatrix)
            } else {
              throw new Error('Matrix dimensions incompatible for multiplication')
            }
          }
          break
        
        case 'add':
          if (showSecondMatrix) {
            if (rows === secondMatrix.length && cols === secondMatrix[0].length) {
              result = addMatrices(matrix, secondMatrix)
            } else {
              throw new Error('Matrices must have same dimensions for addition')
            }
          }
          break
        
        case 'power':
          if (rows === cols) {
            // For power, we'd need an exponent input
            result = 'Power operation requires exponent input'
          }
          break
        
        default:
          // For complex operations, use the AI agent
          if (apiKey) {
            const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/chat`, {
              messages: [{
                role: 'user',
                content: `Calculate the ${operation} of this matrix: ${JSON.stringify(matrix)}`
              }],
              api_key: apiKey
            })
            result = response.data.message
          } else {
            result = `Operation: ${operation} (requires API key for complex calculations)`
          }
      }
      
      setResult(result)
      onMatrixSubmit?.(matrix, operation)
      
    } catch (err: any) {
      setError(err.message || 'Error performing matrix operation')
    } finally {
      setIsLoading(false)
    }
  }

  // Basic matrix operations (for frontend calculation)
  const calculateDeterminant = (mat: number[][]): number => {
    if (mat.length === 1) return mat[0][0]
    if (mat.length === 2) return mat[0][0] * mat[1][1] - mat[0][1] * mat[1][0]
    
    // For 3x3 and above, use recursion
    let det = 0
    for (let i = 0; i < mat.length; i++) {
      const minor = mat.slice(1).map(row => row.filter((_, j) => j !== i))
      det += mat[0][i] * Math.pow(-1, i) * calculateDeterminant(minor)
    }
    return det
  }

  const transposeMatrix = (mat: number[][]): number[][] => {
    return mat[0].map((_, i) => mat.map(row => row[i]))
  }

  const multiplyMatrices = (a: number[][], b: number[][]): number[][] => {
    const result = Array(a.length).fill(0).map(() => Array(b[0].length).fill(0))
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b[0].length; j++) {
        for (let k = 0; k < a[0].length; k++) {
          result[i][j] += a[i][k] * b[k][j]
        }
      }
    }
    return result
  }

  const addMatrices = (a: number[][], b: number[][]): number[][] => {
    return a.map((row, i) => row.map((val, j) => val + b[i][j]))
  }

  // Render matrix cell
  const renderMatrixCell = (
    i: number, 
    j: number, 
    value: number, 
    onChange: (value: string) => void,
    isSecond: boolean = false
  ) => {
    return (
      <motion.input
        key={`${isSecond ? 'b' : 'a'}-${i}-${j}`}
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-16 h-12 text-center bg-black/50 border border-purple-500/30 
                   rounded-lg text-white focus:outline-none focus:border-purple-500
                   focus:ring-1 focus:ring-purple-500 transition-all
                   hover:border-purple-400 [appearance:textfield]
                   [&::-webkit-outer-spin-button]:appearance-none
                   [&::-webkit-inner-spin-button]:appearance-none"
        step="any"
        whileFocus={{ scale: 1.05 }}
        whileHover={{ scale: 1.02 }}
      />
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-black/40 backdrop-blur-xl rounded-2xl border border-purple-500/30 
                  overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="p-4 border-b border-purple-500/30 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Grid className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">Matrix Calculator</h3>
          <span className="nd-badge">ℝ^{rows}×{cols}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 transition-colors"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className={`p-4 ${isExpanded ? 'max-h-[800px]' : 'max-h-[600px]'} overflow-y-auto transition-all`}>
        {/* Dimension controls */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-400">Rows:</label>
            <input
              type="number"
              min="1"
              max="10"
              value={rows}
              onChange={(e) => setRows(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
              className="w-16 px-2 py-1 bg-black/50 border border-purple-500/30 rounded-lg text-white"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-400">Cols:</label>
            <input
              type="number"
              min="1"
              max="10"
              value={cols}
              onChange={(e) => setCols(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
              className="w-16 px-2 py-1 bg-black/50 border border-purple-500/30 rounded-lg text-white"
            />
          </div>

          <div className="flex items-center space-x-2 ml-auto">
            <button
              onClick={() => generateRandomMatrix(false)}
              className="px-3 py-1 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg 
                       text-sm text-purple-300 transition-colors flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Random</span>
            </button>
            
            <button
              onClick={() => copyMatrixToClipboard(matrix)}
              className="p-1 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg transition-colors"
              title="Copy matrix"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => pasteMatrixFromClipboard(false)}
              className="p-1 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg transition-colors"
              title="Paste matrix"
            >
              <Play className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Matrix input grid */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-300">Matrix A</span>
              <button
                onClick={() => setShowSecondMatrix(!showSecondMatrix)}
                className="text-xs px-2 py-1 bg-purple-600/20 hover:bg-purple-600/30 
                         rounded-lg transition-colors flex items-center space-x-1"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>{showSecondMatrix ? 'Hide B' : 'Show B'}</span>
              </button>
            </div>
            
            <div className="inline-block p-4 bg-black/30 rounded-xl border border-purple-500/20">
              {matrix.map((row, i) => (
                <div key={i} className="flex">
                  {row.map((val, j) => renderMatrixCell(
                    i, j, val, 
                    (v) => handleMatrixChange(i, j, v, false)
                  ))}
                </div>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {showSecondMatrix && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-purple-300">Matrix B</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => generateRandomMatrix(true)}
                      className="text-xs px-2 py-1 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg"
                    >
                      Random
                    </button>
                    <button
                      onClick={() => copyMatrixToClipboard(secondMatrix)}
                      className="p-1 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <div className="inline-block p-4 bg-black/30 rounded-xl border border-purple-500/20">
                  {secondMatrix.map((row, i) => (
                    <div key={i} className="flex">
                      {row.map((val, j) => renderMatrixCell(
                        i, j, val, 
                        (v) => handleMatrixChange(i, j, v, true),
                        true
                      ))}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Operation selector */}
        <div className="mt-6">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {[
              { op: 'determinant', icon: Sigma, label: 'det' },
              { op: 'transpose', icon: RotateCw, label: 'T' },
              { op: 'inverse', icon: Divide, label: '⁻¹' },
              { op: 'eigenvalues', icon: Sigma, label: 'λ' },
              { op: 'rank', icon: Grid, label: 'rank' },
              { op: 'rref', icon: Grid, label: 'rref' },
              { op: 'multiply', icon: ArrowRight, label: 'A×B' },
              { op: 'add', icon: Plus, label: 'A+B' },
            ].map(({ op, icon: Icon, label }) => (
              <button
                key={op}
                onClick={() => setOperation(op as MatrixOperation)}
                className={`p-2 rounded-lg border transition-all flex items-center justify-center space-x-1
                          ${operation === op 
                            ? 'bg-purple-600 border-purple-400 text-white' 
                            : 'bg-purple-600/20 border-purple-500/30 text-purple-300 hover:bg-purple-600/30'
                          }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Calculate button */}
        <div className="mt-4">
          <button
            onClick={performOperation}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 
                     text-white rounded-lg hover:from-purple-700 hover:to-blue-700
                     transition-all disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Calculating...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Calculate {operation}</span>
              </>
            )}
          </button>
        </div>

        {/* Error display */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Result display */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-purple-600/20 rounded-xl border border-purple-500/30"
          >
            <h4 className="text-sm font-semibold text-purple-300 mb-2">Result:</h4>
            
            {Array.isArray(result) ? (
              // Matrix result
              <div className="inline-block p-3 bg-black/30 rounded-lg">
                {result.map((row, i) => (
                  <div key={i} className="flex">
                    {row.map((val: number, j: number) => (
                      <div key={j} className="w-16 h-10 flex items-center justify-center text-white">
                        {val.toFixed(2)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : typeof result === 'number' ? (
              // Scalar result
              <div className="text-2xl font-bold text-white">{result.toFixed(4)}</div>
            ) : (
              // Text result
              <div className="text-white">{result}</div>
            )}
          </motion.div>
        )}

        {/* Matrix history */}
        {matrixHistory.length > 0 && (
          <div className="mt-4">
            <details className="bg-purple-600/10 rounded-lg p-2">
              <summary className="text-sm text-purple-300 cursor-pointer">
                History ({matrixHistory.length})
              </summary>
              <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                {matrixHistory.slice(-5).map((hist, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMatrix(hist)}
                    className="w-full text-left p-2 bg-black/30 rounded-lg hover:bg-purple-600/20 
                             transition-colors text-xs text-gray-300"
                  >
                    Matrix {matrixHistory.length - 5 + idx + 1}
                  </button>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>

      {/* n-Dimensional hint */}
      <div className="p-3 bg-purple-600/10 border-t border-purple-500/30">
        <p className="text-xs text-gray-400 flex items-center space-x-1">
          <Sparkles className="w-3 h-3 text-purple-400" />
          <span>
            This matrix represents a linear transformation from ℝ^{cols} → ℝ^{rows}
          </span>
        </p>
      </div>
    </motion.div>
  )
}