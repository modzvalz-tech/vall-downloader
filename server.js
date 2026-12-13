
const express = require("express");
const cors = require("cors");
const { execFile } = require("child_process");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

function isAllowedUrl(value) {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase();

    const allowed = [
      "tiktok.com",
      "instagram.com",
      "facebook.com",
      "fb.watch"
    ];

    return u.protocol === "https:" &&
      allowed.some(
        d => host === d || host.endsWith("." + d)
      );
  } catch {
    return false;
  }
}

app.get("/", (req, res) => {
  res.json({
    app: "VaLL Downloader",
    status: "online"
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/download", (req, res) => {
  const { url, mode } = req.body || {};

  if (!isAllowedUrl(url)) {
    return res.status(400).json({
      error: "Link tidak valid atau platform tidak didukung."
    });
  }

  if (mode !== "video") {
    return res.status(501).json({
      error: "Mode ini belum tersedia."
    });
  }

  execFile(
    "yt-dlp",
    [
      "--dump-single-json",
      "--no-warnings",
      "--no-playlist",
      "-f",
      "best[ext=mp4]/best",
      url
    ],
    {
      timeout: 90000,
      maxBuffer: 10 * 1024 * 1024
    },
    (error, stdout) => {
      if (error) {
        return res.status(422).json({
          error: "Gagal mengambil media. Periksa link publik."
        });
      }

      try {
        const info = JSON.parse(stdout);

        if (!info.url) throw new Error("URL tidak tersedia");

        res.json({
          title: info.title || "Video",
          downloadUrl: info.url
        });
      } catch {
        res.status(500).json({
          error: "Gagal membaca media."
        });
      }
    }
  );
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("VaLL Downloader berjalan di port " + PORT);
});
                                
