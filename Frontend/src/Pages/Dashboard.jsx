import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [repos, setRepos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/repos", {
        withCredentials: true, // VERY IMPORTANT
      })
      .then((res) => {
        console.log("Repos:", res.data);
        setRepos(res.data);
      })
      .catch((err) => {
        console.error("Error fetching repos:", err.response?.data || err);
      });
  }, []);

  return (
    <div style={{ padding: "40px" }}>
      <h1>Your Repositories</h1>

      {repos.length === 0 && <p>No repositories found.</p>}

      {repos.map((repo) => (
        <div
          key={repo.id}
          style={{
            border: "1px solid #ccc",
            padding: "15px",
            marginBottom: "10px",
            borderRadius: "6px",
          }}
        >
          <h3>{repo.name}</h3>
          <p>{repo.description || "No description"}</p>

          <button
            onClick={() => navigate(`/repo/${repo.owner.login}/${repo.name}`)}
          >
            View Pull Requests
          </button>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;
