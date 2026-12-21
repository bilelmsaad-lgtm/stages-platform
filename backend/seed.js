const db = require("./db");

db.prepare(
  "INSERT OR IGNORE INTO users (email, password_hash, role, nom) VALUES ('societe@test.com', 'temp', 'company', 'Societe Test')"
).run();

const userId = db
  .prepare("SELECT id FROM users WHERE email = 'societe@test.com'")
  .get().id;

db.prepare(
  "INSERT OR IGNORE INTO companies (user_id, nom_societe, ville, description) VALUES (?, 'TechTunis', 'Sousse', 'Société de développement web')"
).run(userId);

const companyId = db
  .prepare("SELECT id FROM companies WHERE user_id = ?")
  .get(userId).id;

db.prepare(
  "INSERT INTO offers (company_id, titre, description, domaine, ville, duree) VALUES (?, 'Stage développeur web', 'Node.js et React', 'Informatique', 'Sousse', '2 mois')"
).run(companyId);

console.log("Données de test ajoutées");
