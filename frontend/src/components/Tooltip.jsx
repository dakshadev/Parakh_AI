import React from 'react';

/**
 * Tooltip component that shows a list of keywords with their scores.
 * It is displayed beneath each highlighted sentence.
 */
export default function Tooltip({ keywords }) {
  return (
    <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
      <strong>Keywords:</strong>
      <ul className="list-disc list-inside">
        {keywords.map((kw, i) => (
          <li key={i}>
            {kw.word}{' '}
            <span className="opacity-75">({kw.score.toFixed(2)})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
