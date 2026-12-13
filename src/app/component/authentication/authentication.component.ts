import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {DataService} from "../../service/data/data.service";
import {LoginRequest} from "../../entity/LoginRequest";
import {User} from "../../entity/User";
import {NavigationService} from "../../service/navigation/navigation.service";
import {AuthenticationService} from "../../service/authentication/authentication.service";
import {ClientService} from "../../service/client/client.service";
import {ProprietaireService} from "../../service/proprietaire/proprietaire.service";
import {Client} from "../../entity/Client";
import {Proprietaire} from "../../entity/Proprietaire";
import {catchError, forkJoin, of, switchMap, tap, throwError} from "rxjs";
import {UserId} from "../../entity/UserId";
import {HttpErrorResponse} from "@angular/common/http";
import {LoginResponse} from "../../entity/LoginResponse";
import {UserDto} from "../../entity/UserDto";

@Component({
  selector: 'app-authentication',
  templateUrl: './authentication.component.html',
  styleUrl: './authentication.component.scss'
})
export class AuthenticationComponent implements OnInit {

  authenticationErrorMessage = '';
  authenticationForm!: FormGroup;

  submitted = false;
  isAuthenticated = false;
  isLoading = false;
  showPassword = false;
  rememberMe = false;

  user: User | null = null;
  userDto: UserDto | null = null;
  client: Client | null = null;
  proprietaire: Proprietaire | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private clientService: ClientService,
    private proprietaireService: ProprietaireService,
    private authenticationService: AuthenticationService,
    private navigationService: NavigationService,
    private dataService: DataService
  ) {}

  ngOnInit(): void {

    this.authenticationForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.dataService.authStatus$.subscribe(authStatus => {
      this.isAuthenticated = authStatus;
    });

  }

  submitAuthenticationForm(): void {
    this.submitted = true;
    this.login();
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {

    if (this.authenticationForm.invalid || this.isLoading) {
      this.authenticationForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.authenticationErrorMessage = '';

    const { username, password } =
      this.authenticationForm.getRawValue();

    const loginRequest = new LoginRequest(
      username.trim(),
      password
    );

    this.authenticationService.login(loginRequest).pipe(

      // 1. Récupération des informations renvoyées par Spring Boot
      tap((response: LoginResponse) => {

        this.userDto = response.userDto;

        this.dataService.setUser(response.userDto);

        // Les autorités sont déjà fournies par Spring Security.
        this.dataService.setUserRoles(response.authorities);
      }),

      // 2. Récupération du client et du propriétaire
      switchMap((response: LoginResponse) => {

        const user = response.userDto;

        if (!user?.id) {
          return throwError(
            () => new Error('Utilisateur introuvable.')
          );
        }

        const userId = new UserId(user.id);

        return forkJoin({

          client: this.clientService.getByUserId(userId).pipe(
            catchError(() => of(null))
          ),

          proprietaire: this.proprietaireService.getByUserId(userId).pipe(
            catchError(() => of(null))
          )

        });
      })

    ).subscribe({

      next: ({ client, proprietaire }) => {

        this.client = client;
        this.proprietaire = proprietaire;

        this.dataService.setClient(client);
        this.dataService.setProprietaire(proprietaire);

        // 3. Authentification réussie
        this.dataService.setAuthStatus(true);

        this.isLoading = false;

        this.home();
      },

      error: (error: HttpErrorResponse | Error) => {

        console.error('Erreur authentification :', error);

        const message = error instanceof HttpErrorResponse
          ? error.error?.message || 'Échec de connexion.'
          : error.message || 'Échec de connexion.';

        this.handleAuthFailure(message);
      }

    });
  }

  home(): void {
    this.navigationService.home();
  }

  private handleAuthFailure(message: string): void {

    localStorage.removeItem('token');

    this.authenticationErrorMessage = message;

    this.user = null;
    this.client = null;
    this.proprietaire = null;

    this.dataService.setUser(null);
    this.dataService.setUserRoles([]);
    this.dataService.setClient(null);
    this.dataService.setProprietaire(null);
    this.dataService.setAuthStatus(false);

    this.isLoading = false;

    this.navigationService.authentication();
  }

}
