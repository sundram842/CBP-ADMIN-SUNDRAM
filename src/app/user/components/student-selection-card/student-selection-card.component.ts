import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { UserEligibility } from '../../models/eligible-user';

@Component({
  selector: 'app-student-selection-card',
  templateUrl: './student-selection-card.component.html',
  styleUrls: ['./student-selection-card.component.scss'],
})
export class StudentSelectionCardComponent {
  @Input({ required: true }) studentData!: UserEligibility;

  @Output() isSelectCard = new EventEmitter<UserEligibility>();

  @Output() studentId = new EventEmitter<string>();

  private containersWrapper: HTMLElement | null = null;

  private currentIndex: number = 0;

  private maxIndex: number = 0;

  private containerWidth: number = 0;

  private cardWidth: number = 0;

  private isDragging: boolean = false;

  private initialX: number = 0;

  private currentX: number = 0;

  public selectedCardIndex?: number;

  @Input({ required: false }) selectedId?: string;

  isStudentSelected: boolean = false;

  constructor(private el: ElementRef) {}

  ngOnInit() {
    this.isStudentSelected = false;
  }

  public studentDataReasonsLength(): boolean {
    if (this.studentData.reasons?.length !== undefined) {
      if (this.studentData.reasons?.length > 1) {
        return true;
      }
      return false;
    }
    return false;
  }

  ngAfterViewInit(): void {
    this.containersWrapper =
      this.el.nativeElement.querySelector('.containersWraper');
    if (this.containersWrapper) {
      const studentCards =
        this.containersWrapper.querySelectorAll('.studentCardWraper');
      this.maxIndex = studentCards.length - 1;
      this.containerWidth = this.containersWrapper.offsetWidth;
      this.cardWidth = this.containerWidth / (this.maxIndex + 1);

      this.containersWrapper.addEventListener('mousedown', (event) =>
        this.onDragStart(event),
      );
      window.addEventListener('mousemove', (event) => this.onDragging(event));
      window.addEventListener('mouseup', () => this.onDragEnd());
    }
  }

  private onDragStart(event: MouseEvent): void {
    this.isDragging = true;
    this.initialX = event.clientX - this.currentX;
  }

  private onDragging(event: MouseEvent): void {
    if (this.isDragging) {
      const offsetX = event.clientX - this.initialX;
      this.currentX = offsetX;
      this.updateTransform();
    }
  }

  private onDragEnd(): void {
    this.isDragging = false;
    this.updateScrollbar();
  }

  private updateTransform(): void {
    if (this.isDragging && this.containersWrapper) {
      const offsetX = Math.min(
        0,
        Math.max(-this.maxIndex * this.cardWidth, this.currentX),
      );
      this.containersWrapper.style.transform = `translateX(${offsetX}px)`;
    }
  }

  private updateScrollbar(): void {
    if (this.containersWrapper) {
      this.containersWrapper.scrollLeft = -this.currentIndex * this.cardWidth;
    }
  }

  public selectCard(user: UserEligibility | undefined): void {
    if (user?.eligible) {
      this.selectedId = user?.id;
    }

    if (user?.id && user?.eligible) {
      this.studentId.emit(user?.id);
    }
    this.isSelectCard.emit(user);
  }

  public isSelected(
    cardIndex: string | undefined,
    eligble: boolean | undefined,
  ): boolean {
    if (!eligble) {
      return false;
    }
    return cardIndex === this.selectedId;
  }

  public navigateCarousel(direction: 'left' | 'right'): void {
    if (!this.containersWrapper) return;

    if (direction === 'left' && this.currentIndex > 0) {
      this.currentIndex--;
    } else if (direction === 'right' && this.currentIndex < this.maxIndex) {
      this.currentIndex++;
    }

    const offset = -this.currentIndex * this.cardWidth;
    this.containersWrapper.style.transform = `translateX(${offset}px)`;
    this.updateScrollbar();
  }

  public closeMenu(menu: any): void {
    menu.closeMenu(); // This closes the mat-menu
  }
}
