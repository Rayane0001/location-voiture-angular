// src/app/models/voiture.model.ts

export interface Voiture {
  id_voiture: number;
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number;
  kilometrage: number;
  etat: 'DISPONIBLE' | 'RESERVEE' | 'EN_LOCATION' | 'EN_MAINTENANCE' | 'EN_REPARATION';
  id_agence: number;
  id_categorie: number;
}
