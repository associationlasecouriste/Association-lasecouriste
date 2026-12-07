# La Secouriste — site de l'association

Site statique (HTML / CSS / JS, sans dépendance), pensé d'abord pour téléphone.
Style cinématographique : fond nuit, lumière bleu ciel, accents or. Ouverture en
bandes noires, photos plein écran à zoom lent, grain de pellicule, missions présentées
en « scènes », galerie en pellicule, générique de fin. Barre de navigation flottante
sur téléphone. Les animations se coupent si l'appareil demande moins de mouvements.

## Structure

```
index.html        Page unique (Accueil, Missions, Galerie, Soutenir, Contact)
css/style.css     Styles
js/config.js      ⚙️  Clé Monetbil, lien Koltobox, contacts
js/photos.js      📷  Liste des photos et leur catégorie
js/main.js        Galerie, animations, logique de paiement
images/           accueil/ formations/ interventions/ equipe/ evenements/
```

## Ajouter les photos

1. Déposer chaque photo dans le dossier de sa catégorie (`images/formations/…`).
2. La référencer dans `js/photos.js`.
Tant qu'une photo manque, un visuel bleu ciel/or s'affiche à sa place.

## Paiement Monetbil → Koltobox

1. Dans `js/config.js`, renseigner `monetbil.serviceKey` (espace Monetbil).
2. Dans l'espace Monetbil, autoriser l'URL de retour du site.
3. Renseigner `koltobox.url`.

Parcours : le visiteur choisit un montant → paie sur Monetbil → revient sur le
site avec `status=success` → le bouton **Koltobox** apparaît.

> ⚠️ Sans `monetbil.verifyUrl`, la validation repose sur l'URL de retour, côté
> navigateur : suffisant pour un don, mais pas pour protéger un contenu payant.
> Pour une vraie garantie, ajouter un petit script serveur qui interroge l'API
> Monetbil `checkPayment` et répond `{"verified": true}`, puis indiquer son
> adresse dans `verifyUrl`.

## Aperçu local

```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000
