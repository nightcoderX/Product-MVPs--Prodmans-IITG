# Screen Specifications

## Goal-Based Intelligent Investment Planning and Adaptation

**Document:** `02_Screen_Specifications.md`\
**Related document:** `01_Product_PRD.md`\
**Purpose:** Detailed screen-level implementation requirements for
Google AI Studio\
**Platform:** Responsive React web application\
**Currency:** Indian Rupees (₹)

------------------------------------------------------------------------

## 1. How to Use This Document

This document defines the user interface and behaviour of every screen
in the MVP. It complements the Product Requirements Document (PRD).

-   The PRD defines the product, architecture, financial rules and
    overall scope.
-   This document defines what appears on each screen, what the user
    enters, what the system calculates, what each control does and where
    each action navigates.
-   The financial engine specification defines the exact calculation
    logic. Screen components must call the engine rather than
    independently implementing financial formulas.
-   Gemini is an explanation and scenario-request layer. It must not
    independently calculate or change financial outputs.

Implement the screens in the order specified below. Preserve the shared
user data and plan state throughout the journey.

## 2. Global Application Behaviour

### 2.1 Main navigation flow

`Screen 0 → Screen 1 → Screen 2 → Screen 3 → Screen 4 → Screen 5 → Screen 6 → Screen 7 → Screen 8`

Screens 9 and 10 are conditional: - Screen 9 appears when a material
event requires plan reassessment. - Screen 10 appears when the user
selects **Review impact** from Screen 9.

### 2.2 Global layout

Use a consistent application shell across all screens: -   Header with **GoalEngine** standalone product identity (original
    icon/logo; no official Groww logo or affiliation) and a clear page
    title. - Main content area with readable form sections or result
    cards. - Primary action near the bottom of the content. - Secondary
    actions such as Back, Save and Exit, Edit or Ask Gemini. -
    Onboarding progress bar on Screens 0--4. Do not display numeric step
    labels. - Responsive layout for desktop and mobile. - Use ₹
    formatting, Indian number grouping, rounded to the nearest rupee
    (display funded ratio to one decimal place; retain full internal
    precision). - Use clear labels and short helper text. Do not rely on
    placeholder text as the only field label.

### 2.3 Shared interaction rules

1.  Continue validates the current screen, saves its values to shared
    application state and moves forward.
2.  Back returns to the previous screen without clearing entered data.
3.  Save and Exit saves the current progress and exits the onboarding
    flow. When the user returns, restore the saved inputs and resume at
    the appropriate screen.
4.  Edit opens the relevant screen with existing values prefilled.
5.  Calculations must run through the financial engine.
6.  Loading states must appear while calculations or Gemini responses
    are being generated.
7.  Errors must be shown in plain language with a way to retry or
    correct the input.
8.  Do not show an interactive control unless it performs the action
    described.
9.  Do not silently modify user inputs.
10. A proposed plan, active baseline plan and pending revised plan must
    be stored separately.

### 2.4 Shared data state

Maintain one shared application state for: - User profile. - Goal
information. - Financial position. - Risk questionnaire responses and
scores. - Financial-engine results. - Candidate allocations and both
strategy outputs. - Proposed plan. - Confirmed active baseline. -
Simulated or manually updated portfolio data. - Reassessment events and
pending revisions.

Do not create separate conflicting copies of the same user input. For
example, income stability entered on Screen 0 and confirmed on Screen 3
must map to one canonical field.

------------------------------------------------------------------------

# 3. Screen Specifications

## Screen 0 --- Basic Profile

### Purpose

Collect basic user information and initial income context. This is the
first screen in the onboarding journey.

### Page heading

**Let's get to know you**

### Supporting text

"Tell us a little about yourself so we can make your goal plan more
relevant."

### Inputs

  ------------------------------------------------------------------------
  Field            UI control                    Required Default /
                                                          behaviour
  ---------------- ---------------- --------------------- ----------------
  Name             Text input                         Yes Empty

  Age              Numeric input                      Yes Empty

  Employment       Dropdown                           Yes Select one
                                                          employment
                                                          category

  Monthly          ₹ numeric input                    Yes Empty
  take-home income                                        

  Income stability Single-select                      Yes No default
                   cards or radio                         
                   group                                  
  ------------------------------------------------------------------------

### Employment options

-   Student
-   Salaried
-   Self-employed
-   Business owner
-   Freelancer / Gig worker
-   Other

If the user selects Other, provide a short text field to specify the
employment type.

### Income stability options

-   **Stable:** My income is fixed and predictable every month.
-   **Variable:** My income changes, but I earn regularly.
-   **Uncertain:** My income is irregular or currently uncertain.

