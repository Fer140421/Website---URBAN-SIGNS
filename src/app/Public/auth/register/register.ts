import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Core/Service/Auth/auth.service';

@Component({ selector: 'app-register', imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './register.html', styleUrl: './register.css' })
export class Register {
  readonly currentStep = signal(1);
  readonly isLoading = signal(false);
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly tipoCliente = signal<'Persona' | 'Empresa'>('Persona');
  readonly steps = ['Datos personales', 'Correo', 'Verificar correo', 'Contraseña'];
  readonly progressPercentage = computed(() => (this.currentStep() / this.steps.length) * 100);
  readonly clienteForm: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly auth: AuthService, private readonly router: Router) {
    this.clienteForm = this.fb.group({
      ci: ['', Validators.required], name_people: ['', Validators.required], ap: ['', Validators.required], am: [''],
      razon_social: [''], nit: [''], direccion: [''],
      phone_number: ['', [Validators.required, Validators.pattern(/^[67]\d{7}$/)]], tipo_cliente: ['normal'],
      email: ['', [Validators.required, Validators.email]], verificationCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]], confirmPassword: ['', Validators.required],
    });
  }

  isStepValid(step: number): boolean {
    const personalFields = this.tipoCliente() === 'Persona' ? ['ci', 'name_people', 'ap', 'phone_number'] : ['razon_social', 'nit', 'phone_number'];
    const fields: Record<number, string[]> = { 1: personalFields, 2: ['email'], 3: ['verificationCode'], 4: ['password', 'confirmPassword'] };
    return fields[step].every(field => this.clienteForm.get(field)?.valid) && (step !== 4 || this.passwordsMatch());
  }
  nextStep(): void { if (!this.isStepValid(this.currentStep())) { this.markTouched(); return; } this.currentStep.update(step => Math.min(step + 1, 4)); }
  previousStep(): void { this.currentStep.update(step => Math.max(step - 1, 1)); }
  setTipoCliente(tipo: 'Persona' | 'Empresa'): void {
    this.tipoCliente.set(tipo);
    const personal = ['ci', 'name_people', 'ap'];
    const company = ['razon_social', 'nit'];
    personal.forEach(field => this.clienteForm.get(field)?.setValidators(tipo === 'Persona' ? [Validators.required] : []));
    company.forEach(field => this.clienteForm.get(field)?.setValidators(tipo === 'Empresa' ? [Validators.required] : []));
    [...personal, ...company].forEach(field => this.clienteForm.get(field)?.updateValueAndValidity());
  }
  passwordsMatch(): boolean { return this.clienteForm.get('password')?.value === this.clienteForm.get('confirmPassword')?.value; }
  togglePasswordVisibility(field: 'password' | 'confirm'): void { field === 'password' ? this.showPassword.update(value => !value) : this.showConfirmPassword.update(value => !value); }
  onSubmit(): void {
    if (!this.isStepValid(4)) { this.markTouched(); return; }
    this.isLoading.set(true);
    const data = this.clienteForm.value;
    this.auth.register({ name: this.tipoCliente() === 'Persona' ? [data.name_people, data.ap, data.am].filter(Boolean).join(' ') : data.razon_social, email: data.email, company: this.tipoCliente() === 'Empresa' ? data.razon_social : 'Cliente particular', phone: data.phone_number });
    this.router.navigate(['/portal']);
  }
  getErrorMessage(field: string): string {
    const control = this.clienteForm.get(field);
    if (control?.hasError('required')) return 'Este campo es obligatorio.';
    if (control?.hasError('email')) return 'Ingresa un correo electrónico válido.';
    if (control?.hasError('minlength')) return 'Mínimo 8 caracteres.';
    return field === 'phone_number' ? 'Usa un celular válido, por ejemplo 71234567.' : 'Ingresa los 6 dígitos del código.';
  }
  private markTouched(): void { const fields: Record<number, string[]> = { 1: this.tipoCliente() === 'Persona' ? ['ci', 'name_people', 'ap', 'phone_number'] : ['razon_social', 'nit', 'phone_number'], 2: ['email'], 3: ['verificationCode'], 4: ['password', 'confirmPassword'] }; fields[this.currentStep()].forEach(field => this.clienteForm.get(field)?.markAsTouched()); }
}
