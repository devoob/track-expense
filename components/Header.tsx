import React from 'react';
import { APP_TITLE, CURRENCIES } from '../constants';
import { LogoIcon, PlusIcon, SunIcon, MoonIcon } from './icons';
import { Theme, Currency } from '../types';

interface HeaderProps {
    onNewChat: () => void;
    theme: Theme;
    toggleTheme: () => void;
    currency: Currency;
    onCurrencyChange: (currency: Currency) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewChat, theme, toggleTheme, currency, onCurrencyChange }) => {

  const handleCurrencySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCurrency = CURRENCIES.find(c => c.code === e.target.value);
    if (selectedCurrency) {
      onCurrencyChange(selectedCurrency);
    }
  };

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="flex items-center space-x-3">
        <LogoIcon className="h-8 w-8 text-blue-600" />
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{APP_TITLE}</h1>
      </div>
      <div className="flex items-center space-x-4">
        <div>
          <select
            value={currency.code}
            onChange={handleCurrencySelect}
            className="block w-full pl-3 pr-8 py-2 text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md"
            aria-label="Select currency"
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
            ))}
          </select>
        </div>
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center h-9 w-9 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <MoonIcon className="h-5 w-5" /> : <SunIcon className="h-5 w-5" />}
        </button>
        <button
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          New Chat
        </button>
      </div>
    </header>
  );
};