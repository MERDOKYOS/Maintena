import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createReport } from "../../services/reportService";

const SubmitReport = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    building: "",
    location: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createReport(formData);

      navigate("/student/reports");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Submit a Report</h1>
          <p>Tell us about a facility problem on campus.</p>
        </div>

        <Link to="/student/reports">Back to My Reports</Link>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        {error && <p className="error-message">{error}</p>}

        <label>Report Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Example: Broken classroom desk"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the problem..."
          rows="5"
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select a category</option>
          <option value="ELECTRICAL">Electrical</option>
          <option value="PLUMBING">Plumbing</option>
          <option value="FURNITURE">Furniture</option>
          <option value="INTERNET">Internet</option>
          <option value="CLASSROOM_EQUIPMENT">Classroom Equipment</option>
          <option value="BUILDING_MAINTENANCE">Building Maintenance</option>
          <option value="OTHER">Other</option>
        </select>

        <label>Building</label>
        <input
          type="text"
          name="building"
          value={formData.building}
          onChange={handleChange}
          placeholder="Example: Block A"
          required
        />

        <label>Specific Location</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          placeholder="Example: Room 204"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
};

export default SubmitReport;
