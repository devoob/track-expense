import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatInput } from './components/ChatInput';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { LoadingSpinner } from './components/LoadingSpinner';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AllTransactionsView } from './components/AllTransactionsView';
import { BudgetsView } from './components/BudgetsView';
import { Transaction, Insight, ChatMessage, Theme, Currency, Budget } from './types';
import { parseTransactionFromNaturalLanguage, getFinancialInsights } from './services/geminiService';
import { DashboardIcon, ListIcon, BudgetIcon } from './components/icons';
import { CURRENCIES } from './constants';

type View = 'dashboard' | 'transactions' | 'budgets';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [theme, setTheme] = useState<Theme>('light');
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);

  const chatHistoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(prefersDark ? 'dark' : 'light');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);
  
  const updateDashboard = useCallback(async (currentTransactions: Transaction[], currentBudgets: Budget[], currentCurrency: Currency) => {
    if (currentTransactions.length === 0) {
      setInsights([]);
      return;
    }
    
    try {
      const newInsights = await getFinancialInsights(currentTransactions, currentBudgets, currentCurrency);
      setInsights(newInsights);
    } catch (e) {
      console.error("Error fetching insights:", e);
    }
  }, []);

  const handleUserInput = async (inputText: string) => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = { role: 'user', text: inputText };
    setChatHistory(prev => [...prev, userMessage]);

    try {
      const newTransaction = await parseTransactionFromNaturalLanguage(inputText, currency);
      
      const updatedTransactions = [...transactions, newTransaction];
      setTransactions(updatedTransactions);
      
      const modelMessage: ChatMessage = { role: 'model', transaction: newTransaction };
      setChatHistory(prev => [...prev, modelMessage]);

      await updateDashboard(updatedTransactions, budgets, currency);

    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || "Sorry, I couldn't understand that. Please try rephrasing.";
      setError(errorMessage);
      const errorMessagePacket: ChatMessage = { role: 'model', text: errorMessage, isError: true };
      setChatHistory(prev => [...prev, errorMessagePacket]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleNewChat = () => {
    setTransactions([]);
    setInsights([]);
    setBudgets([]);
    setChatHistory([]);
    setError(null);
    setActiveView('dashboard');
  };

  const handleAddBudget = (budget: Budget) => {
    setBudgets(prevBudgets => {
        const existingIndex = prevBudgets.findIndex(b => b.category === budget.category);
        let newBudgets;
        if (existingIndex > -1) {
            newBudgets = [...prevBudgets];
            newBudgets[existingIndex] = budget;
        } else {
            newBudgets = [...prevBudgets, budget];
        }
        updateDashboard(transactions, newBudgets, currency);
        return newBudgets;
    });
  };

  const TabButton: React.FC<{
    viewName: View;
    label: string;
    icon: React.ReactNode;
  }> = ({ viewName, label, icon }) => (
    <button
      onClick={() => setActiveView(viewName)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeView === viewName
          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-100 dark:bg-gray-950">
      <Header 
        onNewChat={handleNewChat} 
        theme={theme}
        toggleTheme={toggleTheme}
        currency={currency}
        onCurrencyChange={setCurrency}
      />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-4 md:p-6 overflow-hidden">
        {/* Chat and Transaction Column */}
        <div className="flex flex-col bg-white dark:bg-gray-900 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-800">
          <div ref={chatHistoryRef} className="flex-1 p-6 overflow-y-auto space-y-4">
            {chatHistory.length === 0 ? (
              <WelcomeScreen onExampleClick={handleUserInput} />
            ) : (
              <TransactionList messages={chatHistory} currency={currency} />
            )}
            {isLoading && (
              <div className="flex justify-center items-center p-4">
                <LoadingSpinner />
              </div>
            )}
          </div>
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/80">
            <ChatInput onSendMessage={handleUserInput} disabled={isLoading} />
          </div>
        </div>

        {/* Dashboard/Transactions/Budgets Column */}
        <div className="flex flex-col bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="p-2 border-b border-gray-200 dark:border-gray-800 flex items-center space-x-2 bg-gray-50 dark:bg-gray-900/80">
            <TabButton viewName="dashboard" label="Dashboard" icon={<DashboardIcon className="w-5 h-5"/>} />
            <TabButton viewName="transactions" label="Transactions" icon={<ListIcon className="w-5 h-5"/>} />
            <TabButton viewName="budgets" label="Budgets" icon={<BudgetIcon className="w-5 h-5"/>} />
          </div>
          <div className="flex-1 overflow-y-auto">
            {activeView === 'dashboard' && <Dashboard transactions={transactions} insights={insights} currency={currency} budgets={budgets} />}
            {activeView === 'transactions' && <AllTransactionsView transactions={transactions} currency={currency} />}
            {activeView === 'budgets' && <BudgetsView budgets={budgets} onAddBudget={handleAddBudget} transactions={transactions} currency={currency} />}
          </div>
        </div>
      </main>
    </div>
  );
}