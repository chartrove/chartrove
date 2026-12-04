import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';


@Component({
    imports: [],
    selector: 'fhir-html',
    templateUrl: './html.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./html.component.scss']
})
export class HtmlComponent {
  @Input() displayModel?: BinaryModel;
}
