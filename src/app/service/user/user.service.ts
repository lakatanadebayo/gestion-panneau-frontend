import {Injectable} from '@angular/core';
import {Global} from "../../../global";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {LoginRequest} from "../../entity/LoginRequest";
import {FindByUsername} from "../../entity/FindByUsername";
import {UserDto} from "../../entity/UserDto";
import {User} from "../../entity/User";

@Injectable({
  providedIn: 'root'
})
export class UserService {

  baseUrl = Global.baseUrl;

  constructor(private httpClient : HttpClient) { }

  save(user: UserDto): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/user/save", user)
  }

  update(id: any, user: UserDto): Observable<any> {
    return this.httpClient.put(this.baseUrl+"/user/update/"+id, user)
  }

  changerEtatUtilisateur(id: any): Observable<User> {
    return this.httpClient.patch<User>(`${this.baseUrl}/user/update/${id}`, null);
  }

  activerOuDesactiverUtilisateur(id: any): Observable<User> {
    return this.httpClient.patch<User>(`${this.baseUrl}/user/enableordisable/${id}`, null);
  }

  getAll(): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/user/all")
  }

  getById(id: any): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/user/"+id)
  }

  login(loginRequest: LoginRequest): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/user/authentication", loginRequest)
  }

  findByUsername(findByUsername: FindByUsername): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/user/check-username", findByUsername)
  }

  getUserRole(id: any): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/user/role/"+id)
  }
}