### Input behaviour and validation

-   Name cannot be blank.
-   Age must be a valid integer with minimum **18** and a configurable
    upper bound (initially **100**).
-   Monthly take-home income must be a non-negative number. Users with
    **₹0** monthly income may complete onboarding, then see: *"Planning
    paused — monthly income is required to generate an investment
    strategy."* Strategy generation and allocation remain disabled until
    valid income is provided.
-   Optional **"Try sample persona"** control prefills **only** Rohan's
    five known PRD fields (`Name`, `Age = 24`, `Employment = Software
    developer`, `Goal = Motorcycle`, `Duration = 24 months`), leaving
    all financial, income, expense, emergency-fund and risk fields blank.
-   Employment and income stability must each have one selection.
-   Use numeric keyboard/input mode for age and income on mobile.
-   Do not ask for PAN, Aadhaar, bank details or account credentials.

### Primary and secondary actions

  Action          Behaviour
  --------------- --------------------------------------------------
  Continue        Validate, save profile and navigate to Screen 1
  Save and Exit   Save all entered information and exit onboarding

### System behaviour

-   Store the income stability answer as the canonical initial value.
-   Screen 3 will map this answer to its more detailed risk-question
    wording and allow confirmation or editing.
-   No financial-engine calculation or Gemini call is required.

### Next screen

Screen 1 --- Goal Creation.

------------------------------------------------------------------------

## Screen 1 --- Goal Creation

### Purpose

Capture the user's financial goal, current estimated cost and target
duration.

### Page heading

**What are you saving for?**

### Supporting text

"Set a goal and tell us when you want to achieve it. We'll estimate how
much it may cost by then."

### Inputs

  ------------------------------------------------------------------------
  Field            UI control                    Required Behaviour
  ---------------- ---------------- --------------------- ----------------
  Goal category    Selectable cards                   Yes Choose a
                   or dropdown                            predefined
                                                          category or
                                                          Custom

  Goal name        Text input                         Yes User-defined
                                                          goal name

  Current          ₹ numeric input                    Yes Current price of
  estimated cost                                          the goal

  Target duration  Selectable                         Yes Select 6, 12,
                   options                                18, 24 or 36
                                                          months
  ------------------------------------------------------------------------

### Goal categories

-   Vehicle
-   Travel
-   Education
-   Technology
-   Lifestyle
-   Custom

Optional category examples may be shown as helper text: - Vehicle: bike
or car. - Travel: domestic or international trip. - Education: course or
higher studies. - Technology: laptop or phone. - Lifestyle: wedding or
major purchase.

If Custom is selected, allow the user to enter a custom category/name.

### Important input guidance

Ask for the current estimated price, not the future price. The user
should not be asked to calculate inflation or future cost. The financial
engine calculates the future target using the configured inflation
assumption.

### Input behaviour and validation

-   Goal category must be selected.
-   Goal name cannot be blank.
-   Current estimated cost must be greater than zero.
-   Duration must be between 6 and 36 months.
-   The duration options for the MVP are 6, 12, 18, 24 and 36 months.
-   Show the selected duration clearly.

### Primary and secondary actions

  Action          Behaviour
  --------------- ------------------------------------------------------
  Continue        Validate, save goal details and navigate to Screen 2
  Back            Return to Screen 0 and preserve profile inputs
  Save and Exit   Save progress and exit onboarding

### System behaviour

-   Store the current estimated goal cost as the present-day price.
-   Do not calculate or display a future goal price on this screen.
-   No Gemini call is required.
-   No allocation calculation is required.

### Next screen

Screen 2 --- Current Financial Position.

------------------------------------------------------------------------

## Screen 2 --- Current Financial Position

### Purpose

Understand the user's monthly financial position, existing goal funds,
emergency savings and sustainable contribution capacity.

### Page heading

**Let's understand your finances**

### Supporting text

"This helps us estimate how much you can comfortably set aside without
using money meant for emergencies."

### Inputs

  ------------------------------------------------------------------------
  Field            UI control                    Required Behaviour
  ---------------- ---------------- --------------------- ----------------
  Monthly          ₹ numeric input                    Yes Prefill from
  take-home income                                        Screen 0;
                                                          editable

  Monthly          ₹ numeric input                    Yes User enters
  essential                                               monthly
  expenses                                                necessary
                                                          expenses

  Existing savings ₹ numeric input                    Yes Goal-specific
  for this goal                                           savings; zero is
                                                          valid

  Existing         ₹ numeric input          If applicable Current market
  investments for                                         value of
  this goal                                               investments
                                                          earmarked for
                                                          this goal; zero
                                                          if none

  Current          ₹ numeric input                    Yes Separate
  emergency                                               emergency
  savings                                                 savings balance

  Maximum monthly  ₹ numeric input                    Yes User-declared
  contribution                                            comfortable
  capacity                                                monthly amount
                                                          for this goal
  ------------------------------------------------------------------------

