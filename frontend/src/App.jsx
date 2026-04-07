import { useState } from 'react'
import axios from 'axios'
import { UploadCloud, File as FileIcon, Download, Loader2, AlertCircle } from 'lucide-react'

// Backend URL
const API_URL = 'http://localhost:8000'

function App() {
  const [file, setFile] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [downloading, setDownloading] = useState(false)

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setResults(res.data)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || err.message || 'An error occurred during upload.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = async () => {
    if (!results) return

    setDownloading(true)
    try {
      const res = await axios.post(
        `${API_URL}/generate-report`,
        { results },
        { responseType: 'blob' }
      )
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'Parakh_Report.pdf')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error(err)
      alert("Failed to download report")
    } finally {
      setDownloading(false)
    }
  }

  const calcScore = () => {
    if (!results || results.length === 0) return 0
    const aiSentences = results.filter(r => r.label === 'AI').length
    return Math.round((aiSentences / results.length) * 100)
  }

  const score = calcScore()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold text-indigo-600 tracking-tight">Parakh</h1>
          <p className="text-slate-500 text-lg">AI vs Human Text Classification Engine</p>
        </header>

        {/* Upload Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-4">
          <div className="w-full h-40 border-2 border-dashed border-indigo-200 rounded-xl flex flex-col items-center justify-center bg-indigo-50/50 hover:bg-indigo-50 transition-colors relative cursor-pointer">
            <input 
              type="file" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileChange}
              accept=".txt,.pdf,.docx"
            />
            <UploadCloud className="w-10 h-10 text-indigo-400 mb-2" />
            <p className="text-sm font-medium text-slate-600">
              {file ? file.name : "Drag and drop or click to upload PDF, DOCX, TXT"}
            </p>
          </div>
          
          <button 
            onClick={handleUpload}
            disabled={!file || loading}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed w-full justify-center shadow-sm"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <FileIcon className="w-5 h-5" />}
            {loading ? 'Analyzing...' : 'Analyze Document'}
          </button>

          {error && (
            <div className="flex items-center gap-2 text-rose-600 text-sm bg-rose-50 p-3 rounded-lg w-full">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
        </div>

        {/* Results Section */}
        {results && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Score Bar */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <h2 className="text-xl font-bold tracking-tight">Overall Analysis</h2>
                <span className="text-2xl font-black text-indigo-600">{score}% AI</span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden flex">
                <div 
                  className="bg-rose-500 h-full transition-all duration-1000"
                  style={{ width: `${score}%` }}
                />
                <div 
                  className="bg-emerald-500 h-full transition-all duration-1000"
                  style={{ width: `${100 - score}%` }}
                />
              </div>
              <p className="text-sm text-slate-500 font-medium pt-1">
                {score > 50 ? "This document shows significant AI involvement." : "This document appears to be mostly Human-written."}
              </p>
            </div>

            {/* Sentence Breakdown */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg">Sentence Breakdown</h3>
                <button 
                  onClick={handleDownloadReport}
                  disabled={downloading}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 transition disabled:opacity-50"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Download className="w-4 h-4" />}
                  Download PDF Report
                </button>
              </div>

              <div className="space-y-3">
                {results.map((res, idx) => {
                  const isAI = res.label === 'AI'
                  // Opacity mapped roughly 50-100% to 0.1-0.4 for background
                  const alpha = isAI ? (res.confidence / 100) * 0.4 : (res.confidence / 100) * 0.4
                  const bgColor = isAI ? `rgba(244, 63, 94, ${alpha})` : `rgba(16, 185, 129, ${alpha})`
                  const borderColor = isAI ? 'border-rose-200' : 'border-emerald-200'
                  const textColor = isAI ? 'text-rose-900' : 'text-emerald-900'
                  const badgeColor = isAI ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'

                  return (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-xl border ${borderColor} flex flex-col gap-3 group transition-all hover:shadow-md`}
                      style={{ backgroundColor: bgColor }}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <p className={`text-[15px] leading-relaxed ${textColor} flex-1`}>
                          {res.sentence}
                        </p>
                        <div className={`text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${badgeColor} opacity-70 group-hover:opacity-100 transition-opacity`}>
                          {res.confidence}% {res.label}
                        </div>
                      </div>
                      
                      {isAI && res.keywords && res.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {res.keywords.map((kw, i) => (
                            <span key={i} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-rose-200/50 text-rose-700 rounded-md">
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

export default App
