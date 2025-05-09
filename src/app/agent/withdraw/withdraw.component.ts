import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';

import { ReservationService } from '../../services/reservation.service';
import { Reservation, RetraitPayload } from '../../models/reservation.model';

@Component({
  selector: 'app-withdraw',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule
  ],
  templateUrl: './withdraw.component.html',
})
export class WithdrawComponent implements OnInit {
  reservation!: Reservation;
  form!: FormGroup;
  pdfUrl: string | null = null; // 🆕 Pour stocker l'URL du PDF

  private fb     = inject(FormBuilder);
  private svc    = inject(ReservationService);
  private route  = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(id).subscribe(r => {
      this.reservation = r;
      this.form = this.fb.group({
        date_retrait:        [new Date(), Validators.required],
        id_voiture:          [r.id_voiture_reservee, Validators.required],
        kilometrage:         [null, [Validators.required, Validators.min(0)]],
        niveau_essence:      [null, [Validators.required, Validators.min(0), Validators.max(100)]],
        etat_exterieur:      [''],
        etat_interieur:      [''],
        etat_general_depart: ['RESERVEE', Validators.required],
        commentaire:         ['']
      });
    });
  }

  private formatDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  onSubmit() {
    if (this.form.invalid) return;
    const id = this.reservation.id_location;
    const raw = this.form.value;
    const payload: RetraitPayload = {
      date_retrait:        this.formatDate(raw.date_retrait),
      id_voiture:          raw.id_voiture,
      kilometrage:         raw.kilometrage,
      niveau_essence:      raw.niveau_essence,
      etat_exterieur:      raw.etat_exterieur,
      etat_interieur:      raw.etat_interieur,
      etat_general_depart: raw.etat_general_depart,
      commentaire:         raw.commentaire
    };

    this.svc.withdraw(id, payload).subscribe({
      next: res => {
        alert(res.message);
        this.pdfUrl = res.pdf_url || null;

        // 🆕 Ouvre le PDF dans un nouvel onglet si l'URL est fournie
        if (this.pdfUrl) {
          window.open(this.pdfUrl, '_blank');
        }

        this.router.navigate(['/client/reservations']);
      },
      error: err => {
        alert(err.error?.message || 'Échec du retrait.');
      }
    });
  }
}
