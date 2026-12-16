const router = require("express").Router();
const { z } = require("zod");
const prisma = require("../config/prisma");
const { authenticate } = require("../middlewares/auth");

router.get("/me", authenticate, async (req, res) => res.json(req.user));

router.patch("/me", authenticate, async (req, res, next) => {
  try {
    const data = z.object({ name: z.string().min(2).max(80) }).parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    res.json(user);
  } catch (err) { next(err); }
});
module.exports = router;
