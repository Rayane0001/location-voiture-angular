# 🚗 Location de Voitures - SAE S4.A.01 (Angular)

Bienvenue dans notre projet SAE S4.A.01 ! Ce site web vous permet de louer un véhicule en ligne selon vos besoins. Grâce à une interface claire et intuitive, vous pouvez réserver, gérer vos réservations, et accéder aux différentes fonctionnalités selon votre rôle (Client, Agent, Admin ou Visiteur).

## 🌐 Présentation de l'application

Ce projet est une application Angular qui s'interface avec une API Laravel RESTful. Il propose une plateforme de location de voitures avec :

- **Réservation de véhicules en ligne**
- **Gestion des réservations** (clients, agents, administrateurs)
- **Système d’authentification avec rôles**
- **Interface dédiée aux agents et administrateurs**
- **Pages publiques** : accueil, contact, mentions légales, à propos
- **Design responsive** et moderne
- **Déploiement avec Docker + CI/CD GitLab**

## ✅ Auto-évaluation

Toutes les fonctionnalités demandées dans le sujet de la SAE ont été implémentés, mais il y a encore quelques bugs dont nous n'avons pas eu le temps de régler.
Le CI/CD n'a pas pû être vérifié étant donné qu'il fallait utiliser le registre de l'université, impossible sans la connexion de l'IUT.
En tant que groupe spécial faisant la SAE en distanciel au Japon, nous avions dû nous adapter afin de produire du travail de qualité le plus rapidement possible
(incluant des nuits blanches et un focus complet pendant plusieurs semaines...)

| Nom                | Angular | CI/CD | Docker | UML | GitLab | README |
|-------------------|---------|-------|--------|-----|--------|--------|
| **Rayane ROUSSEAU** | 95%     | 100%  | 100%   | 90% | 95%    | 100%   |
| **Sacha FAUCQUET**  | 5%      | 0%    | 0%     | 10% | 5%     | 0%     |

## 📦 Installation et utilisation

### 1. Lancer l'application en local (hors Docker)

```bash
ng serve
```

Puis aller sur `http://localhost:4200`.

> ⚠️ Le backend Laravel doit être lancé sur `http://localhost:8000`.

---

### 2. Utilisation des comptes de test

| Email                  | Mot de passe |
|------------------------|--------------|
| client@example.com     | password     |
| admin@example.com      | password     |
| agent@example.com      | password     |

---

### 3. Lancer avec Docker

> 🐳 Le projet utilise un registre Docker **interne à l’Université** (`dh-iutl.univ-artois.fr`). Il faut être connecté à ce registre pour pouvoir récupérer et lancer l'image Docker.

#### Construction de l’image Angular

```bash
docker build -t location-voiture-angular -f Dockerfile .
```

#### Lancement du conteneur Angular

```bash
docker run -p 4200:80 location-voiture-angular
```

> ⚠️ Aucun fichier `docker-compose.yml` n’est fourni. Le projet se lance **indépendamment**, sans `docker-compose`.

---

### 4. CI/CD avec GitLab

- Chaque `push` déclenche :
  - les **tests unitaires Angular** (`ng test`)
  - la **build de production**
  - la **construction de l’image Docker**
  - le **push de l’image** sur le registre Docker de l’IUT (`dh-iutl.univ-artois.fr`)

## 🧪 Tests Selenium

Un script de test avec Selenium est présent dans `test_login_selenium.py`.

### Prérequis

- Firefox + geckodriver
- Python 3 avec `selenium`

### Lancer le test :

```bash
python test_login_selenium.py
```

Ce test vérifie la connexion via le formulaire avec le compte `client@example.com`.

---

## 📐 Diagramme de classes