### Helper text

**Monthly essential expenses** "Include rent, food, bills, transport,
EMIs and other necessary monthly expenses."

**Existing savings for this goal** "Only enter money already set aside
for this specific goal."

**Existing investments for this goal** "Enter the current value of
investments you have specifically earmarked for this goal. Do not
include retirement or unrelated investments."

**Current emergency savings** "Enter the amount you keep separately for
unexpected expenses. This money will be protected in your plan."

**Maximum monthly contribution capacity** "What is the maximum amount
you are comfortable setting aside for this goal every month?"

### Emergency Fund Floor information panel

Show a compact information panel explaining:

"Your emergency savings are treated as a protected reserve. We will not
count this money towards your goal or recommend using it for investments
towards this goal."

The required reserve is calculated using essential expenses and income
stability: - Very predictable income: 3 months of essential expenses. -
Mostly predictable income: 4 months. - Varies significantly: 6 months.

Do not ask the user to calculate the reserve manually.

### Input behaviour and validation

-   Prefill monthly take-home income from Screen 0.
-   Allow the user to edit the prefilled income. If changed, update the
    shared profile value.
-   All monetary inputs must be non-negative.
-   Zero is valid for existing goal savings, existing goal investments
    and emergency savings.
-   Maximum monthly contribution capacity may be zero, but the user
    should receive an explanation that a zero contribution may make the
    goal difficult to achieve.
-   If the declared maximum contribution exceeds monthly income minus
    essential expenses, show a warning and ask the user to review the
    amount. Do not silently reduce the value.
-   Do not count emergency savings as goal savings.
-   Do not count the same savings balance in more than one field.

### Calculations and system behaviour

Calculate or request from the financial engine: - Monthly surplus =
monthly take-home income − monthly essential expenses. - Required
emergency reserve = monthly essential expenses × coverage months based
on income stability. - Emergency reserve shortfall = max(0, required
reserve − current emergency savings). - Affordable monthly contribution
= min(user-declared maximum contribution, max(0, monthly surplus)).

If recurring obligations are not included in essential expenses, the
user must account for them before treating the remaining amount as
available.

The screen may show an informational estimate of the emergency reserve
after inputs are complete. The complete risk scoring and goal
calculations occur later.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Continue                            Validate, save financial position
                                      and navigate to Screen 3

  Back                                Return to Screen 1 and preserve
                                      inputs

  Save and Exit                       Save progress and exit onboarding
  -----------------------------------------------------------------------

### Next screen

Screen 3 --- Risk Tolerance Questionnaire.

------------------------------------------------------------------------

## Screen 3 --- Risk Tolerance Questionnaire

### Purpose

Understand the user's income predictability and investment risk
preference.

### Page heading

**Let's understand your comfort with risk**

### Supporting text

"Your income stability and comfort with market fluctuations help us set
sensible investment limits."

### Question 1

**How predictable is your monthly income?**

Options: - Very predictable. - Mostly predictable. - Varies
significantly.

### Prefill mapping

Map the answer from Screen 0: - Stable → Very predictable. - Variable →
Mostly predictable. - Uncertain → Varies significantly.

Show the mapped answer as preselected. Allow the user to confirm or
change it.

If the user changes the answer here, update the canonical
income-stability value used by the financial engine and emergency
reserve calculation.

### Question 2

**What matters more to you when investing?**

Options: - **Protecting my money:** I prefer stability and want to avoid
losses, even if growth is slower. - **Balancing safety and growth:** I
can accept some fluctuations for a reasonable chance of growth. -
**Growing my money, even with fluctuations:** I am comfortable with
market ups and downs for potentially higher growth.

### Input behaviour and validation

-   Both questions require exactly one answer.
-   No answer should be selected for Question 2 by default.
-   Preserve answers if the user navigates backwards.
-   Use accessible selectable cards or radio controls.

### System behaviour

The financial engine calculates: - Income stability score. - Emergency
fund adequacy score. - Monthly surplus score. - Risk capacity score. -
Risk tolerance score. - Goal-duration risk limit. - Permitted risk
score.

The scoring rules are defined in the PRD and financial engine
specification. Do not calculate these scores in the UI.

