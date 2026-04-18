# AI-EWS Project Theory Guide

## 1) What This Project Is

AI-EWS (AI Early Warning System) is a school-focused decision support tool that estimates student dropout risk from academic, attendance, and financial signals.  
It does **not** replace teachers or school leadership decisions; it provides an additional risk signal to support earlier intervention.

This project combines:

- A **FastAPI backend** for prediction and data processing
- A **React frontend** for teacher/admin interaction and dashboards
- A pre-trained machine learning model (`dropout_model.pkl`)

## 2) Why This Project Matters

Student dropout usually has multiple causes (attendance issues, weak academic progress, fee pressure, etc.).  
Schools often detect these signals late. This project aims to:

- Flag risk earlier
- Make risk visible through simple categories (`Low`, `Medium`, `High`)
- Help schools prioritize support for students who need faster action

## 3) Core Capabilities

The current system can:

- Predict risk for a **single student**
- Return:
- Risk probability (0 to 1)
- Risk category (Low/Medium/High)
- Basic explanation factors
- Process **batch CSV uploads** for multiple students
- Show **school-level dashboard summaries**
- Show **model feature importance** for transparency
- Export predictions to CSV

## 4) High-Level Architecture

### Frontend (`frontend/`)

- Built with React + Vite + Tailwind CSS
- Provides two user views:
- Student Risk Analyzer
- School Dashboard
- Collects form inputs and calls backend APIs
- Displays risk results and charts

### Backend (`backend/`)

- Built with FastAPI
- Loads trained model using `joblib`
- Exposes prediction endpoints
- Applies additional business logic on top of model output (attendance-based adjustment)

### Model (`dropout_model.pkl`)

- A trained classifier that outputs class + probability
- Consumes selected engineered features from student-related fields

## 5) Prediction Theory (How Risk Is Computed)

### Step 1: Input Collection

The UI collects key fields such as:

- Attendance
- Term approved subjects
- Tuition fee status
- Debtor status
- Scholarship status
- Age
- Gender

### Step 2: Model Input Construction

Backend creates a feature dictionary and a pandas DataFrame for model inference.

### Step 3: Base ML Prediction

Model returns:

- Predicted class (dropout / non-dropout)
- Probability score (`predict_proba`)

### Step 4: Attendance Adjustment Layer

Business logic modifies probability:

- If attendance `< 60`, risk probability increases
- If attendance `> 85`, risk probability decreases

This is a rule-based calibration intended to reflect school realities.

### Step 5: Risk Banding

Probability is converted into risk labels:

- `High Risk`
- `Medium Risk`
- `Low Risk`

Thresholds are currently fixed in backend logic.

### Step 6: Explanation Generation

Backend generates plain-language explanations from rules:

- Low pass ratio in term 1/term 2
- Poor attendance
- Fee status not up to date
- Financial difficulty flag

## 6) API Theory for New Developers

### `POST /predict`

- Input: one student payload
- Output: risk probability, risk level, explanation list
- Used by Student Risk Analyzer

### `GET /feature-importance`

- Output: ranked feature importances
- Used by dashboard explainability view

### `POST /predict-batch`

- Input: CSV file (multipart/form-data)
- Output: risk results per row
- Used by school-level bulk analysis

## 7) Dashboard Theory

School Dashboard is an aggregation layer over predictions:

- Total predicted students
- Count by risk level
- Percentage distribution by risk level
- Visual bars/charts for quick interpretation

This is operationally useful because school teams usually act at group level first, then drill down into individuals.

## 8) What The System Can and Cannot Do

### Can Do

- Provide fast, consistent risk screening
- Surface obvious at-risk patterns
- Support prioritization and reporting

### Cannot Do

- Guarantee true future dropout outcomes
- Capture all human/social context
- Replace counselor, teacher, or principal judgment

This is a probabilistic support tool, not an automated decision authority.

## 9) Data and Responsibility

Because this system handles student-related attributes:

- Use minimum required data
- Protect files and exports
- Avoid exposing raw student identifiers publicly
- Apply access controls in real deployments

If used in production, add stronger privacy controls and audit logs.

## 10) Practical Workflow for New Users

1. Run backend and frontend.
2. Open UI in browser.
3. Enter one student’s inputs and generate risk.
4. Review explanations and suggested actions.
5. For school-wide analysis, upload CSV.
6. Use dashboard counts/distribution to prioritize intervention plans.
7. Export report for staff review meetings.

## 11) Current Limitations

- Backend currently allows only configured CORS origins
- Explanations are rule-based, not full model explainers (e.g., SHAP)
- No user authentication/role management yet
- No long-term database/history module in the currently restored version

## 12) Recommended Future Improvements

- Add user roles (`Admin`, `Principal`, `Teacher`)
- Add historical trend tracking by student/class
- Add intervention tracking workflow
- Add robust model monitoring and periodic retraining
- Add confidence calibration and fairness checks
- Add audit logging and secure deployment profile

## 13) Bottom Line

AI-EWS is a practical early warning platform for education teams.  
Its strength is converting complex multi-factor student data into simple, actionable risk signals so support can happen earlier and more systematically.
