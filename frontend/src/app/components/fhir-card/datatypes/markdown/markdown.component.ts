import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';


@Component({
    imports: [],
    selector: 'fhir-markdown',
    templateUrl: './markdown.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class MarkdownComponent {
  @Input() displayModel: BinaryModel
}
