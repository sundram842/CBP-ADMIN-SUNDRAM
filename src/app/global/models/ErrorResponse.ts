import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';

export class ErrorResponse {
  Code!: string;

  message?: string;

  Error?: {
    Detail: any;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ErrorResponseAdapter implements Adapter<ErrorResponse> {
  adapt(item: any): ErrorResponse {
    let errorResponse = new ErrorResponse();
    try {
      errorResponse.Code = item.code;
      errorResponse.message = item.message;
    } catch (error) {
      throw error;
    }
    return errorResponse;
  }
}
