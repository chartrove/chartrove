import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-list-patient',
    templateUrl: './list-patient.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ListPatientComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
