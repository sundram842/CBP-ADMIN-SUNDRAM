import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { ClassDetails } from '../components/post-class-updates-form/post-class-updates-form.component';

export class InstructorDetails {
  id!: string;

  firstName!: string;

  lastName!: string;

  displayName?: string;

  setDisplayName(): void {
    if (this.displayName) {
      return;
    }
    if (this.firstName && this.lastName) {
      this.displayName = `${this.firstName} ${this.lastName}`;
    } else if (this.lastName && !this.firstName) {
      this.displayName = this.lastName;
    } else if (this.firstName && !this.lastName) {
      this.displayName = this.firstName;
    } else {
      this.displayName = String(this.id);
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class InstructorDetailsAdapter implements Adapter<InstructorDetails> {
  adapt(data: any): InstructorDetails {
    let instructorDetails = new InstructorDetails();
    try {
      instructorDetails.id = data?.id;
      instructorDetails.firstName = data?.firstName;
      instructorDetails.lastName = data?.lastName;
      instructorDetails.displayName = data?.displayName;
      instructorDetails.setDisplayName();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return instructorDetails;
  }
}

export class ClassComments {
  classId!: number;

  title!: string;

  message!: string;

  createdAt!: Date;

  instructorDetails!: InstructorDetails;
}

@Injectable({
  providedIn: 'root',
})
export class ClassCommentsAdapter implements Adapter<ClassComments> {
  adapt(data: any): ClassComments {
    let classComments = new ClassComments();
    try {
      classComments.classId = data?.classId;
      classComments.title = data?.title;
      classComments.message = data?.message;
      classComments.createdAt = data?.createdAt;
      classComments.instructorDetails = data?.instructorDetails
        ? new InstructorDetailsAdapter().adapt(data?.instructorDetails)
        : new InstructorDetails();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return classComments;
  }
}

export class ClassCommentsForm {
  title?: string;

  message?: string;

  classId?: number;

  instructorId?: string;

  static bindFormData(formData: any, data: ClassDetails): ClassCommentsForm {
    const postdata = new ClassCommentsForm();
    postdata.title = formData?.subject;
    postdata.message = formData?.comment;
    postdata.classId = data?.classId;
    postdata.instructorId = data?.instructorId;
    return postdata;
  }
}
