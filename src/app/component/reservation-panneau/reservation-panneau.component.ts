import {Component, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, Validators} from '@angular/forms';
import {finalize} from 'rxjs/operators';
import {Panneau} from "../../entity/Panneau";
import {PanneauService} from "../../service/panneau/panneau.service";
import {LocationService} from "../../service/location/location.service";
import {RecherchePanneauRequest} from "../../entity/RecherchePanneauRequest";
import {LocationDto} from "../../entity/LocationDto";
import {LocationPanneauDto} from "../../entity/LocationPanneauDto";
import {Client} from "../../entity/Client";
import {DataService} from "../../service/data/data.service";
import {ToastrService} from "ngx-toastr";
import {SousPrefecture} from "../../entity/SousPrefecture";
import {SousPrefectureService} from "../../service/sous-prefecture/sous-prefecture.service";

interface PanneauPanier {
  panneau: Panneau;
  dateDebut: string;
  dateFin: string;
  montantLigne: number;
}

@Component({
  selector: 'app-reservation-panneau',
  templateUrl: './reservation-panneau.component.html',
  styleUrl: './reservation-panneau.component.scss'
})
export class ReservationPanneauComponent implements OnInit {

  rechercheForm!: FormGroup;

  panneauxDisponibles: Panneau[] = [];

  sousPrefectures: SousPrefecture[] = [];

  panier: PanneauPanier[] = [];

  localClient: Client | null = null;

  isLoading = false;
  isSubmitting = false;
  rechercheEffectuee = false;

  messageErreur = '';

  constructor(private fb: FormBuilder, private panneauService: PanneauService, private sousPrefectureService: SousPrefectureService,
              private locationService: LocationService, private toastrService: ToastrService, private dataService: DataService
  ) {}

  ngOnInit(): void {
    this.getSousPrefecture()
    this.initialiserFormulaire()
    this.getClientFromDataService()
  }

  getClientFromDataService(): void {
    this.dataService.client$.subscribe(client => {
      this.localClient = client
    })
  }

  getSousPrefecture(){
    this.sousPrefectureService.getAll().subscribe({
      next:sousPrefecturesFromApi => {
        this.sousPrefectures = sousPrefecturesFromApi
      },
      error:error => console.log(error)
    })
  }

  isCompteClient(){
    return this.localClient == null ? true : false
  }

  private initialiserFormulaire(): void {
    this.rechercheForm = this.fb.group({
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      idSp: ['']
    }, {
      validators: this.dateRangeValidator
    });
  }

  /**
   * Vérifie que la date de fin est postérieure
   * à la date de début.
   */
  private dateRangeValidator(control: AbstractControl): { [key: string]: boolean } | null {

    const dateDebut = control.get('dateDebut')?.value;
    const dateFin = control.get('dateFin')?.value;

    if (!dateDebut || !dateFin) {
      return null;
    }

    return dateFin > dateDebut ? null : { dateRangeInvalid: true };
  }

  isInvalid(champ: string): boolean {
    const control = this.rechercheForm.get(champ);

    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /**
   * Recherche les panneaux disponibles
   * pour la période et la ville choisies.
   */
  rechercherPanneaux(): void {

    if (this.rechercheForm.invalid) {
      this.rechercheForm.markAllAsTouched();
      return;
    }

    const { dateDebut, dateFin, idSp } = this.rechercheForm.getRawValue();
    const recherchePanneauRequestObject = new RecherchePanneauRequest(idSp?.trim() || null, dateDebut, dateFin);

    this.isLoading = true;
    this.rechercheEffectuee = false;
    this.messageErreur = '';

    this.panneauService.getPanneauxDisponiblesParSousPrefecture(recherchePanneauRequestObject)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (panneaux: Panneau[]) => {

          this.panneauxDisponibles = panneaux.filter(
            p => !p.isDeleted
          );

          this.rechercheEffectuee = true;

          // Retirer du panier les panneaux
          // qui ne sont plus disponibles.
          const idsDisponibles = new Set(
            this.panneauxDisponibles.map(p => p.id)
          );

          this.panier = this.panier.filter(
            item => idsDisponibles.has(item.panneau.id)
          );
        },
        error: () => {
          this.messageErreur =
            'Impossible de rechercher les panneaux disponibles.';
        }
      });
  }

  /**
   * Empêche l'ajout d'un panneau déjà présent.
   */
  estDansPanier(panneau: Panneau): boolean {
    return this.panier.some(item => item.panneau.id === panneau.id);
  }

  /**
   * Ajoute un panneau au panier.
   */
  ajouterAuPanier(panneau: Panneau): void {

    if (this.estDansPanier(panneau)) {
      return;
    }

    const { dateDebut, dateFin } = this.rechercheForm.getRawValue();

    const nombreJours = this.calculerNombreJours(dateDebut, dateFin);

    if (nombreJours <= 0) {
      return;
    }

    const montantLigne = panneau.prixUnitaire * nombreJours;

    this.panier.push({panneau, dateDebut, dateFin, montantLigne});
  }

  /**
   * Retire un panneau du panier.
   */
  retirerDuPanier(idPanneau: any): void {
    this.panier = this.panier.filter(
      item => item.panneau.id !== idPanneau
    );
  }

  /**
   * Nombre de jours entre deux dates.
   * Le dernier jour n'est pas comptabilisé
   * conformément à la formule demandée.
   */
  private calculerNombreJours(dateDebut: string, dateFin: string): number {

    const debut = new Date(dateDebut + 'T00:00:00Z');
    const fin = new Date(dateFin + 'T00:00:00Z');

    const difference = fin.getTime() - debut.getTime();

    return difference / (1000 * 60 * 60 * 24);
  }

  getMontantTotal(): number {
    return this.panier.reduce((total, item) => total + item.montantLigne, 0);
  }

  /**
   * Réinitialise la recherche et le panier.
   */
  reinitialiser(): void {
    this.rechercheForm.reset({
      dateDebut: '',
      dateFin: '',
      ville: ''
    });

    this.panneauxDisponibles = [];
    this.panier = [];
    this.rechercheEffectuee = false;
    this.messageErreur = '';
  }

  /**
   * Enregistre la réservation.
   */
  validerReservation(): void {

    if (!this.localClient?.id) {
      this.messageErreur = 'Impossible de récupérer le client connecté.';
      return;
    }

    if (this.panier.length === 0 || this.isSubmitting) {
      return;
    }

    // Le montant est recalculé avant l'envoi.
    const montantTotal = this.getMontantTotal();

    const location = new LocationDto(
      null, // id : généré par le backend
      new Date().toISOString().split('T')[0],
      this.localClient.id, // idClient
      this.localClient.user.nom+' '+this.localClient.user.prenom,
      montantTotal,
      this.panier.map(item =>
        new LocationPanneauDto(
          null, // id : généré par le backend
          null, // idLocation : associé par le backend
          item.panneau.id,
          item.dateDebut,
          item.dateFin,
          item.montantLigne
        )
      )
    );

    this.isSubmitting = true;
    this.messageErreur = '';

    this.locationService.save(location)
      .pipe(
        finalize(() => this.isSubmitting = false)
      )
      .subscribe({
        next: () => {
          this.reinitialiser();
          this.toastrService.success(`Location enregistrée avec succès !`)
        },
        error: () => {
          this.toastrService.error("Une erreur est survenue au cours de l'enregistrement de la location")
          this.messageErreur =
            'La réservation a échoué. Veuillez réessayer.';
        }
      });
  }

}
