import {Component, Input, ChangeDetectionStrategy} from '@angular/core';

import {CodableConceptModel} from '../../../../../lib/models/datatypes/codable-concept-model';

@Component({
    imports: [],
    selector: 'fhir-codable-concept',
    templateUrl: './codable-concept.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class CodableConceptComponent {
  @Input() codableConcept: CodableConceptModel
}