### Primary and secondary actions

  Action          Behaviour
  --------------- -----------------------------------------
  Continue        Save responses and navigate to Screen 4
  Back            Return to Screen 2 and preserve inputs
  Save and Exit   Save progress and exit onboarding

### Next screen

Screen 4 --- Review and Confirm Inputs.

------------------------------------------------------------------------

## Screen 4 --- Review and Confirm Inputs

### Purpose

Give the user a complete review of all information before running the
goal feasibility and allocation calculations.

### Page heading

**Review your details**

### Supporting text

"Check that everything looks right. You can edit any section before we
build your plan."

### Display sections

#### A. Basic profile

Display: - Name. - Age. - Employment. - Monthly take-home income. -
Income stability.

Action: **Edit profile** → Screen 0.

#### B. Goal details

Display: - Goal category. - Goal name. - Current estimated cost. -
Target duration.

Action: **Edit goal** → Screen 1.

#### C. Financial position

Display: - Monthly take-home income. - Monthly essential expenses. -
Existing goal-specific savings. - Existing goal-specific investments. -
Current emergency savings. - Maximum monthly contribution capacity.

Action: **Edit finances** → Screen 2.

#### D. Emergency reserve

Display: - Required emergency reserve. - Current emergency savings. -
Emergency reserve shortfall, if any. - Short explanation that emergency
savings are protected and excluded from the goal corpus.

#### E. Risk profile

Display: - Income stability answer. - Investment risk preference.

Action: **Edit risk profile** → Screen 3.

### Interaction behaviour

-   Each Edit action must return to the relevant screen with all
    previously entered values prefilled.
-   After an edit, the user must be able to return to Screen 4 and
    review updated values.
-   If an input changes, invalidate and recalculate any dependent
    results when the user confirms the inputs.
-   Do not show an allocation recommendation on this screen.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Confirm and Calculate               Validate all inputs, save
                                      confirmation and call the financial
                                      engine; proceed to Screen 5 when
                                      results are returned

  Back                                Return to Screen 3

  Save and Exit                       Save all inputs and exit onboarding
  -----------------------------------------------------------------------

### Loading and error states

While calculating, show a clear loading state such as "Building your
goal assessment...". If calculation fails, show a retry action and
retain all entered information.

### Next screen

Screen 5 --- Goal Feasibility Assessment.

------------------------------------------------------------------------

## Screen 5 --- Goal Feasibility Assessment

### Purpose

Show whether the user's goal is achievable under their current financial
circumstances and explain any funding gap.

### Page heading

**Here's how achievable your goal is**

### Supporting text

"Based on your goal, current savings and monthly contribution capacity."

### Required outputs

  -----------------------------------------------------------------------
  Output                              Display behaviour
  ----------------------------------- -----------------------------------
  Inflation-adjusted goal target      Prominent target amount and target
                                      date/duration

  Current goal corpus                 Eligible goal-specific savings plus
                                      earmarked investments

  Required emergency reserve          Show separately from goal funds

  Emergency reserve shortfall         Warning if current emergency
                                      savings are below required reserve

  Required monthly contribution       Show with the return assumption
                                      used

  Affordable monthly contribution     Show the amount the user can
                                      sustainably contribute

  Projected goal value                Show at the goal date under the
                                      stated scenario

  Funding shortfall                   Show amount below the target, if
                                      any

  Funded ratio                        Show percentage of target covered
                                      by projected value

  Feasibility status                  Achievable, Needs adjustment or
                                      Currently unfeasible
  -----------------------------------------------------------------------

### Recommended layout

1.  **Goal summary card:** goal name, duration and inflation-adjusted
    target.
2.  **Feasibility status card:** status label with a concise
    explanation.
3.  **Contribution comparison:** required monthly contribution versus
    affordable monthly contribution.
4.  **Projection card:** projected goal value and shortfall/surplus.
5.  **Emergency reserve card:** required reserve, current reserve and
    shortfall.
6.  **Assumptions note:** explain that projections use assumed returns
    and are not guaranteed.

### Feasibility status behaviour

-   Achievable: the currently selected strategy and contribution plan
    can reach the target within the selected duration.
-   Needs adjustment: the current plan falls short, but at least one
    permitted adjustment can close the gap (extending duration up to 36
    months, switching to Goal Achievement within permitted risk, or
    increasing monthly contribution within the sustainable limit).
-   Currently unfeasible: the target cannot be reached through any of
    these permitted adjustments.

Do not show Achievable merely because the goal could be funded by using
protected emergency savings. Do not recommend adjustments that violate
permitted risk or sustainable contribution limits.

### Gemini assistant

Show a visible **Ask Gemini** entry point on this screen.

