import {Injectable} from '@angular/core';
import {BehaviorSubject} from "rxjs";
import {Client} from "../../entity/Client";
import {Proprietaire} from "../../entity/Proprietaire";
import {UserDto} from "../../entity/UserDto";

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private isUpdateProcess = new BehaviorSubject<boolean>(false);
  isUpdateProcess$ = this.isUpdateProcess.asObservable();

  private authStatus = new BehaviorSubject<boolean>(false);
  authStatus$ = this.authStatus.asObservable();

  private username = new BehaviorSubject<string>('test');
  username$ = this.username.asObservable();

  private userDto = new BehaviorSubject<UserDto | null>(null);
  user$ = this.userDto.asObservable();

  private client = new BehaviorSubject<Client | null>(null);
  client$ = this.client.asObservable();

  private proprietaire = new BehaviorSubject<Proprietaire | null>(null);
  proprietaire$ = this.proprietaire.asObservable();

  private userRoles = new BehaviorSubject<string[]>([]);
  userRoles$ = this.userRoles.asObservable();

  setIsUpdateProcess(isUpdateProcess: boolean) {
    this.isUpdateProcess.next(isUpdateProcess);
  }

  setAuthStatus(authStatus: boolean) {
    this.authStatus.next(authStatus);
  }

  setUsername(username: string) {
    this.username.next(username);
  }

  setUser(userDto: UserDto | null) {
    this.userDto.next(userDto);
  }

  setClient(client: Client | null) {
    this.client.next(client);
  }

  setProprietaire(proprietaire: Proprietaire | null) {
    this.proprietaire.next(proprietaire);
  }

  setUserRoles(userRoles: string[]) {
    this.userRoles.next(userRoles);
  }
}
