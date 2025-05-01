export interface Client {
  id_client: number;
  nom: string;
  prenom: string;
  email_contact: string;
  telephone: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
}

export interface Voiture {
  id_voiture: number;
  modele: string;
  marque?: string;
  categorie: {
    id_categorie: number;
    nom: string;
    tarif_journalier_base: number;
  };
}


export interface Option {
  id_option: number;
  nom: string;
  tarif_journalier: number;
}

export interface Garantie {
  id_garantie: number;
  nom: string;
  tarif_journalier: number;
}

export interface Reservation {
  id_location: number;
  date_debut: string;
  date_fin: string;
  statut_location: string;
  montant_total_estime: number;

  client: Client;
  voiture: Voiture;
  options?: Option[];
  garantie?: Garantie;
}