Suggested prompts: - "Why is my goal currently unfeasible?" - "How much
more would I need to save each month?" - "What happens if I extend my
timeline?" - "Explain my emergency reserve."

Gemini must receive the financial-engine result as structured context.
It must not invent or independently calculate values.

For numerical what-if questions: 1. Gemini interprets the request. 2. It
sends structured changed parameters to the financial engine. 3. The
engine recalculates. 4. Gemini explains the returned result.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Continue to Strategies              Navigate to Screen 6

  Ask Gemini                          Open or expand the explanation
                                      assistant

  Edit inputs                         Return to the relevant earlier
                                      screen; recalculate after
                                      confirmation
  -----------------------------------------------------------------------

### Next screen

Screen 6 --- Investment Strategy and Allocation.

------------------------------------------------------------------------

## Screen 6 --- Investment Strategy and Allocation

### Purpose

Show two alternative investment strategies for the same goal and allow
the user to compare them.

### Page heading

**Choose how you want to approach your goal**

### Supporting text

"Compare a strategy focused on reaching your target with one focused on
minimising investment risk."

### Default view

**Goal Achievement** must be selected when the screen first opens.

### Strategy selector

Use a prominent two-option segmented control or toggle: - Goal
Achievement. - Risk Minimisation.

Switching between these options changes only the displayed strategy. It
must not change the saved active plan.

### Strategy A --- Goal Achievement

**Objective:** Maximise the estimated likelihood of reaching the target
within the user's permitted risk limits.

Display: - Strategy name and short explanation. - Recommended monthly
contribution. - Savings allocation percentage. - Debt allocation
percentage. - Equity allocation percentage. - Projected goal corpus. -
Projected funding gap or surplus. - Estimated probability of reaching
the goal, only if supported by simulations. - Key risks and assumptions.

### Strategy B --- Risk Minimisation

**Objective:** Minimise investment risk while maintaining a reasonable
chance of reaching the goal.

Display the same fields as Goal Achievement: - Recommended monthly
contribution. - Savings allocation. - Debt allocation. - Equity
allocation. - Projected goal corpus. - Projected funding gap or
surplus. - Estimated probability, only if supported. - Key risks and
assumptions.

Explain the trade-off clearly. For example, the lower-risk strategy may
reduce the projected goal value or require a higher monthly
contribution.

### Allocation visualisation

Use a simple donut chart or stacked bar for: - Savings. - Debt. -
Equity.

Show percentages and category labels. Ensure the displayed percentages
total 100%.

### Comparison behaviour

-   Switching strategy updates all displayed values to the selected
    strategy's returned engine output.
-   Both strategies must use the same underlying user profile and goal.
-   Do not independently recalculate allocation in the frontend.
-   Do not show a fabricated success probability.
-   Label all projections as estimates.
-   An illustrative allocation must never be presented as the actual
    recommendation.

### Explore alternatives

Provide an **Explore alternatives** action.

Behaviour: - Show other candidate allocations returned by the allocation
engine. - Each alternative must satisfy permitted-risk constraints. -
Display the same core metrics for each alternative. - Selecting an
alternative updates the proposed strategy selection only. - Do not
change the active baseline plan.

### Gemini assistant

Show **Ask Gemini** on this screen.

Suggested prompts: - "Why is this allocation recommended?" - "Why is the
equity exposure different?" - "What am I sacrificing by choosing Risk
Minimisation?" - "What happens if I increase my contribution?" -
"Compare both strategies for my goal."

Gemini may explain the selected strategy or request a recalculation for
a supported numerical scenario. It must not set allocation percentages
itself.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Select this strategy                Save selected strategy as proposed
                                      plan and navigate to Screen 7

  Explore alternatives                Display other engine-generated
                                      eligible allocations

  Ask Gemini                          Open explanation assistant

  Back                                Return to Screen 5
  -----------------------------------------------------------------------

### State rules

-   Default selected strategy is Goal Achievement.
-   Keep both strategy outputs available.
-   Selecting a strategy does not activate it.
-   The selected strategy becomes active only after Screen 7
    confirmation.

### Next screen

Screen 7 --- Final Plan Confirmation.

------------------------------------------------------------------------

## Screen 7 --- Final Plan Confirmation

### Purpose

Allow the user to review and confirm the selected strategy before
activating the goal plan.

### Page heading

**Your goal plan is ready**

### Supporting text

"Review your contribution and investment allocation before activating
your plan."

### Display sections

#### A. Goal summary

-   Goal name.
-   Inflation-adjusted target.
-   Goal duration and target date.

#### B. Selected strategy

-   Goal Achievement or Risk Minimisation.
-   Short strategy description.

