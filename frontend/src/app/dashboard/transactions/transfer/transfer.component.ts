import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BankService, Account, Client } from '../../../core/services/bank.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { debounceTime, distinctUntilChanged, Subject, switchMap } from 'rxjs';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-8 animate-fade-in-up pb-10">
      <div class="text-center md:text-left">
        <h2 class="text-3xl font-bold text-slate-900 font-primary">Nouveau Virement</h2>
        <p class="text-slate-500 font-medium">Effectuez des transferts sécurisés entre vos comptes ou vers un tiers.</p>
      </div>

      <!-- Transfer Type Toggle -->
      <div class="flex p-1 bg-slate-100 rounded-xl max-w-md mx-auto md:mx-0">
        <button 
          (click)="transferType = 'INTERNAL'"
          [class.bg-white]="transferType === 'INTERNAL'"
          [class.shadow-md]="transferType === 'INTERNAL'"
          [class.text-slate-900]="transferType === 'INTERNAL'"
          [class.text-slate-500]="transferType !== 'INTERNAL'"
          class="flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all duration-200"
        >
          Mes Comptes
        </button>
        <button 
          (click)="transferType = 'EXTERNAL'"
          [class.bg-white]="transferType === 'EXTERNAL'"
          [class.shadow-md]="transferType === 'EXTERNAL'"
          [class.text-slate-900]="transferType === 'EXTERNAL'"
          [class.text-slate-500]="transferType !== 'EXTERNAL'"
          class="flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all duration-200"
        >
          Vers un tiers
        </button>
      </div>

      <div class="bg-white rounded-xl p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100 relative overflow-hidden">
        <!-- Abstract Decoration -->
        <div class="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

        <div class="space-y-8 relative z-10">
          <!-- Source Account -->
          <div class="space-y-3">
            <label class="text-xs font-bold text-slate-400 uppercase tracking-widest block">Compte à débiter</label>
            <div class="relative">
                <select
                [(ngModel)]="transferData.sourceAccountId"
                name="sourceAccount"
                class="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 p-4 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all cursor-pointer"
                >
                <option [ngValue]="null" disabled selected>Sélectionnez un compte source</option>
                <option *ngFor="let acc of myAccounts" [ngValue]="acc.id">
                    {{ acc.accountType === 'CHECKING' ? 'Compte Courant' : 'Compte Épargne' }} • {{ acc.accountNumber }} ({{ acc.balance | number:'1.2-2' }} FCFA)
                </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                </div>
            </div>
          </div>

          <!-- Destination Selection -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="space-y-3">
              <label class="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                {{ transferType === 'INTERNAL' ? 'Compte destinataire' : 'Compte destinataire (IBAN)' }}
              </label>
              
              <!-- Internal Selection -->
              <div *ngIf="transferType === 'INTERNAL'" class="relative">
                <select
                  [(ngModel)]="transferData.destinationAccountId"
                  name="destinationAccount"
                  class="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 p-4 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all cursor-pointer"
                >
                  <option [ngValue]="null" disabled selected>Sélectionnez le compte cible</option>
                  <ng-container *ngFor="let acc of myAccounts">
                    <option *ngIf="acc.id !== transferData.sourceAccountId" [ngValue]="acc.id">
                        {{ acc.accountType === 'CHECKING' ? 'Compte Courant' : 'Compte Épargne' }} • {{ acc.accountNumber }} ({{ acc.balance | number:'1.2-2' }} FCFA)
                    </option>
                  </ng-container>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                </div>
              </div>

              <!-- External Search & Manual IBAN -->
              <div *ngIf="transferType === 'EXTERNAL'" class="space-y-4">
                <div class="relative">
                  <input
                    type="text"
                    [(ngModel)]="searchQuery"
                    (input)="onSearchChange($event)"
                    placeholder="Chercher par nom ou email..."
                    class="w-full rounded-xl border border-slate-200 p-4 pl-12 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-slate-300"
                  />
                  <div class="absolute inset-y-0 left-0 flex items-center px-4 pointer-events-none text-slate-400">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  </div>

                  <!-- Client Results Dropdown -->
                  <div *ngIf="searchResults.length > 0" class="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto overflow-hidden animate-in slide-in-from-top-2">
                    <div *ngFor="let client of searchResults" 
                         (click)="selectClient(client)"
                         class="p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-50 last:border-0 transition-colors">
                      <div class="font-bold text-slate-900">{{ client.firstName }} {{ client.lastName }}</div>
                      <div class="text-xs text-slate-500">{{ client.email }}</div>
                    </div>
                  </div>
                </div>

                <div *ngIf="selectedClient" class="p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-center justify-between">
                  <div>
                    <div class="text-xs font-bold text-amber-700 uppercase tracking-widest">Bénéficiaire</div>
                    <div class="font-bold text-slate-900">{{ selectedClient.firstName }} {{ selectedClient.lastName }}</div>
                  </div>
                  <button (click)="deselectClient()" class="text-amber-600 hover:text-amber-800 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>

                <div *ngIf="selectedClient && selectedClient.accounts" class="relative">
                   <select
                    [(ngModel)]="transferData.destinationAccountId"
                    name="externalClientAccount"
                    class="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 p-4 pr-12 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all cursor-pointer"
                   >
                    <option [ngValue]="null" disabled selected>Sélectionnez le compte du bénéficiaire</option>
                    <option *ngFor="let acc of selectedClient.accounts" [ngValue]="acc.id">
                        {{ acc.accountType === 'CHECKING' ? 'Compte Courant' : 'Compte Épargne' }} • {{ acc.accountNumber }}
                    </option>
                   </select>
                   <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                   </div>
                </div>

                <div *ngIf="!selectedClient" class="space-y-4">
                  <div class="flex items-center gap-4 py-2">
                    <div class="h-px bg-slate-200 flex-1"></div>
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ou saisie manuelle</span>
                    <div class="h-px bg-slate-200 flex-1"></div>
                  </div>
                  <input
                    type="text"
                    [(ngModel)]="transferData.destinationIBAN"
                    name="destinationIBAN"
                    placeholder="IBAN (Ex: TG00 0000...)"
                    class="w-full rounded-xl border border-slate-200 p-4 font-mono font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-slate-300"
                  />
                </div>
              </div>
            </div>

            <div class="space-y-3">
              <label class="text-xs font-bold text-slate-400 uppercase tracking-widest block">Montant</label>
              <div class="relative">
                <input
                  type="number"
                  [(ngModel)]="transferData.amount"
                  name="amount"
                  min="100"
                  placeholder="0.00"
                  class="w-full rounded-xl border border-slate-200 p-4 pr-16 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-slate-300"
                />
                <span class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-1 rounded">FCFA</span>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="space-y-3">
            <label class="text-xs font-bold text-slate-400 uppercase tracking-widest block">Motif (Optionnel)</label>
            <input
              type="text"
              [(ngModel)]="transferData.description"
              name="description"
              placeholder="Ex: Loyer, Cadeau..."
              class="w-full rounded-xl border border-slate-200 p-4 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all placeholder:text-slate-300"
            />
          </div>

          <!-- Action Button -->
          <div class="pt-6">
            <button
              type="button"
              (click)="submitTransfer()"
              [disabled]="loading"
              class="w-full py-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-slate-900/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-3"
            >
              <span *ngIf="!loading" class="tracking-wide uppercase text-sm">Confirmer le virement</span>
              <span *ngIf="loading" class="flex items-center justify-center gap-2">
                <div class="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-white"></div>
                <span class="text-sm font-medium">Traitement sécurisé...</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Security Note -->
      <div class="flex items-start gap-4 p-6 rounded-xl bg-slate-50 border border-slate-100">
        <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-600">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
        </div>
        <div>
           <h4 class="font-bold text-slate-900 text-sm mb-1">Transaction Sécurisée</h4>
           <p class="text-xs text-slate-500 leading-relaxed">
             Vos virements sont protégés par un chiffrement de niveau bancaire. 
             {{ transferType === 'EXTERNAL' ? 'Utilisez la recherche pour trouver un client ou saisissez manuellement son IBAN.' : 'Le virement entre vos comptes est instantané et gratuit.' }}
           </p>
        </div>
      </div>
    </div>
  `,
})
export class TransferComponent implements OnInit {
  private bankService = inject(BankService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  myAccounts: Account[] = [];
  loading = false;
  transferType: 'INTERNAL' | 'EXTERNAL' = 'INTERNAL';

  searchQuery = '';
  searchResults: Client[] = [];
  selectedClient: Client | null = null;
  private searchSubject = new Subject<string>();

  transferData = {
    sourceAccountId: null as number | null,
    destinationAccountId: null as number | null,
    destinationIBAN: '',
    amount: null as number | null,
    description: ''
  };

  ngOnInit(): void {
    const userId = this.authService.getUserId();
    if (userId) {
      this.fetchMyAccounts(userId);
    }

    // Pre-select account from query params if available
    this.route.queryParams.subscribe(params => {
      if (params['from']) {
        this.transferData.sourceAccountId = +params['from'];
        this.cdr.detectChanges();
      }
    });

    // Client search setup
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => query.length >= 2 ? this.bankService.searchClients(query) : []),
    ).subscribe({
      next: (clients: Client[]) => {
        this.searchResults = clients;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Search error', err);
      }
    });
  }

  onSearchChange(event: any): void {
    this.searchSubject.next(event.target.value);
  }

  selectClient(client: Client): void {
    this.selectedClient = client;
    this.searchResults = [];
    this.searchQuery = '';
    // If client has exactly one account, select it automatically
    if (client.accounts && client.accounts.length === 1) {
      this.transferData.destinationAccountId = client.accounts[0].id;
    }
    this.cdr.detectChanges();
  }

  deselectClient(): void {
    this.selectedClient = null;
    this.transferData.destinationAccountId = null;
    this.cdr.detectChanges();
  }

  fetchMyAccounts(userId: number): void {
    this.bankService.getAccountsByClient(userId).subscribe({
      next: (accounts: Account[]) => {
        this.myAccounts = accounts;
        // If only 1 account, default to EXTERNAL since no internal target possible
        if (accounts.length <= 1) {
          this.transferType = 'EXTERNAL';
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error fetching accounts', err);
      }
    });
  }

  submitTransfer(): void {
    // Manual Validation
    if (!this.transferData.sourceAccountId) {
      this.notificationService.warning('Veuillez sélectionner un compte source.');
      return;
    }

    if (this.transferType === 'INTERNAL') {
      if (!this.transferData.destinationAccountId) {
        this.notificationService.warning('Veuillez sélectionner un compte destinataire.');
        return;
      }
      if (this.transferData.sourceAccountId === this.transferData.destinationAccountId) {
        this.notificationService.error('Les comptes source et destination doivent être différents.');
        return;
      }
    } else {
      if (this.selectedClient) {
        if (!this.transferData.destinationAccountId) {
          this.notificationService.warning('Veuillez sélectionner un compte pour le bénéficiaire.');
          return;
        }
      } else if (!this.transferData.destinationIBAN || this.transferData.destinationIBAN.trim().length < 5) {
        this.notificationService.warning('Veuillez saisir un IBAN valide ou rechercher un client.');
        return;
      }
    }

    if (this.transferData.sourceAccountId === this.transferData.destinationAccountId && this.transferType === 'INTERNAL') {
      this.notificationService.error('Les comptes source et destination doivent être différents.');
      return;
    }

    if (!this.transferData.amount || this.transferData.amount <= 0) {
      this.notificationService.warning('Veuillez saisir un montant valide.');
      return;
    }

    // Check balance locally
    const sourceAcc = this.myAccounts.find(a => a.id === this.transferData.sourceAccountId);
    if (sourceAcc && sourceAcc.balance < this.transferData.amount) {
      this.notificationService.error('Solde insuffisant.');
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    const payload: any = {
      amount: this.transferData.amount,
      description: this.transferData.description || (this.transferType === 'INTERNAL' ? 'Virement interne' : 'Virement externe'),
      transactionType: 'TRANSFER',
      sourceAccount: { id: this.transferData.sourceAccountId },
      transactionDate: new Date().toISOString()
    };

    if (this.transferType === 'INTERNAL' || (this.transferType === 'EXTERNAL' && this.selectedClient)) {
      payload.destinationAccount = { id: this.transferData.destinationAccountId };
    } else {
      payload.destinationAccount = { accountNumber: this.transferData.destinationIBAN };
    }

    this.bankService.createTransaction(payload).subscribe({
      next: (res: any) => {
        this.notificationService.success('Virement effectué !');
        this.router.navigate(['/dashboard/transactions']);
      },
      error: (err: any) => {
        console.error('API Error:', err);
        const msg = err.status === 403 ? 'Solde insuffisant.' :
          err.status === 404 ? 'Compte destinataire introuvable.' :
            err.status === 400 ? 'Données invalides (compte identique ?).' :
              'Erreur lors du virement.';
        this.notificationService.error(msg);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
