const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Route principale
app.get("/", (req, res) => {
  res.json({ message: "API Stages OK" });
});

// Afficher toutes les offres
app.get("/offers", (req, res) => {
  const offers = db
    .prepare("SELECT * FROM offers ORDER BY created_at DESC")
    .all();

  res.json(offers);
});

// Afficher une offre par ID
app.get("/offers/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID invalide",
    });
  }

  const offer = db.prepare("SELECT * FROM offers WHERE id = ?").get(id);

  if (!offer) {
    return res.status(404).json({
      error: "Offre introuvable",
    });
  }

  res.json(offer);
});

// Ajouter une offre
app.post("/offers", (req, res) => {
  const { company_id, titre, description, domaine, ville, duree } = req.body;

  if (!company_id || !titre) {
    return res.status(400).json({
      error: "company_id et titre sont obligatoires",
    });
  }

  try {
    const result = db
      .prepare(
        `
      INSERT INTO offers
      (company_id, titre, description, domaine, ville, duree)
      VALUES (?, ?, ?, ?, ?, ?)
    `
      )
      .run(
        company_id,
        titre,
        description || null,
        domaine || null,
        ville || null,
        duree || null
      );

    res.status(201).json({
      message: "Offre ajoutée avec succès",
      id: Number(result.lastInsertRowid),
    });
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de l'ajout de l'offre",
    });
  }
});

// Modifier une offre
app.put("/offers/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID invalide",
    });
  }

  const { titre, description, domaine, ville, duree } = req.body;

  if (!titre) {
    return res.status(400).json({
      error: "Le titre est obligatoire",
    });
  }

  const offer = db.prepare("SELECT * FROM offers WHERE id = ?").get(id);

  if (!offer) {
    return res.status(404).json({
      error: "Offre introuvable",
    });
  }

  db.prepare(
    `
    UPDATE offers
    SET titre = ?,
        description = ?,
        domaine = ?,
        ville = ?,
        duree = ?
    WHERE id = ?
  `
  ).run(
    titre,
    description || null,
    domaine || null,
    ville || null,
    duree || null,
    id
  );

  res.json({
    message: "Offre modifiée avec succès",
  });
});

// Supprimer une offre
app.delete("/offers/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID invalide",
    });
  }

  const offer = db.prepare("SELECT * FROM offers WHERE id = ?").get(id);

  if (!offer) {
    return res.status(404).json({
      error: "Offre introuvable",
    });
  }

  try {
    db.prepare("DELETE FROM offers WHERE id = ?").run(id);

    res.json({
      message: "Offre supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de la suppression",
    });
  }
});

// Démarrage du serveur
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