```plantuml
  @startuml
  skinparam classAttributeIconSize 0
  hide empty members
  skinparam linetype ortho
  
  ' ----- Énumérations -----
  enum EtatVoiture {
  DISPONIBLE
  RESERVEE
  EN_LOCATION
  EN_MAINTENANCE
  EN_REPARATION
  }
  
  enum RoleUser {
  CLIENT
  AGENT
  }
  
  enum StatutLocation {
  CONFIRMEE
  EN_COURS
  TERMINEE
  ANNULEE
  }
  
  enum TypeDocument {
  FACTURE_PROVISOIRE
  CONTRAT_RETRAIT
  ETAT_RETOUR
  FACTURE_FINALE
  }
  
  ' ----- Entités -----
  class Agence {
  +id_agence: Integer
  +nom: String
  +adresse: String
  +ville: String
  +code_postal: String
  }
  
  class Categorie {
  +id_categorie: Integer
  +nom: String
  +description: String
  +tarif_journalier_base: Float
  }
  
  class Option {
  +id_option: Integer
  +nom: String
  +description: String
  +tarif_journalier: Float
  }
  
  class Garantie {
  +id_garantie: Integer
  +nom: String
  +description: String
  +tarif_journalier: Float
  }
  
  class Voiture {
  +id_voiture: Integer
  +immatriculation: String
  +marque: String
  +modele: String
  +annee: Integer
  +kilometrage: Integer
  +etat: EtatVoiture
  +id_agence: Integer
  +id_categorie: Integer
  }
  
  class User {
  +id_user: Integer
  +email: String
  +mot_de_passe_hash: String
  +role: RoleUser
  +date_creation: DateTime
  }
  
  class Client {
  +id_client: Integer
  +id_user: Integer
  +nom: String
  +prenom: String
  +telephone: String
  +date_naissance: Date
  +num_permis: String
  +date_delivrance_permis: Date
  +pays_delivrance_permis: String
  +adresse_facturation: String
  +code_postal_facturation: String
  +ville_facturation: String
  +pays_facturation: String
  }
  
  class Agent {
  +id_agent: Integer
  +id_user: Integer
  +nom: String
  +prenom: String
  +id_agence_affectation: Integer
  }
  
  class Location {
  +id_location: Integer
  +date_debut: DateTime
  +date_fin: DateTime
  +date_reservation: DateTime
  +montant_total_estime: Float
  +statut: StatutLocation
  +id_client: Integer
  +id_voiture_reservee: Integer
  +id_agence_depart: Integer
  +id_agence_retour: Integer
  +id_garantie: Integer
  }
  
  class Retrait {
  +id_retrait: Integer
  +id_location: Integer
  +date_heure_retrait: DateTime
  +kilometrage_depart: Integer
  +niveau_carburant_depart: String
  +etat_general_depart: String
  +observations_depart: String
  +id_user: Integer
  }
  
  class Retour {
  +id_retour: Integer
  +id_location: Integer
  +date_heure_retour: DateTime
  +kilometrage_retour: Integer
  +niveau_carburant_retour: String
  +etat_general_retour: String
  +observations_retour: String
  +id_user: Integer
  }
  
  class Avenant {
  +id_avenant: Integer
  +id_location: Integer
  +description: String
  +montant: Float
  +date_ajout: DateTime
  }
  
  class Document {
  +id_document: Integer
  +id_location: Integer
  +type_document: TypeDocument
  +chemin_fichier: String
  +date_generation: DateTime
  }
  
  ' ----- Relations -----
  
  ' User <-> Client : un user peut être 0..1 client, un client est forcément 1 user
  User "1" -- "0..1" Client : est_un
  
  ' User <-> Agent : un user peut être 0..1 agent (autre rôle)
  User "1" -- "0..1" Agent : est_un
  
  ' Agence <-> Agent
  Agence "1" -- "*" Agent : affecte
  
  ' Agence <-> Voiture
  Agence "1" -- "*" Voiture : possède
  
  ' Categorie <-> Voiture
  Categorie "1" -- "*" Voiture : classifie
  
  ' Client <-> Location
  Client "1" -- "*" Location : effectue
  
  ' Location <-> Retrait
  Location "1" -- "0..1" Retrait : concerne
  
  ' Location <-> Retour
  Location "1" -- "0..1" Retour : concerne
  
  ' Location <-> Avenant
  Location "1" -- "*" Avenant : peut_avoir
  
  ' Location <-> Document
  Location "1" -- "0..*" Document : genere
  
  ' Location <-> Garantie
  Location "1" -- "0..1" Garantie : choisit
  
  ' Location <-> Option
  Location "*" -- "*" Option : inclut
  
  ' Location -> Voiture (voiture réservée)
  Location "1" -- "1" Voiture : voiture_reservee
  
  ' Location -> Agence (départ / retour)
  Location "1" -- "1" Agence : agence_depart
  Location "0..1" -- "1" Agence : agence_retour
  
  ' Retrait -> User
  User "1" -- "*" Retrait : effectue
  
  ' Retour -> User
  User "1" -- "*" Retour : effectue
  
  @enduml
```
