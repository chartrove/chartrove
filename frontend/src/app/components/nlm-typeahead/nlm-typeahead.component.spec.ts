import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NlmTypeaheadComponent } from './nlm-typeahead.component';
import {NgbTypeaheadModule} from '@ng-bootstrap/ng-bootstrap';
import {NlmClinicalTableSearchService} from '../../services/nlm-clinical-table-search.service';

describe('NlmTypeaheadComponent', () => {
  let component: NlmTypeaheadComponent;
  let fixture: ComponentFixture<NlmTypeaheadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NgbTypeaheadModule, NlmTypeaheadComponent
      ],
      providers: [{
        provide: NlmClinicalTableSearchService,
        useValue: jasmine.createSpyObj('NlmClinicalTableSearchService', [
          'searchAllergy',
          'searchAllergyReaction',
          'searchCondition',
          'searchCountries',
          'searchMedicalContactIndividualProfession',
          'searchMedicalContactIndividual',
          'searchMedicalContactOrganization',
          'searchMedicalContactOrganizationType',
          'searchMedication',
          'searchMedicationWhyStopped',
          'searchProcedure',
          'searchVaccine',
        ])
      }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NlmTypeaheadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('connects an external label to the search input', () => {
    fixture.componentRef.setInput('inputId', 'medication-name');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input').id).toBe('medication-name');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
