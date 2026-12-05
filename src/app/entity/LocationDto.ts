import {LocationPanneauDto} from "./LocationPanneauDto";

export class LocationDto {
  constructor(
    public id: any,
    public dateLocation: string,
    public idClient: any,
    public nomPrenomClient: string,
    public montantLocation: number,
    public listPanneaux: LocationPanneauDto[]
  ) {
  }
}
