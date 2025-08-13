import React, { useState, useMemo } from 'react';
import { Budget, Currency, SpendingCategory, Transaction } from '../types';
import { CATEGORIES, CATEGORY_DETAILS } from '../constants';
import { BudgetIcon, InfoIcon, PlusIcon } from './icons';

interface BudgetsViewProps {
  budgets: Budget[];
  onAddBudget: (budget: Budget) => void;
  transactions: Transaction[];
  currency: Currency;
}

const BudgetCard: React.FC<{ budget: Budget, spent: number, currency: Currency }> = ({ budget, spent, currency }) => {
    const { icon, color } = CATEGORY_DETAILS[budget.category];
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const remaining = budget.amount - spent;
    
    let progressBarColor = 'bg-green-500';
    if (percentage > 75) progressBarColor = 'bg-yellow-500';
    if (percentage >= 100) progressBarColor = 'bg-red-500';

    return (
        <div className="p-4 rounded-lg bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-4">
                <span className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-lg ${color}`}>{icon}</span>
                <div>
                    <p className="font-bold text-gray-800 dark:text-gray-200">{budget.category}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">{currency.symbol}{spent.toFixed(2)}</span> spent of {currency.symbol}{budget.amount.toFixed(2)}
                    </p>
                </div>
            </div>
            <div className="mt-4">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className={`${progressBarColor} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                </div>
                <p className={`text-sm mt-2 text-right font-medium ${remaining < 0 ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                    {remaining >= 0 ? `${currency.symbol}${remaining.toFixed(2)} remaining` : `${currency.symbol}${Math.abs(remaining).toFixed(2)} over budget`}
                </p>
            </div>
        </div>
    );
};

const CreateBudgetForm: React.FC<{ onAddBudget: (budget: Budget) => void; existingBudgets: Budget[]; }> = ({ onAddBudget, existingBudgets }) => {
  const [category, setCategory] = useState<SpendingCategory | ''>('');
  const [amount, setAmount] = useState<string>('');

  const availableCategories = useMemo(() => {
    const budgetedCategories = new Set(existingBudgets.map(b => b.category));
    return CATEGORIES.filter(c => c !== SpendingCategory.INCOME && c !== SpendingCategory.SAVINGS && !budgetedCategories.has(c));
  }, [existingBudgets]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (category && numericAmount > 0) {
      onAddBudget({
        id: `budget_${category}_${Date.now()}`,
        category,
        amount: numericAmount,
      });
      setCategory('');
      setAmount('');
    }
  };

  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
        <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">Set a New Budget</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SpendingCategory)}
                className="col-span-1 md:col-span-1 block w-full px-3 py-2 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                <option value="" disabled>Select Category</option>
                {availableCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Budget Amount"
                min="0.01"
                step="0.01"
                className="col-span-1 md:col-span-1 block w-full px-3 py-2 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
                type="submit"
                disabled={!category || !amount}
                className="col-span-1 md:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
            >
                <PlusIcon className="w-4 h-4" />
                Add Budget
            </button>
        </form>
    </div>
  );
};

export const BudgetsView: React.FC<BudgetsViewProps> = ({ budgets, onAddBudget, transactions, currency }) => {
  const spendingByCategory = useMemo(() => {
    const categoryMap = new Map<SpendingCategory, number>();
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
    });
    return categoryMap;
  }, [transactions]);

  return (
    <div className="p-6 space-y-6">
      <CreateBudgetForm onAddBudget={onAddBudget} existingBudgets={budgets} />

      <div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Your Budgets</h3>
        {budgets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map(budget => {
              const spent = spendingByCategory.get(budget.category) || 0;
              return <BudgetCard key={budget.id} budget={budget} spent={spent} currency={currency} />;
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-50 dark:bg-gray-800/30 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700">
            <BudgetIcon className="w-16 h-16 text-gray-300 dark:text-gray-700" />
            <h3 className="mt-4 text-xl font-semibold text-gray-700 dark:text-gray-300">Plan Your Spending</h3>
            <p className="mt-2 text-md text-gray-500 dark:text-gray-400">
              Create budgets for different spending categories to take control of your finances.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};