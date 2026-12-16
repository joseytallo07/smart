const router = require("express").Router();
const { z } = require("zod");
const prisma = require("../config/prisma");
const { authenticate, requireAdmin } = require("../middlewares/auth");

router.get("/", async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    res.json(categories);
  } catch (err) { next(err); }
});
router.post("/", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = z.object({
      name: z.string().min(2).max(50),
      description: z.string().max(250).optional()
    }).parse(req.body);
    const category = await prisma.category.create({ data });
    res.status(201).json(category);
  } catch (err) { next(err); }
});
module.exports = router;
