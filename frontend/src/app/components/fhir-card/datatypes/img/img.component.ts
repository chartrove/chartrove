import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';


@Component({
    imports: [],
    selector: 'fhir-img',
    templateUrl: './img.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class ImgComponent {
  @Input() displayModel: BinaryModel
}
