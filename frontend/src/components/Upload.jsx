import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

/**
 * Upload component using react-dropzone.
 * Sends dropped files to the backend API and returns the parsed result.
 * Props:
 *   onResult: (result) => void – callback with the API response.
 *   onUploadStart: () => void – callback when upload starts.
 */
export default function Upload({ onResult, onUploadStart }) {
  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (onUploadStart) onUploadStart();
      const formData = new FormData();
      acceptedFiles.forEach((file) => formData.append('file', file)); // Standard single file upload field 'file'
      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Upload failed');
        }
        const data = await response.json();
        // data should be { sentences: [{ text, confidence, keywords: [{ word, score }] }] }
        onResult(data);
      } catch (err) {
        console.error(err);
        onResult({ sentences: [], error: err.message });
      }
    },
    [onResult, onUploadStart]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false });

  return (
    <div
      {...getRootProps()}
      className={`border-4 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300 transform hover:scale-[1.01] ${
        isDragActive 
          ? 'border-blue-500 bg-blue-500/10 scale-105' 
          : 'border-gray-200 dark:border-gray-800 hover:border-blue-400 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 shadow-sm'
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="bg-blue-600/10 p-6 rounded-full text-blue-600 mb-2 group">
          <svg className="w-12 h-12 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
        </div>
        <div>
          {isDragActive ? (
            <p className="text-xl text-blue-600 font-bold font-sans">Drop the file here…</p>
          ) : (
            <div className="space-y-1">
              <p className="text-xl font-bold font-sans text-gray-800 dark:text-gray-100">Drag &amp; drop a file here</p>
              <p className="text-sm font-medium text-gray-400 dark:text-gray-500">or click to browse your files</p>
            </div>
          )}
        </div>
        <div className="pt-4 flex items-center space-x-2 text-xs font-semibold text-gray-400 dark:text-gray-600">
           <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">PDF</span>
           <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">DOCX</span>
           <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">TXT</span>
        </div>
      </div>
    </div>
  );
}
