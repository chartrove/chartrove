import { TestBed } from '@angular/core/testing';

import { LighthouseService } from './lighthouse.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {firstValueFrom} from 'rxjs';
import {MedicalSourcesFilter} from './medical-sources-filter.service';
import {HTTP_CLIENT_TOKEN} from '../dependency-injection';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('LighthouseService', () => {
  let service: LighthouseService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [
        {
            provide: HTTP_CLIENT_TOKEN,
            useClass: HttpClient,
        },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
});
    service = TestBed.inject(LighthouseService);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('preserves the caller’s cursor and accepts both pagination formats', async () => {
    for (const cursor of ['a,b', ['a', 'b'], '']) {
      const filter = new MedicalSourcesFilter();
      filter.searchAfter = cursor;
      const result = firstValueFrom(service.searchLighthouseSources(filter));
      const request = TestBed.inject(HttpTestingController).expectOne(req => req.url.endsWith('/search'));
      expect(request.request.method).toBe('POST');
      expect(request.request.body.searchAfter).toEqual(cursor ? ['a', 'b'] : []);
      expect(filter.searchAfter).toBe(cursor);
      request.flush({success: true, data: {results: []}});
      expect(await result).toEqual(jasmine.objectContaining({results: []}));
    }
  });

  it('returns built-in brands without a network request', async () => {
    for (const id of ['manual', 'fasten']) {
      const brand = await service.getLighthouseCatalogBrand(id);
      expect(brand.id).toBe(id);
      expect(brand.platform_type).toBe(id);
      expect(brand.portal_ids).toEqual([]);
    }
  });

  it('uses the correct query key and escapes each catalog identifier', async () => {
    const id = 'test & demo';
    for (const [key, lookup] of [
      ['brand_id', () => service.getLighthouseCatalogBrand(id)],
      ['portal_id', () => service.getLighthouseCatalogPortal(id)],
      ['endpoint_id', () => service.getLighthouseCatalogEndpoint(id)]
    ] as const) {
      const result = lookup();
      const req = TestBed.inject(HttpTestingController).expectOne(request => {
        const url = new URL(request.urlWithParams);
        return url.pathname.endsWith('/catalog') && url.searchParams.get(key) === id;
      });
      expect(req.request.method).toBe('GET');
      req.flush({success: true, data: {id}});
      expect(await result).toEqual(jasmine.objectContaining({id}));
    }
  });

  it('unwraps source metadata and propagates service errors', async () => {
    const http = TestBed.inject(HttpTestingController);
    const source = service.getLighthouseSource('demo');
    http.expectOne(req => req.url.endsWith('/connect/demo')).flush({data: {name: 'Demo'}});
    expect(await source).toEqual(jasmine.objectContaining({name: 'Demo'}));
    const failed = service.getLighthouseSource('offline');
    http.expectOne(req => req.url.endsWith('/connect/offline')).flush({}, {status: 503, statusText: 'Offline'});
    await expectAsync(failed).toBeRejected();
  });
});
