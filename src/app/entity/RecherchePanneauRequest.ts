export class RecherchePanneauRequest {
  constructor(
    public ville: string,
    public dateDebut: string,
    public dateFin: string
  ) {
  }
}
