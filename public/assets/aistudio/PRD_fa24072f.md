# Product Requirements Document (PRD)

## Goal-Based Intelligent Investment Planning and Adaptation

**Document type:** Product requirements and implementation brief\
**Product:** GoalEngine — goal-based investment planning experience\
**Version:** 1.2\
**Status:** MVP build specification for Google AI Studio

------------------------------------------------------------------------

## 1. Product Overview

### 1.1 Product concept

Build a goal-based financial planning experience for young first-time
earners. The product helps a user convert a specific financial goal into
an actionable savings and investment plan, understand whether the goal
is financially achievable, compare two investment strategies, monitor
progress, and reassess the plan when circumstances change.

The product is designed around a specific milestone and deadline, rather
than maximising long-term wealth. Example goals include buying a bike,
purchasing a laptop or camera, paying for a course, or funding a trip.

### 1.2 Core user problem

Young earners may already be saving or investing but still lack
confidence in deciding: - How much they can sustainably contribute. -
How to divide money between savings, debt and equity. - Whether their
current savings and contribution capacity are sufficient for a goal. -
How to protect emergency savings while funding a goal. - What to do when
market conditions, income or expenses change.

The product should translate a goal and a user's financial circumstances
into a clear, explainable and adaptable plan.

### 1.3 Product proposition

**Turn a financial goal into a personalised, risk-aware and adaptable
investment roadmap.**

The product's key differentiator is that it presents two strategies for
the same goal: 1. **Goal Achievement:** prioritises reaching the target
within the user's permitted risk limits. 2. **Risk Minimisation:**
prioritises reducing investment risk, while clearly showing any
additional contribution or funding requirement.

The user can compare these strategies and choose which one to activate.

------------------------------------------------------------------------

## 2. Target User and Product Context

### 2.1 Broad target group

Young first-time earners, generally: - Aged approximately 21--28. - In
their first 0--3 years of earning. - Based across Tier-1, Tier-2 and
Tier-3 Indian cities. - Beginning to make independent money decisions. -
Saving and investing towards specific life goals, typically 6--36 months
away. - Earning through fixed salary, variable pay, incentives,
commissions or gig-based work.

Typical goals include buying a bike, laptop or camera, paying for
certification or education, and taking a trip.

### 2.2 Primary product segment

**Segment 2 --- The Guidance-Seeking Beginner**

This is the primary segment for the MVP.

Typical characteristics: - Approximately 22--26 years old. - Around 1--3
years of earning experience. - Has some predictable income and monthly
saving capacity. - Has limited experience evaluating investment
products. - Explores mutual funds, SIPs and other investment options but
struggles to choose. - Relies on friends, family, online research or
financial content for investment decisions.

Primary needs: - Personalised guidance on how much to contribute and
where to allocate money. - Understandable recommendations that account
for goal timelines and risk. - Help converting a specific goal into an
actionable investment plan. - Guidance on responding to changing
circumstances and market movements.

Primary pain point: The user cannot confidently convert a specific
financial goal into an actionable investment plan.

**Illustrative persona: Rohan, 24** --- a software developer with two
years of employment who wants to purchase a motorcycle within 24 months.
He has savings and is exploring mutual funds but cannot confidently
determine the appropriate allocation or respond to market changes. He
wants a personalised, adjustable roadmap.

### 2.3 Other identified segments

The research also identifies: - **Safety-First Saver:** prioritises
capital protection and is cautious about market-linked products. -
**Return-Seeking Explorer:** actively pursues investment returns and
market opportunities but needs risk-adjusted guidance. - **Disciplined
Goal Planner:** already saves and invests systematically but needs
monitoring and timely plan adjustments.

These segments provide context for the broader opportunity. The MVP
should primarily optimise the experience for the Guidance-Seeking
Beginner.

### 2.4 Research-derived user needs

Qualitative analysis of 20 Reddit discussion threads among users around
22--25 indicates recurring patterns: - Users have money but are
uncertain about how to allocate it. - Their monthly surplus can
fluctuate because of rent, relocation, family transfers, education and
lifestyle costs. - Multiple goals compete for limited income. -
Beginning to invest creates uncertainty about fund selection, risk,
taxes and lump-sum decisions. - Family, friends and online communities
influence decisions but may not provide personalised or consistent
guidance.

Product implications: - Use a user-declared contribution ceiling rather
than assuming all disposable income is investable. - Protect emergency
savings. - Make goal affordability and allocation understandable. - Keep
the plan adaptable when the user's circumstances change. - Explain
recommendations in accessible language.

------------------------------------------------------------------------

## 3. Product Goals and MVP Scope

### 3.1 MVP goals

The MVP must allow a user to: 1. Create one active financial goal. 2.
Enter a basic profile and financial position. 3. Set aside a protected
emergency reserve. 4. Establish a risk profile using income stability
and investment preference. 5. Review and confirm inputs. 6. Calculate an
inflation-adjusted goal target, required contribution, affordability and
funding gap. 7. Compare Goal Achievement and Risk Minimisation
investment strategies. 8. Confirm a plan and track it on a dashboard. 9.
View simulated or manually updated changes to the portfolio and
financial circumstances. 10. Review a revised plan and explicitly
approve or reject changes.

### 3.2 MVP boundaries

Include: - One active goal per user. - Indian rupee (₹) inputs and
Indian financial context. - Goal durations from 6 to 36 months. -
Savings, debt and equity as the three allocation categories. -
Deterministic financial calculations and rules-based risk scoring. - Two
strategy views for the same goal. - Gemini-powered explanations and
natural-language interaction. - Synthetic market and event data for
demonstrations. - Manual or simulated portfolio updates. - Explicit user
approval before a revised plan becomes the new baseline.

Do not include in the MVP: - Actual investment execution, purchases,
redemptions or transfers. - Bank, broker or mutual-fund account
linking. - Real-time portfolio synchronisation. - Multi-goal planning. -
Tax optimisation or personalised tax advice. - Production-grade identity
verification, KYC or payment flows. - A trained machine-learning model
for investment allocation. - Claims that projected returns or goal
achievement are guaranteed.

If the prototype uses simulated or manually entered values, the
interface must label them clearly. Do not present synthetic market data
as live market data.

------------------------------------------------------------------------

## 4. Product Architecture and Responsibility Boundaries

### 4.1 High-level architecture

Build the application as a responsive React web application, with a
clear separation between:

