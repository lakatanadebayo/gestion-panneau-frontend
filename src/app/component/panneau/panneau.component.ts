import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Panneau} from "../../entity/Panneau";
import {Proprietaire} from "../../entity/Proprietaire";
import {ToastrService} from "ngx-toastr";
import {DataService} from "../../service/data/data.service";
import {PanneauService} from "../../service/panneau/panneau.service";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {finalize} from "rxjs";
import {PanneauDto} from "../../entity/PanneauDto";
import {NavigationService} from "../../service/navigation/navigation.service";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {BaseComponent} from "../base/base.component";
import {SousPrefecture} from "../../entity/SousPrefecture";
import {SousPrefectureService} from "../../service/sous-prefecture/sous-prefecture.service";

@Component({
  selector: 'app-panneau',
  templateUrl: './panneau.component.html',
  styleUrl: './panneau.component.scss'
})
export class PanneauComponent extends BaseComponent implements OnInit {

  panneau: Panneau
  panneaux: Panneau[]
  proprietaires: Proprietaire[]
  sousPrefectures: SousPrefecture[]
  submitted = false
  panneauForm: FormGroup
  idPanneau: any

  currentFonction: {} = {}
  currentIndex = -1

  constructor(
    private formBuilder: FormBuilder,
    private panneauService: PanneauService,
    private proprietaireService: ProprietaireService,
    private sousPrefectureService: SousPrefectureService,
    public userRoleService: UserRoleService,
    dataService: DataService,
    private navigationService: NavigationService,
    private toastrService: ToastrService
  ) {
    super(dataService);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.loadData();
    this.initPanneauForm()
  }

  getPanneaux(){
    this.panneauService.getAll().subscribe({
      next:panneauxFromApi => {
        this.panneaux = panneauxFromApi
      },
      error:error => console.log(error)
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

  getProprietaires(){
    this.proprietaireService.getAll().subscribe({
      next:proprietairesFromApi => {
        this.proprietaires = proprietairesFromApi
      },
      error:error => console.log(error)
    })
  }

  initPanneauForm(){
    this.getProprietaires()
    this.panneauForm = this.formBuilder.group({
      adresse: ['', [Validators.required]],
      codSp: ['', [Validators.required]],
      idPays: ['', [Validators.required]],
      prixUnitaire: ['', [Validators.required]],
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

  save(){
    const panneauFormValues = this.panneauForm.value
    const isUpdate = this.localIsUpdateProcess
    const panneauObject = new PanneauDto(isUpdate ? this.idPanneau : null, panneauFormValues['adresse'],
      panneauFormValues['codSp'], panneauFormValues['idPanneau'], panneauFormValues['prixUnitaire'],
      panneauFormValues['idProprietaire'])

    const panneauServiceCall = isUpdate ? this.panneauService.update(this.idPanneau, panneauObject) :
      this.panneauService.save(panneauObject)

    panneauServiceCall.subscribe({
      next: () => {
        this.toastrService.success(`Panneau ${isUpdate ? 'modifié' : 'enregistré'} avec succès !`)
        if (isUpdate) {
          this.dataService.setIsUpdateProcess(false)
          this.navigationService.getPanneaux()
        } else {
          this.initPanneauForm()
          this.getProprietaires()
        }
      },
      error: (error) => {
        this.toastrService.error("Une erreur est survenue au cours de l'enregistrement du panneau")
        console.log(error)
      }
    })
  }

  update(idPanneau: any) {
    const selectedPanneau = this.panneaux.find(p => p.id === idPanneau)
    if (selectedPanneau) {
      this.panneauForm.patchValue({ adresse: selectedPanneau.adresse, codSp: selectedPanneau.sousPrefecture.codSp,
        idPays: selectedPanneau.pays.id, idProprietaire: selectedPanneau.proprietaire.id});
    }
    this.dataService.setIsUpdateProcess(true)
    this.navigationService.getIdPanneauFromRequestParam
  }

  desactiverPanneau(idPanneau: any) {
    this.panneauService.activerOuDesactiverPanneau(idPanneau).pipe(
      finalize(() => this.getPanneaux())
    ).subscribe({
      next: panneau => {
        const message = panneau.isDeleted === true
          ? 'Panneau activé avec succès !'
          : 'Panneau désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors de l'activation ou de la désactivation du panneau."
        );
      }
    });
  }

  submitPanneauForm(){
    this.submitted = true
    this.save()
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.proprietaires.sort((a, b) => {
      const valA = a[column]?.toString().toLowerCase() || '';
      const valB = b[column]?.toString().toLowerCase() || '';

      if (this.sortDirection === 'asc') {
        return valA.localeCompare(valB);
      } else {
        return valB.localeCompare(valA);
      }
    });
  }

  /**
   * Vérifie si un champ est invalide et a été modifié.
   */
  isInvalid(controlName: string): boolean {
    const control = this.panneauForm.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /**
   * Vérifie si un champ possède une erreur donnée.
   */
  hasError(controlName: string, errorName: string): boolean {
    return this.isInvalid(controlName) && !!this.panneauForm.get(controlName)?.hasError(errorName);
  }

  home() {
    this.dataService.setIsUpdateProcess(false)
    this.navigationService.home()
  }

  protected loadData(): void {
    this.getPanneaux();
    this.getSousPrefecture();
  }

}
