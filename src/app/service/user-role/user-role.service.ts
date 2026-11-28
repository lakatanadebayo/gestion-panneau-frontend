import { Injectable } from '@angular/core';
import {UserRole} from "../../entity/UserRole";

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {

  constructor() { }

  /**
   * Vérifie si un utilisateur possède un rôle donné.
   */
  hasRole(userRoles: UserRole[] | null | undefined, libelle: string): boolean {

    if (!userRoles || !libelle) {
      return false;
    }

    return userRoles.some(userRole =>
      !userRole.isDeleted &&
      !userRole.role?.isDeleted &&
      userRole.role?.libelle?.trim().toUpperCase() === libelle.trim().toUpperCase()
    );
  }

  /**
   * Vérifie si l'utilisateur possède au moins un des rôles spécifiés.
   */
  hasAnyRole(
    userRoles: UserRole[] | null | undefined,
    libelles: string[]
  ): boolean {

    return libelles.some(libelle => this.hasRole(userRoles, libelle));
  }

  /**
   * Vérifie si l'utilisateur possède tous les rôles spécifiés.
   */
  hasAllRoles(
    userRoles: UserRole[] | null | undefined,
    libelles: string[]
  ): boolean {

    return libelles.every(libelle => this.hasRole(userRoles, libelle));
  }

  /**
   * Retourne la liste des libellés des rôles actifs.
   */
  getRoleNames(userRoles: UserRole[] | null | undefined): string[] {

    if (!userRoles) {
      return [];
    }

    return userRoles
      .filter(userRole =>
        !userRole.isDeleted &&
        !userRole.role?.isDeleted &&
        !!userRole.role?.libelle
      )
      .map(userRole => userRole.role.libelle);
  }

}
