import { useEffect, useState } from "react";

const riskStyleMap = {
  "High Risk": {
    text: "text-rose-700",
    chip: "bg-rose-100 text-rose-700 border-rose-200",
    bar: "bg-rose-500",
  },
  "Medium Risk": {
    text: "text-amber-700",
    chip: "bg-amber-100 text-amber-700 border-amber-200",
    bar: "bg-amber-500",
  },
  "Low Risk": {
    text: "text-emerald-700",
    chip: "bg-emerald-100 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-500",
  },
};

const fieldBaseClass =
  "field-base w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200";
const selectFieldClass = `${fieldBaseClass} field-select`;

function App() {
  const [formData, setFormData] = useState({
    "Age at enrollment": 20,
    "Tuition fees up to date": 1,
    Debtor: 0,
    Gender: 1,
    "Scholarship holder": 0,
    "Curricular units 1st sem (approved)": 0,
    "Curricular units 2nd sem (approved)": 0,
    "Unemployment rate": 10.8,
    "Inflation rate": 1.4,
    GDP: 1.74,
    attendance: 75,
    gender: "male",
  });

  const [termData, setTermData] = useState({
    term1Total: 6,
    term1Passed: 0,
    term2Total: 6,
    term2Passed: 0,
  });

  const [batchResults, setBatchResults] = useState([]);
  const [batchLoading, setBatchLoading] = useState(false);
  const [view, setView] = useState("student");
  const [result, setResult] = useState(null);
  const [allResults, setAllResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [featureImportance, setFeatureImportance] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/feature-importance")
      .then((res) => res.json())
      .then((data) => setFeatureImportance(data))
      .catch((err) => console.error(err));
  }, []);

  const handleBatchUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

    try {
  setBatchLoading(true);
      const uploadData = new FormData();
      uploadData.append("file", file);

  const response = await fetch("http://127.0.0.1:8000/predict-batch", {
    method: "POST",
        body: uploadData,
  });

  const data = await response.json();
  if (data.error) {
    alert(data.error);
    return;
  }

  setBatchResults(data);
  setAllResults(
    data.map((item, index) => ({
      id: index + 1,
      ...item,
    }))
  );
    } catch (error) {
      console.error(error);
      alert("Unable to process CSV file. Please check the backend service.");
    } finally {
  setBatchLoading(false);
    }
};

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: Number(e.target.value),
    });
  };

  const handleTermChange = (e) => {
    setTermData({
      ...termData,
      [e.target.name]: Number(e.target.value),
    });
  };

    const handleSubmit = async () => {
    if (termData.term1Passed > termData.term1Total || termData.term2Passed > termData.term2Total) {
        alert("Subjects passed cannot be greater than total subjects.");
        return;
      }

    try {
      setLoading(true);
    const fullPayload = {
      "Marital status": 1,
      "Application mode": 8,
      "Application order": 5,
        Course: 2,
      "Daytime/evening attendance": 1,
      "Previous qualification": 1,
        Nacionality: 1,
      "Mother's qualification": 13,
      "Father's qualification": 10,
      "Mother's occupation": 6,
      "Father's occupation": 10,
        Displaced: 1,
      "Educational special needs": 0,
        International: 0,
      "Curricular units 1st sem (credited)": 0,
      "Curricular units 1st sem (enrolled)": 0,
      "Curricular units 1st sem (evaluations)": 0,
      "Curricular units 1st sem (approved)": termData.term1Passed,
      "Curricular units 1st sem (grade)": 0,
      "Curricular units 1st sem (without evaluations)": 0,
      "Curricular units 2nd sem (credited)": 0,
      "Curricular units 2nd sem (enrolled)": 0,
      "Curricular units 2nd sem (evaluations)": 0,
      "Curricular units 2nd sem (approved)": termData.term2Passed,
      "Curricular units 2nd sem (grade)": 0,
      "Curricular units 2nd sem (without evaluations)": 0,
      ...formData,
    };

    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
        headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullPayload),
    });

    const data = await response.json();
    setResult(data);
      setAllResults((prev) => [
        ...prev,
      {
          id: prev.length + 1,
        attendance: formData.attendance,
          ...data,
        },
    ]);
    } catch (error) {
      console.error(error);
      alert("Prediction failed. Please verify backend is running.");
    } finally {
    setLoading(false);
    }
  };

  const total = allResults.length;
  const highCount = allResults.filter((r) => r.risk_level === "High Risk").length;
  const mediumCount = allResults.filter((r) => r.risk_level === "Medium Risk").length;
  const lowCount = allResults.filter((r) => r.risk_level === "Low Risk").length;

  const highPercent = total ? (highCount / total) * 100 : 0;
  const mediumPercent = total ? (mediumCount / total) * 100 : 0;
  const lowPercent = total ? (lowCount / total) * 100 : 0;

  const exportToCSV = () => {
    if (allResults.length === 0) {
      alert("No data available to export.");
      return;
    }

    const headers = ["Student ID", "Risk Probability (%)", "Risk Level"];
    const rows = allResults.map((student) => [
      student.id,
      (student.risk_probability * 100).toFixed(1),
      student.risk_level,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "school_risk_report.csv");
    document.body.appendChild(link);
    link.click();
  };

  const riskTone = riskStyleMap[result?.risk_level] || riskStyleMap["Low Risk"];

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="panel-appear surface-card rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-xl backdrop-blur md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="mb-2 inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-cyan-700">
                AI-EWS PLATFORM
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 md:text-4xl">Student Dropout Early Warning System</h1>
              <p className="mt-3 max-w-3xl text-sm text-slate-600 md:text-base">
                Professional risk screening for individual students and school-level monitoring, powered by your dropout prediction model.
          </p>
        </div>
            <div className="grid w-full grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 md:w-80">
              <div className="surface-card rounded-xl bg-white p-3 text-center">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Total</p>
                <p className="text-xl font-bold text-slate-900">{total}</p>
              </div>
              <div className="surface-card rounded-xl bg-rose-50 p-3 text-center">
                <p className="text-[11px] uppercase tracking-wide text-rose-500">High</p>
                <p className="text-xl font-bold text-rose-700">{highCount}</p>
              </div>
              <div className="surface-card rounded-xl bg-emerald-50 p-3 text-center">
                <p className="text-[11px] uppercase tracking-wide text-emerald-500">Low</p>
                <p className="text-xl font-bold text-emerald-700">{lowCount}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="panel-appear panel-delay-1 inline-flex w-full flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white/80 p-2 shadow-sm backdrop-blur">
          <button
            onClick={() => setView("student")}
            className={`smooth-press rounded-xl px-5 py-2.5 text-sm font-semibold ${
              view === "student"
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            Student Risk Analyzer
          </button>
          <button
            onClick={() => setView("school")}
            className={`smooth-press rounded-xl px-5 py-2.5 text-sm font-semibold ${
              view === "school"
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            School Dashboard
          </button>
        </div>

        {view === "student" && (
          <div className="grid gap-6 lg:grid-cols-[1.35fr,1fr]">
            <section className="panel-appear panel-delay-1 surface-card rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg backdrop-blur md:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Student Information</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Form</span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Student Age</label>
                <input
                  type="number"
                  name="Age at enrollment"
                  value={formData["Age at enrollment"]}
                  onChange={handleChange}
                    className={fieldBaseClass}
                />
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Gender</label>
                <select
                  name="gender"
                  value={formData.gender || "male"}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className={selectFieldClass}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Are tuition fees up to date?</label>
                <select
                  name="Tuition fees up to date"
                  value={formData["Tuition fees up to date"]}
                  onChange={handleChange}
                    className={selectFieldClass}
                >
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Any school-fee financial difficulty?</label>
                <select
                  name="Debtor"
                    value={formData.Debtor}
                  onChange={handleChange}
                    className={selectFieldClass}
                >
                  <option value={0}>No / Not aware</option>
                  <option value={1}>Yes</option>
                </select>
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Scholarship holder</label>
                <select
                  name="Scholarship holder"
                  value={formData["Scholarship holder"]}
                  onChange={handleChange}
                    className={selectFieldClass}
                >
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Attendance Percentage</label>
                <input
                  type="number"
                  name="attendance"
                  value={formData.attendance || 75}
                    onChange={(e) => setFormData({ ...formData, attendance: Number(e.target.value) })}
                    className={fieldBaseClass}
                  />
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Total Subjects (1st Term)</label>
                <input
                  type="number"
                  name="term1Total"
                  value={termData.term1Total}
                  onChange={handleTermChange}
                    className={fieldBaseClass}
                />
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Passed Subjects (1st Term)</label>
                <input
                  type="number"
                  name="term1Passed"
                  value={termData.term1Passed}
                  onChange={handleTermChange}
                    className={fieldBaseClass}
                />
                {termData.term1Passed > termData.term1Total && (
                    <p className="mt-1 text-xs text-rose-600">Passed subjects cannot exceed total subjects.</p>
                )}
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Total Subjects (2nd Term)</label>
                <input
                  type="number"
                  name="term2Total"
                  value={termData.term2Total}
                  onChange={handleTermChange}
                    className={fieldBaseClass}
                />
              </div>

              <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Passed Subjects (2nd Term)</label>
                <input
                  type="number"
                  name="term2Passed"
                  value={termData.term2Passed}
                  onChange={handleTermChange}
                    className={fieldBaseClass}
                />
                {termData.term2Passed > termData.term2Total && (
                    <p className="mt-1 text-xs text-rose-600">Passed subjects cannot exceed total subjects.</p>
                )}
              </div>
            </div>

            <button
              onClick={handleSubmit}
                disabled={loading}
                className="smooth-press mt-6 inline-flex items-center rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Analyzing..." : "Analyze Dropout Risk"}
            </button>
            </section>

            <section className="panel-appear panel-delay-2 surface-card rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg backdrop-blur md:p-8">
              <h2 className="text-xl font-bold text-slate-900">Risk Assessment</h2>
              {!result ? (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
                  Submit student data to generate the risk summary and intervention recommendations.
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm text-slate-600">Dropout Risk Probability</p>
                    <p className="mt-1 text-3xl font-extrabold text-slate-900">{(result.risk_probability * 100).toFixed(1)}%</p>
                    <span className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${riskTone.chip}`}>
                      {result.risk_level}
                    </span>
          </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Detected Drivers</h3>
                    <ul className="space-y-2">
                    {result.explanations.map((item, index) => (
                        <li key={index} className="row-rise rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                          {item}
                        </li>
                    ))}
                  </ul>
              </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Recommended Action</h3>
                {result.risk_level === "High Risk" && (
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="rounded-xl bg-rose-50 px-3 py-2">Arrange a parent-teacher meeting.</li>
                        <li className="rounded-xl bg-rose-50 px-3 py-2">Provide academic support sessions.</li>
                        <li className="rounded-xl bg-rose-50 px-3 py-2">Review financial aid or scholarship eligibility.</li>
                        <li className="rounded-xl bg-rose-50 px-3 py-2">Monitor attendance weekly.</li>
                  </ul>
                )}
                {result.risk_level === "Medium Risk" && (
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="rounded-xl bg-amber-50 px-3 py-2">Monitor academic progress monthly.</li>
                        <li className="rounded-xl bg-amber-50 px-3 py-2">Encourage regular attendance.</li>
                        <li className="rounded-xl bg-amber-50 px-3 py-2">Provide mentoring support if needed.</li>
                  </ul>
                )}
                {result.risk_level === "Low Risk" && (
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li className="rounded-xl bg-emerald-50 px-3 py-2">Continue regular monitoring.</li>
                        <li className="rounded-xl bg-emerald-50 px-3 py-2">Encourage consistent performance.</li>
                  </ul>
                )}
              </div>
            </div>
          )}   
            </section>
          </div>
        )}

        {view === "school" && (
          <section className="panel-appear panel-delay-1 surface-card rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg backdrop-blur md:p-8">
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">School Risk Dashboard</h2>
                <p className="text-sm text-slate-600">Monitor aggregate risk trends and prioritize high-risk interventions.</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="smooth-press inline-flex cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <input type="file" accept=".csv" onChange={handleBatchUpload} className="hidden" />
                  Upload Student CSV
              </label>
              <button
                onClick={exportToCSV}
                  className="smooth-press rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Export CSV Report
              </button>
              </div>
            </div>

            {batchLoading && <p className="mb-4 text-sm text-slate-500">Processing file...</p>}

            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="surface-card rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Total Students</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{total}</p>
              </div>
              <div className="surface-card rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-xs uppercase tracking-wide text-rose-500">High Risk</p>
                <p className="mt-1 text-2xl font-extrabold text-rose-700">{highCount}</p>
              </div>
              <div className="surface-card rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs uppercase tracking-wide text-amber-500">Medium Risk</p>
                <p className="mt-1 text-2xl font-extrabold text-amber-700">{mediumCount}</p>
              </div>
              <div className="surface-card rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs uppercase tracking-wide text-emerald-500">Low Risk</p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">{lowCount}</p>
              </div>
            </div>

            <div className="mb-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 text-sm font-semibold text-slate-700">Risk Distribution</p>
              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="flex h-full w-full">
                  <div className="bar-animate bg-rose-500" style={{ width: `${highPercent}%` }}></div>
                  <div className="bar-animate bg-amber-500" style={{ width: `${mediumPercent}%` }}></div>
                  <div className="bar-animate bg-emerald-500" style={{ width: `${lowPercent}%` }}></div>
                </div>
                </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                <span>High Risk: {highPercent.toFixed(1)}%</span>
                <span>Medium Risk: {mediumPercent.toFixed(1)}%</span>
                <span>Low Risk: {lowPercent.toFixed(1)}%</span>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="surface-card rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="mb-4 text-lg font-bold text-slate-900">Feature Importance</h3>
              {featureImportance.length === 0 ? (
                  <p className="text-sm text-slate-500">Loading feature importance...</p>
              ) : (
                  <div className="space-y-3">
                    {featureImportance.map((item, index) => (
                      <div key={index} className="row-rise">
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="text-slate-700">{item.feature}</span>
                          <span className="font-medium text-slate-500">{(item.importance * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-3 rounded-full bg-slate-100">
                          <div className="bar-animate h-3 rounded-full bg-cyan-500" style={{ width: `${item.importance * 100}%` }}></div>
                        </div>
                    </div>
                    ))}
                  </div>
              )}
            </div>

              <div className="surface-card rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="mb-4 text-lg font-bold text-slate-900">Batch Processing Summary</h3>
                <p className="text-sm text-slate-600">
                  Processed entries: <span className="font-semibold text-slate-900">{batchResults.length}</span>
                </p>
                <p className="mt-2 text-sm text-slate-600">Use CSV upload for quick school-wide risk checks and export the report.</p>
              </div>
            </div>

            <div className="mt-8 surface-card rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 text-lg font-bold text-slate-900">Students Requiring Immediate Attention</h3>
              {highCount === 0 ? (
                <p className="text-sm text-slate-500">No high-risk students identified yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-100 text-left text-slate-700">
                        <th className="px-4 py-3 font-semibold">Student ID</th>
                        <th className="px-4 py-3 font-semibold">Risk Probability</th>
                        <th className="px-4 py-3 font-semibold">Risk Level</th>
                        <th className="px-4 py-3 font-semibold">Recommended Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allResults
                        .filter((r) => r.risk_level === "High Risk")
                        .map((student) => (
                          <tr key={student.id} className="row-rise border-t border-slate-200">
                            <td className="px-4 py-3 text-slate-700">{student.id}</td>
                            <td className="px-4 py-3 text-slate-700">{(student.risk_probability * 100).toFixed(1)}%</td>
                            <td className={`px-4 py-3 font-semibold ${riskStyleMap["High Risk"].text}`}>{student.risk_level}</td>
                            <td className="px-4 py-3 text-slate-700">Immediate parent meeting and academic review</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
