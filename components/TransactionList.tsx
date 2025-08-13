import React from 'react';
import { ChatMessage, Transaction, SpendingCategory, Currency } from '../types';
import { UserIcon, BotIcon, AlertTriangleIcon, RefreshCwIcon } from './icons';
import { CATEGORY_DETAILS } from '../constants';

const TransactionCard: React.FC<{ transaction: Transaction, currency: Currency }> = ({ transaction, currency }) => {
  const { icon, color } = CATEGORY_DETAILS[transaction.category] || CATEGORY_DETAILS[SpendingCategory.OTHER];
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-gray-100';
  const amountPrefix = isIncome ? '+' : '';

  return (
    <div className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm max-w-md">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-semibold text-gray-800 dark:text-gray-100">{transaction.description}</p>
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">{transaction.date}</p>
            {transaction.isRecurring && (
              <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400" title="Recurring transaction">
                <RefreshCwIcon className="h-3 w-3" />
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className={`text-xl font-bold ${amountColor}`}>{amountPrefix}{currency.symbol}{transaction.amount.toFixed(2)}</p>
          <div className={`mt-1 inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
            {icon}
            {transaction.category}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TransactionList: React.FC<{ messages: ChatMessage[], currency: Currency }> = ({ messages, currency }) => {
  return (
    <div className="space-y-6">
      {messages.map((msg, index) => (
        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          {msg.role === 'model' && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <BotIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </div>
          )}

          <div className={`max-w-md rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white p-3' : ''}`}>
            {msg.text && (
                msg.isError ? (
                  <div className="flex items-center gap-2 text-red-700 bg-red-100 dark:bg-red-900/40 dark:text-red-300 p-3 rounded-lg">
                    <AlertTriangleIcon className="w-5 h-5 text-red-500" />
                    <p>{msg.text}</p>
                  </div>
                ) : (
                  <p className="dark:text-gray-200">{msg.text}</p>
                )
            )}
            {msg.transaction && <TransactionCard transaction={msg.transaction} currency={currency} />}
          </div>

          {msg.role === 'user' && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 dark:bg-gray-600 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-white" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};