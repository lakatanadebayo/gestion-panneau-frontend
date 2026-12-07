import {Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {

  constructor() { }

  hasRole(
    userRoles: string[] | null | undefined,
    role: string
  ): boolean {

    if (!userRoles || !role) {
      return false;
    }

    return userRoles.some(
      r => r.trim().toUpperCase() === role.trim().toUpperCase()
    );
  }

  hasAnyRole(
    userRoles: string[] | null | undefined,
    roles: string[]
  ): boolean {

    return roles.some(role =>
      this.hasRole(userRoles, role)
    );
  }

  hasAllRoles(
    userRoles: string[] | null | undefined,
    roles: string[]
  ): boolean {

    return roles.every(role =>
      this.hasRole(userRoles, role)
    );
  }

  getRoleNames(
    userRoles: string[] | null | undefined
  ): string[] {

    return userRoles ?? [];
  }
}
