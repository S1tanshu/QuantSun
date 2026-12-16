

const INTERVIEW_QS = {
  "Probability & Stats": [
    "You flip a fair coin until you get two consecutive heads. What is the expected number of flips?",
    "What is the probability that a random variable from a standard normal distribution exceeds 1.96?",
    "You have a bag with 3 red and 5 blue balls. You draw 2 without replacement. What's the probability both are red?",
    "Explain the difference between Type I and Type II errors in hypothesis testing.",
    "What is the Central Limit Theorem and why is it important in finance?",
  ],
  "Options & Derivatives": [
    "Explain the Black-Scholes model assumptions and their real-world limitations.",
    "What happens to option value when implied volatility increases? Explain vega.",
    "A European call option has strike $100, stock price $95, T=1yr, r=5%, σ=20%. Is it in or out of the money?",
    "What is put-call parity? Derive it from first principles.",
    "Explain the concept of delta-hedging. How often should you rebalance?",
  ],
  "Market Making & Trading": [
    "You are a market maker in a stock. Bid is $99.90, Ask is $100.10. How do you set your spread?",
    "What is adverse selection in market making? How do you account for it?",
    "Explain the Kyle lambda and how it relates to market impact.",
    "You have a position in 100 shares long. The stock drops 3%. Walk me through your P&L and Greeks.",
    "What is a VWAP strategy and when would you use it vs. TWAP?",
  ],
  "Brainteasers": [
    "You have 8 balls, one is heavier. You have a balance scale. Find the heavy ball in 2 weighings.",
    "100 passengers board a plane. Passenger 1 sits in a random seat. Every other passenger sits in their seat if available, or a random seat. What's the probability passenger 100 sits in their seat?",
    "You have a 3L jug and a 5L jug. How do you measure exactly 4 liters?",
    "What is the sum of the series: 1/2 + 1/4 + 1/8 + ... to infinity?",
    "You roll two fair dice. Given that at least one die shows a 6, what's the probability both show 6?",
  ],
  "Python & Algorithms": [
    "Implement a function to compute the rolling Sharpe ratio of a return series using NumPy.",
    "Write a function to detect if a list of stock prices has any arbitrage opportunity in O(n) time.",
    "Implement a simple VWAP calculator given a list of (price, volume) tuples.",
    "What is the time complexity of quicksort in average and worst case? When would you avoid it?",
    "Explain how you would backtest a simple moving average crossover strategy in Python.",
  ],
  "ML for Finance": [
    "What is overfitting in financial ML models? How do you prevent it with time-series data?",
    "Explain the difference between cross-validation for tabular data vs. time-series data.",
    "What features would you engineer to predict next-day stock returns?",
    "Explain gradient boosting. Why is it popular in quantitative finance?",
    "What is the Sharpe ratio and how would you use it as a loss function for an ML model?",
  ],
}


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: src/data/platforms.js  (when splitting into separate files)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const FLASHCARD_DECKS = [
  {
    id: "prob", name: "Probability & Statistics", color: "#C17F3A", cards: [
      { q: "What is the Central Limit Theorem?",                                    a: "The sum (or average) of n i.i.d. random variables with finite mean μ and variance σ² converges in distribution to N(μ, σ²/n) as n→∞, regardless of the underlying distribution." },
      { q: "Define a martingale.",                                                   a: "A stochastic process {Xₜ} is a martingale if E[Xₜ₊₁ | X₁,...,Xₜ] = Xₜ. Future expected value equals current value — no predictable drift." },
      { q: "What is Bayes' Theorem?",                                               a: "P(A|B) = P(B|A)·P(A) / P(B). Updates prior belief P(A) with likelihood P(B|A) to get posterior P(A|B)." },
      { q: "What is the Law of Large Numbers?",                                     a: "As n→∞, the sample mean X̄ₙ converges (in probability or almost surely) to the true mean μ." },
      { q: "What is the difference between Type I and Type II errors?",             a: "Type I (α): rejecting a true null (false positive). Type II (β): failing to reject a false null (false negative). Power = 1 − β." },
      { q: "Define variance and standard deviation.",                               a: "Var(X) = E[(X−μ)²] = E[X²] − μ². Standard deviation σ = √Var(X). Measures spread around the mean." },
      { q: "What is covariance and correlation?",                                   a: "Cov(X,Y) = E[(X−μₓ)(Y−μᵧ)]. Correlation ρ = Cov(X,Y)/(σₓσᵧ) ∈ [−1, 1]. Normalised measure of linear dependence." },
      { q: "What is a p-value?",                                                    a: "Probability of observing data at least as extreme as the actual data, assuming H₀ is true. Small p-value → evidence against H₀." },
      { q: "What is Jensen's inequality?",                                          a: "For a convex function f: E[f(X)] ≥ f(E[X]). For concave: E[f(X)] ≤ f(E[X]). Key in options pricing and risk." },
      { q: "What is the moment generating function (MGF)?",                         a: "M(t) = E[eᵗˣ]. If it exists near t=0, all moments can be recovered: E[Xⁿ] = Mⁿ(0). Uniquely identifies distributions." },
    ]
  },
  {
    id: "fin", name: "Finance & Derivatives", color: "#0ea5e9", cards: [
      { q: "State the Black-Scholes formula for a European call.",                  a: "C = S·N(d₁) − K·e^(−rT)·N(d₂), where d₁ = [ln(S/K)+(r+σ²/2)T]/(σ√T), d₂ = d₁ − σ√T. N is the standard normal CDF." },
      { q: "What are the Greeks? Define Delta and Gamma.",                          a: "Delta (Δ) = ∂C/∂S — sensitivity to spot price. Gamma (Γ) = ∂²C/∂S² — rate of change of Delta. Also: Theta (time decay), Vega (vol sensitivity), Rho (rate sensitivity)." },
      { q: "What is put-call parity?",                                              a: "C − P = S − K·e^(−rT). Holds for European options on non-dividend-paying stocks. Violation implies arbitrage." },
      { q: "What is the Sharpe Ratio?",                                             a: "SR = (Rₚ − Rₓ) / σₚ. Risk-adjusted return: excess return per unit of total volatility. Higher is better." },
      { q: "What is the Information Ratio?",                                        a: "IR = (Rₚ − Rᵦ) / TE, where TE = tracking error. Measures consistency of alpha generation relative to a benchmark." },
      { q: "Define Value at Risk (VaR).",                                           a: "VaR(α) = the loss that will not be exceeded with probability α over a given horizon. E.g., 95% 1-day VaR = loss exceeded only 5% of days." },
      { q: "What is the Efficient Market Hypothesis (EMH)?",                        a: "Prices fully reflect all available information. Weak: past prices. Semi-strong: all public info. Strong: all info including insider. Most quant strategies exploit weak-form deviations." },
      { q: "What is duration in fixed income?",                                     a: "Macaulay duration = weighted average time to cash flows. Modified duration ≈ −(dP/P)/(dr): % price change per 1% rate change. Convexity captures the curvature." },
      { q: "What is the CAPM?",                                                     a: "E[Rᵢ] = Rₓ + βᵢ(E[Rₘ] − Rₓ). Expected return = risk-free rate + beta × market risk premium. Beta = Cov(Rᵢ, Rₘ) / Var(Rₘ)." },
      { q: "What is the Fama-French 3-factor model?",                               a: "Rᵢ − Rₓ = α + β·MKT + s·SMB + h·HML + ε. Adds Small-Minus-Big (size) and High-Minus-Low (value) factors to CAPM." },
    ]
  },
  {
    id: "ml", name: "ML & Quant Methods", color: "#ec4899", cards: [
      { q: "What is overfitting and how do you combat it?",                         a: "Model fits noise in training data and fails to generalise. Combat with: regularisation (L1/L2), cross-validation, dropout, early stopping, more data." },
      { q: "Define bias-variance trade-off.",                                       a: "MSE = Bias² + Variance + Noise. High bias = underfitting (model too simple). High variance = overfitting (model too complex). Goal: minimise both." },
      { q: "What is gradient descent?",                                             a: "Iteratively updates parameters θ ← θ − η·∇L(θ) to minimise loss L. η is the learning rate. Stochastic GD uses mini-batches for efficiency." },
      { q: "What is a random forest?",                                              a: "Ensemble of decision trees trained on bootstrap samples with random feature subsets at each split. Final prediction: majority vote (classification) or average (regression). Reduces variance." },
      { q: "Explain the difference between L1 and L2 regularisation.",             a: "L1 (Lasso): penalty = λΣ|wᵢ|, encourages sparsity (feature selection). L2 (Ridge): penalty = λΣwᵢ², shrinks all weights, no sparsity. Elastic net combines both." },
      { q: "What is a confusion matrix?",                                           a: "2×2 table: TP, TN, FP, FN. Derived metrics: Precision = TP/(TP+FP), Recall = TP/(TP+FN), F1 = 2·P·R/(P+R), Accuracy = (TP+TN)/Total." },
      { q: "What is walk-forward validation in finance?",                           a: "Trains on expanding window of past data and tests on next period. Prevents look-ahead bias. In-sample (IS) performance ≫ out-of-sample (OOS) signals overfitting." },
      { q: "What is PCA?",                                                          a: "Principal Component Analysis: orthogonal linear transformation that maximises variance along successive axes. Reduces dimensionality. PCs are eigenvectors of the covariance matrix." },
      { q: "What is the Kelly Criterion?",                                          a: "Optimal bet fraction f* = (bp − q) / b, where b = odds, p = win probability, q = 1−p. Maximises log wealth in the long run. Often halved in practice (half-Kelly)." },
      { q: "What is alpha decay?",                                                  a: "The reduction in an alpha signal's predictive power over time, as more participants discover and exploit it. Measured by IS→OOS information ratio degradation." },
    ]
  },
  {
    id: "hft", name: "Market Microstructure & HFT", color: "#10b981", cards: [
      { q: "What is the bid-ask spread?",                                           a: "Difference between the lowest ask (sell) and highest bid (buy) price. Composed of: order processing cost, inventory risk premium, and adverse selection component." },
      { q: "What is adverse selection in market making?",                           a: "Risk that a counterparty is better-informed. Informed traders systematically trade against market makers when they hold private information, leading to losses." },
      { q: "What is market impact?",                                                a: "Price movement caused by a trade. Temporary impact reverts; permanent impact reflects information. Models: √(Q) (square root law), linear, Almgren-Chriss." },
      { q: "What is the Almgren-Chriss model?",                                     a: "Optimal execution model that trades off market impact cost against volatility risk during liquidation. Gives a closed-form trajectory minimising expected cost + λ·variance." },
      { q: "What is co-location?",                                                  a: "Placing trading servers physically inside or adjacent to exchange data centres to minimise round-trip latency. HFT firms pay for co-location to gain microsecond advantages." },
      { q: "What is a dark pool?",                                                  a: "Private exchange for trading large blocks of securities without pre-trade transparency, to reduce market impact. Orders are not visible to the public until after execution." },
      { q: "What is TWAP vs VWAP execution?",                                       a: "TWAP: executes equal shares at regular time intervals. VWAP: executes proportional to historical volume profile. VWAP is harder to game and minimises market impact on average." },
      { q: "What is latency arbitrage?",                                            a: "Profiting from speed advantage: observing price changes on one exchange before they propagate to another, and trading ahead of the update. Microsecond-level exploits." },
      { q: "What is order book imbalance?",                                         a: "OBI = (Qᵦᵢ𝒹 − Q𝒶ₛₖ) / (Qᵦᵢ𝒹 + Q𝒶ₛₖ). Short-term price pressure predictor: positive OBI → price likely to rise. Used as a feature in HFT alpha models." },
      { q: "What is the price impact of a trade?",                                  a: "Immediate price impact ∝ sign(Q)·√|Q| empirically. Permanent impact ∝ information content. Decomposition: P(t+dt) = P(t) + impact + noise." },
    ]
  },
  {
    id: "brain", name: "Mental Maths & Puzzles", color: "#6366f1", cards: [
      { q: "What is 17 × 23?",                                                      a: "391. Method: 17×23 = 17×20 + 17×3 = 340 + 51 = 391." },
      { q: "A fair coin is flipped until you get 2 consecutive heads. What is the expected number of flips?",  a: "6. States: start, 1H, HH(done). E₀ = 1 + ½E₁ + ½E₀, E₁ = 1 + ½·0 + ½E₀. Solving: E₀ = 6." },
      { q: "You have 100 light bulbs and 10 floors. Minimise flips to find the lowest floor that breaks a bulb.",  a: "Optimal drop floors: 10,19,27,34,40,45,49,52,54,55 (triangular number strategy). Worst case: 19 drops." },
      { q: "What is P(rolling at least one 6 in 4 dice rolls)?",                    a: "1 − (5/6)⁴ = 1 − 625/1296 ≈ 0.518. More likely than not." },
      { q: "Two trains, 200km apart, travel toward each other at 50km/h each. A fly at 100km/h bounces between them. How far does the fly travel?",  a: "100 km. The trains meet in 2 hours. The fly travels for 2 hours at 100 km/h = 200 km. Wait — actually 200km because the total distance closes at 100km/h combined. Fly: 100×2 = 200 km." },
      { q: "What is log₂(1024)?",                                                   a: "10. Since 2¹⁰ = 1024. Useful: log₂(1000) ≈ 9.97." },
      { q: "Three cards: GG, RR, GR. You draw one card and see Green on one side. P(other side Green)?",  a: "2/3. There are 3 green faces. 2 are on GG (both sides green) and 1 on GR. Given you see green, probability of being on GG = 2/3." },
      { q: "Estimate √2 quickly.",                                                  a: "√2 ≈ 1.414. Remember: 1.4² = 1.96, 1.41² = 1.9881, 1.414² ≈ 1.9996. Also √2 = 1 + 1/(2 + 1/(2 + ...)) continued fraction." },
      { q: "E[X] where X = number of rolls to get a 6?",                            a: "6. Geometric distribution with p=1/6. E[X] = 1/p = 6." },
      { q: "100 people, 100 seats, first person sits randomly. Everyone else sits in their seat or randomly if taken. P(last person gets their seat)?",  a: "1/2. The last seat taken is either seat 1 or seat 100, equally likely by symmetry." },
    ]
  },
]



export { INTERVIEW_QS, FLASHCARD_DECKS }