#### C. Contribution plan

-   Recommended monthly contribution.
-   User's affordable monthly contribution.
-   Any difference between recommended and affordable contribution.

#### D. Investment allocation

-   Savings percentage.
-   Debt percentage.
-   Equity percentage.
-   Allocation chart.

#### E. Projected outcome

-   Projected goal value.
-   Projected funding gap or surplus.
-   Estimated probability, only if supported by simulations.
-   Return and simulation assumptions.

#### F. Emergency reserve

-   Required reserve.
-   Current reserve.
-   Any shortfall.
-   Clear statement that emergency savings are protected and excluded
    from goal funds.

#### G. Risks and assumptions

-   Explain that returns are estimates, not guarantees.
-   Highlight any material shortfall or risk.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Confirm Plan                        Save the selected strategy and
                                      allocation as the active baseline;
                                      activate goal tracking and navigate
                                      to Screen 8

  Edit Plan                           Return to Screen 6

  Back                                Return to Screen 5 as defined in
                                      the journey; preserve all user
                                      inputs and strategy outputs
  -----------------------------------------------------------------------

### Confirmation behaviour

-   Show a confirmation state after successful activation.
-   Store a versioned baseline plan.
-   Record the selected strategy, contribution, allocation and
    assumptions.
-   Do not activate the plan before the user selects Confirm Plan.
-   Do not execute any real investment transaction.

### Next screen

Screen 8 --- Goal Dashboard.

------------------------------------------------------------------------

## Screen 8 --- Goal Dashboard

### Purpose

Provide an ongoing view of goal progress, the active plan and the
alternative strategy.

### Page heading

**Your goal dashboard**

### Dashboard summary

Display: - Goal name. - Goal target amount. - Goal deadline. - Current
accumulated goal corpus. - Percentage of goal achieved. - Monthly
contribution progress. - Current active allocation. - Projected
completion amount. - Emergency reserve status.

If the current corpus is simulated or manually entered, label it
clearly.

### Strategy toggle

Display a nearby two-option toggle: - Goal Achievement. - Risk
Minimisation.

Default dashboard view: **Goal Achievement**.

Behaviour: - Both views remain accessible. - Switching views changes the
displayed strategy comparison. - Switching views does not modify the
active baseline. - Clearly distinguish the currently active plan from
the alternative comparison view. - Only an explicit approval action can
change the active baseline.

### Dashboard actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Ask Gemini                          Open assistant with current goal,
                                      active plan and latest engine
                                      results as context

  Simulate a change                   Open a scenario panel to test
                                      supported changes

  View allocation                     Show allocation details and
                                      assumptions

  Update contribution                 Allow the user to enter a revised
                                      contribution amount and recalculate
                                      the projection

  Review notification                 Open Screen 9 when a material event
                                      is pending
  -----------------------------------------------------------------------

### Simulate a change

Allow supported scenario changes such as: - Increasing or decreasing
monthly contribution. - Changing the goal timeline (**6, 12, 18, 24 or
36 months only**). - Testing the user's **active allocation blend**. -
Applying an enabled synthetic market scenario (`M14` disabled until
upper rate-change bound is configured; months `25–36` revert to baseline
assumptions; event multipliers apply to normal monthly equity growth
factor with drifting sleeves, no automatic rebalancing, and new
month-end contributions allocated by original target weights `(ws, wd,
we)`). - Changing relevant configured assumptions for demonstration.

Behaviour: - Run the scenario through the financial engine. - Show the
scenario result separately from the active baseline. - Do not save the
scenario as the active plan automatically. - Provide a clear way to
return to the baseline view.

### Monitoring behaviour

The dashboard compares updated actual, manually entered or simulated
portfolio values against the active baseline. Trigger Screen 9 when an
event changes feasibility status, causes the active plan to fall short
of the target, or (when already below target) increases the shortfall
by at least the configurable threshold (default: **5% of the
inflation-adjusted goal target**). Upside rallies must **not** trigger
risk alerts; if an upside event improves feasibility status, show a
**positive update** instead.

### Data labels

Use clear labels such as: - "Simulated portfolio value". - "Manually
updated balance". - "Last simulated update".

Never imply that the application is connected to a real bank or broker
if it is not.

------------------------------------------------------------------------

## Screen 9 --- Event Notification and Plan Reassessment

### Purpose

Notify the user when a material change may affect the current goal plan.

### Entry condition

This screen is conditional. It is shown when an event changes the
feasibility status, causes the active plan to fall short of the target,
or (when already below target) increases the shortfall by at least the
configurable threshold (initial default: **5% of the inflation-adjusted
goal target**). Upside rallies must not trigger risk alerts (if an
upside event improves feasibility status, display a positive update
instead).

