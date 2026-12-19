import { Component } from '@angular/core';

@Component({
  selector: 'app-enrollment-details-popup',
  templateUrl: './enrollment-details-popup.component.html',
  styleUrls: ['./enrollment-details-popup.component.scss'],
})
export class EnrollmentDetailsPopupComponent {
  details = [
    { label: 'Batch Code', value: 'Batch01' },
    { label: 'Batch Title', value: 'Bollywood On Tuesday' },
    { label: 'Term Code', value: 'Term03' },
    { label: 'Term Title', value: 'Jan to Mar' },
    {
      label: 'Notes',
      value: 'Lorem Ipsum Dolor Sit Amet, Consetetur Sadipscing Elitr',
    },
    { label: 'Instructor', value: 'Marris Torries' },
    { label: 'Tags', value: 'DanceFusion' },
    { label: 'Fee per Class', value: '$12.00' },
    { label: 'Max students', value: '16' },
    {
      label: 'Location',
      value: '1259 US-46, East Bldg 4G, Parsippany, NJ 07054',
    },
  ];
}
