import { Component, Inject } from '@angular/core';
import { BatchService, ClassDetails } from '../../data-providers/batch.service';
import { CancelClassDetails } from '../../models/bulk.notifications';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { CancelAction } from '../../models/batch-constant';

@Component({
  selector: 'app-class-detaisl-popup',
  templateUrl: './cancel-class-details-popup.component.html',
  styleUrls: ['./cancel-class-details-popup.component.scss'],
})
export class ClassDetaislPopupComponent {
  public cancelClassDetails?: CancelClassDetails;

  public loader: boolean = false;

  constructor(
    private readonly batchService: BatchService,
    @Inject(MAT_DIALOG_DATA) public classId: number,
    private readonly snackbar: MatSnackBar,
    private readonly translate: TranslateService,
    private readonly matDialogRef: MatDialogRef<ClassDetaislPopupComponent>,
  ) {}

  ngOnInit(): void {
    this.getClassDetails();
  }

  public getClassDetails() {
    this.loader = true;
    this.batchService
      .bulkNotificatonsStatus(this.classId, CancelAction.CANCEL_CLASS)
      .subscribe((response: ClassDetails) => {
        if (response.success && response.responseData) {
          this.cancelClassDetails = response.responseData;
        } else {
          this.snackbar.open(
            this.translate.instant('GLOBAL.ERROR'),
            this.translate.instant('GLOBAL.ok'),
            {
              duration: 5000,
            },
          );
        }
        this.loader = false;
      });
  }
}