1.  **Frontend application**
    -   Onboarding and data-entry screens.
    -   Goal feasibility and allocation views.
    -   Dashboard, notifications and revised-plan approval.
    -   Forms, validation, navigation and visualisations.
2.  **Deterministic financial engine**
    -   Inflation-adjusted goal calculation.
    -   Emergency reserve calculation.
    -   Goal corpus and affordability calculation.
    -   Risk scoring and permitted-risk calculation.
    -   Contribution, future-value and funding-gap calculations.
    -   Allocation candidate generation and evaluation.
    -   Scenario simulation and plan reassessment.
3.  **Gemini explanation layer**
    -   Explains financial-engine outputs in plain language.
    -   Answers questions about a recommendation.
    -   Interprets a user's natural-language scenario request.
    -   Converts numerical scenario requests into structured parameters
        for the financial engine.
    -   Explains the results returned by the financial engine.
4.  **Synthetic data and simulation layer**
    -   Supplies reproducible market, inflation, interest-rate and
        user-event scenarios.
    -   Drives dashboard changes and reassessment triggers.
    -   Labels all generated values as simulated.

### 4.2 Financial engine versus Gemini

The financial engine is the source of truth for all numerical and
rule-based decisions.

**The financial engine must:** - Perform all financial calculations. -
Apply risk constraints. - Generate and evaluate eligible allocations. -
Calculate projected values, funding gaps and feasibility. - Determine
whether a reassessment trigger has occurred. - Return structured results
to the interface and Gemini.

**Gemini must:** - Explain results and assumptions. - Answer questions
using the structured data returned by the engine. - Identify which
supported scenario parameters a user is asking to change. - Request a
recalculation from the financial engine for numerical scenarios. -
Explain the recalculated result.

**Gemini must not:** - Invent or independently calculate financial
outputs. - Override risk constraints. - Create or change an allocation
without the engine. - silently change a saved plan. - execute
transactions. - describe assumptions or simulated values as guaranteed
or live.

For any numerical scenario, the flow must be:

`User request → Gemini interprets request → Financial engine recalculates → Gemini explains returned result → User decides`

### 4.3 Implementation structure

Keep the financial engine in a separate, testable module rather than
embedding formulas in UI components. Keep Gemini prompts and response
handling separate from financial calculations.

Suggested logical modules: - `profile` - `goal` - `financialInputs` -
`emergencyReserve` - `riskProfile` - `goalFeasibility` -
`allocationEngine` - `scenarioSimulator` - `planMonitoring` -
`geminiAssistant`

Persist the user's inputs, proposed plan, confirmed baseline and
subsequent approved revisions in `localStorage` for the MVP. Preserve
entered information when navigating backwards.

------------------------------------------------------------------------

## 5. End-to-End User Journey

The main journey is:

1.  Basic profile.
2.  Goal creation.
3.  Current financial position.
4.  Risk profile.
5.  Review and confirm inputs.
6.  Goal feasibility assessment.
7.  Investment strategy and allocation.
8.  Final plan confirmation.
9.  Goal dashboard.

Event notification and revised-plan approval are conditional stages.
They appear only when the monitoring engine detects a meaningful reason
to reassess the plan; they are not compulsory steps in the initial
onboarding journey.

A progress indicator should appear during onboarding and plan creation.
It should be a visual progress bar without numeric step labels.

------------------------------------------------------------------------

## 6. Screen-by-Screen Functional Requirements

### Screen 0 --- Basic Profile

**Purpose:** Capture basic user details and initial income context.

**Inputs:**

  ------------------------------------------------------------------------
  Field            Type                          Required Behaviour
  ---------------- ---------------- --------------------- ----------------
  Name             Text                               Yes Ask: "What
                                                          should we call
                                                          you?"

  Age              Number                             Yes Ask: "How old
                                                          are you?"

  Employment       Dropdown                           Yes Ask: "What do
                                                          you do?"

  Monthly          ₹ numeric input                    Yes Ask: "What is
  take-home income                                        your monthly
                                                          take-home
                                                          income?"

  Income stability Single-select                      Yes Ask: "How
                                                          predictable is
                                                          your income?"
  ------------------------------------------------------------------------

Income stability options: - **Stable:** Fixed and predictable monthly
income. - **Variable:** Income fluctuates, but earnings are regular. -
**Uncertain:** Income is irregular or currently at risk.

**Actions and navigation:** - Continue: save profile and move to
Screen 1. - Save and Exit: save progress and allow the user to return
later. - Show the onboarding progress bar at the top.

The income and stability information must be reused in later screens
rather than treated as unrelated duplicate data. The user must be able
to edit it if necessary.

### Screen 1 --- Goal Creation

**Purpose:** Understand the user's goal, current cost and timeline.

**Inputs:**

  Field                      Required Behaviour
  ------------------------ ---------- -----------------------------------------------
  Goal category                   Yes Predefined category or Custom
  Goal name                       Yes User-defined name, e.g. "Buy a Royal Enfield"
  Current estimated cost          Yes Current price in ₹
  Goal duration                   Yes Target duration between 6 and 36 months

Goal categories: - Vehicle --- bike, car. - Travel --- domestic or
international trip. - Education --- course, higher studies. - Technology
--- laptop, phone. - Lifestyle --- wedding or major purchase. - Custom
--- any other goal.

Ask for the **current estimated price**, not the future price. The
financial engine calculates the inflation-adjusted target. Do not ask
the user to calculate future cost.

**Actions and navigation:** - Continue: save the four goal inputs and
move to Screen 2. - Back: return to Screen 0 without losing profile
information. - Save and Exit: save onboarding progress. - Show the
progress bar.

### Screen 2 --- Current Financial Position

**Purpose:** Understand the user's existing goal funds, essential
expenses, emergency savings and sustainable monthly contribution
capacity.

**Inputs:**

  ------------------------------------------------------------------------
  Input                                     Required Description
  --------------------- ---------------------------- ---------------------
  Monthly take-home                              Yes Prefill from Screen
  income                                             0; editable

  Monthly essential                              Yes Monthly rent, food,
  expenses                                           bills, transport,
                                                     EMIs and other
                                                     necessary expenses

  Existing savings for                           Yes Savings explicitly
  this goal                                          earmarked for this
                                                     goal; zero is valid

  Existing investments                 If applicable Current market value
  specifically for this                              of investments
  goal                                               explicitly earmarked
                                                     for this goal

  Current emergency                              Yes Money currently held
  savings                                            separately for
                                                     emergencies

  Maximum monthly                                Yes Maximum amount the
  contribution capacity                              user is comfortable
                                                     setting aside for
                                                     this goal each month
  ------------------------------------------------------------------------

