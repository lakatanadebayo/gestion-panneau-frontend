import {Role} from "./Role";
import {User} from "./User";

export class UserRole {
  constructor(
    public id: any,
    public user: User,
    public role: Role,
    public codeUtilisateurCreation: string,
    public dateModification: string,
    public codeUtilisateurModification: string,
    public isDeleted?: boolean
  ) {
  }
}
