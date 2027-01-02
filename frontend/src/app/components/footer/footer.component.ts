import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {versionInfo} from '../../../environments/versions';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FooterComponent implements OnInit {
  appVersion: string;

  constructor() {
    this.appVersion = versionInfo.version
  }

  ngOnInit() {
  }

}
