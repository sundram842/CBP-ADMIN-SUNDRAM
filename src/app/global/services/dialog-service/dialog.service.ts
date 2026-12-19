import { ComponentType } from '@angular/cdk/portal';
import { Injectable, TemplateRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject } from 'rxjs';
export interface DialogRef {
  close: boolean;
  ref: any;
  status?: any;
  data?: any;
}
@Injectable({
  providedIn: 'root',
})
export class DialogService {
  CloseDialogSubjectnew = new BehaviorSubject<DialogRef>({
    close: false,
    ref: {},
  });

  constructor(private dialog: MatDialog) {}

  openDialog(
    component: ComponentType<any> | TemplateRef<any>,
    panelClass?: any,
    width?: string,
    disable: boolean = false,
    data?: any,
    autoFocus: boolean = true,
  ) {
    return this.dialog.open<
      ComponentType<any> | TemplateRef<any>,
      any,
      DialogRef
    >(component, {
      data: data ? data : null,
      width: width,
      panelClass: panelClass ? panelClass : null,
      disableClose: disable,
      autoFocus: autoFocus,
    });
  }

  getCloseDialog() {
    return this.CloseDialogSubjectnew.asObservable();
  }

  setCloseDialog(value: DialogRef) {
    this.CloseDialogSubjectnew.next(value);
  }
}
