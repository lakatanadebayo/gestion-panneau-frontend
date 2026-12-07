import {Component, OnInit} from '@angular/core';
import {Proprietaire} from "../../entity/Proprietaire";
import {DataService} from "../../service/data/data.service";
import {NavigationService} from "../../service/navigation/navigation.service";
import {ToastrService} from "ngx-toastr";
import {LocationService} from "../../service/location/location.service";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {LocationDto} from "../../entity/LocationDto";
import {BaseComponent} from "../base/base.component";

@Component({
  selector: 'app-list-location',
  templateUrl: './list-location.component.html',
  styleUrl: './list-location.component.scss'
})
export class ListLocationComponent extends BaseComponent implements OnInit {

  location: Location
  selectedLocation: LocationDto | null = null;
  locations: LocationDto[]
  proprietaires: Proprietaire[]
  idPanneau: any

  currentFonction: {} = {}
  currentIndex = -1

  constructor(
    private locationService: LocationService,
    public userRoleService: UserRoleService,
    dataService: DataService,
    private navigationService: NavigationService,
    private toastrService: ToastrService
  ) {
    super(dataService);
  }

  override ngOnInit(): void {
    super.ngOnInit()
    this.getLocation()
  }

  showDetails(location: LocationDto): void {
    this.selectedLocation = location;
  }

  closeDetails(): void {
    this.selectedLocation = null;
  }

  getLocation() {
    this.locationService.getAll().subscribe({
      next: locationFromApi => {
        this.locations = locationFromApi
      },
      error: error => console.log(error)
    })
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

  protected loadData(): void {
    this.getLocation()
  }

}
