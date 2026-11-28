export class PanneauDto {
  constructor(
    public id: any,
    public adresse: string,
    public ville: string,
    public idPays: any,
    public prixUnitaire: number,
    public idProprietaire: any,
    /*public dateCreation: string,
    public codeUtilisateurCreation: string,
    public dateModification: string,
    public codeUtilisateurModification: string,
    public isDeleted?: boolean*/
  ) {
  }
}
