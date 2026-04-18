# AI-EWS: Student Dropout Early Warning System

AI-EWS is a full-stack web application that predicts student dropout risk and provides school-level analytics.

- `Frontend`: React + Vite + Tailwind CSS
- `Backend`: FastAPI + ML model (`dropout_model.pkl`)
- `Goal`: Help schools identify at-risk students early and support intervention planning

## Features

- Single-student dropout risk prediction
- Risk probability and risk level (`High`, `Medium`, `Low`)
- Explanation highlights based on attendance, academic, and financial indicators
- Batch prediction via CSV upload
- School dashboard with risk distribution
- School dashboard with risk category counters
- School dashboard with feature importance visualization
- CSV report export

## Project Structure

```text
AP_Dropout_AI/
|- backend/
|  |- app.py
|  |- dropout_model.pkl
|- frontend/
|  |- src/
|  |- package.json
|  |- ...
|- test_students.csv
|- start_project.bat
|- requirements.txt
|- README.md
```

## Prerequisites

- Python `3.10+`
- Node.js `18+` and npm
- Optional: Conda environment if using `start_project.bat`

## Backend Setup

1. Create and activate a virtual environment (or use Conda).
2. Install Python dependencies:

```bash
pip install -r requirements.txt
```

3. Start backend:

```bash
uvicorn backend.app:app --reload
```

Backend runs at `http://127.0.0.1:8000`.

## Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Quick Start (Windows Script)

You can use:

```bat
start_project.bat
```

Current script expects a Conda environment named `dropout_env`.
If your environment name is different, edit [start_project.bat](start_project.bat).

## API Endpoints

### `POST /predict`

Predicts risk for one student.

Request body example:

```json
{
  "Age at enrollment": 17,
  "attendance": 82,
  "gender": "male",
  "Tuition fees up to date": 1,
  "Debtor": 0,
  "Scholarship holder": 1,
  "Curricular units 1st sem (approved)": 5,
  "Curricular units 2nd sem (approved)": 4,
  "term1Total": 6,
  "term2Total": 6
}
```

### `GET /feature-importance`

Returns model feature importance values used in dashboard visualization.

### `POST /predict-batch`

Accepts a CSV file upload and returns prediction results for each row.

Required CSV columns:

- `Curricular units 1st sem (approved)`
- `Curricular units 2nd sem (approved)`
- `Tuition fees up to date`
- `Debtor`
- `Scholarship holder`
- `Age at enrollment`
- `Gender`
- `attendance`

Use sample file: [test_students.csv](test_students.csv)

## Notes

- CORS is currently configured for `http://localhost:5173` in backend.
- ML model file `dropout_model.pkl` must exist in `backend/`.
- If `predict-batch` fails with form parsing errors, ensure `python-multipart` is installed.

## Troubleshooting

- Backend import/model errors: confirm `dropout_model.pkl` is present in `backend/`.
- Backend import/model errors: confirm dependencies are installed from `requirements.txt`.
- Frontend cannot connect to backend: ensure backend is running on `127.0.0.1:8000`.
- Frontend cannot connect to backend: ensure frontend is running on `localhost:5173`.
- CSV upload issues: validate column names exactly match required names.

## License

Add your preferred license here (for example, MIT).
