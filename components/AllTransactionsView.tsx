import React, { useState, useMemo } from 'react';
import { Transaction, SpendingCategory, Currency } from '../types';
import { CATEGORY_DETAILS } from '../constants';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

const Calendar: React.FC<{
  transactions: Transaction[];
  currentDate: Date;
  onDateClick: (date: Date | null) => void;
  onMonthChange: (newDate: Date) => void;
  selectedDate: Date | null;
}> = ({ transactions, currentDate, onDateClick, onMonthChange, selectedDate }) => {
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const transactionsByDay = useMemo(() => {
    const map = new Map<string, { income: boolean, expense: boolean }>();
    transactions.forEach(t => {
      const day = t.date;
      const existing = map.get(day) || { income: false, expense: false };
      if (t.type === 'income') existing.income = true;
      else existing.expense = true;
      map.set(day, existing);
    });
    return map;
  }, [transactions]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="p-2"></div>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateString = date.toISOString().split('T')[0];
    const dayTransactions = transactionsByDay.get(dateString);
    const isSelected = selectedDate?.toISOString().split('T')[0] === dateString;

    calendarDays.push(
      <div
        key={day}
        className={`p-2 text-center cursor-pointer rounded-lg transition-colors ${isSelected ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
        onClick={() => onDateClick(date)}
      >
        <span className="text-sm">{day}</span>
        <div className="flex justify-center items-center h-2 mt-1 space-x-1">
          {dayTransactions?.expense && <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>}
          {dayTransactions?.income && <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>}
        </div>
      </div>
    );
  }
  
  const handlePrevMonth = () => onMonthChange(new Date(year, month - 1, 1));
  const handleNextMonth = () => onMonthChange(new Date(year, month + 1, 1));

  return (
    <div className="bg-white dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <button onClick={handlePrevMonth} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><ChevronLeftIcon className="w-6 h-6" /></button>
        <h3 className="text-lg font-semibold">{monthNames[month]} {year}</h3>
        <button onClick={handleNextMonth} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><ChevronRightIcon className="w-6 h-6" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs text-gray-500 dark:text-gray-400 font-semibold mb-2">
        {daysOfWeek.map(day => <div key={day} className="text-center">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {calendarDays}
      </div>
    </div>
  );
};

const TransactionRow: React.FC<{ transaction: Transaction, currency: Currency }> = ({ transaction, currency }) => {
  const { icon, color } = CATEGORY_DETAILS[transaction.category] || CATEGORY_DETAILS[SpendingCategory.OTHER];
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400';
  const amountPrefix = isIncome ? '+' : '-';

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 last:border-b-0">
      <div className="col-span-2 md:col-span-2 flex items-center gap-3">
        <span className={`flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-lg ${color}`}>
            {icon}
        </span>
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-200">{transaction.description}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 md:hidden">{transaction.date}</p>
        </div>
      </div>
      <p className="hidden md:block text-sm text-gray-600 dark:text-gray-400">{transaction.date}</p>
      <p className={`text-right font-semibold ${amountColor}`}>
        {amountPrefix}{currency.symbol}{transaction.amount.toFixed(2)}
      </p>
    </div>
  );
};

export const AllTransactionsView: React.FC<{ transactions: Transaction[], currency: Currency }> = ({ transactions, currency }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (!selectedDate) return sortedTransactions;
    const dateString = selectedDate.toISOString().split('T')[0];
    return sortedTransactions.filter(t => t.date === dateString);
  }, [selectedDate, sortedTransactions]);

  const handleDateClick = (date: Date | null) => {
    if (selectedDate && date && selectedDate.getTime() === date.getTime()) {
      setSelectedDate(null); // Deselect if clicking the same date
    } else {
      setSelectedDate(date);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Calendar 
        transactions={transactions} 
        currentDate={currentDate} 
        onDateClick={handleDateClick}
        onMonthChange={setCurrentDate}
        selectedDate={selectedDate}
      />
      
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                {selectedDate ? `Transactions for ${selectedDate.toISOString().split('T')[0]}` : 'All Transactions'}
            </h3>
            {selectedDate && (
                <button onClick={() => setSelectedDate(null)} className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                    Show All
                </button>
            )}
        </div>
        <div>
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map(t => <TransactionRow key={t.id} transaction={t} currency={currency} />)
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 p-8">No transactions found for this period.</p>
          )}
        </div>
      </div>
    </div>
  );
};