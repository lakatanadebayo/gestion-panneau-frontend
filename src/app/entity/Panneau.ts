import {Proprietaire} from "./Proprietaire";
import {Pays} from "./Pays";
import {SousPrefecture} from "./SousPrefecture";

export class Panneau {
  constructor(
    public id: any,
    public adresse: string,
    public sousPrefecture: SousPrefecture,
    public pays: Pays,
    public prixUnitaire: number,
    public proprietaire: Proprietaire,
    public dateCreation: string,
    public codeUtilisateurCreation: string,
    public dateModification: string,
    public codeUtilisateurModification: string,
    public isDeleted?: boolean
  ) {
  }
}
