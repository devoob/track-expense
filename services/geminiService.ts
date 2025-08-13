import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Transaction, SpendingCategory, Insight, InsightCategory, Currency, Budget } from '../types';
import { CATEGORIES } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function parseTransactionFromNaturalLanguage(text: string, currency: Currency): Promise<Transaction> {
  const model = "gemini-2.5-flash";
  const today = new Date().toISOString().split('T')[0];

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: model,
    contents: { 
      parts: [{ 
        text: `You are an expert financial assistant. Parse the following user input to extract transaction details.
        The currency is ${currency.name} (${currency.code}).
        User Input: "${text}"
        
        Determine if the transaction is an 'income' or an 'expense'.
        - If it's income (e.g., salary, payment received), set the 'type' to 'income' and the 'category' to 'Income'.
        - Otherwise, it's an expense. Set 'type' to 'expense' and classify it into an appropriate category.

        Also, determine if the transaction is recurring. Phrases like "monthly", "subscription", "weekly", "annual" suggest a recurring transaction.
        
        If no date is specified, use today's date: ${today}.
        If the expense category is not clear, use "Other".
        Ensure the amount is always a positive number.`
      }]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: {
            type: Type.STRING,
            description: "A brief, clean summary of the transaction (e.g., 'Lunch at Sweetgreen', 'Monthly Salary').",
          },
          amount: {
            type: Type.NUMBER,
            description: "The numerical value of the transaction, always positive.",
          },
          category: {
            type: Type.STRING,
            description: `The category of the transaction. For income, use 'Income'. For expenses, use one of: ${CATEGORIES.filter(c => c !== 'Income').join(', ')}`,
            enum: CATEGORIES,
          },
          date: {
            type: Type.STRING,
            description: "The date of the transaction in YYYY-MM-DD format.",
          },
          type: {
            type: Type.STRING,
            description: "The type of transaction.",
            enum: ['expense', 'income'],
          },
          isRecurring: {
            type: Type.BOOLEAN,
            description: "Set to true if the transaction appears to be recurring (e.g., monthly, weekly).",
          }
        },
        required: ["description", "amount", "category", "date", "type"],
      },
    }
  });

  const jsonResponse = JSON.parse(response.text);

  if (!jsonResponse.description || !jsonResponse.amount || !jsonResponse.category || !jsonResponse.date || !jsonResponse.type) {
    throw new Error("Invalid response format from API.");
  }
  
  return {
    ...jsonResponse,
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  } as Transaction;
}


export async function getFinancialInsights(transactions: Transaction[], budgets: Budget[], currency: Currency): Promise<Insight[]> {
  const model = "gemini-2.5-flash";

  if (transactions.length === 0) {
    return [];
  }
  
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [{
        text: `You are an expert financial advisor. Based on the following list of recent transactions and user-defined budgets, analyze the user's financial health. The currency is ${currency.name} (${currency.code}). The user is likely a young adult or international student who wants to improve their financial wellness.
        
        Transactions (JSON): ${JSON.stringify(transactions)}
        Budgets (JSON): ${JSON.stringify(budgets)}
        
        Key areas to analyze:
        1. Income vs. Expenses: Calculate the net cash flow. Include the currency symbol (${currency.symbol}).
        2. Spending Habits: Identify top spending categories from expenses.
        3. Budget Adherence: Compare spending in each category against the user's budget. Provide specific feedback on whether they are on track, overspending, or have room to spend.
        4. Actionable Advice: Provide non-judgmental feedback and practical, encouraging advice. Highlight positive trends and areas for improvement. All monetary values in suggestions must use the currency symbol (${currency.symbol}).`
      }]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "The name of the metric (e.g., 'Net Cash Flow', 'Budget Check: Food', 'Entertainment Spending').",
            },
            value: {
              type: Type.STRING,
              description: `A summary of the finding, including currency symbol (e.g., '+${currency.symbol}500 this month', 'Food: ${currency.symbol}250 / ${currency.symbol}400').`,
            },
            suggestion: {
              type: Type.STRING,
              description: `A concise, encouraging, and actionable suggestion for improvement. Use the currency symbol where appropriate (e.g., 'You're doing great with your food budget!', 'Consider packing lunch to stay within your ${currency.symbol}50 budget.').`,
            },
            category: {
              type: Type.STRING,
              description: "The type of insight. Must be one of: 'Positive', 'Warning', 'Info'",
              enum: Object.values(InsightCategory),
            },
          },
          required: ["name", "value", "suggestion", "category"],
        },
      }
    }
  });
  
  const jsonResponse = JSON.parse(response.text);
  
  if (!Array.isArray(jsonResponse)) {
      throw new Error("Invalid insights format from API.");
  }

  return jsonResponse as Insight[];
}