import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  const { category, province } = req.query;
  const vendors = await prisma.vendor.findMany({
    where: {
      ...(category ? { category: category as never } : {}),
      ...(province ? { province: { contains: String(province), mode: "insensitive" } } : {}),
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    include: {
      reviews: { select: { rating: true } },
    },
  });

  const data = vendors.map((v) => {
    const ratings = v.reviews.map((r) => r.rating);
    const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;
    const { reviews, ...rest } = v;
    return { ...rest, rating: avg, reviewCount: ratings.length };
  });
  return res.json({ data });
});

router.get("/categories", (_req, res) => {
  const categories = [
    "CATERING", "MUSIC", "FLOWERS", "PHOTOGRAPHY", "VENUE",
    "DRESS", "TRANSPORT", "DECORATION", "MAKEUP", "MC", "OTHER",
  ];
  return res.json({ data: categories });
});

router.get("/:id", async (req, res) => {
  const vendor = await prisma.vendor.findUnique({
    where: { id: req.params.id },
    include: { reviews: { orderBy: { createdAt: "desc" }, take: 20 } },
  });
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });

  const avg =
    vendor.reviews.length > 0
      ? vendor.reviews.reduce((s, r) => s + r.rating, 0) / vendor.reviews.length
      : null;

  return res.json({ data: { ...vendor, rating: avg } });
});

router.use(authenticate);

const registerSchema = z.object({
  businessName: z.string().min(1),
  businessNameKh: z.string().optional(),
  category: z.enum([
    "CATERING", "MUSIC", "FLOWERS", "PHOTOGRAPHY", "VENUE",
    "DRESS", "TRANSPORT", "DECORATION", "MAKEUP", "MC", "OTHER",
  ]),
  province: z.string().min(1),
  phone: z.string().min(1),
  facebookUrl: z.string().optional(),
  telegramUrl: z.string().optional(),
  description: z.string().optional(),
  priceFrom: z.number().optional(),
  priceTo: z.number().optional(),
});

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const existing = await prisma.vendor.findUnique({ where: { userId: req.user!.id } });
  if (existing) return res.status(409).json({ error: "Vendor profile already exists" });

  const vendor = await prisma.vendor.create({
    data: { userId: req.user!.id, ...parsed.data, portfolioUrls: [] },
  });
  await prisma.user.update({
    where: { id: req.user!.id },
    data: { role: "VENDOR" },
  });
  return res.status(201).json({ data: vendor });
});

router.post("/:id/review", async (req, res) => {
  const schema = z.object({
    userName: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const vendor = await prisma.vendor.findUnique({ where: { id: req.params.id } });
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });

  const review = await prisma.vendorReview.create({
    data: { vendorId: vendor.id, ...parsed.data },
  });
  return res.status(201).json({ data: review });
});

export default router;
