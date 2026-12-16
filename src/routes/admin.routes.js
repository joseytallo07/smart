const router = require("express").Router();
const prisma = require("../config/prisma");
const { authenticate, requireAdmin } = require("../middlewares/auth");

router.get("/dashboard", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const [total, resolved, open, byCategory] = await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { status: "RESOLVED" } }),
      prisma.post.count({ where: { status: { in: ["RECEIVED", "IN_ANALYSIS", "IN_PROGRESS"] } } }),
      prisma.category.findMany({
        select: { id: true, name: true, _count: { select: { posts: true } } },
        orderBy: { name: "asc" }
      })
    ]);
    res.json({ total, resolved, open, byCategory });
  } catch (err) { next(err); }
});
module.exports = router;
