require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/config/prisma");

async function main() {
  const categories = [
    ["Infraestrutura", "Buracos, calçadas, ruas e pavimentação."],
    ["Iluminação pública", "Lâmpadas queimadas e falta de iluminação."],
    ["Limpeza urbana", "Lixo, entulho e limpeza de espaços públicos."],
    ["Saneamento", "Esgoto, drenagem e abastecimento de água."],
    ["Meio ambiente", "Árvores, áreas verdes e poluição."],
    ["Acessibilidade", "Barreiras e problemas de acessibilidade."]
  ];
  for (const [name, description] of categories) {
    await prisma.category.upsert({
      where: { name }, update: {},
      create: { name, description }
    });
  }
  const email = "admin@smartcityjc.local";
  const passwordHash = await bcrypt.hash("Admin12345!", 12);
  await prisma.user.upsert({
    where: { email }, update: {},
    create: { name: "Administrador SmartCity JC", email, passwordHash, role: "ADMIN" }
  });
  console.log("Seed concluído. Admin: admin@smartcityjc.local / Admin12345!");
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