### Possible triggers

-   Simulated market decline.
-   Simulated market rally (positive update only when feasibility status
    improves; never a risk alert).
-   Inflation assumption increase.
-   Interest-rate change.
-   Missed contribution.
-   Income disruption.
-   Portfolio underperformance.

### Notification content

Each notification must show: - Event title. - Short description of what
changed. - Why the event matters to the goal. - Whether the projected
goal value or funding gap has changed. - Whether the event is simulated
or based on a user-entered update.

Example: "Your goal portfolio has declined due to simulated market
movements. Your projected goal value is now below the original target."

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Review impact                       Recalculate the plan using updated
                                      event data and open Screen 10

  Ask Gemini                          Explain the event and its possible
                                      impact using engine outputs

  Dismiss                             Return to Screen 8 without changing
                                      the active baseline
  -----------------------------------------------------------------------

### System behaviour

-   Do not create notifications for immaterial changes.
-   Do not change the active allocation or contribution automatically.
-   Avoid repeatedly notifying the user about the same unresolved event.
-   Store the event and its status.
-   The user must be able to distinguish simulated events from actual
    manually entered changes.

### Next screen

Screen 10 when the user selects Review impact. Otherwise return to
Screen 8.

------------------------------------------------------------------------

## Screen 10 --- Revised Plan and Approval

### Purpose

Present an updated plan after a material event and let the user decide
whether to accept it.

### Page heading

**Your plan may need an adjustment**

### Supporting text

"Here's how the recent change affects your goal and what you could do
next."

### Display sections

#### A. What changed?

-   Event or updated input that triggered reassessment.
-   Original value and updated value.
-   Short explanation of why reassessment occurred.

#### B. Original versus revised outcome

  Metric                           Original plan                Revised projection
  ---------------------- ----------------------- ---------------------------------
  Projected goal value            Baseline value                Recalculated value
  Funding gap                       Baseline gap                  Recalculated gap
  Monthly contribution     Baseline contribution             Proposed contribution
  Allocation                 Baseline allocation   Proposed allocation, if changed

Show only relevant rows. Do not show a revised allocation if the engine
has not recommended one.

#### C. Proposed adjustment

-   Revised monthly contribution, if required.
-   Revised allocation, if required.
-   Projected value after adjustment.
-   Remaining funding gap or surplus.
-   Risks and assumptions.

#### D. Gemini explanation

Gemini explains: - Why the original projection changed. - Why the
proposed adjustment may help. - What trade-offs the user faces. - What
happens if the user keeps the existing plan.

Gemini must use the engine's returned values and must not independently
generate a revised plan.

### Primary and secondary actions

  -----------------------------------------------------------------------
  Action                              Behaviour
  ----------------------------------- -----------------------------------
  Accept Revised Plan                 Save the approved revision as the
                                      new active baseline

  Keep Existing Plan                  Retain the current baseline and
                                      record user acknowledgement of the
                                      projected risk or shortfall

  Explore Alternatives                Display other eligible
                                      engine-generated adjustments

  Ask Gemini                          Explain the revised projection or
                                      trade-offs
  -----------------------------------------------------------------------

### Approval behaviour

-   Accept Revised Plan updates the active baseline only after explicit
    user action.
-   Keep Existing Plan must not change the baseline.
-   Explore Alternatives must not change the baseline.
-   Dismissing or leaving this screen must not change the baseline.
-   Store the approved revision as a new plan version rather than
    overwriting the historical record.

### Return navigation

After accepting or keeping the existing plan, return to Screen 8 and
show the relevant updated status.

------------------------------------------------------------------------

# 4. Cross-Screen Behaviour and State Transitions

## 4.1 Back and edit behaviour

-   Back navigation must preserve all entered data.
-   Editing an earlier input must mark dependent calculations as stale.
-   Recalculate dependent outputs after the user confirms the updated
    inputs.
-   If the user changes goal cost or duration, recalculate the
    inflation-adjusted target and all downstream results.
-   If the user changes income, expenses or contribution capacity,
    recalculate affordability and feasibility.
-   If the user changes income stability or risk preference, recalculate
    risk scores and eligible allocations.
-   If the user changes emergency savings or expenses, recalculate
    emergency reserve adequacy and risk capacity.

## 4.2 Proposed versus active plan

Maintain three separate plan states:

1.  **Proposed plan:** selected on Screen 6 and awaiting confirmation on
    Screen 7.
2.  **Active baseline plan:** confirmed by the user on Screen 7 or
    updated through an approved revision on Screen 10.
