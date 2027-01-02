import {Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild, signal} from '@angular/core';
import type {PDFDocumentLoadingTask, RenderTask} from 'pdfjs-dist';
import {BinaryModel} from '../../../../../lib/models/resources/binary-model';
import {loadLocalPDF, OCR_MAX_PIXELS} from '../../../../services/local-document-ocr.service';

@Component({
  selector: 'fhir-pdf',
  templateUrl: './pdf.component.html',
  styleUrls: ['./pdf.component.scss']
})
export class PdfComponent implements OnChanges, OnDestroy {
  @Input() displayModel: BinaryModel;
  @ViewChild('preview', {static: true}) preview: ElementRef<HTMLCanvasElement>;

  readonly page = signal(0);
  readonly pages = signal(0);
  readonly status = signal('');
  private loading?: PDFDocumentLoadingTask;
  private rendering?: RenderTask;
  private revision = 0;

  async ngOnChanges(): Promise<void> {
    this.reset();
    const revision = this.revision;
    const model = this.displayModel;
    if (model?.content_type !== 'application/pdf' || !model.content?.startsWith('%PDF-')) {
      this.status.set('PDF unavailable.');
      return;
    }
    this.status.set('Loading PDF…');
    try {
      const pdf = await import('pdfjs-dist');
      if (revision !== this.revision) return;
      this.loading = loadLocalPDF(pdf, Uint8Array.from(model.content, char => char.charCodeAt(0)));
      const document = await this.loading.promise;
      if (revision !== this.revision) return;
      this.pages.set(document.numPages);
      await this.showPage(1);
    } catch {
      if (revision === this.revision) this.status.set('Unable to open PDF.');
    }
  }

  async showPage(number: number): Promise<void> {
    if (!this.loading || number < 1 || number > this.pages()) return;
    const revision = ++this.revision;
    this.rendering?.cancel();
    this.status.set('Loading page…');
    try {
      const document = await this.loading.promise;
      const page = await document.getPage(number);
      if (revision !== this.revision) return;
      const {width, height} = page.getViewport({scale: 1});
      const scale = Math.min(2, 8192 / width, 8192 / height, Math.sqrt(OCR_MAX_PIXELS / (width * height)));
      const viewport = page.getViewport({scale});
      const canvas = this.preview.nativeElement;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      this.rendering = page.render({canvas, viewport});
      await this.rendering.promise;
      if (revision !== this.revision) return;
      this.page.set(number);
      this.status.set('');
    } catch {
      if (revision === this.revision) this.status.set('Unable to display PDF page.');
    }
  }

  private reset(): void {
    const revision = ++this.revision;
    this.rendering?.cancel();
    if (this.loading) void this.loading.destroy().catch(() => {
      if (revision === this.revision && !this.loading) this.status.set('Unable to close PDF.');
    });
    this.loading = undefined;
    this.rendering = undefined;
    this.page.set(0);
    this.pages.set(0);
    if (this.preview) this.preview.nativeElement.width = 0;
  }

  ngOnDestroy(): void {
    this.reset();
  }
}
