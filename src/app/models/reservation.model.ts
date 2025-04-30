export interface Reservation {
  id_location: number;
  date_debut: string;    // ISO date string
  date_fin: string;      // ISO date string

  // Relations chargées via with(...)
  agenceDepart: {
    id_agence: number;
    nom: string;
    // …autres champs si besoin
  };
  agenceRetour: {
    id_agence: number;
    nom: string;
  };
  voiture: {
    id_voiture: number;
    modele: string;       // ou champ adéquat
    categorie: {
      id_categorie: number;
      nom: string;
    };
  };
  garantie: {
    id_garantie: number;
    montant: number;       // ou tarif_…
  };
  options: Array<{
    id_option: number;
    nom: string;
    tarif_journalier: number;
  }>;
  client: {
    id_client: number;
    nom: string;
    prenom: string;
    email_contact: string;
    telephone: string;
  };
}
