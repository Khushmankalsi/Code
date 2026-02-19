require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const session = require("express-session");

const app = express();

/*
=================================================
CORS CONFIG (CRITICAL FOR SESSION)
=================================================
*/
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

/*
=================================================
SESSION CONFIG (CROSS-PORT SAFE)
=================================================
*/
app.use(
  session({
    name: "smartmerge.sid",
    secret: process.env.SESSION_SECRET || "fallback_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    },
  }),
);

console.log("CLIENT_ID:", process.env.CLIENT_ID);

/*
=================================================
1️⃣ OAuth Redirect
=================================================
*/
app.get("/auth/github", (req, res) => {
  const redirectURL =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${process.env.CLIENT_ID}` +
    `&scope=repo`;

  res.redirect(redirectURL);
});

/*
=================================================
2️⃣ OAuth Callback
=================================================
*/
app.get("/auth/callback", async (req, res) => {
  const code = req.query.code;

  try {
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: "application/json" },
      },
    );

    const accessToken = tokenResponse.data.access_token;

    if (!accessToken) {
      return res.status(400).send("Failed to get access token");
    }

    req.session.accessToken = accessToken;

    console.log("Session stored:", req.session);

    res.redirect("http://localhost:5173/dashboard");
  } catch (err) {
    console.error(err.message);
    res.status(500).send("OAuth Error");
  }
});

/*
=================================================
3️⃣ Fetch Repositories
=================================================
*/
app.get("/repos", async (req, res) => {
  const token = req.session.accessToken;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const response = await axios.get("https://api.github.com/user/repos", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    res.json(response.data);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch repos" });
  }
});

/*
=================================================
4️⃣ Fetch Pull Requests (WITH mergeable status)
=================================================
*/
app.get("/prs/:owner/:repo", async (req, res) => {
  const token = req.session.accessToken;
  const { owner, repo } = req.params;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const pulls = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    const detailedPRs = await Promise.all(
      pulls.data.map(async (pr) => {
        const details = await axios.get(
          `https://api.github.com/repos/${owner}/${repo}/pulls/${pr.number}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        return details.data;
      }),
    );

    res.json(detailedPRs);
  } catch (err) {
    console.error("PR fetch error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch PRs" });
  }
});

/*
=================================================
5️⃣ Fetch Conflict Files
=================================================
*/
app.get("/conflicts/:owner/:repo/:prNumber", async (req, res) => {
  const token = req.session.accessToken;
  const { owner, repo, prNumber } = req.params;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    res.json(response.data);
  } catch (err) {
    console.error("Conflict fetch error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch conflict files" });
  }
});

/*
=================================================
6️⃣ Auto Resolve Conflict (Feature Branch Wins)
=================================================
*/
app.post("/resolve/:owner/:repo/:prNumber", async (req, res) => {
  const token = req.session.accessToken;
  const { owner, repo, prNumber } = req.params;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // Get PR details
    const prResponse = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    const headRef = prResponse.data.head.ref;

    // Get conflicting files
    const filesResponse = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}/files`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    for (const file of filesResponse.data) {
      const contentResponse = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/contents/${file.filename}?ref=${headRef}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const content = Buffer.from(
        contentResponse.data.content,
        "base64",
      ).toString("utf8");

      // 🔥 Simple Smart Merge Strategy
      const mergedContent = content;

      await axios.put(
        `https://api.github.com/repos/${owner}/${repo}/contents/${file.filename}`,
        {
          message: "SmartMerge auto resolved conflict",
          content: Buffer.from(mergedContent).toString("base64"),
          sha: contentResponse.data.sha,
          branch: headRef,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
    }

    res.json({ message: "Conflict resolved automatically!" });
  } catch (err) {
    console.error("Resolve error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to resolve conflict" });
  }
});

/*
=================================================
Start Server
=================================================
*/
app.listen(5000, () => {
  console.log("🚀 Backend running on http://localhost:5000");
});
