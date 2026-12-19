import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/reports";

function App() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    itemName: "", description: "", location: "",
    date: "", reportType: "Lost"
  });

  // Load reports from MongoDB through the API
  const getReports = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setReports(data);
    } catch (error) {
      setMessage("Error: " + error.message + " Make sure the backend and MongoDB are running.");
    }
  };

  useEffect(() => {
    getReports();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.itemName.trim() || !form.description.trim() ||
        !form.location.trim() || !form.date || !form.reportType) {
      setMessage("Please fill in all fields.");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage("Report added successfully.");
      setForm({
        itemName: "", description: "", location: "",
        date: "", reportType: "Lost"
      });
      getReports();
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  const deleteReport = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage("Report deleted successfully.");
      getReports();
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  const filteredReports = reports.filter((report) =>
    report.itemName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <header className="header">
        <div className="brand">🎓 Campus Connect</div>
        <div className="header-text">
          <h1>Campus Lost &amp; Found</h1>
          <p>Lost something? Found something? Help it find its way home.</p>
        </div>
      </header>

      <main>
        <section className="intro">
          <div>
            <span className="eyebrow">COLLEGE COMMUNITY</span>
            <h2>One campus. A little more helpful.</h2>
            <p>Report an item or search the latest lost and found posts.</p>
          </div>
          <div className="intro-icon">🔎</div>
        </section>

        <section className="panel">
          <h2>Submit a report</h2>
          <p className="muted">Enter the item details below. All fields are required.</p>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>Item name
                <input name="itemName" value={form.itemName} onChange={handleChange}
                  placeholder="e.g. Black water bottle" required />
              </label>
              <label>Report type
                <select name="reportType" value={form.reportType} onChange={handleChange}>
                  <option value="Lost">Lost item</option>
                  <option value="Found">Found item</option>
                </select>
              </label>
              <label className="full">Description
                <textarea name="description" value={form.description} onChange={handleChange}
                  placeholder="Add details that can help identify the item" required />
              </label>
              <label>Location
                <input name="location" value={form.location} onChange={handleChange}
                  placeholder="e.g. Library" required />
              </label>
              <label>Date
                <input type="date" name="date" value={form.date} onChange={handleChange} required />
              </label>
            </div>
            <button className="primary" type="submit">＋ Add report</button>
          </form>
          {message && <p className="message" role="status">{message}</p>}
        </section>

        <section className="reports-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">COMMUNITY BOARD</span>
              <h2>Recent reports</h2>
            </div>
            <span className="count">{filteredReports.length} reports</span>
          </div>
          <input className="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="⌕  Search by item name..." aria-label="Search by item name" />

          {filteredReports.length === 0 ? (
            <div className="empty">
              <div>📭</div>
              <h3>No reports found</h3>
              <p>Try another item name or add a new report.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Item</th><th>Type</th><th>Location</th><th>Date</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr key={report._id}>
                      <td><strong>{report.itemName}</strong><small>{report.description}</small></td>
                      <td><span className={`tag ${report.reportType.toLowerCase()}`}>{report.reportType}</span></td>
                      <td>{report.location}</td>
                      <td>{report.date}</td>
                      <td><button className="delete" onClick={() => deleteReport(report._id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <footer>Campus Lost &amp; Found Portal · Helping items get back to their owners</footer>
    </div>
  );
}

export default App;
