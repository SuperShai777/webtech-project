import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentPage } from './payment-page';

describe('PaymentPage', () => {
  let component: PaymentPage;
  let fixture: ComponentFixture<PaymentPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should select payment method', () => {
    component.selectPaymentMethod('credit-card');
    expect(component.selectedPaymentMethod).toBe('credit-card');
  });

  it('should display payment methods', () => {
    expect(component.paymentMethods.length).toBe(4);
  });
});
