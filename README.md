# SNS Predictify - AI Shopping Agent

SNS Predictify is a production-style full-stack shopping application with an explainable recommendation agent. The system tracks user actions, learns category affinity in real time, adjusts pricing based on budget sensitivity, and explains every recommendation it makes.

## Architecture

### 1. System design

- `frontend`: React + Vite + Tailwind + Axios client
- `backend`: Express API with modular controllers and a recommendation agent
- `data`: local JSON storage for products and users

### 2. Agent workflow

The backend agent runs `recommendationAgent(user, products, behavior)` and follows four stages:

1. Analyze:
   user interests, category affinity, recent actions, cart context, and budget range
2. Decide:
   recommendation scores, cross-sell candidates, and personalized discounts
3. Act:
   return ranked products and catalog insights
4. Explain:
   generate natural-language reasons for each recommendation and a live agent summary

### 3. Real-time loop

1. User clicks a product in the frontend
2. Frontend calls `POST /api/track`
3. Backend stores behavior in `users.json`
4. Agent recalculates affinity and recommendations
5. Frontend refreshes recommendations, catalog pricing, and explanation text

## Setup

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```
