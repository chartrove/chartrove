import { ComponentFixture, TestBed } from '@angular/core/testing';

import {BinaryModel} from '../../../../../lib/models/resources/binary-model';
import sample from '../../../../../lib/fixtures/r4/resources/binary/examplePdf.json';
import { PdfComponent } from './pdf.component';

describe('PdfComponent', () => {
  let component: PdfComponent;
  let fixture: ComponentFixture<PdfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ PdfComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PdfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders PDF bytes locally and clears the page when the input changes', async () => {
    component.displayModel = new BinaryModel(sample);
    await component.ngOnChanges();
    expect(component.status()).toBe('');
    expect(component.page()).toBe(1);
    expect(component.preview.nativeElement.width).toBeGreaterThan(0);
    expect(fixture.nativeElement.querySelector('embed, iframe, object')).toBeNull();
    await component.showPage(0);
    expect(component.page()).toBe(1);
    component.displayModel = undefined;
    await component.ngOnChanges();
    expect(component.preview.nativeElement.width).toBe(0);
    expect(component.pages()).toBe(0);
  });

  it('rejects non-PDF bytes, including after a pending load', async () => {
    component.displayModel = new BinaryModel(sample);
    const pending = component.ngOnChanges();
    component.displayModel = new BinaryModel({contentType: 'application/pdf', data: btoa('not a PDF')});
    await component.ngOnChanges();
    await pending;
    expect(component.status()).toBe('PDF unavailable.');
    expect(component.page()).toBe(0);
  });
});
