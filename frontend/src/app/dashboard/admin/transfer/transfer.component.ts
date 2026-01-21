import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BankService, Account } from '../../../core/services/bank.service';
import { NotificationService } from '../../../core/services/notification.service';
import { finalize, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
    selector: 'app-admin-transfer',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="max-w-4xl mx-auto space-y-8 animate-fade-in-up pb-10">
      <div class="text-center md:text-left">
        <h2 class="text-3xl font-bold text-slate-900 font-primary tracking-tight">Virement Administratif</h2>
        <p class="text-slate-500 font-medium">Transférez des fonds entre deux comptes quelconques du système.</p>
      </div>

      <div class="bg-white rounded-xl p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
        <!-- Decoration -->
        <div class="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

        <div class="relative z-10" *ngIf="accounts$ | async as accounts; else loadingTemplate">
          <form [formGroup]="transferForm" (ngSubmit)="onSubmit()" class="space-y-8">
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <!-- Source Account Selection -->
                <div class="space-y-3">
                <label class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">Compte Source (À débiter)</label>
                <div class="relative">
                    <select
                    formControlName="sourceAccountId"
                    class="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50 p-5 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all cursor-pointer"
                    >
                    <option value="" disabled selected>Sélectionner la source...</option>
                    <option *ngFor="let acc of accounts" [value]="acc.id">
                        {{ acc.accountNumber }} — {{ acc.owner?.firstName }} {{ acc.owner?.lastName }} ({{ acc.balance | number: '1.0-0' }} FCFA)
                    </option>
                    </select>
                    <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                    </div>
                </div>
                </div>

                <!-- Destination Account Selection -->
                <div class="space-y-3">
                <label class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">Compte Destination (À créditer)</label>
                <div class="relative">
                    <select
                    formControlName="destinationAccountId"
                    class="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50 p-5 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all cursor-pointer"
                    >
                    <option value="" disabled selected>Sélectionner la destination...</option>
                    <ng-container *ngFor="let acc of accounts">
                        <option *ngIf="acc.id != transferForm.get('sourceAccountId')?.value" [value]="acc.id">
                            {{ acc.accountNumber }} — {{ acc.owner?.firstName }} {{ acc.owner?.lastName }} ({{ acc.balance | number: '1.0-0' }} FCFA)
                        </option>
                    </ng-container>
                    </select>
                    <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                    </div>
                </div>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <!-- Amount -->
              <div class="space-y-3">
                <label class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">Montant du Virement</label>
                <div class="relative group">
                  <input
                    type="number"
                    formControlName="amount"
                    placeholder="0.00"
                    class="w-full rounded-2xl border border-slate-200 bg-slate-50 p-5 pr-16 text-slate-900 font-black focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all"
                  />
                  <div class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase tracking-widest bg-white/50 px-2 py-1 rounded-lg">FCFA</div>
                </div>
              </div>

              <!-- Ref/Description -->
              <div class="space-y-3">
                <label class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block">Motif du Virement</label>
                <input
                  type="text"
                  formControlName="description"
                  placeholder="Ex: Régularisation, Virement exceptionnel..."
                  class="w-full rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <!-- Submit -->
            <div class="pt-6">
              <button
                type="submit"
                [disabled]="transferForm.invalid || submitting"
                class="w-full py-5 bg-slate-900 text-white font-black rounded-lg hover:shadow-2xl hover:shadow-slate-900/20 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                <span *ngIf="!submitting" class="uppercase tracking-[0.2em] text-sm">Exécuter le Virement</span>
                <span *ngIf="submitting" class="flex items-center gap-3">
                   <div class="h-5 w-5 border-2 border-slate-600 border-t-white rounded-full animate-spin"></div>
                   <span class="uppercase tracking-[0.2em] text-sm italic">Traitement sécurisé...</span>
                </span>
                <svg *ngIf="!submitting" class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </button>
            </div>
          </form>
        </div>
        
        <ng-template #loadingTemplate>
           <div class="py-20 flex flex-col items-center justify-center gap-4">
              <div class="h-12 w-12 animate-spin rounded-full border-4 border-slate-100 border-t-amber-500"></div>
              <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Initialisation du service...</p>
           </div>
        </ng-template>
      </div>

      <!-- Compliance Note -->
      <div class="bg-blue-50 rounded-xl p-6 border border-blue-100 flex items-start gap-4">
        <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <div>
           <h4 class="text-sm font-black text-blue-900 uppercase tracking-widest mb-1">Autorité Administrative</h4>
           <p class="text-xs text-blue-700 leading-relaxed font-medium">
             En tant qu'administrateur, vous avez le pouvoir d'initier des virements directs entre comptes. 
             Cette opération bypass les restrictions habituelles mais exige une justification (motif) valide pour l'audit.
           </p>
        </div>
      </div>
    </div>
  `,
    styles: [],
})
export class AdminTransferComponent implements OnInit {
    private fb = inject(FormBuilder);
    private bankService = inject(BankService);
    private notificationService = inject(NotificationService);
    private cdr = inject(ChangeDetectorRef);

    transferForm: FormGroup;
    accounts$: Observable<Account[]> = of([]);
    submitting = false;

    constructor() {
        this.transferForm = this.fb.group({
            sourceAccountId: ['', Validators.required],
            destinationAccountId: ['', Validators.required],
            amount: [null, [Validators.required, Validators.min(1)]],
            description: ['Virement administratif', Validators.required],
        });
    }

    ngOnInit(): void {
        this.loadAccounts();
    }

    loadAccounts(): void {
        this.accounts$ = this.bankService.getAllAccounts().pipe(
            catchError((err) => {
                console.error('Error loading accounts', err);
                return of([]);
            }),
        );
    }

    onSubmit(): void {
        if (this.transferForm.invalid) return;

        this.submitting = true;
        const { sourceAccountId, destinationAccountId, amount, description } = this.transferForm.value;

        const transaction = {
            amount,
            transactionType: 'TRANSFER',
            description,
            sourceAccount: { id: parseInt(sourceAccountId) },
            destinationAccount: { id: parseInt(destinationAccountId) },
            transactionDate: new Date().toISOString()
        };

        this.bankService
            .createTransaction(transaction)
            .pipe(finalize(() => {
                this.submitting = false;
                this.cdr.detectChanges();
            }))
            .subscribe({
                next: () => {
                    this.notificationService.show('Le virement administratif a été exécuté avec succès.', 'success');
                    this.transferForm.reset({
                        sourceAccountId: '',
                        destinationAccountId: '',
                        amount: null,
                        description: 'Virement administratif',
                    });
                    this.loadAccounts(); // Refresh balances
                },
                error: (err) => {
                    console.error('Error performing admin transfer', err);
                    const msg = err.status === 403 ? 'Solde insuffisant sur le compte source.' :
                        'Impossible de finaliser le virement. Vérifiez les données.';
                    this.notificationService.show(msg, 'error');
                },
            });
    }
}
