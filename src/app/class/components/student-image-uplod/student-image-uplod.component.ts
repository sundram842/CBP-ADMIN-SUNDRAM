import { Component, OnDestroy } from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { FileItem, FileUploader } from 'ng2-file-upload';
import { throwError } from 'rxjs';
import { SubscriptionBase } from 'src/app/global/utils/subscription-base';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-student-image-uplod',
  templateUrl: './student-image-uplod.component.html',
  styleUrls: ['./student-image-uplod.component.scss'],
})
export class StudentImageUplodComponent
  extends SubscriptionBase
  implements OnDestroy
{
  public imageForm: UntypedFormGroup = new UntypedFormGroup({});

  private readonly assetsUrl = environment.assetsUrl;

  public fileName!: string;

  public uploader: FileUploader = new FileUploader({
    url: this.assetsUrl + 'imageupload',
    itemAlias: 'photo',
  });

  private uploadedAssetUrl = '';

  public errorMsg = false;

  public uploadFiles(): void {
    this.uploader.uploadAll();
    this.fileName = '';
    this.dataSubs.push(
      this.uploader.response.subscribe(
        (res: any) => {
          console.log(res);
        },
        (error: any) => {
          console.log(error);
        },
      ),
    );
  }

  constructor(private readonly translate: TranslateService) {
    super();
  }

  public ngOnInit(): void {
    this.preapareForm();
    this.uploader.onAfterAddingFile = (fileItem: FileItem) => {
      if (fileItem._file.name) {
        this.imageForm
          .get('fileName')
          ?.setValue(fileItem._file.name ? fileItem._file.name : '');
      }
      this.errorMsg = true;
      this.uploader.uploadAll();
    };
    this.uploader.onErrorItem = () => {
      return throwError('An error occurred while uploading the file');
    };
    this.uploader.onCompleteItem = (item: FileItem, response: string) => {
      this.imageForm
        .get('fileName')
        ?.setValue(item.file && item.file.name ? item.file.name : '');
      const resp = JSON.parse(response);
      this.uploadedAssetUrl = resp.shortUrl;
    };
    this.uploader.onWhenAddingFileFailed = () => {
      this.errorMsg = true;
    };
  }

  private preapareForm(): void {
    this.imageForm = new UntypedFormGroup({
      fileName: new UntypedFormControl('', [Validators.required]),
      image: new UntypedFormControl('', [Validators.required]),
    });
  }

  displayError() {
    this.imageForm.get('fileName')?.setValue('');
    this.imageForm.controls.fileName.markAsTouched();
  }

  public clearFileName(): void {
    this.fileName = '';
  }

  ngOnDestroy(): void {
    this.clearDataSubs();
  }
}
