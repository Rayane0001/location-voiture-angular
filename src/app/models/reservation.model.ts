// src/app/models/reservation.model.ts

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

export interface Categorie {
  id_categorie: number;
  nom: string;
  tarif_journalier_base: number;
}

export interface Voiture {
  id_voiture: number;
  modele: string;
  marque?: string;
  categorie: Categorie;
}

export interface Agence {
  id_agence: number;
  nom: string;
  adresse: string;
  ville: string;
  code_postal: string;
  pays: string;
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

export interface Retrait {
  id_location: number;
  date_heure: string;
  etat_voiture: string;
  commentaire?: string;
}

export interface Retour {
  id_location: number;
  date_heure: string;
  etat_voiture: string;
  commentaire?: string;

  // Nouveau champ pour afficher/ouvrir le PDF de retour (retourné par l’API Laravel)
  pdf_link?: string;
}

export interface Document {
  id_document: number;
  nom: string;
  chemin: string;
  type: string;
}

export interface Reservation {
  id_location: number;
  date_debut: string;
  date_fin: string;
  date_reservation: string;
  montant_total_estime: number;
  statut: 'CONFIRMEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

  id_client: number;
  id_voiture_reservee: number;
  id_agence_depart: number;
  id_agence_retour: number;
  id_garantie: number;

  // Relations
  client?: Client;
  voiture?: Voiture;
  agenceDepart?: Agence;
  agenceRetour?: Agence;
  garantie?: Garantie;
  options?: Option[];
  retrait?: Retrait;
  retour?: Retour;
  documents?: Document[];
}

// Réponse retournée par POST /reservations/:id/retour
export interface RetourResponse {
  message: string;
  pdf_link: string;
}

export interface Retrait {
  id_retrait: number;
  id_location: number;
  date_heure_retrait: string;
  kilometrage_depart: number;
  niveau_carburant_depart: number;
  etat_exterieur?: string;
  etat_interieur?: string;
  etat_general_depart: string;
  observations_depart?: string;
  id_user: number;
}

export interface RetraitPayload {
  date_retrait: string;
  id_voiture: number;
  kilometrage: number;
  niveau_essence: number;
  etat_exterieur?: string;
  etat_interieur?: string;
  etat_general_depart: string;
  commentaire?: string;
}

export interface RetraitResponse {
  message: string;
  retrait: Retrait;
}

// payload envoyé par le composant de retour
export interface RetourPayload {
  date_retour:    string;
  kilometrage:    number;
  niveau_essence: number;
  etat_exterieur: string;
  etat_interieur: string;
  commentaire?:    string;
}

// réponse renvoyée par POST /reservations/:id/retour
export interface RetourResponse {
  message: string;
}
