import codingSystems from '../../lib/models/coding-systems.json';
import options from './clinical-search-options.json';
import {Inject, Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {map} from 'rxjs/operators';
import {Observable, of} from 'rxjs';
import {CodingModel} from '../../lib/models/datatypes/coding-model';
import {HTTP_CLIENT_TOKEN} from "../dependency-injection";
import {LabresultsQuestionnaire} from '../models/fasten/labresults-questionnaire';

export interface NlmSearchResults {
  id: string
  text: string
  subtext?: string //used for display purposes only
  parentAnswerCode?: string
  link?: string
  identifier?: CodingModel[]

  provider_type?: {
    id: string,
    text: string,
    identifier?: CodingModel[]
  }
  provider_address?: {
    line1?: string
    line2?: string
    city?: string
    state?: string
    zip?: string
    country?: string
  }
  provider_phone?: string
  provider_fax?: string
}


function filterOptions(rows: NlmSearchResults[], term: string): Observable<NlmSearchResults[]> {
  const query = term.toLowerCase()
  const matches = query ? rows.filter(row => row.text.toLowerCase().includes(query)).slice(0, 10) : rows
  // Form controls can edit a selection without mutating the shared terminology table.
  return of(structuredClone(matches))
}

@Injectable({
  providedIn: 'root'
})
export class NlmClinicalTableSearchService {

  nlm_clinical_table_search_endpoint = 'https://clinicaltables.nlm.nih.gov/api'

  constructor(@Inject(HTTP_CLIENT_TOKEN) private readonly _httpClient: HttpClient) {
  }


  searchCondition(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.searchCodes(searchTerm, 'conditions', 'icd10cm_codes', 'http://hl7.org/fhir/sid/icd-10')
  }

  searchProcedure(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.searchCodes(searchTerm, 'procedures', 'term_icd9_code', 'http://hl7.org/fhir/sid/icd-9-cm')
  }

  private searchCodes(terms: string, table: string, field: string, system: string): Observable<NlmSearchResults[]> {
    const params = {terms, df: `key_id,consumer_name,info_link_data,${field}`}
    return this._httpClient.get<[number, string[], unknown, string[][]]>(
      `${this.nlm_clinical_table_search_endpoint}/${table}/v3/search`, {params}
    ).pipe(map(response => response[3].map(([id, text, info, codes]) => ({
      id, text,
      link: info.split(',')[0],
      identifier: [{system, code: codes.split(',')[0], display: text}]
    }))))
  }

  //https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?ef=SXDG_RXCUI,DISPLAY_NAME&terms=xxx
  searchMedication(searchTerm: string): Observable<NlmSearchResults[]> {
    const queryParams = {
      'ef': 'SXDG_RXCUI,DISPLAY_NAME',
      'terms':searchTerm
    }
    return this._httpClient.get<any>(`${this.nlm_clinical_table_search_endpoint}/rxterms/v3/search`, {params: queryParams})
      .pipe(
        map((response) => {
          let results: NlmSearchResults[] = []
          for(let ndx in response[2]['SXDG_RXCUI']){
            results.push({
              id: response[2]['SXDG_RXCUI'][ndx], //code response can be a comma sep list (string) of multiple codes
              text: response[2]['DISPLAY_NAME'][ndx],
              identifier: [
                {
                  system: 'http://hl7.org/fhir/sid/rxnorm',
                  code: response[2]['SXDG_RXCUI'][ndx],
                  display: response[2]['DISPLAY_NAME'][ndx]
                }
              ]
            })
          }
          return results
        })
      )
  }

  //see https://lhcforms.nlm.nih.gov/phr.json
  //see http://hl7.org/fhir/R4/valueset-medicationrequest-status-reason.html
  searchMedicationWhyStopped(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.medicationWhyStopped, searchTerm)
  }

  //see https://lhcforms.nlm.nih.gov/phr.json
  searchAllergy(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.allergy, searchTerm)
  }

  //see https://lhcforms.nlm.nih.gov/phr.json
  searchAllergyReaction(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.allergyReaction, searchTerm)
  }
  //see https://lhcforms.nlm.nih.gov/phr.json
  searchVaccine(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.vaccine, searchTerm)
  }

  //https://clinicaltables.nlm.nih.gov/api/procedures/v3/search?terms=xxx
  //https://lforms-service.nlm.nih.gov/api/loinc_items/v3/search?type=form&available=true&terms=Diabetes
  searchLabPanels(searchTerm: string): Observable<NlmSearchResults[]> {
    const queryParams = {
      'type':'form',
      'available':'true',
      'terms':searchTerm
    }
    return this._httpClient.get<any>(`https://lforms-service.nlm.nih.gov/api/loinc_items/v3/search`, {params: queryParams})
      .pipe(
        map((response) => {

          return response[3].map((panelName, ndx):NlmSearchResults => {
            return {
              id: response[1][ndx],
              text: panelName,
              identifier: [{
                system: codingSystems.loinc,
                code: response[1][ndx],
                display: panelName
              }]
            }
          })
        })
      )
  }

  searchLabPanelQuestionnaire(panelLoincCode: string): Observable<LabresultsQuestionnaire> {
    const queryParams = {
      'loinc_num': panelLoincCode,
    }
    return this._httpClient.get<LabresultsQuestionnaire>('https://lforms-service.nlm.nih.gov/loinc_form_definitions', {params: queryParams})
  }

  //see https://lhcforms.nlm.nih.gov/phr.json
  //see https://build.fhir.org/valueset-provider-taxonomy.html
  // ideally we'd use http://www.hl7.org/fhir/valueset-performer-role.html
  // but the LHC api returns NUCC codes, not the SNOMED codes, which would be confusing.
  searchMedicalContactIndividualProfession(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.medicalContactIndividualProfession, searchTerm)
  }

  searchMedicalContactIndividual(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.searchProvider('npi_idv', searchTerm)
  }

  searchMedicalContactOrganization(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.searchProvider('npi_org', searchTerm)
  }

  private searchProvider(table: 'npi_idv' | 'npi_org', searchTerm: string): Observable<NlmSearchResults[]> {
    const queryParams = {
      'terms':searchTerm,
      'df':'NPI,name.full,provider_type,addr_practice,licenses.taxonomy.code'
    }

    return this._httpClient.get<any>(`${this.nlm_clinical_table_search_endpoint}/${table}/v3/search`, {params: queryParams})
      .pipe(
        map((response) => {
          return response[3].map((item):NlmSearchResults => {
            const addr_practice = JSON.parse(item[3])
            return {
              id: item[0],
              identifier: [{
                system: 'http://hl7.org/fhir/sid/us-npi',
                value: item[0],
                type: {
                  coding: [
                    {
                      system: codingSystems.identifierType,
                      code: "NPI"
                    }
                  ]
                }
              }],
              text: item[1],
              subtext: `${item[2]} - ${addr_practice.state}`,
              provider_type: {
                id: item[4],
                text: item[2],
                identifier: [{
                  system: codingSystems.nucc,
                  code: item[4],
                  display: item[2],
                }]
              },
              provider_address: {
                line1: addr_practice.line1,
                line2: addr_practice.line2,
                city: addr_practice.city,
                state: addr_practice.state,
                zip: addr_practice.zip,
                country: addr_practice.country,
              },
              provider_fax: addr_practice.fax,
              provider_phone: addr_practice.phone,
            }
          })
        })
      )
  }


  searchMedicalContactOrganizationType(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.medicalContactOrganizationType, searchTerm)
  }

  searchCountries(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.expandValueSet('https://tx.fhir.org/r4', 'iso3166-1-2', searchTerm)
  }

  searchAttachmentFileType(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.attachmentFileType, searchTerm)
  }

  searchAttachmentCategory(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.expandValueSet('https://tx.fhir.org/r4', 'document-classcodes', searchTerm)
  }

  //https://hl7.org/fhir/r4/v3/ActEncounterCode/vs.html
  //manually created for patient understanding
  searchEncounterClassification(searchTerm: string): Observable<NlmSearchResults[]> {
    return filterOptions(options.encounterClassification, searchTerm)
  }

  searchEncounterServiceType(searchTerm: string): Observable<NlmSearchResults[]> {
    return this.expandValueSet('https://ontology.nhs.uk/production1/fhir', 'service-type', searchTerm)
  }

  private expandValueSet(endpoint: string, name: string, filter: string): Observable<NlmSearchResults[]> {
    const params = {
      _format: 'json',
      filter,
      url: `http://hl7.org/fhir/ValueSet/${name}`,
      ...(name === 'service-type' ? {'incomplete-ok': 'true'} : {})
    }
    return this._httpClient.get<{expansion: {contains?: CodingModel[]}}>(
      `${endpoint}/ValueSet/$expand`, {params}
    ).pipe(map(response => (response.expansion.contains ?? []).map(item => ({
      id: item.code,
      identifier: [item],
      text: item.display
    }))))
  }
}
