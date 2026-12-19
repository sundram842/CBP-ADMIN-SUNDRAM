import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PostClassUpdatesFormComponent } from '../post-class-updates-form/post-class-updates-form.component';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import {
  ClassCommentsResponse,
  ClassService,
} from '../../services/class.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { ClassComments } from '../../models/class-comments-update.model';
import { Permission } from 'src/app/global/models/permission';
import { Session } from '../../models/class.model';
import { ClassPermission } from 'src/app/global/constants/permission-constant';

@Component({
  selector: 'app-class-updates',
  templateUrl: './class-updates.component.html',
  styleUrls: ['./class-updates.component.scss'],
})
export class ClassUpdatesComponent extends SubscriptionBase {
  @Input({ required: true }) public instructorId!: string;

  @Input({ required: true }) public classDetails!: Session;

  @Input({ required: true }) public permission!: Permission;

  @Output() public classNotificationCount = new EventEmitter<number>();

  public loader!: boolean;

  public classCommentsData!: ClassComments[];

  public classPermission = ClassPermission;

  constructor(
    private readonly dialog: MatDialog,
    private classService: ClassService,
    private snackBar: MatSnackBar,
    private translate: TranslateService,
  ) {
    super();
  }

  ngOnInit() {
    this.getClassComments();
  }

  private getClassComments(): void {
    this.loader = true;
    this.dataSubs.push(
      this.classService
        .getCLassComments(this.classDetails.id)
        .subscribe((response: ClassCommentsResponse) => {
          if (response?.success) {
            if (response?.data) {
              this.classCommentsData = response?.data;
              this.classNotificationCount.emit(this.classCommentsData.length);
            }
          } else {
            this.openSnackBar(response?.message ?? 'GLOBAL.ERROR');
          }
          this.loader = false;
        }),
    );
  }

  public addClassUpdates() {
    const dialog = this.dialog.open(PostClassUpdatesFormComponent, {
      width: '700px',
      panelClass: ['custommodal', 'postUpdatePopup'],
      disableClose: true,
      data: { instructorId: this.instructorId, classId: this.classDetails.id },
    });
    this.dataSubs.push(
      dialog.afterClosed().subscribe((result) => {
        if (result) {
          this.getClassComments();
        }
      }),
    );
  }

  private openSnackBar(msg: string, duration: number = 5000) {
    if (msg)
      this.snackBar.open(
        this.translate.instant(msg),
        this.translate.instant('GLOBAL.ok'),
        {
          duration: duration,
        },
      );
  }
}
