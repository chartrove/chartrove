import {ChangeDetectorRef, Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';
import {Router} from '@angular/router';
import {FhirCardComponentInterface} from '../../fhir-card/fhir-card-component-interface';
import {NgbCollapseModule} from '@ng-bootstrap/ng-bootstrap';
import {CommonModule} from '@angular/common';
import {HighlightModule} from 'ngx-highlightjs';

@Component({
    imports: [NgbCollapseModule, HighlightModule, CommonModule],
    selector: 'fhir-fallback',
    templateUrl: './fallback.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class FallbackComponent implements FhirCardComponentInterface {
  @Input() displayModel: BinaryModel
  @Input() showDetails: boolean = true
  @Input() isCollapsed: boolean = false

  constructor(public changeRef: ChangeDetectorRef, public router: Router) {}

  markForCheck(){
    this.changeRef.markForCheck()
  }
}
