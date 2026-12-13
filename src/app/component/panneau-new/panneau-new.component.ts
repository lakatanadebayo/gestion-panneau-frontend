import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Panneau} from "../../entity/Panneau";
import {Proprietaire} from "../../entity/Proprietaire";
import {PanneauService} from "../../service/panneau/panneau.service";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {DataService} from "../../service/data/data.service";
import {NavigationService} from "../../service/navigation/navigation.service";
import {ToastrService} from "ngx-toastr";
import {PanneauDto} from "../../entity/PanneauDto";
import {Pays} from "../../entity/Pays";
import {PaysService} from "../../service/pays/pays.service";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {BaseComponent} from "../base/base.component";
import {SousPrefecture} from "../../entity/SousPrefecture";
import {SousPrefectureService} from "../../service/sous-prefecture/sous-prefecture.service";

@Component({
  selector: 'app-panneau-new',
  templateUrl: './panneau-new.component.html',
  styleUrl: './panneau-new.component.scss'
})
export class PanneauNewComponent extends BaseComponent implements OnInit {

  localPropretaire: Proprietaire | null = null;

  panneau: Panneau;
  panneaux: Panneau[] = [];
  proprietaires: Proprietaire[];
  sousPrefectures: SousPrefecture[]
  pays: Pays[];

  submitted = false;
  panneauForm: FormGroup;

  idPanneau: any;

  constructor(
    private formBuilder: FormBuilder,
    private panneauService: PanneauService,
    private proprietaireService: ProprietaireService,
    public userRoleService: UserRoleService,
    private sousPrefectureService: SousPrefectureService,
    dataService: DataService,
    private navigationService: NavigationService,
    private toastrService: ToastrService,
    private paysService: PaysService
  ) {

    super(dataService);

  }

  override ngOnInit(): void {

    super.ngOnInit();

    this.loadData();
    this.initPanneauForm();
    this.getProprietaireFromDataService();

  }

  protected override loadData(): void {
    this.getPanneaux();
    this.getSousPrefecture();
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

  getSousPrefecture(){
    this.sousPrefectureService.getAll().subscribe({
      next:sousPrefecturesFromApi => {
        this.sousPrefectures = sousPrefecturesFromApi
      },
      error:error => console.log(error)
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
      idSp: ['', [Validators.required]],
      idPays: ['', [Validators.required]],
      prixUnitaire: ['', [Validators.required]]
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
      values.idSp,
      values.idPays,
      values.prixUnitaire,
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
        adresse: selectedPanneau.adresse, idSp: selectedPanneau.sousPrefecture.id, idPays: selectedPanneau.pays.id,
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
