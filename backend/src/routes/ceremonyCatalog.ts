import { Router } from "express";
import { CEREMONY_PLANS, CEREMONY_TEMPLATES } from "../../../packages/shared/src/data/ceremonies.js";

const router = Router();

router.get("/templates", (_req, res) => {
  return res.json({
    data: {
      ceremonies: CEREMONY_TEMPLATES,
      plans: CEREMONY_PLANS,
    },
  });
});

export default router;
