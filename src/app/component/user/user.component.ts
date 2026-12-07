import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {uniqueUsernameValidator} from "../../validator/unique-username-validator";
import {frenchPhoneValidator} from "../../validator/french-phone-validator";
import {isoDateFormatValidator} from "../../validator/date-format-validator";
import {User} from "../../entity/User";
import {finalize, takeUntil} from "rxjs";
import {ActivatedRoute, Router} from "@angular/router";
import {DataService} from "../../service/data/data.service";
import {ToastrService} from "ngx-toastr";
import {UserService} from "../../service/user/user.service";
import {passwordMatchingValidator} from "../../validator/password-matcher.validator";
import {Pays} from "../../entity/Pays";
import {PaysService} from "../../service/pays/pays.service";
import {UserDto} from "../../entity/UserDto";
import {UserRoleService} from "../../service/user-role/user-role.service";
import {BaseComponent} from "../base/base.component";

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss'
})
export class UserComponent extends BaseComponent implements OnInit {

  users: User[] = [];

  user: User;
  pays: Pays[];

  submitted = false;
  userForm: FormGroup;

  idUser = 0;

  currentFonction: {} = {};
  currentIndex = -1;

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private toastrService: ToastrService,
    public userRoleService: UserRoleService,
    dataService: DataService,
    private paysService: PaysService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {

    super(dataService);

  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.getAllUser();
    this.initUserForm();

  }

  getAllPays() {
    this.paysService.getAll().subscribe({
      next: paysFromApi => {
        this.pays = paysFromApi
      },
      error: error => console.log(error)
    })
  }

  initUserForm() {
    this.getAllPays()

    this.userForm = this.formBuilder.group({
      titre: ['', [Validators.required]],
      nomUser: ['', [Validators.required]],
      prenomUser: ['', [Validators.required]],
      dateNaissance: ['', [Validators.required, isoDateFormatValidator]],
      adresse: ['', [Validators.required]],
      idPays: ['', [Validators.required]],
      ville: ['', [Validators.required]],
      codePostal: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
      telephone: ['', [Validators.required, frenchPhoneValidator()]],
      username: ['', [Validators.required], [uniqueUsernameValidator(this.userService)]],
      password: ['', [Validators.required]],
      confirmPassword: ['', [Validators.required]],
      photo: ['']
    })

    this.userForm.setValidators(passwordMatchingValidator)

    if (this.localIsUpdateProcess) {
      this.idUser = this.activatedRoute.snapshot.params['idUser']
      this.loadUser(this.idUser)
    }
  }

  saveUser() {
    const userFormValues = this.userForm.value
    const isUpdate = this.localIsUpdateProcess
    const userObject = new UserDto(isUpdate ? this.idUser : null, userFormValues['titre'], userFormValues['nomUser'],
      userFormValues['prenomUser'], userFormValues['dateNaissance'], userFormValues['adresse'], userFormValues['idPays'],
      userFormValues['ville'], userFormValues['codePostal'], userFormValues['email'], userFormValues['telephone'],
      userFormValues['username'], userFormValues['password'], userFormValues['photo'], 'Inactive', false, false)

    const userServiceCall = isUpdate ? this.userService.update(this.idUser, userObject) : this.userService.save(userObject)

    userServiceCall.subscribe({
      next: () => {
        this.toastrService.success(`Utilisateur ${isUpdate ? 'modifié' : 'enregistré'} avec succès !`)
        if (isUpdate) {
          this.dataService.setIsUpdateProcess(false)
          this.router.navigate(['app/user'])
        } else {
          this.initUserForm()
          this.getAllUser()
        }
      },
      error: (error) => {
        this.toastrService.error("Une erreur est survenue au cours de l'enregistrement de l'utilisateur")
        console.log(error)
      }
    })
  }

  updateUser(idUser: number) {
    const selectedUser = this.users.find(u => u.id === idUser)
    if (selectedUser) {
      this.userForm.patchValue({
        titre: selectedUser.titre,
        nomUser: selectedUser.nom,
        prenomUser: selectedUser.prenom,
        dateNaissance: selectedUser.dateNaissance,
        adresse: selectedUser.adresse,
        pays: selectedUser.pays.id,
        ville: selectedUser.ville,
        codePostal: selectedUser.codePostal,
        email: selectedUser.email,
        telephone: selectedUser.telephone,
        username: selectedUser.username,
        password: selectedUser.password,
        confirmPassword: selectedUser.password,
        photo: selectedUser.photo
      });
    }

    this.dataService.setIsUpdateProcess(true);
    this.router.navigate([`app/user/${idUser}`])
  }

  loadUser(idUser: number) {
    this.userService.getById(idUser).subscribe({
      next: (userFromApi) => this.userForm.patchValue(userFromApi),
      error: (error) => console.error('Erreur lors de la récupération de l\'utilisateur :', error)
    })
  }

  submitUserForm() {
    this.submitted = true
    this.saveUser()
  }

  get passwordMismatch() {
    return this.userForm.hasError('passwordMismatch') &&
      (this.userForm.get('password')?.dirty || this.userForm.get('password')?.touched) &&
      (this.userForm.get('confirmPassword')?.dirty || this.userForm.get('confirmPassword')?.touched);
  }

  getAllUser() {
    this.userService.getAll().subscribe({
      next: usersFromApi => {
        this.users = usersFromApi
      },
      error: error => console.log(error)
    })
  }

  changerStatutUtilisateur(idUser: any): void {
    this.userService.changerEtatUtilisateur(idUser).pipe(
      finalize(() => this.getAllUser())
    ).subscribe({
      next: user => {
        const message = user.state === 'Active'
          ? 'Utilisateur activé avec succès !'
          : 'Utilisateur désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors du changement de statut de l'utilisateur."
        );
      }
    });
  }

  desactiverUser(idUser: any) {
    this.userService.activerOuDesactiverUtilisateur(idUser).pipe(
      finalize(() => this.getAllUser())
    ).subscribe({
      next: user => {
        const message = user.isDeleted === true
          ? 'Utilisateur activé avec succès !'
          : 'Utilisateur désactivé avec succès !';

        this.toastrService.success(message);
      },
      error: error => {
        console.error(error);
        this.toastrService.error(
          "Une erreur est survenue lors de l'activation ou de la désactivation de l'utilisateur."
        );
      }
    });
  }

  home() {
    this.dataService.setIsUpdateProcess(false)
    this.router.navigate(['app/home'])
  }

  sortBy(column: keyof User): void {
    this.sortData(this.users, column);
  }

  /**
   * Vérifie si un champ est invalide et a été modifié.
   */
  isInvalid(controlName: string): boolean {
    const control = this.userForm.get(controlName);

    return !!control &&
      control.invalid &&
      (control.touched || control.dirty);
  }

  /**
   * Vérifie si un champ possède une erreur donnée.
   */
  hasError(controlName: string, errorName: string): boolean {
    return this.isInvalid(controlName) &&
      !!this.userForm.get(controlName)?.hasError(errorName);
  }

  protected loadData(): void {
    this.getAllUser();
  }

}
