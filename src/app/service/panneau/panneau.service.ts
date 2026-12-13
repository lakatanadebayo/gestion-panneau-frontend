import {Injectable} from '@angular/core';
import {Global} from "../../../global";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {PanneauDto} from "../../entity/PanneauDto";
import {Panneau} from "../../entity/Panneau";
import {RecherchePanneauRequest} from "../../entity/RecherchePanneauRequest";

@Injectable({
  providedIn: 'root'
})
export class PanneauService {

  baseUrl = Global.baseUrl;

  constructor(private httpClient : HttpClient) { }

  save(panneauDto: PanneauDto): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/panneau/save", panneauDto)
  }

  update(id: any, panneauDto: PanneauDto): Observable<any> {
    return this.httpClient.put(this.baseUrl+"/panneau/update/"+id, panneauDto)
  }

  activerOuDesactiverPanneau(id: any): Observable<Panneau> {
    return this.httpClient.patch<Panneau>(`${this.baseUrl}/panneau/enableordisable/${id}`, null);
  }

  getAll(): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/panneau/all")
  }

  getPanneauxDisponiblesParSousPrefecture(recherchePanneauRequest: RecherchePanneauRequest): Observable<any> {
    return this.httpClient.post(this.baseUrl+"/panneau/disponible-par-sous-prefecture", recherchePanneauRequest)
  }

  getById(id: any): Observable<any> {
    return this.httpClient.get(this.baseUrl+"/panneau/"+id)
  }

}
