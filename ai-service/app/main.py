from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
import numpy as np

app = FastAPI(title="FinPilot AI Service")

class InvestmentItem(BaseModel):
    id: str = None
    assetType: str
    name: str
    buyPrice: float
    quantity: float
    currentPrice: float

class AdviceRequest(BaseModel):
    income: float
    expense: float
    savings: float
    investments: List[InvestmentItem] = []

@app.get("/")
def read_root():
    return {"status": "ok", "message": "FinPilot AI ML/Advisor Service is running"}

@app.post("/predict")
def predict_expense(request: PredictionRequest):
    data = request.historical_expenses
    
    # Needs at least 2 points to run a regression line
    if len(data) < 2:
        val = data[0] if len(data) == 1 else 0.0
        return {"predicted_expense": float(val)}
    
    try:
        # OLS Linear Regression y = mx + c
        y = np.array(data)
        x = np.arange(len(y))
        
        # Calculate slope and intercept
        m, c = np.polyfit(x, y, 1)
        
        # Predict the next month (index = len(y))
        next_val = m * len(y) + c
        
        # Return predicted expense (never predict below 0)
        return {"predicted_expense": round(max(0.0, float(next_val)), 2)}
    except Exception as e:
        # Fallback to simple average if math fails
        avg = sum(data) / len(data)
        return {"predicted_expense": round(avg, 2)}

@app.post("/advice")
def financial_advice(request: AdviceRequest):
    savings_rate = (request.savings / request.income) * 100 if request.income > 0 else 0
    
    # Recommended savings amount (e.g. 25% of income)
    recommended_savings_rate = 25.0
    recommended_savings_amount = round(request.income * (recommended_savings_rate / 100), 2)
    
    advice_items = []
    if savings_rate < recommended_savings_rate:
        advice_items.append(f"Your savings rate is {round(savings_rate, 1)}%, which is below the target 25%. Try saving at least ₹{recommended_savings_amount} monthly.")
        advice_items.append("Consider reviewing discretionary food, entertainment, and shopping expenses to free up cash.")
        advice_items.append("Set up automatic recurring mutual fund SIP transfers immediately after salary credit to enforce savings.")
    else:
        advice_items.append(f"Excellent job! Your savings rate is {round(savings_rate, 1)}%, exceeding the target 25%.")
        advice_items.append("Consider allocating your surplus savings into high-yield mutual fund SIPs or diversified assets.")

    if request.expense > request.income:
        advice_items.append("ALERT: Your monthly expenditures exceed your total earnings. Review category limits immediately.")
        
    # Investment Buy/Sell Advisory based on user's current holdings
    buy_recommendations = []
    sell_recommendations = []
    
    # Track existing holding types
    has_stocks = False
    has_mutual_funds = False
    has_gold = False
    
    for inv in request.investments:
        inv_type = inv.assetType
        inv_name = inv.name
        buy_pr = inv.buyPrice
        cur_pr = inv.currentPrice
        qty = inv.quantity
        
        if qty <= 0:
            continue
            
        if inv_type == 'Stocks':
            has_stocks = True
        elif inv_type == 'Mutual Funds':
            has_mutual_funds = True
        elif inv_type == 'Gold':
            has_gold = True
            
        gain_loss_pct = ((cur_pr - buy_pr) / buy_pr) * 100 if buy_pr > 0 else 0
        
        # Advisory rules
        if gain_loss_pct > 20:
            sell_recommendations.append({
                "asset": inv_name,
                "type": inv_type,
                "reason": f"Asset is up by {round(gain_loss_pct, 1)}% (Buy: ₹{buy_pr}, Current: ₹{cur_pr}). Consider booking partial profits and reallocating to stable instruments."
            })
        elif gain_loss_pct < -15:
            buy_recommendations.append({
                "asset": inv_name,
                "type": inv_type,
                "reason": f"Asset is down by {abs(round(gain_loss_pct, 1))}% (Buy: ₹{buy_pr}, Current: ₹{cur_pr}). If fundamentals are strong, average down. Else, set a strict stop-loss."
            })

    # Generic recommendations based on missing diversification or surplus savings
    if not has_stocks:
        buy_recommendations.append({
            "asset": "Blue-Chip Equity Stocks",
            "type": "Stocks",
            "reason": "You have no direct equity exposure. Consider buying stable dividend-paying blue-chip stocks (e.g. TCS, Reliance) for long-term growth."
        })
    if not has_mutual_funds:
        buy_recommendations.append({
            "asset": "Nifty 50 Index Mutual Fund",
            "type": "Mutual Funds",
            "reason": "You lack mutual fund investments. A broad index SIP is the most passive, cost-efficient way to build wealth."
        })
    if not has_gold:
        buy_recommendations.append({
            "asset": "Digital Gold (24K) / Gold ETF",
            "type": "Gold",
            "reason": "Gold offers low correlation to equities. Allocate 5-10% of your portfolio as a market hedge."
        })

    # If savings are strong and user has cash, suggest a new SIP product
    if request.savings > 10000:
        buy_recommendations.append({
            "asset": "Active Mid-Cap Mutual Fund SIP",
            "type": "SIP",
            "reason": f"With ₹{round(request.savings, 0)} monthly savings, you can afford a monthly SIP of ₹3,000 to catch higher potential growth."
        })

    # Limit lists to top suggestions
    buy_recommendations = buy_recommendations[:3]
    sell_recommendations = sell_recommendations[:2] if sell_recommendations else [
        {
            "asset": "Cryptocurrency (Optional)",
            "type": "Cryptocurrency",
            "reason": "If you hold high-risk speculative tokens with >30% gains, sell or book profits to protect capital."
        }
    ]
        
    # Estimate simple wealth projection over 10 years at 10% annual return on monthly savings
    wealth_10_years = 0
    monthly_savings = max(0.0, request.savings)
    for _ in range(120):
        wealth_10_years = (wealth_10_years + monthly_savings) * (1 + 0.10 / 12)
        
    return {
        "savings_rate": round(savings_rate, 2),
        "recommended_savings_amount": recommended_savings_amount,
        "advice": advice_items,
        "buy_recommendations": buy_recommendations,
        "sell_recommendations": sell_recommendations,
        "estimated_wealth_10_years": round(wealth_10_years, 2)
    }
