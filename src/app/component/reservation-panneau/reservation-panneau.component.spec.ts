import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationPanneauComponent } from './reservation-panneau.component';

describe('ReservationPanneauComponent', () => {
  let component: ReservationPanneauComponent;
  let fixture: ComponentFixture<ReservationPanneauComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationPanneauComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ReservationPanneauComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
