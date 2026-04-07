import React, { useState, Suspense } from 'react';
import Upload from './components/Upload';
import Highlight from './components/Highlight';

/**
 * Main application component for Parakh AI.
 * Handles file uploads, receives analysis results, and displays highlighted sentences with AI analysis.
 */
function App() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleResult = (data) => {
    setAnalysis(data);
    setLoading(false);
  };

  const handleStartUpload = () => {
    setLoading(true);
    setAnalysis(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] text-[#1e293b] dark:text-[#f1f5f9] p-4 md:p-12 font-sans transition-colors">
      <header className="max-w-4xl mx-auto text-center mb-12">
        <h1 className="text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Parakh AI Analyzer
        </h1>
        <p className="text-lg text-[#64748b] dark:text-[#94a3b8] max-w-2xl mx-auto">
          Upload your documents to detect AI-generated content and understand linguistic patterns.
        </p>
      </header>

      <main className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-xl shadow-blue-500/5 p-8 mb-8 border border-gray-100 dark:border-gray-800">
          <Upload onResult={handleResult} onUploadStart={handleStartUpload} />
          
          {loading && (
            <div className="mt-8 flex justify-center items-center space-x-3">
              <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-gray-500 font-medium">Analyzing your document...</span>
            </div>
          )}
        </div>

        {analysis && analysis.sentences && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div className="flex items-center justify-between mb-2 px-2">
              <h2 className="text-2xl font-bold">Analysis Results</h2>
              <div className="flex items-center space-x-4 text-sm font-semibold">
                <span className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-[#ef4444] mr-2"></span> AI Likely
                </span>
                <span className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-[#22c55e] mr-2"></span> Human Likely
                </span>
              </div>
            </div>

            <div className="grid gap-4">
              {analysis.sentences.map((s, idx) => (
                <Suspense fallback={<div className="h-20 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>} key={idx}>
                  <Highlight text={s.text} confidence={s.confidence} keywords={s.keywords} />
                </Suspense>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-16 text-center text-sm text-[#94a3b8]">
        <p>© {new Date().getFullYear()} Parakh AI. Built with precision.</p>
      </footer>
    </div>
  );
}

export default App;