**Important asset-counting rule:** Only savings and investments
explicitly earmarked for this goal count towards the goal corpus. Do not
count retirement investments, emergency savings or other non-goal
investments. Keep emergency savings and goal-specific savings as
separate balances to prevent double counting.

**Emergency Fund Floor:** - Calculate a minimum emergency reserve based
on essential monthly expenses and income stability. - Protect this
reserve from being treated as goal money. - Only eligible savings above
the protected reserve may be considered available for the goal. - If
emergency savings are below the required reserve, show the shortfall and
prioritise rebuilding the reserve. - The engine must not recommend
allocating money in a way that reduces emergency savings below the
protected floor. - The product does not actually lock or transfer money;
it protects the reserve in its planning calculations and
recommendations.

**Actions and navigation:** - Continue: save financial information and
move to Screen 3. - Back: return to Screen 1 without losing entered
information. - Save and Exit: save onboarding progress. - Edit: allow
correction of financial inputs.

### Screen 3 --- Risk Tolerance Questionnaire

**Purpose:** Understand income stability and the user's preference
towards investment risk.

**Question 1: "How predictable is your monthly income?"**

Options: - Very predictable. - Mostly predictable. - Varies
significantly.

The user's income-stability response from Screen 0 should be mapped and
prefilled here: - Stable → Very predictable. - Variable → Mostly
predictable. - Uncertain → Varies significantly.

Allow the user to confirm or edit the mapped answer. Maintain one
canonical income-stability value in the underlying data model.

**Question 2: "What matters more to you when investing?"**

Options: - Protecting my money. - Balancing safety and growth. - Growing
my money, even with fluctuations.

**Actions and navigation:** - Continue: save responses and move to
Screen 4. - Back: return to Screen 2, preserving entries. - Save and
Exit: save progress.

No Gemini call is needed to calculate the risk profile. The financial
engine handles the scoring. Gemini may explain the result later.

### Screen 4 --- Review and Confirm Inputs

**Purpose:** Allow the user to review all information before the
financial engine evaluates the goal.

Display: 1. **Basic profile:** name, age, employment, monthly income and
income stability. 2. **Goal details:** category, goal name, current
estimated cost and duration. 3. **Financial position:** income,
expenses, existing goal savings and investments, emergency savings and
monthly contribution capacity. 4. **Emergency reserve:** required
reserve, current emergency savings and any shortfall. 5. **Risk
profile:** income stability and investment preference.

**Actions and navigation:** - Edit: return to the relevant screen while
preserving all other entries. - Back: return to Screen 3. - Save and
Exit: save progress. - Confirm and Calculate: confirm the inputs and
trigger the deterministic financial engine. Proceed to Screen 5.

### Screen 5 --- Goal Feasibility Assessment

**Purpose:** Explain whether the goal is financially achievable under
the user's current circumstances.

The financial engine must return a structured result containing:

  -----------------------------------------------------------------------
  Output                              Meaning
  ----------------------------------- -----------------------------------
  Future goal target                  Inflation-adjusted cost at the
                                      target date

  Required emergency reserve          Minimum protected reserve

  Emergency reserve shortfall         Amount needed to reach the
                                      protected reserve

  Available goal corpus               Eligible existing goal savings and
                                      earmarked investments, plus any
                                      eligible non-emergency savings
                                      above the protected floor

  Required monthly contribution       Contribution needed under each
                                      stated return scenario

  Affordable monthly contribution     User-declared capacity, capped by
                                      available monthly surplus

  Projected goal value                Estimated value at the target date
                                      using the affordable contribution

  Funding shortfall                   Difference between target and
                                      projected value

  Funded ratio                        Projected value divided by target

  Permitted risk score                Lowest of risk capacity, risk
                                      tolerance and goal-duration limit

  Feasibility status                  Rules-based assessment
  -----------------------------------------------------------------------

**Feasibility status:** - **Achievable:** The currently selected
strategy and contribution plan can reach the target within the selected
duration. - **Needs adjustment:** The current plan falls short, but at
least one permitted adjustment can close the gap: (1) extending the
duration to a longer allowed preset up to 36 months, (2) switching to
the Goal Achievement strategy within permitted risk, or (3) increasing
the monthly contribution within the maximum sustainable contribution
limit. - **Currently unfeasible:** The target cannot be reached through
any of these permitted adjustments.

Do not recommend adjustments that violate permitted risk or sustainable
contribution limits. An emergency reserve shortfall must be shown
separately and must not be hidden by the goal feasibility status.

**Gemini interaction:** Gemini explains the returned numbers and what
they mean. It must use engine outputs rather than inventing values. If
the user requests a numerical change, Gemini must send a structured
scenario request to the financial engine and explain the recalculated
result.

**Actions:** - Continue: proceed to Screen 6. - Ask Gemini: ask
questions about the feasibility result. - Edit inputs: return to the
relevant onboarding screen and recalculate after confirmation.

### Screen 6 --- Investment Strategy and Allocation

**Purpose:** Generate and compare two investment strategies for the same
goal, using the user's financial profile, goal requirements and
permitted risk level.

**Inputs to the allocation engine:** - Inflation-adjusted goal amount. -
Goal duration. - Existing goal corpus. - Affordable monthly
contribution. - Risk capacity score. - Risk tolerance score. - Emergency
fund requirements. - Assumed returns for savings, debt and equity. -
Relevant synthetic asset-return scenarios.

**Strategy A --- Goal Achievement (default)**

Objective: Maximise the likelihood of reaching the financial goal within
the user's permitted risk limits.

The engine must: - Explore eligible allocation combinations. -
Prioritise combinations with a higher estimated likelihood of meeting
the target. - Avoid exceeding the user's risk capacity, risk tolerance
and goal-duration constraints. - Minimise unnecessary risk among
combinations with comparable goal outcomes.

**Strategy B --- Risk Minimisation**

Objective: Minimise investment risk while maintaining a reasonable
chance of achieving the goal.

The engine must: - Prioritise savings and debt. - Minimise equity
exposure. - Accept a potentially lower projected goal value. - Clearly
communicate any additional contribution or funding requirement.

**Allocation categories:** - Savings. - Debt. - Equity.

