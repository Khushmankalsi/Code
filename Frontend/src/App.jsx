import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import RepoViewer from "./pages/RepoViewer";
import ConflictViewer from "./pages/ConflictViewer";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/repo/:owner/:repo" element={<RepoViewer />} />
      <Route path="/conflict" element={<ConflictViewer />} />
    </Routes>
  );
}

export default App;
