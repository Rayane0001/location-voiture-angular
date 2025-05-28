import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';
import { filter, map, switchMap } from 'rxjs/operators';

import { MatCardModule }       from '@angular/material/card';
import { MatStepperModule }    from '@angular/material/stepper';
import { MatFormFieldModule }  from '@angular/material/form-field';
import { MatSelectModule }     from '@angular/material/select';
import { MatInputModule }      from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule }     from '@angular/material/button';
import { MatCheckboxModule }   from '@angular/material/checkbox';

import { ReservationService } from '../../services/reservation.service';
import { VoitureService }     from '../../services/voiture.service';
import { GarantieService, Garantie } from '../../services/garantie.service';
import { AuthService }        from '../../services/auth.service';
import { ClientService }      from '../../services/client.service';
import { Voiture }            from '../../models/voiture.model';

@Component({
  selector: 'app-create-reservation',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatCheckboxModule
  ],
  templateUrl: './create-reservation.component.html',
})
export class CreateReservationComponent implements OnInit {
  @Input() clientId: number | null = null;
  @Output() saved = new EventEmitter<void>();

  reservationForm!: FormGroup;
  agences = [
    { id: 1, nom: 'Lens' },
    { id: 2, nom: 'Arras' }
  ];
  voitures: Voiture[] = [];
  garanties: Garantie[] = [];

  private fb     = inject(FormBuilder);
  private svc    = inject(ReservationService);
  private vs     = inject(VoitureService);
  private gs     = inject(GarantieService);
  private auth   = inject(AuthService);
  private client = inject(ClientService);
  private router = inject(Router);

  ngOnInit() {
    this.reservationForm = this.fb.group({
      agence:               ['', Validators.required],
      dateDebut:            ['', Validators.required],
      dateFin:              ['', Validators.required],
      vehicule:             ['', Validators.required],
      garantie:             ['', Validators.required],
      gps:                  [false],
      siegeBebe:            [false],
      conducteurAdditionnel:[false]
    });

    // on récupère les garanties…
    this.gs.getAll().subscribe(l => this.garanties = l);

    // …et dès qu’on change d’agence, on recharge les voitures dispo
    this.reservationForm.get('agence')!.valueChanges.pipe(
      filter(id => !!id),
      switchMap(id => this.vs.getAll({ agence: id })),
      map(list => list.filter(v => v.etat === 'DISPONIBLE'))
    ).subscribe(list => {
      this.voitures = list;
      this.reservationForm.get('vehicule')!.reset();
    });

    // si c’est un client auto, on récupère son clientId
    if (!this.clientId && this.auth.getCurrentUser()?.role === 'CLIENT') {
      this.client.getClientByUserId(this.auth.getCurrentUser()!.id)
        .subscribe(c => { if (c) this.clientId = c.id_client; });
    }
  }

  private formatLocalDate(d: Date): string {
    const y = d.getFullYear();
    const m = (d.getMonth()+1).toString().padStart(2,'0');
    const day = d.getDate().toString().padStart(2,'0');
    return `${y}-${m}-${day}`;
  }

  onSubmit() {
    if (this.reservationForm.invalid || this.clientId == null) return;

    const raw = this.reservationForm.value;
    const payload = {
      id_client:           this.clientId,
      id_agence_depart:           raw.agence,
      id_voiture_reservee: raw.vehicule,
      id_garantie:         raw.garantie,
      date_debut:          this.formatLocalDate(raw.dateDebut),
      date_fin:            this.formatLocalDate(raw.dateFin),
      options: [
        raw.gps                   ? 1 : null,
        raw.siegeBebe             ? 2 : null,
        raw.conducteurAdditionnel ? 3 : null
      ].filter(Boolean)
    };

    this.svc.create(payload).subscribe({
      next: () => this.saved.emit(),
      error: err => {
        if (err.status === 422 && err.error.errors) {
          const msgs = Object.entries(err.error.errors)
            .map(([f,m]) => `${f}: ${(m as string[]).join(', ')}`)
            .join('\n');
          alert(`Erreurs de validation :\n${msgs}`);
        } else if (err.status === 409 && err.error.message) {
          alert(err.error.message);
        } else {
          alert('Une erreur inattendue est survenue. Vérifiez la console.');
        }
      }
    });
  }

  trackByVoitureId(_i: number, v: Voiture)    { return v.id_voiture; }
  trackByGarantieId(_i: number, g: Garantie)  { return g.id_garantie; }
}
