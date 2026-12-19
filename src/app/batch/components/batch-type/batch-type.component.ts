import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { MatButtonToggleGroup } from '@angular/material/button-toggle';
import { BatchService } from '../../data-providers/batch.service';
import {
  TermListResponse,
  TermService,
} from 'src/app/term/data-providers/term.service';
import { Term } from 'src/app/term/models/term.model';
import { SubscriptionBase } from '../../../global/utils/subscription-base';
import { Batch } from '../../models/batch.model';
import { MatDialog } from '@angular/material/dialog';
import { TermFormDialogComponent } from 'src/app/term/components/term-form-dialog/term-form-dialog.component';

@Component({
  selector: 'app-batch-type',
  templateUrl: './batch-type.component.html',
  styleUrls: ['./batch-type.component.scss'],
})
export class BatchTypeComponent extends SubscriptionBase implements OnDestroy {
  @Output() batchType = new EventEmitter();

  @Input() term?: Batch;

  @Input() termId?: number;

  public batches: Term[] = [];

  public loader?: boolean;

  constructor(
    private batchService: BatchService,
    private termService: TermService,
    private dialog: MatDialog,
  ) {
    super();
  }

  ngOnInit() {
    this.getTerms();
  }

  private getTerms() {
    this.loader = true;
    this.dataSubs.push(
      this.termService.getTerms(null, true).subscribe({
        next: (res: TermListResponse) => {
          if (res.success) {
            if (res.terms) {
              this.batches = res.terms;
            }
          } else {
            this.batches = [];
          }
          if (this.batches?.length === 0) {
            this.addTerm();
          }
          this.loader = false;
        },
      }),
    );
  }

  private addTerm() {
    this.dialog
      .open(TermFormDialogComponent, {
        width: '800px',
        panelClass: ['fullscreenpopup'],
        disableClose: true,
        data: false,
      })
      .afterClosed()
      .subscribe((isTermsCreated: boolean) => {
        if (isTermsCreated) {
          this.getTerms();
        }
      });
  }

  public onBatchTypeChange(group: MatButtonToggleGroup) {
    let selectedLocationId = group.value;
    if (this.batches) {
      this.batches.find((type: Term) => selectedLocationId === type.id);
      this.batchType.emit(selectedLocationId);
    }
  }

  public isSelectedTerm(value: Term) {
    return this.term?.term?.id === value.id;
  }

  public handleSelection() {
    this.termId = undefined;
  }

  ngOnDestroy() {
    this.clearDataSubs();
  }
}
