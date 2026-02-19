# Product Requirements Document (PRD) - SmartBudget AI

## 1. Project Overview
SmartBudget AI is a web-based personal finance assistant designed to track expenses, categorize them using AI (simulated), and provide visual insights into spending habits. The application operates entirely on the client-side (Demo Mode), ensuring privacy and ease of use without requiring backend infrastructure or API keys.

## 2. Goals & Objectives
- **User-Friendly Expense Tracking**: specific focus on Hebrew speakers with Right-to-Left (RTL) support.
- **Smart Categorization**: Automatically categorize expenses based on natural language input using keywords.
- **Visual Analytics**: Provide immediate feedback on spending through dynamic charts.
- **Privacy First**: All data is stored locally in the browser (LocalStorage).
- **Demo Capability**: Fully functional "Mock AI" to demonstrate features without external dependencies.

## 3. Core Features

### 3.1 Dual Input Methods
- **Manual Input**: Free text input (e.g., "קניתי קפה ב-20") analyzed by the Mock AI.
- **Card Import**: An easy-to-use button "יבוא מהכרטיס" that simulates importing transactions from a credit card with visual indicators (⚡).

### 3.2 AI Categorization (Mock)
The system supports the following categories with specific color coding:
- **מזון (Food)** - Green (`#10B981`)
- **אופנה (Fashion)** - Pink (`#EC4899`)
- **חשמל (Electronics)** - Yellow (`#F59E0B`)
- **חשבונות (Bills)** - Light Blue (`#3B82F6`)
- **חוגים (Classes)** - Red (`#EF4444`)
- **בילויים (Entertainment)** - Orange (`#F97316`)
- **רהיטים (Furniture)** - Brown (`#8D6E63`)
- **אחר (Other)** - Purple (`#8B5CF6`)

### 3.3 Dashboard & Visuals
- **Current Date & Greeting**: Personalized time-based greeting (Good Morning/Evening).
- **Pie Chart**: Distribution of expenses by category.
- **Trend Chart**: Line graph showing spending trends over the last 7 days.
- **Transaction List**: Detailed list showing `Category (Product) - Amount`. High expenses (>200₪) are highlighted.

### 3.4 Monthly Summary
- A dedicated modal view showing a ranked table of expenses by category (Highest to Lowest).
- Personalized insights and saving recommendations based on the top 3 categories.

### 3.5 Data Management
- **Local Storage**: Data persists across page reloads.
- **Export**: Ability to export all data to a CSV file (Excel compatible).

## 4. Technical Requirements
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+).
- **Libraries**: 
  - `Chart.js` for measurements.
  - `Phosphor Icons` for iconography.
  - Google Fonts (`Rubik`) for Hebrew typography.
- **Environment**: Browser-based, no server required.

## 5. User Interface (UI)
- **Language**: Hebrew (he-IL).
- **Direction**: RTL (Right-to-Left).
- **Design Style**: Modern, Clean, "FinTech" aesthetic with smooth animations.
