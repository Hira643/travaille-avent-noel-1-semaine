import { app } from "./app";
import { db } from "./data-source";

async function demarrer() {
  await db.initialize();
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, () => console.log(`API Les Butineuses : http://localhost:${port}`));
}

demarrer().catch(err => { console.error(err); process.exitCode = 1; });
