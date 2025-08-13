import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Transaction, Insight, InsightCategory, SpendingCategory, Currency, Budget } from '../types';
import { CATEGORY_DETAILS } from '../constants';
import { InfoIcon, LightbulbIcon, CheckCircleIcon, AlertTriangleIcon, BudgetIcon } from './icons';

const InsightCard: React.FC<{ insight: Insight }> = ({ insight }) => {
    const details = {
        [InsightCategory.POSITIVE]: {
            icon: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
            bgColor: 'bg-green-50 dark:bg-green-900/30',
            borderColor: 'border-green-200 dark:border-green-500/30',
        },
        [InsightCategory.WARNING]: {
            icon: <AlertTriangleIcon className="h-6 w-6 text-yellow-500" />,
            bgColor: 'bg-yellow-50 dark:bg-yellow-900/30',
            borderColor: 'border-yellow-200 dark:border-yellow-500/30',
        },
        [InsightCategory.INFO]: {
            icon: <LightbulbIcon className="h-6 w-6 text-blue-500" />,
            bgColor: 'bg-blue-50 dark:bg-blue-900/30',
            borderColor: 'border-blue-200 dark:border-blue-500/30',
        },
    }[insight.category] || {
        icon: <InfoIcon className="h-6 w-6 text-gray-500" />,
        bgColor: 'bg-gray-50 dark:bg-gray-800',
        borderColor: 'border-gray-200 dark:border-gray-700',
    };

    return (
        <div className={`p-4 rounded-lg border ${details.bgColor} ${details.borderColor}`}>
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0">{details.icon}</div>
                <div>
                    <h4 className="text-md font-semibold text-gray-800 dark:text-gray-200">{insight.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{insight.value}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 font-medium mt-2">{insight.suggestion}</p>
                </div>
            </div>
        </div>
    );
};

const BudgetStatusCard: React.FC<{ budget: Budget, spent: number, currency: Currency }> = ({ budget, spent, currency }) => {
    const { icon, color } = CATEGORY_DETAILS[budget.category];
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const remaining = budget.amount - spent;
    
    let progressBarColor = 'bg-green-500';
    if (percentage > 75) progressBarColor = 'bg-yellow-500';
    if (percentage >= 100) progressBarColor = 'bg-red-500';

    return (
        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
                <span className={`flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-lg ${color}`}>{icon}</span>
                <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{budget.category}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Spent: {currency.symbol}{spent.toFixed(2)} of {currency.symbol}{budget.amount.toFixed(2)}
                    </p>
                </div>
            </div>
            <div className="mt-3">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className={`${progressBarColor} h-2.5 rounded-full`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                </div>
                <p className={`text-xs mt-1 text-right ${remaining < 0 ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                    {remaining >= 0 ? `${currency.symbol}${remaining.toFixed(2)} left` : `${currency.symbol}${Math.abs(remaining).toFixed(2)} over`}
                </p>
            </div>
        </div>
    );
};


export const Dashboard: React.FC<{ transactions: Transaction[]; insights: Insight[]; currency: Currency; budgets: Budget[] }> = ({ transactions, insights, currency, budgets }) => {
  const { expenses, totalExpenses, totalIncome, netFlow, spendingByCategory } = useMemo(() => {
    let totalExpenses = 0;
    let totalIncome = 0;
    const expenses: Transaction[] = [];
    const categoryMap = new Map<SpendingCategory, number>();

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        expenses.push(t);
        categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
      }
    });
    
    const spendingByCategory = Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    
    return { expenses, totalExpenses, totalIncome, netFlow: totalIncome - totalExpenses, spendingByCategory };
  }, [transactions]);
  
  const formatCurrency = (value: number) => `${currency.symbol}${value.toFixed(2)}`;

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <InfoIcon className="w-16 h-16 text-gray-300 dark:text-gray-700" />
        <h3 className="mt-4 text-xl font-semibold text-gray-700 dark:text-gray-300">Your Dashboard Awaits</h3>
        <p className="mt-2 text-md text-gray-500 dark:text-gray-400">
          Start by adding a transaction, and your financial dashboard will come to life here with charts and AI-powered insights.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Financial Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2 text-center">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-lg">
                <p className="text-sm text-emerald-700 dark:text-emerald-300">Total Income</p>
                <p className="font-bold text-emerald-800 dark:text-emerald-200 text-xl">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg">
                <p className="text-sm text-red-700 dark:text-red-300">Total Expenses</p>
                <p className="font-bold text-red-800 dark:text-red-200 text-xl">{formatCurrency(totalExpenses)}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                <p className="text-sm text-blue-700 dark:text-blue-300">Net Flow</p>
                <p className={`font-bold text-xl ${netFlow >= 0 ? 'text-blue-800 dark:text-blue-200' : 'text-red-800 dark:text-red-200'}`}>
                  {netFlow >= 0 ? `+` : `-`}{currency.symbol}{Math.abs(netFlow).toFixed(2)}
                </p>
            </div>
        </div>
      </div>
      
      {budgets.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Budget Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {budgets.map(budget => {
                    const spent = spendingByCategory.find(s => s.name === budget.category)?.value || 0;
                    return <BudgetStatusCard key={budget.id} budget={budget} spent={spent} currency={currency} />;
                })}
            </div>
          </div>
      )}

      <div className="h-72 w-full">
        <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-2">Expense Breakdown</h4>
        {expenses.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={spendingByCategory} layout="vertical" margin={{ top: 5, right: 30, left: 50, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} horizontal={false} />
              <XAxis type="number" stroke="#9ca3af" tick={{fill: '#9ca3af'}} />
              <YAxis type="category" dataKey="name" stroke="#9ca3af" width={100} tick={{fontSize: 12, fill: '#9ca3af'}}/>
              <Tooltip
                  contentStyle={{ backgroundColor: 'rgb(31 41 55)', border: '1px solid #374151', borderRadius: '0.5rem', color: '#f3f4f6' }}
                  formatter={(value: number) => `${currency.symbol}${value.toFixed(2)}`}
              />
              <Bar dataKey="value" fill="#ef4444" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-gray-500 dark:text-gray-400">No expenses recorded yet.</p>
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mt-8">AI-Powered Insights</h3>
        {insights.length > 0 ? (
          <div className="mt-4 space-y-4">
            {insights.map((insight, index) => (
              <InsightCard key={index} insight={insight} />
            ))}
          </div>
        ) : (
          <div className="mt-4 text-center text-gray-500 dark:text-gray-400 p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
            <p>Analyzing your spending... Insights will appear shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
};