Each candidate allocation must total 100%. The engine, not Gemini,
determines the permitted and recommended percentages.

**Allocation evaluation:** For each eligible allocation, the engine must
calculate projected value and funding gap. A simple weighted-return
calculation may be used as an explanatory estimate:

`Rp = ws × Rs + wd × Rd + we × Re`

Where: - `ws`, `wd`, `we` are allocation weights for savings, debt and
equity. - `Rs`, `Rd`, `Re` are the corresponding assumed returns.

For a deterministic projection with monthly portfolio return `rp`:

`FV = C0 × (1 + rp)^n + P × (((1 + rp)^n - 1) / rp)`

`FG = max(0, G - FV)`

Where: - `C0` = existing goal corpus. - `P` = monthly contribution used
in the scenario. - `n` = remaining months. - `G` = inflation-adjusted
goal target. - `FV` = projected future value. - `FG` = projected funding
gap.

Handle a zero-return case separately to avoid division by zero.

**MVP calculation mode:** Deterministic expected-value projections
only. Do not calculate, simulate or display a probability of success.
Clearly label all return assumptions and projections as estimates, not
guarantees.

**Strategy selection rules (deterministic):** - **Goal Achievement:**
select the eligible allocation (`D ≤ Permitted Risk`) with the highest
expected-value funded ratio (`FV / G`); break ties by lowest risk score
(`D`). - **Risk Minimisation:** select the lowest-risk eligible
allocation meeting the configured funded-ratio proxy threshold
(currently `95%`, unvalidated prototype setting); break ties by highest
funded ratio. If no eligible allocation meets the threshold, select the
lowest-risk eligible allocation and show the resulting shortfall or
additional contribution requirement. - Never allow either strategy to
exceed the user's permitted risk constraints.

**What the user sees:** - Two strategy views, with Goal Achievement
selected by default. - A nearby toggle to switch between Goal
Achievement and Risk Minimisation. - Recommended monthly contribution. -
Allocation percentages across savings, debt and equity. - Projected goal
corpus. - Projected funding gap. - Key risks and assumptions. -
Explanation of why the allocation was recommended. (Success probability
is omitted in the MVP.)

An illustrative allocation such as 30% savings, 50% debt and 20% equity
may be used only as a clearly labelled example. Actual allocation values
must be calculated by the engine.

**Gemini interaction:** Users may ask: - Why is this allocation
recommended? - Why is the equity exposure different? - What am I
sacrificing by choosing Risk Minimisation? - What happens if I increase
my contribution? - Which strategy is more suitable for my goal? - What
are the risks associated with this plan?

Gemini sends numerical scenario changes to the financial engine and
explains the returned result. It cannot independently change allocation
percentages.

**Actions and navigation:** - Select this strategy: proceed to Screen 7
with the selected strategy as a proposed baseline. - Explore
alternatives: view other allocations that satisfy the risk
constraints. - Ask Gemini: understand the strategy or test a supported
scenario. - Back: return to Screen 5.

The strategy selection is not active until the user confirms the plan on
Screen 7.

### Screen 7 --- Review and Confirm Investment Plan

**Purpose:** Give the user a final opportunity to review the proposed
plan before activating goal tracking.

Display: 1. Goal name and target amount. 2. Goal completion timeline. 3.
Monthly contribution commitment. 4. Selected strategy. 5. Initial
allocation across savings, debt and equity. 6. Projected goal value. 7.
Estimated probability of reaching the goal, where supported. 8. Funding
gap, if any. 9. Emergency reserve protection. 10. Key investment risks
and assumptions.

**Actions:** - Confirm Plan: save the selected strategy and allocation
as the active baseline plan; proceed to Screen 8. - Edit Plan: return to
Screen 6. - Back: return to Screen 5 as specified in the screen flow.
Preserve the user's earlier inputs and proposed strategy where possible.

No plan becomes active before the user explicitly confirms it.

### Screen 8 --- Goal Dashboard

**Purpose:** Help users track progress and understand whether they
remain on course to achieve their goal.

Display: - Goal target and deadline. - Current accumulated goal
corpus. - Percentage of goal achieved. - Monthly contribution
progress. - Current allocation. - Projected completion amount. -
Emergency reserve status. - Current active baseline plan.

**Strategy views:** - Dashboard opens on Goal Achievement. - A nearby
toggle switches to Risk Minimisation. - Switching views is for
comparison and must not change the user's saved active plan. - Only
explicit user approval can update the baseline plan.

**Interactive features:** - Ask Gemini: ask questions about progress and
investments. - Simulate a change: test different monthly contributions,
timelines or supported assumptions. - View allocation: see the current
investment distribution. - Update contribution: change the user's
monthly contribution capacity or commitment, then recalculate.

**Monitoring behaviour:** The system periodically compares actual,
manually updated or simulated portfolio values against the confirmed
baseline plan. For the MVP, data may be simulated or manually entered;
label it clearly. When a meaningful deviation occurs, trigger Screen 9.

### Screen 9 --- Event Notification and Plan Reassessment

**Purpose:** Alert the user when an event materially affects the goal
plan.

This is a conditional stage, not a compulsory onboarding screen.

Possible triggers: - Market decline. - Inflation increase. -
Interest-rate change. - Missed monthly contribution. - Income
disruption. - Portfolio underperformance.

Example notification:

"Your goal portfolio has declined due to market movements. Your
projected goal value is now below the original target."

The trigger must be based on a comparison against the confirmed baseline
and configured thresholds. Do not generate notifications for immaterial
changes.

**Actions:** - Review impact: open Screen 10 with the revised plan. -
Ask Gemini: explain what happened and why reassessment was triggered. -
Dismiss: return to the dashboard without changing the active plan.

### Screen 10 --- Revised Plan and Approval

**Purpose:** Present an updated plan when the financial engine
identifies that the original plan may no longer be suitable.

This is a conditional stage, not a compulsory onboarding screen.

Display: - Original versus revised projected goal value. - Change in
funding gap. - Revised allocation, if necessary. - Revised monthly
contribution, if necessary. - Explanation of why the plan changed. -
Relevant assumptions and risks.

Gemini explains the changes. The financial engine calculates and
validates all numerical outputs and constraints.

**Actions:** - Accept Revised Plan: update the active baseline to the
revised plan. - Keep Existing Plan: retain the current baseline and
acknowledge the projected risk of falling short. - Explore Alternatives:
test other feasible adjustments.

