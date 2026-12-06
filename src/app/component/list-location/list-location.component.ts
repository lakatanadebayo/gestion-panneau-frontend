import {Component} from '@angular/core';
import {Proprietaire} from "../../entity/Proprietaire";
import {Subject, takeUntil} from "rxjs";
import {DataService} from "../../service/data/data.service";
import {NavigationService} from "../../service/navigation/navigation.service";
import {ToastrService} from "ngx-toastr";
import {LocationService} from "../../service/location/location.service";
import {UserRole} from "../../entity/UserRole";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {LocationDto} from "../../entity/LocationDto";

@Component({
  selector: 'app-list-location',
  templateUrl: './list-location.component.html',
  styleUrl: './list-location.component.scss'
})
export class ListLocationComponent {

  localIsUpdateProcess: boolean
  localAuthStatus: boolean = false
  localUserRoles: UserRole[] = []
  location: Location
  selectedLocation: LocationDto | null = null;
  locations: LocationDto[]
  proprietaires: Proprietaire[]
  idPanneau: any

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

  constructor(private locationService: LocationService, public userRoleService: UserRoleService, private dataService: DataService,
              private navigationService: NavigationService, private toastrService: ToastrService) { }

  ngOnInit(): void {
    this.getLocation()
    this.getUserRolesFromDataService()
    this.getIsUpdateProcessFromDataService()
  }

  showDetails(location: LocationDto): void {
    this.selectedLocation = location;
  }

  closeDetails(): void {
    this.selectedLocation = null;
  }

  getLocation(){
    this.locationService.getAll().subscribe({
      next:locationFromApi => {
        this.locations = locationFromApi
      },
      error:error => console.log(error)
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
    })
  }

  /**
   * Gestion de la pagination et du filtrage
   */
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
    this.getLocation();
  }

  handlePageSizeChange(event: any): void {
    this.pageSize = event.target.value;
    this.page = 1;
    this.getLocation();
  }

  refreshList(): void {
    this.getLocation();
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

  home() {
    this.dataService.setIsUpdateProcess(false)
    this.navigationService.home()
  }

}
