import {Departement} from "./Departement";

export class SousPrefecture {
  constructor(
    public id: any,
    public codSp: string,
    public nomSp: string,
    public type: string,
    public departement: Departement
  ) {
  }
}