No allocation or contribution change may be applied without explicit
user approval.

------------------------------------------------------------------------

## 7. Financial Engine Specification

The financial engine must be deterministic, independently testable and
the source of truth for calculations. All formulas must handle invalid
inputs, zero values and edge cases.

### 7.1 Core input data

The engine receives: - Current estimated goal cost. - Annual expected
goal inflation. - Goal duration in months. - Monthly take-home income. -
Monthly essential expenses. - Existing goal-specific savings. - Existing
goal-specific investments at current market value. - Current emergency
savings. - User-declared maximum monthly contribution. - Income
stability. - Investment risk preference. - Assumed returns for savings,
debt and equity. - Synthetic return paths or scenarios, where used.

### 7.2 Step 1 --- Inflation-adjusted goal target

Let: - `PV` = current estimated goal cost. - `i` = annual expected
inflation rate. - `n` = goal duration in months. - `t = n / 12`.

Calculate:

`G = PV × (1 + i)^t`

Where `G` is the estimated amount required at the goal date.

Example: - Current bike cost = ₹1,20,000. - Annual expected inflation =
5%. - Duration = 24 months.

`G = 120000 × (1.05)^2 = ₹1,32,300`

The target amount is an estimate based on the selected inflation
assumption.

### 7.3 Step 2 --- Protected emergency reserve

Inputs: - `E` = monthly essential expenses. - `Se` = current emergency
savings. - Income stability.

Proposed MVP emergency coverage:

  Income stability         Required coverage
  ---------------------- -------------------
  Very predictable                  3 months
  Mostly predictable                4 months
  Varies significantly              6 months

Calculate:

`ER = E × M`

Where: - `ER` = required emergency reserve. - `M` = required months of
coverage.

Calculate the emergency reserve shortfall:

`ES = max(0, ER - Se)`

The emergency reserve is protected and excluded from the goal corpus.

**Important data distinction:** Keep emergency savings, goal-specific
savings and any other savings as separate balances. Do not count the
same money twice. The uploaded financial-engine handoff also describes
eligible non-emergency savings above the protected floor; if the
application collects such a general savings balance, it may calculate:

`As = max(0, S - Sprotected)`

However, the current Screen 2 input list does not explicitly include a
separate general savings balance. Therefore, do not invent or assume
this input. In the current MVP, count only explicitly entered
goal-specific savings and investments unless a separate general-savings
input is deliberately added.

### 7.4 Step 3 --- Existing goal corpus

Only funds specifically earmarked for the goal count.

Let: - `Sg` = goal-specific savings. - `Ig` = current market value of
existing goal-specific investments.

Calculate:

`C0 = Sg + Ig`

Where `C0` is the usable starting goal corpus.

Emergency savings are excluded.

Calculate remaining goal requirement:

`D = max(0, G - C0)`

Do not add a goal-specific savings balance twice if it is already
included in another balance.

### 7.5 Step 4 --- Monthly contribution affordability

Inputs: - `I` = monthly take-home income. - `E` = monthly essential
expenses. - `Cmax` = user-declared maximum monthly contribution.

Calculate monthly surplus:

`MS = I - E`

Calculate affordable contribution:

`Ca = min(Cmax, max(0, MS))`

The engine must not recommend a contribution above either the user's
declared capacity or the calculated monthly surplus.

If recurring financial obligations are not already included in essential
expenses, they must be deducted before determining sustainable surplus.
Do not silently assume that all income remaining after the listed
expenses is available to invest.

### 7.6 Step 5 --- Required monthly contribution

Calculate required contribution under different return assumptions
rather than promising one return.

Let: - `G` = inflation-adjusted target. - `C0` = existing goal corpus. -
`n` = remaining months. - `R` = annual effective return assumption. -
`r` = effective monthly return. - `P` = required end-of-month
contribution.

Convert annual effective return to monthly:

`r = (1 + R)^(1/12) - 1`

Assuming contributions are made at the end of each month:

`G = C0 × (1 + r)^n + P × (((1 + r)^n - 1) / r)`

Rearrange:

`P = (G - C0 × (1 + r)^n) / (((1 + r)^n - 1) / r)`

If `r = 0`:

`P = (G - C0) / n`

Calculate at least: - 0% return: no-growth baseline. - Conservative
savings/debt scenario. - Other suitable allocation scenarios, only where
permitted by the user's risk constraints.

Returns are modelling assumptions, not guaranteed outcomes. If the
existing corpus alone already exceeds the target under a scenario, the
required contribution should not be negative; show zero required
contribution and the surplus separately.

### 7.7 Step 6 --- Projected value, funding gap and funded ratio

Using affordable monthly contribution `Ca`, calculate projected value:

`FVprojected = C0 × (1 + r)^n + Ca × (((1 + r)^n - 1) / r)`

For `r = 0`:

`FVprojected = C0 + Ca × n`

Calculate projected shortfall:

`Shortfall = max(0, G - FVprojected)`

Calculate funded ratio:

`Funded Ratio = (FVprojected / G) × 100`

Compare required contribution and affordable contribution:

`Monthly Funding Gap = max(0, P - Ca)`

The engine should retain the return scenario used for every result so
the UI can label it accurately.

### 7.8 Step 7 --- Risk profile calculation

Calculate risk capacity and risk tolerance separately.

#### A. Income stability score (IS)

  User response            Score
  ---------------------- -------
  Very predictable           100
  Mostly predictable          60
  Varies significantly        20

#### B. Emergency fund adequacy score (EF)

Calculate actual emergency coverage:

`EC = Current emergency savings / Monthly essential expenses`

Compare current emergency savings with the required reserve:

  Emergency coverage                     Score
  ------------------------------------ -------
  Meets or exceeds required coverage       100
  75--99% of required coverage              70
  50--74% of required coverage              40
  Below 50%                                 10

Use the proportion of the required reserve covered, rather than
comparing months of coverage to an unrelated fixed number.

#### C. Monthly surplus score (MS score)

Calculate surplus ratio:

`SR = (Monthly surplus / Monthly income) × 100`

  Surplus ratio        Score
  ------------------ -------
  30% or higher          100
  20--29%                 80
  10--19%                 60
  1--9%                   30
  Zero or negative         0

Handle zero or invalid monthly income safely; do not divide by zero.

#### D. Risk capacity score (RC)

`RC = 0.4 × IS + 0.3 × EF + 0.3 × MS_score`

