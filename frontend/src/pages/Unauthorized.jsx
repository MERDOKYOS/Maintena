import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <main className="unauthorized-container">
      <section className="unauthorized-card">
        <span className="unauthorized-code">403</span>
        <h1>Access denied</h1>
        <p>You don't have permission to access this page.</p>
        <Link to="/">Go to home</Link>
      </section>
    </main>
  );
};

export default Unauthorized;
