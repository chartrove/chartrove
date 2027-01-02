import { Component, ChangeDetectionStrategy } from '@angular/core';
import {ToastService} from '../../services/toast.service';

@Component({
    selector: 'app-toast',
    templateUrl: './toast.component.html',
    styleUrls: ['./toast.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ToastComponent {

  constructor(
    public toastService: ToastService,
  ) {}
}
