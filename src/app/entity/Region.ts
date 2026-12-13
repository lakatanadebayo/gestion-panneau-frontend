import {District} from "./District";

export class Region {
  constructor(
    public codReg: any,
    public nomReg: string,
    public type: string,
    public district: District
  ) {
  }
}
