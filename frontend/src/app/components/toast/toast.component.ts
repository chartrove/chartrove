import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {ToastService} from '../../services/toast.service';

@Component({
    selector: 'app-toast',
    templateUrl: './toast.component.html',
    styleUrls: ['./toast.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ToastComponent implements OnInit {

  constructor(
    public toastService: ToastService,
  ) {}

  ngOnInit(): void {

  }

}
