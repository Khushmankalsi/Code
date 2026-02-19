import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

function RepoViewer() {
  const { owner, repo } = useParams();
  const [prs, setPRs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`http://localhost:5000/prs/${owner}/${repo}`, {
        withCredentials: true,
      })
      .then((res) => {
        console.log("PR DATA:", res.data);
        setPRs(res.data);
      })
      .catch((err) => {
        console.error("Error:", err.response?.data || err);
      });
  }, [owner, repo]);

  return (
    <div style={{ padding: "40px" }}>
      <h2>Pull Requests</h2>

      {prs.length === 0 && <p>No pull requests found.</p>}

      {prs.map((pr) => (
        <div
          key={pr.id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h4>{pr.title}</h4>
          <p>Mergeable: {String(pr.mergeable)}</p>

          {pr.mergeable === false && (
            <button
              onClick={() =>
                navigate("/conflict", {
                  state: {
                    pr,
                    owner,
                    repo,
                  },
                })
              }
            >
              Resolve Conflict
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default RepoViewer;
