/* =========================================================
   PHOTOS DU SITE
   Déposez les fichiers dans images/<catégorie>/ puis ajoutez
   une ligne ici. Catégories : accueil, formations,
   interventions, equipe, evenements.
   Tant qu'une photo est absente, un visuel de remplacement
   aux couleurs du site s'affiche.
   ========================================================= */
window.SITE_PHOTOS = {
  // Grande image plein écran en haut de page
  hero: "images/accueil/hero.jpg",

  // Une photo par carte « Missions »
  missions: {
    formations: "images/formations/cover.jpg",
    interventions: "images/interventions/cover.jpg",
    sensibilisation: "images/evenements/cover.jpg"
  },

  // Galerie (filtrable par catégorie)
  gallery: [
    { src: "images/formations/01.jpg",    cat: "formations",    alt: "Formation aux premiers secours" },
    { src: "images/interventions/01.jpg", cat: "interventions", alt: "Intervention sur le terrain" },
    { src: "images/equipe/01.jpg",        cat: "equipe",        alt: "L'équipe La Secouriste" },
    { src: "images/evenements/01.jpg",    cat: "evenements",    alt: "Poste de secours lors d'un événement" },
    { src: "images/formations/02.jpg",    cat: "formations",    alt: "Gestes qui sauvent" },
    { src: "images/interventions/02.jpg", cat: "interventions", alt: "Prise en charge d'une victime" },
    { src: "images/equipe/02.jpg",        cat: "equipe",        alt: "Bénévoles" },
    { src: "images/evenements/02.jpg",    cat: "evenements",    alt: "Sensibilisation du public" }
  ]
};
