import {Component, Input, ChangeDetectionStrategy} from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-loading-spinner',
  templateUrl: './loading-spinner.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class LoadingSpinnerComponent {
  @Input() loadingTitle: string = "Please wait, loading..."
  @Input() loadingSubTitle: string = ""
}
