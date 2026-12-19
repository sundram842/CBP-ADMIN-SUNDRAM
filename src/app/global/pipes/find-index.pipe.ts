import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'findIndex',
})
export class FindIndexPipe implements PipeTransform {
  transform(value: string, ...args: any[]): any {
    if (args[0] && args[0].length && value) {
      return args[0].indexOf(value) > -1;
    }
    return false;
  }
}
