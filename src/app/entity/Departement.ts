import {Region} from "./Region";

export class Departement {
  constructor(
    public codDep: any,
    public nomDep: string,
    public type: string,
    public region: Region
  ) {
  }
}