#### E. Risk tolerance score (RT)

  User preference                              Score
  ------------------------------------------ -------
  Protecting my money                             20
  Balancing safety and growth                     60
  Growing my money, even with fluctuations       100

#### F. Goal-duration risk limit (GL)

  Goal duration     Proposed limit
  --------------- ----------------
  6--12 months                  20
  13--24 months                 50
  25--36 months                 75

#### G. Permitted risk

`Permitted Risk = min(RC, RT, GL)`

This is the maximum risk score permitted for the goal.

The scoring weights and thresholds are proposed prototype rules, not
validated investment-advisory standards. Keep them configurable and
label them as prototype assumptions. The allocation engine must apply
the permitted-risk limit consistently.

### 7.9 Step 8 --- Feasibility assessment

Combine funding calculations and risk constraints.

  -----------------------------------------------------------------------
  Condition                           Feasibility result
  ----------------------------------- -----------------------------------
  Currently selected strategy &       Achievable
  contribution plan reach the target  
  within the selected duration        

  Current plan falls short, but at    Needs adjustment
  least one permitted adjustment      
  (duration up to 36m, Goal           
  Achievement within permitted risk,  
  or contribution up to sustainable   
  limit) closes the gap               

  Target cannot be reached via any    Currently unfeasible
  permitted adjustment                
  -----------------------------------------------------------------------

Do not recommend adjustments that violate permitted risk or sustainable
contribution limits. The emergency reserve shortfall must be flagged
separately. A goal must not be classified as achievable by using
protected emergency savings.

The engine should return the reason(s) for the status, not only the
label.

------------------------------------------------------------------------

## 8. Allocation Engine Specification

### 8.1 Objective

Generate two valid strategies for the same goal, using the same user
inputs and constraints. The strategies differ in their optimisation
objective, not in the user's underlying financial facts.

### 8.2 Candidate allocations

Generate a configurable set of candidate allocations across: -
Savings. - Debt. - Equity.

Requirements: - Each allocation totals 100%. - Each candidate must
satisfy the user's permitted-risk constraint. - The engine must use
configured return and risk assumptions for each asset category. - Do not
allow Gemini to create or edit allocation weights. - Do not use an
illustrative example as the actual recommendation.

### 8.3 Strategy A --- Goal Achievement

1.  Evaluate all eligible candidate allocations (`5%` increments,
    `D ≤ Permitted Risk`, `ws + wd + we = 100%`).
2.  Compute deterministic expected-value projected corpus and funded
    ratio (`FV / G`).
3.  Select the eligible allocation with the highest funded ratio.
4.  Break ties by selecting the lower-risk candidate.
5.  Return allocation, projected value, funding gap, risk and
    assumptions.

### 8.4 Strategy B --- Risk Minimisation

1.  Evaluate all eligible candidate allocations.
2.  Prioritise lower-risk allocations, especially savings and debt.
3.  Select the lowest-risk eligible allocation meeting the configured
    funded-ratio proxy threshold (`95%` unvalidated default; **not** a
    success probability); break ties by highest funded ratio.
4.  If no candidate meets the threshold, return the lowest-risk eligible
    candidate and clearly show the projected shortfall or extra
    contribution required.
5.  Return allocation, projected value, funding gap, risk and
    assumptions.

The funded-ratio proxy threshold must be a configurable engine parameter
and must be explicitly documented. It must not be fabricated by Gemini.

### 8.5 Deterministic mode (no probability in MVP)

The MVP uses deterministic expected-value calculations only. Do not
calculate, simulate or display a probability of success. Display
projected values, funded ratios (rounded to 1 decimal for display, full
precision internally) and funding gaps instead, with assumptions clearly
labelled. `Normal_Feed` is a separate synthetic demonstration path, not
the baseline expected-return assumption (`10%` equity p.a.).

### 8.6 Strategy switching and plan state

-   Screen 6 initially displays Goal Achievement.
-   User can switch to Risk Minimisation at any time.
-   Both strategy views remain available on the dashboard.
-   Switching views is for comparison only and does not modify the saved
    plan.
-   Selecting a strategy on Screen 6 creates a proposed baseline.
-   Screen 7 confirmation activates the selected strategy.
-   Only explicit approval can replace the active baseline later.

------------------------------------------------------------------------

## 9. Monitoring, Events and Plan Reassessment

### 9.1 Baseline plan

When the user confirms Screen 7, save a baseline containing: - Goal
target and target date. - Existing goal corpus at confirmation. -
Monthly contribution commitment. - Selected strategy. - Allocation
percentages. - Return and simulation assumptions. - Projected goal value
and funding gap. - Emergency reserve requirement and status.

### 9.2 Monitoring

Compare updated actual, manually entered or simulated values against the
baseline. The prototype may use synthetic events to demonstrate this
behaviour.

Potential events: - Market decline or rally. - Inflation assumption
changes. - Interest-rate changes. - Missed contribution. - Income
disruption. - Portfolio underperformance.

Trigger Screen 9 reassessment when an event: (a) changes the
feasibility status, (b) causes the active plan to fall short of the
target, or (c) when the active plan is **already below target**,
materially increases its shortfall by at least the configured threshold
(initial default: **5% of the inflation-adjusted goal target**;
configurable, never hardcoded in engine logic). Upside rallies must
**not** trigger risk alerts; if an upside event improves feasibility
status, it may generate a **positive update** instead. Avoid repeated
alerts for the same unresolved event.

For multi-month synthetic scenarios: apply `equity_return_shock`
multipliers onto the `Normal_Feed` monthly equity growth factor
(`(1 + r_normal) × multiplier`), keep existing sleeves drifting without
automatic rebalancing, allocate each new month-end contribution (`Ca`)
using the **original target allocation weights** `(ws, wd, we)`, and
revert months `25–36` to baseline assumptions (`3% / 7% / 10%`, `5%`
inflation). Scenario `M14` (rate-hike cycle) remains disabled until an
upper rate-change bound is explicitly configured.

### 9.3 Reassessment

When a material event occurs: 1. Create a notification on Screen 9. 2.
On "Review impact", send updated inputs and the saved baseline to the
financial engine. 3. Recalculate projections and, if appropriate,
revised contribution or allocation options. 4. Display
original-versus-revised results on Screen 10. 5. Explain the change
through Gemini using the engine's returned data. 6. Wait for the user's
explicit decision.

### 9.4 Approval rules

