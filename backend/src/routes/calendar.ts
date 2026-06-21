import { Router } from "express";
import { z } from "zod";
import { formatLunar, getLunarForDate, getLunarMonthGrid } from "../lib/khmerLunar.js";

const router = Router();

router.get("/lunar", (req, res) => {
  const date = String(req.query.date ?? new Date().toISOString().slice(0, 10));
  const locale = req.query.locale === "en" ? "en" : "km";
  const lunar = getLunarForDate(date);
  return res.json({
    data: {
      ...lunar,
      formatted: formatLunar(date, locale),
    },
  });
});

router.get("/lunar/month", (req, res) => {
  const year = Number(req.query.year ?? new Date().getFullYear());
  const month = Number(req.query.month ?? new Date().getMonth() + 1);
  if (!year || month < 1 || month > 12) {
    return res.status(400).json({ error: "Invalid year or month" });
  }
  const days = getLunarMonthGrid(year, month);
  return res.json({ data: { year, month, days } });
});

router.get("/lucky-days", (req, res) => {
  const year = Number(req.query.year ?? new Date().getFullYear());
  const month = Number(req.query.month ?? new Date().getMonth() + 1);
  const days = getLunarMonthGrid(year, month).filter((d) => d.isAuspicious);
  return res.json({ data: days });
});

export default router;
