import { Component } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-create-tag-form',
  templateUrl: './create-tag-form.component.html',
  styleUrls: ['./create-tag-form.component.scss'],
})
export class CreateTagFormComponent {
  public catagories = [
    { id: 1, name: 'cat-1' },
    { id: 2, name: 'cat-2' },
    { id: 3, name: 'cat-3' },
  ];

  public tagForm: UntypedFormGroup = new UntypedFormGroup({});

  public tagMaxLength = 35;

  public tagCategoryMaxLength = 50;

  categoryInputControl = new UntypedFormControl(
    { value: '', disabled: false },
    [Validators.maxLength(this.tagCategoryMaxLength)],
  );

  tagNameInputControl = new UntypedFormControl('', [
    Validators.required,
    Validators.maxLength(this.tagMaxLength),
  ]);

  public ngOnInit(): void {
    this.prepareForm();
  }

  public prepareForm(): void {
    this.tagForm = new UntypedFormGroup({
      tagName: this.tagNameInputControl,
      category: this.categoryInputControl,
    });
  }
}
