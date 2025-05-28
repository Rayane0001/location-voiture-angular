// src/app/models/voiture.model.ts

import { Agence } from '../services/agency.service';


interface Categorie {
  id_categorie: number;
  nom: string;
  tarif_journalier_base: number;
}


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
  agence?: Agence;
  categorie?: Categorie;
  created_at?: string;
  updated_at?: string;
}