-   Accept Revised Plan: replace the active baseline with the approved
    revision.
-   Keep Existing Plan: retain the existing baseline and record that the
    user acknowledged the projected shortfall or risk.
-   Explore Alternatives: generate and compare other valid options.
-   Dismiss notification: do not change the baseline.
-   No automatic change to allocation or contribution is permitted.

------------------------------------------------------------------------

## 10. Gemini Assistant Requirements

### 10.1 Role

Gemini is an explanation and interaction layer, not the financial
decision engine.

### 10.2 Supported tasks

Gemini should: - Explain the user's goal feasibility result. - Explain
the emergency reserve and why it is protected. - Explain risk capacity,
risk tolerance and permitted risk in simple language. - Explain why an
allocation was recommended. - Compare Goal Achievement and Risk
Minimisation. - Explain risks, assumptions and trade-offs. - Interpret
supported user requests to change contribution, duration or other
scenario parameters. - Ask for clarification when a request is
ambiguous. - Explain why a plan reassessment was triggered. - Explain
original-versus-revised plan differences.

### 10.3 Required interaction flow

For any request requiring a new numerical result: 1. Interpret the
user's request. 2. Convert it into a structured scenario request using
supported parameters. 3. Pass the request to the deterministic financial
engine. 4. Receive the recalculated result. 5. Explain the returned
result and relevant trade-offs. 6. Do not change the active plan unless
the user explicitly approves the change through the relevant UI action.

### 10.4 Guardrails

Gemini must: - Use only the current user's structured data and engine
outputs when discussing their plan. - Never invent balances, returns,
allocations, probabilities or financial facts. - Never present
projections as guarantees. - Never claim synthetic data is live. - Never
override the permitted-risk constraint. - Never independently modify the
saved baseline. - Avoid presenting itself as a human financial
adviser. - Use simple, beginner-friendly language and define financial
terms when needed.

------------------------------------------------------------------------

## 11. Synthetic Data and Demonstration Behaviour

The MVP requires synthetic data to demonstrate portfolio monitoring and
changing market conditions without requiring a live market-data
integration.

Provide reproducible synthetic scenarios for: - Normal market
conditions. - Market dips. - Market rallies. - Interest-rate changes. -
Inflation changes. - Portfolio underperformance.

Use a fixed or controllable random seed so the same demonstration can be
repeated. Clearly display that market and portfolio values are
simulated, along with the last simulated update time where applicable.

Synthetic data must be kept separate from user-entered financial inputs.
It must not silently overwrite the user's original inputs or confirmed
plan.

The system may simulate periodic refreshes for demonstration, but the
interface must describe these as simulated refreshes, not live market
updates.

------------------------------------------------------------------------

## 12. Data Model and State Requirements

Maintain a structured data model with at least the following logical
objects.

### 12.1 User profile

-   `name`
-   `age`
-   `employment`
-   `monthlyTakeHomeIncome`
-   `incomeStability`

### 12.2 Goal

-   `category`
-   `name`
-   `currentEstimatedCost`
-   `annualInflationAssumption`
-   `durationMonths`
-   `inflationAdjustedTarget`

### 12.3 Financial position

-   `monthlyEssentialExpenses`
-   `goalSpecificSavings`
-   `goalSpecificInvestmentsCurrentValue`
-   `currentEmergencySavings`
-   `maximumMonthlyContribution`
-   `monthlySurplus`
-   `affordableMonthlyContribution`

### 12.4 Risk profile

-   `incomeStabilityScore`
-   `emergencyFundAdequacyScore`
-   `monthlySurplusScore`
-   `riskCapacityScore`
-   `riskPreference`
-   `riskToleranceScore`
-   `goalDurationRiskLimit`
-   `permittedRiskScore`

### 12.5 Feasibility result

-   `requiredEmergencyReserve`
-   `emergencyReserveShortfall`
-   `existingGoalCorpus`
-   `remainingGoalRequirement`
-   `requiredMonthlyContributionByScenario`
-   `projectedGoalValue`
-   `monthlyFundingGap`
-   `projectedShortfall`
-   `fundedRatio`
-   `feasibilityStatus`
-   `feasibilityReasons`

### 12.6 Strategy

For each strategy: - `strategyType` - `allocationSavings` -
`allocationDebt` - `allocationEquity` - `monthlyContribution` -
`projectedGoalValue` - `projectedFundingGap` -
`estimatedSuccessProbability` (optional; only when supported) -
`riskMetrics` - `assumptions` - `simulationScenarioId`

### 12.7 Plan state

-   `proposedPlan`
-   `activeBaselinePlan`
-   `planVersion`
-   `approvedAt`
-   `reassessmentEvents`
-   `pendingRevision`
-   `userApprovalStatus`

### 12.8 State and navigation behaviour

-   Preserve data when the user navigates backwards.
-   Support Save and Exit during onboarding.
-   Allow the user to edit inputs and rerun calculations.
-   Keep proposed, active and revised plans distinct.
-   Do not overwrite the active baseline when a user merely switches
    strategy views or explores alternatives.
-   Only confirmation or explicit approval updates the active baseline.

------------------------------------------------------------------------

## 13. Validation and Error Handling

The application must validate inputs before allowing the user to
proceed.

Minimum validation: - Required text fields cannot be blank. - Age must
be a valid integer with minimum **18** and a configurable upper bound
(initially **100**). - Monetary inputs must be non-negative numeric
values. - Goal duration (including what-if scenarios) must be **6, 12,
18, 24 or 36 months only**. - Essential expenses cannot be negative; if
**zero**, flag the input for review (do not silently assign emergency
adequacy score 100). - Users with **₹0 monthly income** may complete
onboarding, but must see: *"Planning paused — monthly income is
required to generate an investment strategy."* Strategy generation and
allocation remain disabled until valid income is provided (never
silently assign a risk score or generate zero allocations). -
Goal-specific savings and investments cannot be negative. - Emergency
savings cannot be negative. - Maximum monthly contribution cannot be
negative. - Allocation percentages must each be between 0% and 100% and
total exactly 100%. - Return assumptions must be valid numeric rates. -
Do not allow division by zero for monthly income, expenses, return
calculations or duration. - Handle zero-return scenarios explicitly. -
If monthly surplus is zero or negative, affordable monthly contribution
must be zero. - If the existing goal corpus already exceeds the target,
show no required contribution and show the surplus rather than returning
a negative contribution.

