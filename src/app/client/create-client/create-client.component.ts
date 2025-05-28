import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService } from '../../services/client.service';

// Angular Material
import { MatCardModule    } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule   } from '@angular/material/input';
import { MatButtonModule  } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

type Field = {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'date';
  validators?: ValidatorFn[];
};

@Component({
  selector: 'app-create-client',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './create-client.component.html',
  styleUrls: ['./create-client.component.scss']
})
export class CreateClientComponent implements OnInit {
  clientForm!: FormGroup;
  today = new Date();

  // définition des champs, en cohérence avec les attributs Laravel
  fields: Field[] = [
    { label: 'Nom *',           name: 'nom',                   validators: [Validators.required, Validators.minLength(2)] },
    { label: 'Prénom *',        name: 'prenom',                validators: [Validators.required, Validators.minLength(2)] },
    { label: 'Email *',         name: 'email_contact',         type: 'email', validators: [Validators.required, Validators.email] },
    { label: 'Téléphone *',     name: 'telephone',             validators: [Validators.required, Validators.pattern(/^[0-9]{8,15}$/)] },
    { label: 'Adresse *',       name: 'adresse',               validators: [Validators.required] },
    { label: 'Ville *',         name: 'ville',                 validators: [Validators.required] },
    { label: 'Code Postal *',   name: 'code_postal',           validators: [Validators.required, Validators.pattern(/^[0-9]{5}$/)] },
    { label: 'Pays *',          name: 'pays',                  validators: [Validators.required] },
    { label: 'Date Naissance *',name: 'date_naissance',        type: 'date', validators: [Validators.required] },
    { label: 'Numéro Permis *', name: 'numero_permis',         validators: [Validators.required, Validators.minLength(5)] },
    { label: 'Date Permis *',   name: 'date_permis',           type: 'date', validators: [Validators.required] },
    { label: 'Pays Permis *',   name: 'pays_permis',           validators: [Validators.required] },
    { label: 'Adresse Facturation',     name: 'adresse_facturation' },
    { label: 'Code Postal Facturation', name: 'code_postal_facturation', validators: [Validators.pattern(/^[0-9]{5}$/)] },
    { label: 'Ville Facturation',       name: 'ville_facturation' },
    { label: 'Pays Facturation',        name: 'pays_facturation' },
  ];

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private router: Router
  ) {}

  ngOnInit() {
    // crée le formgroup dynamiquement
    const group: any = {};
    this.fields.forEach(f => group[f.name] = ['', f.validators || []]);

    this.clientForm = this.fb.group(group, {
      validators: [
        this.dateNotFuture('date_naissance'),
        this.dateNotFuture('date_permis'),
        this.dateAfter('date_permis','date_naissance')
      ]
    });
  }

  // validateur : date pas dans le futur
  private dateNotFuture(field: string): ValidatorFn {
    return (g: AbstractControl): ValidationErrors|null => {
      const v = g.get(field)?.value;
      return v && new Date(v) > this.today ? { futureDate: true } : null;
    };
  }

  // validateur : date_permis >= date_naissance
  private dateAfter(d1: string, d2: string): ValidatorFn {
    return (g: AbstractControl): ValidationErrors|null => {
      const v1 = g.get(d1)?.value;
      const v2 = g.get(d2)?.value;
      if (v1 && v2 && new Date(v1) < new Date(v2)) {
        return { beforeBirth: true };
      }
      return null;
    };
  }

  // récupère les erreurs d’un contrôle
  getErrors(name: string): string[] {
    const c = this.clientForm.get(name);
    if (!c || !c.errors) return [];
    return Object.keys(c.errors).map(key => {
      if (key === 'required')    return 'Obligatoire';
      if (key === 'minlength')   return 'Trop court';
      if (key === 'email')       return 'Email invalide';
      if (key === 'pattern')     return 'Format invalide';
      if (key === 'futureDate')  return 'Date dans le futur';
      if (key === 'beforeBirth') return 'Permis avant naissance';
      if (key === 'server')      return c.getError('server');
      return key;
    });
  }

  submit() {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    // on envoie directement les clés attendues par le backend
    this.clientService.createClient(this.clientForm.value).subscribe({
      next: () => this.router.navigate(['/admin/clients']),
      error: err => {
        if (err.status === 422 && err.error.errors) {
          Object.entries(err.error.errors).forEach(([field, msgs]) => {
            const ctrl = this.clientForm.get(field);
            if (ctrl) ctrl.setErrors({ server: (msgs as string[]).join(' ') });
          });
        }
      }
    });
  }
}
