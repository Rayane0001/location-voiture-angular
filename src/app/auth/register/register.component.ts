import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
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
  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:8000/api';

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      adresse: ['', Validators.required],
      code_postal: ['', Validators.required],
      ville: ['', Validators.required],
      pays: ['', Validators.required],
      telephone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      date_naissance: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.errorMessage = null;
    this.successMessage = null;

    if (this.registerForm.valid) {
      this.http.post<any>(`${this.apiUrl}/clients`, this.registerForm.value).subscribe({
        next: (response) => {
          const clientId = response?.client?.id_client;
          if (clientId) {
            this.successMessage = 'Client créé avec succès. Veuillez compléter votre profil.';
            // Redirection vers une page pour compléter infos conducteur + facturation
            this.router.navigate(['/completer-profil', clientId]);
          } else {
            this.errorMessage = 'Client créé mais ID non retourné.';
          }
        },
        error: (err) => {
          console.error('Registration failed:', err);
          this.errorMessage = err?.error?.message || 'Échec de l\'inscription.';
        }
      });
    }
  }
}
