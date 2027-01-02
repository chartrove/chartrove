import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';


@Component({
    imports: [],
    selector: 'fhir-binary-text',
    templateUrl: './binary-text.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BinaryTextComponent {
  @Input() displayModel: BinaryModel
}
