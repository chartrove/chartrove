import { TestBed } from '@angular/core/testing';

import { NlmClinicalTableSearchService } from './nlm-clinical-table-search.service';
import { firstValueFrom } from 'rxjs';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {HTTP_CLIENT_TOKEN} from '../dependency-injection';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('NlmClinicalTableSearchService', () => {
  let service: NlmClinicalTableSearchService;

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
    service = TestBed.inject(NlmClinicalTableSearchService);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('retains all unfiltered options and limits case-insensitive matches', async () => {
    const rows = await firstValueFrom(service.searchAllergy(''));
    expect(rows.length).toBe(139);
    expect(rows.filter(row => row.link).length).toBe(135);
    expect(rows.every(row => !row.link || row.link.startsWith('https://'))).toBeTrue();
    const expected = rows.filter(row => row.text.toLowerCase().includes('a')).slice(0, 10);
    expect(await firstValueFrom(service.searchAllergy('A'))).toEqual(expected);
    expect(await firstValueFrom(service.searchAllergy('no such option'))).toEqual([]);
  });

  it('isolates editable results and preserves coding system identifiers', async () => {
    const [first] = await firstValueFrom(service.searchMedicalContactIndividualProfession(''));
    first.identifier[0].code = 'edited';
    const [fresh] = await firstValueFrom(service.searchMedicalContactIndividualProfession(''));
    expect(fresh.identifier[0].code).toBe('207K00000X');
    expect(fresh.identifier[0].system).toBe('http://nucc.org/provider-taxonomy');
    const tables = await Promise.all([
      service.searchMedicationWhyStopped(''), service.searchAllergyReaction(''),
      service.searchVaccine(''), service.searchMedicalContactOrganizationType(''),
      service.searchAttachmentFileType(''), service.searchEncounterClassification('')
    ].map(table => firstValueFrom(table)));
    expect(tables.map(rows => rows.length)).toEqual([11, 15, 52, 11, 8, 6]);
  });

  for (const table of ['npi_idv', 'npi_org']) {
    it(`keeps phone and fax separate for ${table}`, async () => {
      const query = table === 'npi_idv' ? service.searchMedicalContactIndividual('demo')
        : service.searchMedicalContactOrganization('demo');
      const result = firstValueFrom(query);
      const request = TestBed.inject(HttpTestingController).expectOne(req =>
        req.url.endsWith(`/${table}/v3/search`) && req.params.get('terms') === 'demo');
      const address = JSON.stringify({state: 'VA', phone: '555-0100', fax: '555-0101'});
      request.flush([1, [], {}, [['1', 'Demo', 'Clinic', address, '261Q00000X']]]);
      const [provider] = await result;
      expect(provider.provider_phone).toBe('555-0100');
      expect(provider.provider_fax).toBe('555-0101');
      expect(provider.subtext).toBe('Clinic - VA');
      expect(provider.provider_type.identifier[0].code).toBe('261Q00000X');
    });
  }

  it('uses the correct coding system for conditions and procedures', async () => {
    const http = TestBed.inject(HttpTestingController);
    const conditions = firstValueFrom(service.searchCondition('demo'));
    const procedures = firstValueFrom(service.searchProcedure('demo'));
    for (const table of ['conditions', 'procedures']) {
      const request = http.expectOne(req => req.url.endsWith(`/${table}/v3/search`));
      request.flush([1, [], {}, [['test', 'Demo', 'https://example.org,description', 'first,second']]]);
    }
    expect((await conditions)[0].identifier[0].system).toBe('http://hl7.org/fhir/sid/icd-10');
    const [procedure] = await procedures;
    expect(procedure.identifier[0].system).toBe('http://hl7.org/fhir/sid/icd-9-cm');
    expect(procedure.identifier[0].code).toBe('first');
    expect(procedure.link).toBe('https://example.org');
  });

  it('preserves terminology endpoints, canonical URLs and empty expansions', async () => {
    const http = TestBed.inject(HttpTestingController);
    const countries = firstValueFrom(service.searchCountries('demo'));
    const categories = firstValueFrom(service.searchAttachmentCategory('demo'));
    const services = firstValueFrom(service.searchEncounterServiceType('demo'));
    for (const name of ['iso3166-1-2', 'document-classcodes', 'service-type']) {
      const request = http.expectOne(req => req.params.get('url') === `http://hl7.org/fhir/ValueSet/${name}`);
      const nhs = name === 'service-type';
      expect(request.request.params.has('incomplete-ok')).toBe(nhs);
      expect(new URL(request.request.url).hostname).toBe(nhs ? 'ontology.nhs.uk' : 'tx.fhir.org');
      request.flush({expansion: nhs ? {} : {contains: [{code: '1', display: 'Demo'}]}});
    }
    expect((await countries)[0].id).toBe('1');
    expect((await categories)[0].text).toBe('Demo');
    expect(await services).toEqual([]);
  });
});
