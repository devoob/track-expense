import React from 'react';
import { SpendingCategory, Currency } from './types';
import { FoodIcon, TransportationIcon, HousingIcon, UtilitiesIcon, EntertainmentIcon, HealthcareIcon, PersonalCareIcon, ShoppingIcon, SavingsIcon, DebtIcon, OtherIcon, IncomeIcon, BudgetIcon } from './components/icons';


export const APP_TITLE = "Financier AI";

export const CATEGORIES: SpendingCategory[] = Object.values(SpendingCategory);

export const EXAMPLE_PROMPTS = [
  "Paid $12.50 for lunch at Sweetgreen today",
  "Received my $2500 salary",
  "Monthly Netflix subscription for $15.99",
  "Gas for the car, $45.30 at Shell",
  "Monthly rent payment of $1500",
  "Bought groceries for $89.45 from Trader Joe's yesterday",
];

export const CURRENCIES: Currency[] = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
];

export const CATEGORY_DETAILS: { [key in SpendingCategory]: { icon: React.ReactNode; color: string } } = {
  [SpendingCategory.FOOD]: { icon: <FoodIcon className="h-5 w-5" />, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' },
  [SpendingCategory.TRANSPORTATION]: { icon: <TransportationIcon className="h-5 w-5" />, color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300' },
  [SpendingCategory.HOUSING]: { icon: <HousingIcon className="h-5 w-5" />, color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300' },
  [SpendingCategory.UTILITIES]: { icon: <UtilitiesIcon className="h-5 w-5" />, color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' },
  [SpendingCategory.ENTERTAINMENT]: { icon: <EntertainmentIcon className="h-5 w-5" />, color: 'bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-300' },
  [SpendingCategory.HEALTHCARE]: { icon: <HealthcareIcon className="h-5 w-5" />, color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' },
  [SpendingCategory.PERSONAL_CARE]: { icon: <PersonalCareIcon className="h-5 w-5" />, color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300' },
  [SpendingCategory.SHOPPING]: { icon: <ShoppingIcon className="h-5 w-5" />, color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' },
  [SpendingCategory.SAVINGS]: { icon: <SavingsIcon className="h-5 w-5" />, color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300' },
  [SpendingCategory.DEBT]: { icon: <DebtIcon className="h-5 w-5" />, color: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300' },
  [SpendingCategory.INCOME]: { icon: <IncomeIcon className="h-5 w-5" />, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' },
  [SpendingCategory.OTHER]: { icon: <OtherIcon className="h-5 w-5" />, color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
};