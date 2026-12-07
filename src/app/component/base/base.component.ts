import {Directive, OnDestroy, OnInit} from '@angular/core';
import {Subject, takeUntil} from 'rxjs';
import {DataService} from "../../service/data/data.service";

@Directive()
export abstract class BaseComponent implements OnInit, OnDestroy {

  localIsUpdateProcess = false;
  localAuthStatus = false;
  localUserRoles: string[] = [];

  page = 1;
  count = 0;
  pageSize = 6;
  pageSizes = [3, 6, 9];

  searchTerm = '';

  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  protected readonly destroy$ = new Subject<void>();

  protected constructor(
    protected readonly dataService: DataService
  ) {}

  ngOnInit(): void {
    this.getIsUpdateProcessFromDataService();
    this.getUserRolesFromDataService();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Récupère les rôles de l'utilisateur connecté.
   */
  protected getUserRolesFromDataService(): void {

    this.dataService.userRoles$
      .pipe(takeUntil(this.destroy$))
      .subscribe(userRoles => {

        this.localUserRoles = userRoles
          .filter(role => role.startsWith('ROLE_'))
          .map(role => role.substring(5));

      });
  }

  /**
   * Récupère l'état du processus de modification.
   */
  protected getIsUpdateProcessFromDataService(): void {

    this.dataService.isUpdateProcess$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isUpdateProcess => {
        this.localIsUpdateProcess = isUpdateProcess;
      });
  }

  /**
   * Construit les paramètres de pagination.
   */
  protected getRequestParams(
    page: number,
    pageSize: number
  ): Record<string, number> {

    return {
      page: page - 1,
      size: pageSize
    };
  }

  /**
   * Recharge les données du composant.
   */
  protected abstract loadData(): void;

  /**
   * Change la page courante.
   */
  handlePageChange(page: number): void {

    this.page = page;
    this.loadData();
  }

  /**
   * Change le nombre d'éléments par page.
   */
  handlePageSizeChange(event: Event): void {

    const select = event.target as HTMLSelectElement;

    this.pageSize = Number(select.value);
    this.page = 1;

    this.loadData();
  }

  /**
   * Recharge les données.
   */
  refreshList(): void {

    this.loadData();
  }

  /**
   * Trie une liste selon la colonne sélectionnée.
   */
  protected sortData<T>(
    data: T[],
    column: keyof T
  ): void {

    if (this.sortColumn === String(column)) {

      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : 'asc';

    } else {

      this.sortColumn = String(column);
      this.sortDirection = 'asc';

    }

    data.sort((a, b) => {

      const valA = String(a[column] ?? '').toLowerCase();
      const valB = String(b[column] ?? '').toLowerCase();

      return this.sortDirection === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);

    });
  }
}
