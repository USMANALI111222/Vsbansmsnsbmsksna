import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 3000;

// Static folder
app.use(express.static("public"));

// Uploads folder
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer setup
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// Upload route
app.post("/upload", upload.single("htmlfile"), (req, res) => {
  const userDomain = req.body.domain?.trim().toLowerCase() || "untitled";
  const uploadedFile = req.file;

  if (!uploadedFile) return res.send("No file uploaded.");

  // Rename file to domain name
  const newPath = path.join(uploadDir, `${userDomain}.html`);
  fs.renameSync(uploadedFile.path, newPath);

  // Redirect to view page
  res.redirect(`/view?id=${encodeURIComponent(userDomain)}`);
});

// Serve uploaded file content
app.get("/site/:id", (req, res) => {
  const id = req.params.id;
  const filePath = path.join(uploadDir, `${id}.html`);
  if (!fs.existsSync(filePath)) return res.status(404).send("Website not found!");
  res.sendFile(filePath);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));