import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http'; // Utilisation directe HttpClient ici
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  private fb = inject(FormBuilder);
  private http = inject(HttpClient); // Inject HttpClient
  private router = inject(Router);

  // TODO: Externaliser l'URL API
  private apiUrl = 'http://localhost:8000/api';

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      adresse: ['', Validators.required],
      code_postal: ['', Validators.required], // Nom basé sur l'API doc
      ville: ['', Validators.required],
      pays: ['', Validators.required],
      telephone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
      // Ne pas inclure le mot de passe ici, géré par POST /api/clients/{id}/auth selon l'API doc
    });
  }

  onSubmit(): void {
    this.errorMessage = null;
    this.successMessage = null;

    if (this.registerForm.valid) {
      // Appel à POST /api/clients pour la phase d'identification
      this.http.post<any>(`${this.apiUrl}/clients`, this.registerForm.value).subscribe({
        next: (response) => {
          console.log('Client créé:', response);
          // L'API devrait retourner l'ID du client créé
          const clientId = response?.id; // Adaptez selon la réponse réelle
          this.successMessage = 'Inscription phase 1 réussie.';
          // TODO: Gérer la suite (phases conducteur/facturation/auth)
          // Pour l'instant, on peut rediriger vers login ou une page d'attente
          // this.router.navigate(['/login']);
          // Ou vers une page pour compléter le profil si l'API retourne l'ID:
          // if (clientId) this.router.navigate(['/completer-profil', clientId]);
        },
        error: (err) => {
          console.error('Registration failed:', err);
          this.errorMessage = 'Échec de l\'inscription.';
          // TODO: Afficher des erreurs plus spécifiques basées sur la réponse API
        }
      });
    }
  }
}