Show clear, actionable validation messages near the relevant fields. Do
not silently replace invalid user inputs with assumed values.

------------------------------------------------------------------------

## 14. User Interface and Interaction Requirements

-   Product brand name: **GoalEngine** (standalone identity with an
    original icon/logo; do **not** copy Groww's official logo or imply
    official affiliation with Groww).
-   Optional **"Try sample persona"** control prefills **only** Rohan's
    five known PRD fields (`Name`, `Age = 24`, `Employment = Software
    developer`, `Goal = Motorcycle`, `Duration = 24 months`), leaving
    all financial, income, expense, emergency-fund and risk fields blank.
-   Use a consistent visual system across all screens.
-   Make the interface responsive for desktop and mobile browser sizes.
-   Use clear labels, short explanatory text and readable financial
    summaries.
-   Present rupee amounts with ₹ formatting, Indian number grouping and
    rounding to the nearest rupee; display funded ratio to one decimal
    place; retain full internal precision.
-   Clearly distinguish user inputs, engine-calculated outputs,
    assumptions and simulated values.
-   Use charts or visual summaries where they materially help users
    understand allocation, progress or scenario differences.
-   Provide a visible onboarding progress bar without numeric step
    labels.
-   Use consistent Continue, Back, Save and Exit, Edit, Confirm and
    approval behaviours.
-   Preserve user entries when moving between screens.
-   Provide loading and error states for Gemini requests and
    calculations.
-   Do not make a button appear interactive unless it performs its
    stated action.
-   Keep the two strategy views accessible from Screen 6 and the
    dashboard.
-   Switching strategy views must not silently update the active plan.

------------------------------------------------------------------------

## 15. Implementation and Testing Requirements for Google AI Studio

Build the app in stages, but keep the architecture and data model
consistent with this PRD.

Recommended implementation order: 1. Create the application shell,
navigation and visual system. 2. Implement profile, goal and
financial-position onboarding. 3. Implement the deterministic financial
engine as a separate module. 4. Add risk scoring, feasibility
calculations and validation. 5. Implement the two allocation strategies
and their comparison UI. 6. Add Screen 7 confirmation and baseline-plan
state. 7. Implement the dashboard and synthetic market/event simulation.
8. Add conditional reassessment and revised-plan approval. 9. Integrate
Gemini as an explanation and scenario-request layer. 10. Test the full
journey and edge cases.

### Required test cases

Create tests for at least: - Zero existing goal corpus. - Existing goal
corpus equal to target. - Existing goal corpus greater than target. -
Zero monthly surplus. - Negative monthly surplus. - User-declared
contribution greater than monthly surplus. - Emergency savings meeting
the required reserve. - Emergency savings below the required reserve. -
Each of the three income stability categories. - Each of the three
investment risk preferences. - Each goal-duration risk band. -
Zero-return projection. - Positive-return projection. - A funding gap
that can be closed by a reasonable contribution adjustment. - A goal
that remains unfeasible within permitted risk. - Allocation percentages
that do not total 100%. - Strategy switching without changing the active
baseline. - Dismissing an event without changing the baseline. -
Accepting a revised plan updates the baseline. - Keeping the existing
plan retains the baseline. - Reproducible simulation results with the
same seed.

### Acceptance requirements

The MVP is ready for demonstration when: - A user can complete the full
initial journey from Screen 0 to Screen 8. - Inputs remain intact when
navigating backwards. - The financial engine produces consistent and
testable outputs. - Emergency savings are never counted as goal
corpus. - Both strategies are generated within the permitted-risk
constraints. - Gemini explanations use engine-returned figures. -
Numerical scenario requests trigger engine recalculation. - Simulated
data is visibly labelled. - Event reassessment is conditional. - No plan
changes without explicit user approval. - The same synthetic scenario
can be replayed consistently.

------------------------------------------------------------------------

## 16. Explicit Assumptions and Items to Configure

The following values are prototype assumptions and must be configurable
rather than hard-coded throughout the UI:

1.  Annual inflation assumption (default `5%`, no `optionalSafetyBuffer`).
2.  Annual return assumptions for savings (`3%`), debt (`7%`) and equity
    (`10%` baseline expected; `Normal_Feed` is separate synthetic demo
    path).
3.  Emergency reserve coverage multiples: 3, 4 or 6 months based on
    income stability.
4.  Risk scoring weights and thresholds.
5.  Goal-duration risk limits (`20 / 50 / 75`).
6.  Candidate allocation increments (`5%` fixed grid, 231 mixes) and
    asset risk proxies (`0 / 30 / 100`).
7.  Risk Minimisation's funded-ratio proxy threshold (`95%`, unvalidated).
8.  Age upper bound (`100`, min `18`).
9.  Screen 9 shortfall-increase materiality threshold for already-short
    plans (initial default: **`5%` of inflation-adjusted goal target**;
    configurable).
10. Rate-hike upper bound for `M14` (**disabled until configured**).
11. Synthetic market scenario paths, refresh interval (`20` min demo
    clock only) and fixed scenario definitions.

Where the source specifications do not define a final value, expose it
in a central configuration and label it as an MVP assumption. Do not
allow Gemini to invent or silently change it.

------------------------------------------------------------------------

## 17. Important Product Rules --- Non-Negotiable

1.  The user is planning one goal at a time in the MVP.
2.  The user enters the current goal cost; the engine calculates the
    future inflation-adjusted target.
3.  Only explicitly goal-earmarked savings and investments count towards
    the goal corpus.
4.  Emergency savings are protected and excluded from goal funds.
5.  Affordable monthly contribution cannot exceed the user's declared
    maximum or calculated sustainable surplus.
6.  Risk capacity, risk tolerance and goal-duration limit all constrain
    permitted risk.
7.  Allocation calculations are performed by the deterministic financial
    engine.
8.  Gemini explains and translates requests; it does not make financial
    calculations or independently set allocations.
9.  Goal Achievement and Risk Minimisation are two views of the same
    goal, with Goal Achievement as the default.
10. Switching strategy views does not change the active saved plan.
11. The user must explicitly confirm the initial plan and approve every
    later revision.
12. Screens 9 and 10 are conditional, not compulsory steps in the
    initial journey.
13. Synthetic data must never be represented as live market data.
14. Projected returns and probabilities are estimates, not guarantees.
15. If a calculation or probability is not supported by implemented
    logic, omit it rather than fabricate it.
