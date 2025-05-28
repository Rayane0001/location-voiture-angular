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

// Interface pour un objet Voiture tel que retourné dans les détails d'une réservation (peut inclure la catégorie imbriquée)
export interface Voiture {
  id_voiture: number;
  modele: string;
  marque?: string;
  categorie: Categorie; // Ici, la catégorie est un objet imbriqué
  // Ajoutez les autres propriétés de la voiture si elles sont incluses dans la réponse getById
  immatriculation?: string;
  annee?: number;
  kilometrage?: number;
  etat?: string;
  id_agence?: number; // L'ID de l'agence peut être ici aussi
}

// Interface pour un objet Voiture tel que retourné dans la liste des voitures (/api/voitures)
// Cette structure correspond à la réponse API que vous avez fournie pour /api/voitures
export interface VoitureListResponseItem {
  id_voiture: number;
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number;
  kilometrage: number;
  etat: string; // Ou un type plus spécifique si possible
  id_agence: number;
  id_categorie: number; // Ici, c'est juste l'ID de la catégorie
  // Ajoutez toute autre propriété présente dans la réponse /api/voitures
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
  description?: string; // Ajouté car présent dans votre réponse API
}

export interface Garantie {
  id_garantie: number;
  nom: string;
  tarif_journalier: number;
  description?: string; // Ajouté car présent dans votre réponse API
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
  pdf_link?: string; // pdf_link optionnel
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

  // Relations (peuvent être présentes ou non selon l'endpoint et l'implémentation backend)
  client?: Client;
  voiture?: Voiture; // Utilise l'interface Voiture avec catégorie imbriquée ici
  agenceDepart?: Agence;
  agenceRetour?: Agence;
  garantie?: Garantie;
  options?: Option[];
  retrait?: Retrait;
  retour?: Retour;
  documents?: Document[];

  pdf_url?: string; // pdf_url optionnel
}

// Réponse retournée par POST /reservations/:id/retour
export interface RetourResponse {
  message: string;
  pdf_link: string | null;
}

// Interface pour l'objet Retrait dans la réponse RetraitResponse
export interface RetraitResponseObject {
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
  retrait: RetraitResponseObject; // Utilise l'interface pour l'objet retrait
  pdf_url: string | null; // pdf_url pour le PDF du retrait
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
