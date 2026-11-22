import {Component} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Role} from "../../entity/Role";
import {Panneau} from "../../entity/Panneau";
import {Proprietaire} from "../../entity/Proprietaire";
import {Subject, takeUntil} from "rxjs";
import {PanneauService} from "../../service/panneau/panneau.service";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {HasRoleService} from "../../service/has-role/has-role.service";
import {HighestRoleService} from "../../service/highest-role/highest-role.service";
import {DataService} from "../../service/data/data.service";
import {NavigationService} from "../../service/navigation/navigation.service";
import {ToastrService} from "ngx-toastr";
import {PanneauDto} from "../../entity/PanneauDto";
import {Pays} from "../../entity/Pays";
import {PaysService} from "../../service/pays/pays.service";

@Component({
  selector: 'app-panneau-new',
  templateUrl: './panneau-new.component.html',
  styleUrl: './panneau-new.component.scss'
})
export class PanneauNewComponent {

  localIsUpdateProcess: boolean
  localAuthStatus: boolean = false
  localUserRoles: Role[] = []
  localUserRolesString: string[] = []
  localPropretaire: Proprietaire | null
  userRole: string | null = null
  panneau: Panneau
  panneaux: Panneau[]
  proprietaires: Proprietaire[]
  pays: Pays[]
  submitted = false
  panneauForm: FormGroup
  idPanneau: any

  private destroy$ = new Subject<void>()

  constructor(private formBuilder: FormBuilder, private panneauService: PanneauService, private proprietaireService: ProprietaireService,
              public hasRoleService: HasRoleService, private highestRoleService: HighestRoleService, private dataService: DataService,
              private navigationService: NavigationService, private toastrService: ToastrService, private paysService: PaysService,) {
  }

  ngOnInit(): void {
    this.getPanneaux()
    this.getUserRolesFromDataService()
    this.getIsUpdateProcessFromDataService()
    this.initPanneauForm()
    this.getProprietaireFromDataService()
  }

  getPanneaux() {
    this.panneauService.getAll().subscribe({
      next: panneauxFromApi => {
        this.panneaux = panneauxFromApi
      },
      error: error => console.log(error)
    })
  }

  getProprietaires() {
    this.proprietaireService.getAll().subscribe({
      next: proprietairesFromApi => {
        this.proprietaires = proprietairesFromApi
      },
      error: error => console.log(error)
    })
  }

  getAllPays() {
    this.paysService.getAll().subscribe({
      next: paysFromApi => {
        this.pays = paysFromApi
      },
      error: error => console.log(error)
    })
  }

  getIsUpdateProcessFromDataService(): void {
    this.dataService.isUpdateProcess$.subscribe(isUpdateProcess => {
      this.localIsUpdateProcess = isUpdateProcess
    })
  }

  getUserRolesFromDataService(): void {
    this.dataService.userRoles$.pipe(takeUntil(this.destroy$)).subscribe(userRoles => {
      this.localUserRoles = userRoles
      this.localUserRolesString = userRoles.map(role => role.libelle)
      this.userRole = this.highestRoleService.getHighestRole(this.localUserRolesString)
    })
  }

  getProprietaireFromDataService(): void {
    this.dataService.proprietaire$.subscribe(proprietaire => {
      this.localPropretaire = proprietaire
    })
  }

  isComptePropretaire(){
    return this.localPropretaire == null ? true : false
  }

  initPanneauForm() {
    this.getProprietaires()
    this.getAllPays()
    this.panneauForm = this.formBuilder.group({
      adresse: ['', [Validators.required]],
      ville: ['', [Validators.required]],
      idPays: ['', [Validators.required]],
      idProprietaire: ['', [Validators.required]]
    })

    if (this.localIsUpdateProcess) {
      this.idPanneau = this.navigationService.getIdPanneauFromRequestParam()
      this.loadPanneau(this.idPanneau)
    }
  }

  loadPanneau(idPanneau: any) {
    this.panneauService.getById(idPanneau).subscribe({
      next: (panneauFromApi) => this.panneauForm.patchValue(panneauFromApi),
      error: (error) => console.error('Erreur lors de la récupération du panneau :', error)
    })
  }
  save(): void {

    if (this.panneauForm.invalid || !this.localPropretaire) {
      this.panneauForm.markAllAsTouched();
      return;
    }

    const values = this.panneauForm.getRawValue();
    const isUpdate = this.localIsUpdateProcess;

    const panneauObject = new PanneauDto(
      isUpdate ? this.idPanneau : null,
      values.adresse,
      values.ville,
      values.idPays,
      this.localPropretaire.id
    );

    const request$ = isUpdate
      ? this.panneauService.update(this.idPanneau, panneauObject)
      : this.panneauService.save(panneauObject);

    request$.subscribe({
      next: () => {
        this.toastrService.success(
          `Panneau ${isUpdate ? 'modifié' : 'enregistré'} avec succès !`
        );

        if (isUpdate) {
          this.dataService.setIsUpdateProcess(false);
          this.navigationService.getPanneaux();
        } else {
          this.panneauForm.reset();
          this.submitted = false;
        }
      },
      error: error => {
        this.toastrService.error(
          "Une erreur est survenue lors de l'enregistrement du panneau."
        );
        console.error(error);
      }
    });
  }

  update(idPanneau: any) {
    const selectedPanneau = this.panneaux.find(p => p.id === idPanneau)
    if (selectedPanneau) {
      this.panneauForm.patchValue({
        adresse: selectedPanneau.adresse, ville: selectedPanneau.ville, idPays: selectedPanneau.pays.id,
        idProprietaire: selectedPanneau.proprietaire.id
      });
    }
    this.dataService.setIsUpdateProcess(true)
    this.navigationService.getIdPanneauFromRequestParam
  }

  submitPanneauForm() {
    this.submitted = true
    this.save()
  }

  /**
   * Vérifie si un champ est invalide.
   */
  isInvalid(controlName: string): boolean {
    const control = this.panneauForm.get(controlName);

    return !!control && control.invalid &&
      (control.touched || this.submitted);
  }

  /**
   * Vérifie si un champ possède une erreur donnée.
   */
  hasError(controlName: string, errorName: string): boolean {
    const control = this.panneauForm.get(controlName);

    return !!control &&
      control.hasError(errorName) &&
      (control.touched || this.submitted);
  }


  home() {
    this.dataService.setIsUpdateProcess(false)
    this.navigationService.home()
  }
}
