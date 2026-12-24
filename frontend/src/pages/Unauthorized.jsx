import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div>
      <h1>403 - Access Denied</h1>
      <p>You don't have permission to access this page.</p>
      <Link to="/">Go Home</Link>
    </div>
  );
};

export default Unauthorized;
