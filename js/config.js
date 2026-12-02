/* =========================================================
   CONFIGURATION — à compléter par l'association
   ========================================================= */
window.SITE_CONFIG = {
  /* ---------- Monetbil ----------
     Clé de service (Service Key) fournie dans votre espace
     https://www.monetbil.com > Services > votre service.        */
  monetbil: {
    serviceKey: "VOTRE_SERVICE_KEY_MONETBIL",
    widgetUrl: "https://api.monetbil.com/widget/v2.1/", // + serviceKey
    currency: "XAF",
    amounts: [1000, 2500, 5000, 10000], // montants proposés (FCFA)
    itemRef: "don-la-secouriste",
    /* Optionnel mais recommandé : URL d'un petit script serveur qui
       vérifie le paiement auprès de Monetbil (checkPayment) et
       répond {"verified": true}. Laisser vide pour se fier au
       statut renvoyé par Monetbil dans l'URL de retour.          */
    verifyUrl: ""
  },

  /* ---------- Koltobox ----------
     Lien affiché UNIQUEMENT après un paiement Monetbil validé. */
  koltobox: {
    url: "https://VOTRE-LIEN-KOLTOBOX",
    label: "Accéder à Koltobox"
  },

  /* ---------- Contact ---------- */
  contact: {
    phone: "+237600000000",
    whatsapp: "237600000000", // sans + ni espaces
    email: "contact@lasecouriste.org"
  }
};
