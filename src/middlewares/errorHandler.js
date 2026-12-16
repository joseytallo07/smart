function errorHandler(err, req, res, next) {
  console.error(err);
  if (err && err.name === "ZodError") {
    return res.status(400).json({
      error: "Dados inválidos.",
      details: err.issues.map(issue => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }
  if (err && err.code === "P2002") {
    return res.status(409).json({ error: "Já existe um registro com esses dados." });
  }
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Erro interno do servidor." : err.message
  });
}
module.exports = errorHandler;
