import { Component } from '@angular/core';
import { FormBuilderComponent } from './form-builder/form-builder.component';

@Component({
  selector: 'app-root',
  imports: [FormBuilderComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}
