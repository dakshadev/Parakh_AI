import React from 'react';

/**
 * Highlight component renders a sentence with a background color based on confidence.
 * Props:
 *   text: string – the sentence text
 *   confidence: number (0‑1) – confidence score
 *   keywords: array – passed to Tooltip
 */
export default function Highlight({ text, confidence, keywords }) {
  // Map confidence to hue: 0 => red (0), 1 => green (120)
  const hue = Math.round(confidence * 120);
  const bgColor = `hsl(${hue}, 70%, 85%)`;
  const borderColor = `hsl(${hue}, 70%, 70%)`;

  return (
    <div className="p-3 rounded" style={{ backgroundColor: bgColor, border: `1px solid ${borderColor}` }}>
      <p className="text-sm font-medium">{text}</p>
      {keywords && keywords.length > 0 && (
        // Lazy‑load Tooltip to avoid circular imports
        <Tooltip keywords={keywords} />
      )}
    </div>
  );
}

// Import Tooltip lazily to keep the file self‑contained
const Tooltip = React.lazy(() => import('./Tooltip'));
