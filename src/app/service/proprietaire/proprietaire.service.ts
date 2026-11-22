import { Injectable } from '@angular/core';
import {Global} from "../../../global";
import {HttpClient} from "@angular/common/http";
import {Proprietaire} from "../../entity/Proprietaire";
import {Observable} from "rxjs";
import {UserId} from "../../entity/UserId";
import {Panneau} from "../../entity/Panneau";

@Injectable({
  providedIn: 'root'
})
export class ProprietaireService {

  baseUrl = Global.baseUrl;

  constructor(private httpClient : HttpClient) { }

  save(proprietaire: Proprietaire): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/proprietaire/save", proprietaire)
  }

  update(id: any, proprietaire: Proprietaire): Observable<any> {
    return this.httpClient.put(this.baseUrl+"/proprietaire/update/"+id, proprietaire)
  }

  changerEtatProprietaire(id: any): Observable<Proprietaire> {
    return this.httpClient.patch<Proprietaire>(`${this.baseUrl}/proprietaire/update/${id}`, null);
  }

  activerOuDesactiverProprietaire(id: any): Observable<Proprietaire> {
    return this.httpClient.patch<Proprietaire>(`${this.baseUrl}/proprietaire/enableordisable/${id}`, null);
  }

  getAll(): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/proprietaire/all")
  }

  getById(id: any): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/proprietaire/"+id)
  }

  getByUserId(userId: UserId): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/proprietaire/findbyuser", userId)
  }
}
