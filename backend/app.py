from fastapi import FastAPI
from fastapi import UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import joblib
import numpy as np
import pandas as pd
import io
import os


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # exact frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model safely
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "dropout_model.pkl")
model = joblib.load(model_path)

# Exact feature order used during training
FEATURE_ORDER = [
    'Marital status',
    'Application mode',
    'Application order',
    'Course',
    'Daytime/evening attendance',
    'Previous qualification',
    'Nacionality',
    "Mother's qualification",
    "Father's qualification",
    "Mother's occupation",
    "Father's occupation",
    'Displaced',
    'Educational special needs',
    'Debtor',
    'Tuition fees up to date',
    'Gender',
    'Scholarship holder',
    'Age at enrollment',
    'International',
    'Curricular units 1st sem (credited)',
    'Curricular units 1st sem (enrolled)',
    'Curricular units 1st sem (evaluations)',
    'Curricular units 1st sem (approved)',
    'Curricular units 1st sem (grade)',
    'Curricular units 1st sem (without evaluations)',
    'Curricular units 2nd sem (credited)',
    'Curricular units 2nd sem (enrolled)',
    'Curricular units 2nd sem (evaluations)',
    'Curricular units 2nd sem (approved)',
    'Curricular units 2nd sem (grade)',
    'Curricular units 2nd sem (without evaluations)',
    'Unemployment rate',
    'Inflation rate',
    'GDP'
]

@app.post("/predict")
def predict(data: dict):

    # Extract clean frontend fields
    age = data.get("Age at enrollment", 17)
    attendance = data.get("attendance", 75)
    gender = data.get("gender", "male")

    term1_passed = data.get("Curricular units 1st sem (approved)", 0)
    term2_passed = data.get("Curricular units 2nd sem (approved)", 0)

    fees_status = data.get("Tuition fees up to date", 1)
    scholarship = data.get("Scholarship holder", 0)
    financial_difficulty = data.get("Debtor", 0)

    # Convert gender to numeric (simple mapping)
    gender_numeric = 1 if gender == "male" else 0

    # Build full feature dictionary with safe defaults
    model_input = {
        "Curricular units 1st sem (approved)": term1_passed,
        "Curricular units 2nd sem (approved)": term2_passed,
        "Tuition fees up to date": fees_status,
        "Debtor": financial_difficulty,
        "Scholarship holder": scholarship,
        "Age at enrollment": age,
        "Gender": gender_numeric,
    }

    input_df = pd.DataFrame([model_input])

    # Now override only relevant fields
    model_input["Curricular units 1st sem (approved)"] = term1_passed
    model_input["Curricular units 2nd sem (approved)"] = term2_passed
    model_input["Tuition fees up to date"] = fees_status
    model_input["Debtor"] = financial_difficulty
    model_input["Scholarship holder"] = scholarship
    model_input["Age at enrollment"] = age
    model_input["Gender"] = gender_numeric

    # Convert to correct order
    input_df = pd.DataFrame([model_input])

    prediction = model.predict(input_df)[0]
    probability = model.predict_proba(input_df)[0][1]

    # Attendance adjustment (soft logic layer)
    if attendance < 60:
        probability += 0.10
    elif attendance > 85:
        probability -= 0.05

    probability = max(0, min(probability, 1))

    if probability >= 0.75:
        risk_level = "High Risk"
    elif probability >= 0.45:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"

    explanations = []

    if data.get("term1Total") and data.get("term1Total") > 0:
        term1_ratio = term1_passed / data.get("term1Total")
        if term1_ratio < 0.4:
            explanations.append("Low academic performance in 1st Term")

    if data.get("term2Total") and data.get("term2Total") > 0:
        term2_ratio = term2_passed / data.get("term2Total")
        if term2_ratio < 0.4:
            explanations.append("Low academic performance in 2nd Term")

    if attendance < 60:
        explanations.append("Poor attendance record")

    if fees_status == 0:
        explanations.append("Tuition fees not up to date")

    if financial_difficulty == 1:
        explanations.append("Reported financial difficulty")

    if not explanations:
        explanations.append("Performance within expected range")

    return {
        "dropout_prediction": int(prediction),
        "risk_probability": round(probability, 3),
        "risk_level": risk_level,
        "explanations": explanations
    }

feature_names = [
    "Curricular units 1st sem (approved)",
    "Curricular units 2nd sem (approved)",
    "Tuition fees up to date",
    "Debtor",
    "Scholarship holder",
    "Age at enrollment",
    "Gender",
]

@app.get("/feature-importance")
def get_feature_importance():

    importances = model.feature_importances_

    feature_importance_data = [
        {
            "feature": feature_names[i],
            "importance": float(importances[i])
        }
        for i in range(len(feature_names))
    ]

    # Sort by importance
    feature_importance_data.sort(
        key=lambda x: x["importance"],
        reverse=True
    )

    return feature_importance_data

@app.post("/predict-batch")
async def predict_batch(file: UploadFile = File(...)):

    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))

    required_columns = [
        "Curricular units 1st sem (approved)",
        "Curricular units 2nd sem (approved)",
        "Tuition fees up to date",
        "Debtor",
        "Scholarship holder",
        "Age at enrollment",
        "Gender",
        "attendance"
    ]

    for col in required_columns:
        if col not in df.columns:
            return {"error": f"Missing required column: {col}"}

    results = []

    for _, row in df.iterrows():

        model_input = {
            "Curricular units 1st sem (approved)": row["Curricular units 1st sem (approved)"],
            "Curricular units 2nd sem (approved)": row["Curricular units 2nd sem (approved)"],
            "Tuition fees up to date": row["Tuition fees up to date"],
            "Debtor": row["Debtor"],
            "Scholarship holder": row["Scholarship holder"],
            "Age at enrollment": row["Age at enrollment"],
            "Gender": row["Gender"],
        }

        input_df = pd.DataFrame([model_input])

        prediction = model.predict(input_df)[0]
        probability = model.predict_proba(input_df)[0][1]

        # Attendance adjustment
        attendance = row["attendance"]
        if attendance < 60:
            probability += 0.10
        elif attendance > 85:
            probability -= 0.05

        probability = max(0, min(probability, 1))

        if probability >= 0.7:
            risk_level = "High Risk"
        elif probability >= 0.4:
            risk_level = "Medium Risk"
        else:
            risk_level = "Low Risk"

        results.append({
            "risk_probability": round(float(probability), 3),
            "risk_level": risk_level
        })

    return results
