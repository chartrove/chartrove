import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HtmlComponent } from './html.component';
import { BinaryModel } from '../../../../../lib/models/resources/binary-model';

describe('HtmlComponent', () => {
  let component: HtmlComponent;
  let fixture: ComponentFixture<HtmlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ HtmlComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HtmlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('preserves readable formatting and strips unapproved imported attributes', () => {
    const html = '<p><strong data-review-marker="external">Lab result</strong></p>';
    const model = new BinaryModel({ contentType: 'text/html', data: btoa(html) });
    fixture = TestBed.createComponent(HtmlComponent);
    fixture.componentRef.setInput('displayModel', model);
    fixture.detectChanges();

    const result: HTMLElement = fixture.nativeElement.querySelector('strong');
    expect(result.textContent).toBe('Lab result');
    expect(result.hasAttribute('data-review-marker')).toBeFalse();
  });

});
