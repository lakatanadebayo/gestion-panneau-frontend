import {Component} from '@angular/core';
import {Pays} from "../../entity/Pays";
import {FormBuilder} from "@angular/forms";
import {finalize, Subject, takeUntil} from "rxjs";
import {ToastrService} from "ngx-toastr";
import {DataService} from "../../service/data/data.service";
import {PaysService} from "../../service/pays/pays.service";
import {ActivatedRoute, Router} from "@angular/router";
import {Proprietaire} from "../../entity/Proprietaire";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {UserRole} from "../../entity/UserRole";
import {UserRoleService} from "../../service/user-role/user-role.service";

@Component({
  selector: 'app-proprietaire-list',
  templateUrl: './proprietaire-list.component.html',
  styleUrl: './proprietaire-list.component.scss'
})
export class ProprietaireListComponent {

  localIsUpdateProcess: boolean
  localAuthStatus: boolean = false
  localUserRoles: UserRole[] = []
  proprietaire: Proprietaire
  proprietaires: Proprietaire[]
  pays: Pays[]
  idProprietaire: number = 0

  currentFonction: {} = {}
  currentIndex = -1

  page = 1
  count = 0
  pageSize = 6
  pageSizes = [3, 6, 9]

  searchTerm: string = ''

  sortColumn = ''
  sortDirection = 'asc'

  private destroy$ = new Subject<void>()

  constructor(private formBuilder: FormBuilder, private proprietaireService: ProprietaireService, private toastrService: ToastrService,
              public userRoleService: UserRoleService, private dataService: DataService,
              private paysService: PaysService, private router: Router, private activatedRoute: ActivatedRoute) { }

  ngOnInit(): void {
    this.getIsUpdateProcessFromDataService()
    this.getAllProprietaire()
    this.getUserRolesFromDataService()
  }

  getAllPays(){
    this.paysService.getAll().subscribe({
      next:paysFromApi => {
        this.pays = paysFromApi
      },
      error:error => console.log(error)
    })
  }

  getAllProprietaire(){
    this.proprietaireService.getAll().subscribe({
      next:proprietairesFromApi => {
        this.proprietaires = proprietairesFromApi
      },
      error:error => console.log(error)
    })
  }

  changerStatutProprietaire(idProprietaire: any): void {
    this.proprietaireService.changerEtatProprietaire(idProprietaire).pipe(
      finalize(() => this.getAllProprietaire())
    ).subscribe({
      next: user => {
        const message = user.state === 'Active'
          ? 'Propriétaire activé avec succès !'
          : 'Propriétaire désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors du changement de statut du proprietaire."
        );
      }
    });
  }

  desactiverProprietaire(idProprietaire: any) {
    this.proprietaireService.activerOuDesactiverProprietaire(idProprietaire).pipe(
      finalize(() => this.getAllProprietaire())
    ).subscribe({
      next: user => {
        const message = user.isDeleted === true
          ? 'Utilisateur activé avec succès !'
          : 'Utilisateur désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors de l'activation ou de la désactivation de l'utilisateur."
        );
      }
    });
  }

  home() {
    this.dataService.setIsUpdateProcess(false)
    this.router.navigate(['app/home'])
  }

  getIsUpdateProcessFromDataService(): void {
    this.dataService.isUpdateProcess$.subscribe(isUpdateProcess => {
      this.localIsUpdateProcess = isUpdateProcess
    })
  }

  getUserRolesFromDataService(): void {
    this.dataService.userRoles$.pipe(takeUntil(this.destroy$)).subscribe(userRoles => {
      this.localUserRoles = userRoles
    })
  }

  getRequestParams(page: number, pageSize: number): any {
    let params: any = {};

    if (page) {
      params['page'] = page - 1;
    }

    if (pageSize) {
      params['size'] = pageSize;
    }

    return params;
  }

  handlePageChange(event: number): void {
    this.page = event;
    this.getAllProprietaire();
  }

  handlePageSizeChange(event: any): void {
    this.pageSize = event.target.value;
    this.page = 1;
    this.getAllProprietaire();
  }

  refreshList(): void {
    this.getAllProprietaire();
    this.currentFonction = {};
    this.currentIndex = -1;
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

}
