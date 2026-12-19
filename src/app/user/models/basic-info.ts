import { Injectable } from '@angular/core';
import { Adapter } from 'src/app/global/utils/adapter';
import { BasicUserInfo } from './eligible-user';
@Injectable({
  providedIn: 'root',
})
export class BasicUserInfoAdapter implements Adapter<BasicUserInfo> {
  adapt(data: any) {
    const basicUserInfo = new BasicUserInfo();
    try {
      basicUserInfo.id = data?.id;
      basicUserInfo.firstName = data?.firstName;
      basicUserInfo.lastName = data?.lastName;
      basicUserInfo.setDisplayName(data?.displayName);
    } catch (e) {
      console.log(e);
    }
    return basicUserInfo;
  }
}