3.  **Pending revised plan:** calculated after a reassessment event but
    awaiting user approval.

Do not conflate these states.

## 4.3 Strategy view switching

-   On Screen 6, Goal Achievement is the default.
-   On Screen 8, Goal Achievement is the default view.
-   The user can switch between Goal Achievement and Risk Minimisation.
-   A switch only changes the displayed strategy.
-   It must not update the active baseline or plan version.

## 4.4 Gemini request flow

For a question that only asks for an explanation: - Provide the current
screen's relevant engine outputs and assumptions to Gemini. - Gemini
responds in plain language.

For a request that changes a numerical assumption: - Gemini extracts the
supported parameter change. - The app validates the request. - The
financial engine recalculates. - Gemini explains the returned result. -
The result remains a scenario until the user explicitly confirms it.

## 4.5 Error and loading states

Every screen that invokes calculations or Gemini must provide: - Loading
state. - Success state. - Error state. - Retry behaviour. - Preservation
of the user's inputs.

Do not leave the user on an indefinite loading state. Do not clear a
form when an API call fails.

------------------------------------------------------------------------

# 5. Screen-to-Engine Integration Map

  -----------------------------------------------------------------------
  Screen                  Engine interaction      Required result
  ----------------------- ----------------------- -----------------------
  0 --- Basic Profile     None                    Store profile and
                                                  initial income
                                                  stability

  1 --- Goal Creation     Store inputs only       Goal data

  2 --- Financial         Basic affordability and Monthly surplus,
  Position                emergency reserve       reserve requirement and
                          calculations may be     affordable contribution
                          previewed               

  3 --- Risk Profile      Risk scoring after      Risk capacity,
                          inputs are complete     tolerance and permitted
                                                  risk

  4 --- Review            Validate and submit     Confirmed input payload
                          complete input set      

  5 --- Feasibility       Full goal-feasibility   Target, corpus,
                          calculation             contribution,
                                                  projection, shortfall
                                                  and status

  6 --- Strategy          Candidate generation    Goal Achievement and
                          and allocation          Risk Minimisation
                          evaluation              outputs

  7 --- Confirmation      Save selected strategy  Active baseline plan
                          as baseline             

  8 --- Dashboard         Monitoring and scenario Progress, current
                          calculations            projection and scenario
                                                  results

  9 --- Notification      Event evaluation and    Event details and
                          reassessment trigger    updated inputs

  10 --- Revised Plan     Recalculate proposed    Original/revised
                          revision                comparison and pending
                                                  revision
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 6. UI Components to Reuse

Build reusable components rather than designing each screen
independently.

Suggested components: - `AppHeader` - `OnboardingProgressBar` -
`ScreenContainer` - `SectionCard` - `TextField` - `CurrencyInput` -
`NumberInput` - `Dropdown` - `SelectableOptionCard` - `PrimaryButton` -
`SecondaryButton` - `SaveAndExitAction` - `MetricCard` -
`FeasibilityStatusCard` - `ContributionComparison` - `AllocationChart` -
`StrategyToggle` - `StrategySummary` - `EmergencyReserveCard` -
`GeminiAssistantPanel` - `NotificationCard` - `PlanComparisonTable` -
`LoadingState` - `ErrorState`

These are logical component names. The implementation may use different
names, but the behaviours and consistency must be preserved.

------------------------------------------------------------------------

# 7. Screen Completion Checklist

The application should not be considered screen-complete until the
following are true:

-   [ ] Screen 0 captures and saves the required profile details.
-   [ ] Screen 1 captures a goal category, name, current cost and
    duration.
-   [ ] Screen 2 separates emergency savings from goal-specific funds.
-   [ ] Screen 2 checks contribution capacity against monthly surplus.
-   [ ] Screen 3 captures income stability and risk preference.
-   [ ] Screen 4 displays all inputs and supports editing.
-   [ ] Screen 5 displays engine-calculated feasibility results and
    explains assumptions.
-   [ ] Screen 6 displays both strategies and defaults to Goal
    Achievement.
-   [ ] Screen 6 switching does not modify the active plan.
-   [ ] Screen 7 requires explicit confirmation before activation.
-   [ ] Screen 8 displays progress and both strategy views.
-   [ ] Screen 9 appears only when a material event occurs.
-   [ ] Screen 10 requires explicit approval before updating the
    baseline.
-   [ ] Back navigation preserves inputs.
-   [ ] Loading and error states are implemented.
-   [ ] Simulated and manually entered data are labelled accurately.
-   [ ] Gemini never independently changes financial calculations or
    allocations.
