const router = require("express").Router();
const { z } = require("zod");
const prisma = require("../config/prisma");
const { authenticate } = require("../middlewares/auth");

router.get("/posts/:id/comments", async (req, res, next) => {
  try {
    const comments = await prisma.comment.findMany({
      where: { postId: req.params.id },
      include: { author: { select: { id: true, name: true } } },
      orderBy: { createdAt: "asc" }
    });
    res.json(comments);
  } catch (err) { next(err); }
});

router.post("/posts/:id/comments", authenticate, async (req, res, next) => {
  try {
    const data = z.object({ content: z.string().min(1).max(1000) }).parse(req.body);
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ error: "Ocorrência não encontrada." });
    const comment = await prisma.comment.create({
      data: { content: data.content, postId: post.id, authorId: req.user.id },
      include: { author: { select: { id: true, name: true } } }
    });
    res.status(201).json(comment);
  } catch (err) { next(err); }
});

router.post("/posts/:id/supports", authenticate, async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ error: "Ocorrência não encontrada." });
    const support = await prisma.support.create({
      data: { postId: post.id, userId: req.user.id }
    });
    res.status(201).json({ message: "Apoio registrado.", support });
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Você já apoiou esta ocorrência." });
    next(err);
  }
});

router.delete("/posts/:id/supports", authenticate, async (req, res, next) => {
  try {
    const support = await prisma.support.findUnique({
      where: { userId_postId: { userId: req.user.id, postId: req.params.id } }
    });
    if (!support) return res.status(404).json({ error: "Apoio não encontrado." });
    await prisma.support.delete({ where: { id: support.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});
module.exports = router;
