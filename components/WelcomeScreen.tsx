import React from 'react';
import { EXAMPLE_PROMPTS } from '../constants';
import { LightbulbIcon } from './icons';

interface WelcomeScreenProps {
  onExampleClick: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onExampleClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="max-w-lg">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Welcome to Financier AI</h2>
        <p className="mt-2 text-md text-gray-600 dark:text-gray-400">
          Your personal finance assistant. Simply type your expenses in plain English, and I'll handle the tracking and analysis for you.
        </p>
        
        <div className="mt-8 text-left w-full">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 flex items-center justify-center gap-2">
            <LightbulbIcon className="w-5 h-5 text-yellow-400" />
            Try an example
          </h3>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {EXAMPLE_PROMPTS.slice(0, 4).map((prompt) => (
              <button
                key={prompt}
                onClick={() => onExampleClick(prompt)}
                className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-sm text-left transition-colors"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};