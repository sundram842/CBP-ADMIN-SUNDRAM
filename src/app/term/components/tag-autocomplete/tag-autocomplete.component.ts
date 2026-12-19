import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import {
  MatAutocomplete,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuTrigger } from '@angular/material/menu';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';

@Component({
  selector: 'app-tag-autocomplete',
  templateUrl: './tag-autocomplete.component.html',
  styleUrls: ['./tag-autocomplete.component.scss'],
})
export class TagAutocompleteComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public showAddButton: boolean = false;

  public addOnBlur: boolean = true;

  public isFliters: boolean = true;

  public inputTag!: string;

  public tagsEnable: boolean = false;

  public separatorKeysCodes: number[] = [1, 2];

  public tags = new UntypedFormControl('', [Validators.required]);

  public selectedTag: string[] = [];

  public tagGroups: string[] = [
    'Dance Fusion',
    'Flamenco',
    'Salsa',
    'Kathak',
    'Capoeira',
  ];

  public tagsFilter: Observable<string[]>;

  @ViewChild(MatMenuTrigger) trigger!: MatMenuTrigger;

  @ViewChild('tagInput') public tagInput!: ElementRef<HTMLInputElement>;

  @ViewChild('auto', { static: false }) matAutocomplete?: MatAutocomplete;

  @Output() tagsType = new EventEmitter();

  public announcer = inject(LiveAnnouncer);

  constructor(public readonly dialog: MatDialog) {
    super();
    this.tagsFilter = this.tags.valueChanges.pipe(
      startWith(null),
      map((tag: string | null) =>
        tag ? this.filter(tag) : this.tagGroups.slice(),
      ),
    );
  }

  // public add(event: MatChipInputEvent): void {
  //   const input = event.chipInput;
  //   const value = (event.value || '').trim();
  //   if (value) {
  //     this.tagGroups.push(value);
  //   } else {
  //     this.tags.setValue(null);
  //   }
  //   event.chipInput!.clear();
  // }

  public remove(tag: string): void {
    const index = this.selectedTag.indexOf(tag);
    if (index >= 0) {
      this.selectedTag.splice(index, 1);
      this.announcer.announce(`Removed ${tag}`);
    }
  }

  public selected(event: MatAutocompleteSelectedEvent): void {
    this.tagsEnable = true;
    this.selectedTag.push(event.option.viewValue);
    this.tagInput.nativeElement.value = '';
    this.tagsType.emit(this.selectedTag);
    this.inputTag = '';
    if (this.isFliters && this.trigger) {
      this.trigger.closeMenu();
    }
  }

  private filter(value: string): string[] {
    const tagValue = value.toLowerCase();

    return this.tagGroups.filter(
      (tag) => tag.toLowerCase().indexOf(tagValue) === 0,
    );
  }

  public onAddButtonClick(): void {
    // if (this.inputTag.trim() !== '') {
    //   this.selectedTag.push(this.inputTag);
    //   event.chipInput!.clear();
    //   this.showAddButton = false;
    // }
  }

  public onInputChange(): void {
    this.tagsFilter = new Observable((observer) => {
      const filtered = this.tagGroups.filter((tag) =>
        tag.toLowerCase().includes(this.inputTag.toLowerCase()),
      );
      observer.next(filtered);
    });
    this.dataSubs.push(
      this.tagsFilter.subscribe((filtered) => {
        this.showAddButton =
          this.inputTag.trim() !== '' && filtered.length === 0;
      }),
    );
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
