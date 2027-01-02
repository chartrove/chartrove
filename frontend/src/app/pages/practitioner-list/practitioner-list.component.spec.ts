import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PractitionerListComponent } from './practitioner-list.component';
import { HTTP_CLIENT_TOKEN } from 'src/app/dependency-injection';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';

describe('PractitionerListComponent', () => {
  let component: PractitionerListComponent;
  let fixture: ComponentFixture<PractitionerListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
    imports: [PractitionerListComponent],
    providers: [
        {
            provide: HTTP_CLIENT_TOKEN,
            useClass: HttpClient,
        },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
    ]
}).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PractitionerListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('finishes loading an empty practitioner list', () => {
    const request = TestBed.inject(HttpTestingController).expectOne(req =>
      req.urlWithParams.endsWith('/api/secure/resource/fhir?sourceResourceType=Practitioner'));
    expect(request.request.method).toBe('GET');
    request.flush({success: true, data: []});
    const favorites = TestBed.inject(HttpTestingController).expectOne(req =>
      req.urlWithParams.endsWith('/api/secure/user/favorites?resource_type=Practitioner'));
    expect(favorites.request.method).toBe('GET');
    favorites.flush({success: true, data: []});
    fixture.detectChanges();
    expect(component.loading).toBeFalse();
    expect(component.practitioners).toEqual([]);
  });

  it('selects and removes only the exact successful source in an out-of-order batch', () => {
    const http = TestBed.inject(HttpTestingController);
    const sourceA = '11111111-1111-4111-8111-111111111111';
    const sourceB = '22222222-2222-4222-8222-222222222222';
    const sourceC = '33333333-3333-4333-8333-333333333333';
    const rows = [sourceA, sourceB, sourceC].map((source, i) => ({
      source_id: source, source_resource_type: 'Practitioner', source_resource_id: i === 2 ? 'unique-id' : 'shared-id',
      resource_raw: {resourceType: 'Practitioner', id: i === 2 ? 'unique-id' : 'shared-id', name: [{text: `Synthetic clinician ${i}`}]}
    }));
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/resource/fhir?sourceResourceType=Practitioner'))
      .flush({success: true, data: rows});
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/user/favorites?resource_type=Practitioner'))
      .flush({success: true, data: []});
    const [a, b] = component.practitioners;
    component.toggleSelection(a);
    expect(component.isSelected(b)).toBeFalse();
    expect(component.trackByPractitioner(0, a)).not.toBe(component.trackByPractitioner(1, b));
    component.selectedPractitioners = [...component.practitioners];
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(window, 'alert');
    component.deleteSelectedPractitioners();
    const deletes = http.match(req => req.method === 'DELETE');
    expect(deletes).toHaveSize(3);
    deletes.find(r => r.request.params.get('source_id') === sourceB)!.flush({success: true});
    deletes.find(r => r.request.params.get('source_id') === sourceC)!.flush({success: true});
    deletes.find(r => r.request.params.get('source_id') === sourceA)!.flush({success: false}, {status: 503, statusText: 'Synthetic unavailable'});
    expect(component.practitioners.map(p => p.source_id)).toEqual([sourceA]);
    expect(component.selectedPractitioners).toEqual([]);
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/resource/fhir?sourceResourceType=Practitioner'))
      .flush({success: true, data: [rows[0]]});
    // Reloading records reuses the already loaded favorites; it does not fetch them again.
    http.expectNone(req => req.urlWithParams.endsWith('/api/secure/user/favorites?resource_type=Practitioner'));
    expect(component.practitioners.map(p => p.source_id)).toEqual([sourceA]);
  });
  it('keeps bulk actions scoped to visible practitioners after a search', () => {
    const http = TestBed.inject(HttpTestingController);
    const rows = ['Ada', 'Ben'].map(name => ({
      source_id: '11111111-1111-4111-8111-111111111111',
      source_resource_type: 'Practitioner', source_resource_id: name,
      resource_raw: {resourceType: 'Practitioner', id: name, name: [{text: name}]}
    }));
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/resource/fhir?sourceResourceType=Practitioner'))
      .flush({success: true, data: rows});
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/user/favorites?resource_type=Practitioner'))
      .flush({success: true, data: [{resource_id: 'Ben', source_id: rows[1].source_id, resource_type: 'Practitioner'}]});
    const [ben, ada] = component.practitioners;
    expect(ben.source_resource_id).toBe('Ben');
    component.toggleSelection(ben);
    expect(component.isIndeterminate()).toBeTrue();
    component.onSearchInput({target: {value: 'ADA'}});
    expect(component.filteredPractitioners).toEqual([ada]);
    expect(component.selectedPractitioners).toEqual([]);
    expect(component.isAllSelected()).toBeFalse();
    component.toggleSelectAll();
    expect(component.selectedPractitioners).toEqual([ada]);
    expect(component.isAllSelected()).toBeTrue();
    const click = new MouseEvent('click', {cancelable: true});
    spyOn(HTMLAnchorElement.prototype, 'click');
    const revoke = spyOn(URL, 'revokeObjectURL').and.callThrough();
    component.exportSinglePractitioner(click, ben);
    expect(click.defaultPrevented).toBeTrue();
    expect(revoke).toHaveBeenCalledTimes(1);
    expect(component.selectedPractitioners).toEqual([ada]);
    spyOn(window, 'confirm').and.returnValue(false);
    component.deleteSinglePractitioner(new MouseEvent('click'), ben);
    http.expectNone(req => req.method === 'DELETE');
    component.clearSearch();
    expect(component.isIndeterminate()).toBeTrue();
    component.toggleSelectAll();
    expect(component.selectedPractitioners).toEqual([ben, ada]);
    component.toggleSelectAll();
    expect(component.selectedPractitioners).toEqual([]);
  });
  it('keeps favorites scoped by source on reload and rollback', () => {
    const http = TestBed.inject(HttpTestingController);
    const rows = ['a', 'b'].map(source => ({
      source_id: source, source_resource_type: 'Practitioner', source_resource_id: 'same',
      resource_raw: {resourceType: 'Practitioner', id: 'same', name: [{text: source}]}
    }));
    const favorite = {source_id: 'b', resource_id: 'same', resource_type: 'Practitioner'};
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/user/favorites?resource_type=Practitioner'))
      .flush({success: true, data: [favorite]});
    http.expectOne(req => req.urlWithParams.endsWith('/api/secure/resource/fhir?sourceResourceType=Practitioner'))
      .flush({success: true, data: rows});
    const [b, a] = component.practitioners;
    expect(b.source_id).toBe('b');
    expect(a.isFavorite).toBeFalse();
    expect(b.isFavorite).toBeTrue();
    spyOn(window, 'alert');
    component.toggleFavorite(b, new Event('click'));
    const remove = http.expectOne(req => req.method === 'DELETE');
    expect(remove.request.body).toEqual(favorite);
    remove.flush({}, {status: 503, statusText: 'Unavailable'});
    component.updatePractitionersFavoriteStatus();
    expect(b.isFavorite).toBeTrue();
    expect(a.isFavorite).toBeFalse();
    component.toggleFavorite(a, new Event('click'));
    const add = http.expectOne(req => req.method === 'POST');
    expect(add.request.body).toEqual({...favorite, source_id: 'a'});
    add.flush({success: true});
    component.updatePractitionersFavoriteStatus();
    expect(a.isFavorite).toBeTrue();
    expect(b.isFavorite).toBeTrue();
  });
});
