import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
    name: 'filter',
    standalone: false
})
export class FilterPipe implements PipeTransform {
  transform(items: any[], field : string, value : string): any[] {
    if (!items) return null;
    if (!value || value.length == 0) return items;
    const filtered = items.filter(it =>
      it[field].toLowerCase().includes(value.toLowerCase()));

    return filtered.length > 0 ? filtered : null;
  }
}
