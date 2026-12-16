const router = require("express").Router();
const { z } = require("zod");
const prisma = require("../config/prisma");
const { authenticate, requireAdmin } = require("../middlewares/auth");

const include = {
  author: { select: { id: true, name: true } },
  category: true,
  _count: { select: { comments: true, supports: true } },
  images: true
};

router.get("/", async (req, res, next) => {
  try {
    const query = z.object({
      categoryId: z.string().uuid().optional(),
      status: z.enum(["RECEIVED","IN_ANALYSIS","IN_PROGRESS","RESOLVED","REJECTED"]).optional(),
      search: z.string().max(100).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10)
    }).parse(req.query);
    const where = {
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { OR: [
        { title: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } }
      ] } : {})
    };
    const [items, total] = await Promise.all([
      prisma.post.findMany({
        where, include, orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit, take: query.limit
      }),
      prisma.post.count({ where })
    ]);
    res.json({ data: items, pagination: {
      page: query.page, limit: query.limit, total,
      pages: Math.ceil(total / query.limit)
    }});
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      include: {
        ...include,
        comments: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: "asc" } },
        statusLogs: { orderBy: { createdAt: "asc" } }
      }
    });
    if (!post) return res.status(404).json({ error: "Ocorrência não encontrada." });
    res.json(post);
  } catch (err) { next(err); }
});

router.post("/", authenticate, async (req, res, next) => {
  try {
    const data = z.object({
      title: z.string().min(5).max(120),
      description: z.string().min(10).max(3000),
      categoryId: z.string().uuid(),
      address: z.string().max(250).optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      imageUrls: z.array(z.string().url()).max(5).optional()
    }).parse(req.body);
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) return res.status(400).json({ error: "Categoria inválida." });
    const post = await prisma.post.create({
      data: {
        title: data.title, description: data.description, categoryId: data.categoryId,
        authorId: req.user.id, address: data.address,
        latitude: data.latitude, longitude: data.longitude,
        images: { create: (data.imageUrls || []).map(url => ({ url })) },
        statusLogs: { create: { to: "RECEIVED", note: "Ocorrência registrada." } }
      }, include
    });
    res.status(201).json(post);
  } catch (err) { next(err); }
});

router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ error: "Ocorrência não encontrada." });
    if (post.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Você só pode editar suas próprias ocorrências." });
    }
    const data = z.object({
      title: z.string().min(5).max(120).optional(),
      description: z.string().min(10).max(3000).optional(),
      address: z.string().max(250).nullable().optional(),
      latitude: z.number().min(-90).max(90).nullable().optional(),
      longitude: z.number().min(-180).max(180).nullable().optional(),
      categoryId: z.string().uuid().optional()
    }).parse(req.body);
    const updated = await prisma.post.update({ where: { id: post.id }, data, include });
    res.json(updated);
  } catch (err) { next(err); }
});

router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ error: "Ocorrência não encontrada." });
    if (post.authorId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Você só pode excluir suas próprias ocorrências." });
    }
    await prisma.post.delete({ where: { id: post.id } });
    res.status(204).send();
  } catch (err) { next(err); }
});

router.patch("/:id/status", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = z.object({
      status: z.enum(["RECEIVED","IN_ANALYSIS","IN_PROGRESS","RESOLVED","REJECTED"]),
      note: z.string().max(500).optional()
    }).parse(req.body);
    const current = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!current) return res.status(404).json({ error: "Ocorrência não encontrada." });
    const updated = await prisma.$transaction(async tx => {
      const post = await tx.post.update({ where: { id: current.id }, data: { status: data.status }, include });
      await tx.statusLog.create({
        data: { postId: current.id, from: current.status, to: data.status, note: data.note }
      });
      return post;
    });
    res.json(updated);
  } catch (err) { next(err); }
});
module.exports = router;
