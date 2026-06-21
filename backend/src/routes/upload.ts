import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { fileExt, saveImage, uploadMiddleware } from "../lib/upload.js";

const router = Router();

router.post("/", authenticate, uploadMiddleware.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  try {
    const url = await saveImage(req.file.buffer, fileExt(req.file.mimetype));
    return res.json({ data: { url } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Upload failed";
    return res.status(500).json({ error: msg });
  }
});

export default router;
