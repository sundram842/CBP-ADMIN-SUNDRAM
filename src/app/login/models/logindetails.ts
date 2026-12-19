import { Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Adapter } from 'src/app/global/utils/adapter';

export class UserFormDetails {
  email?: FormControl<string>;

  password?: FormControl<string>;
}

export class UserForm {
  email?: string;

  password?: string;

  static bindFormData(formData: any): UserForm {
    const uploadFile = new UserForm();
    uploadFile.email = formData.email;
    //uploadFile.password = formData.password;

    return uploadFile;
  }
}

@Injectable({
  providedIn: 'root',
})
export class LoginAdapter implements Adapter<UserForm> {
  adapt(data: any): UserForm {
    const login = new UserForm();
    try {
      login.email = data.email;
      login.password = data.password;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return login;
  }
}

export class LoginResponse {
  userId?: string;

  tokens?: Token;

  isFirstTimeLogin?: boolean;
}

export class Token {
  access?: AccessCode;

  refresh?: AccessCode;

  employeeSetPasswordToken?: AccessCode;
}
export class AccessCode {
  token?: string;

  expires?: string;
}
export class AccessCodeAdapter implements Adapter<AccessCode> {
  adapt(data: any): AccessCode {
    const token = new AccessCode();
    try {
      token.token = data.token;
      token.expires = data.expires;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return token;
  }
}

@Injectable({
  providedIn: 'root',
})
export class TokenAdapter implements Adapter<Token> {
  adapt(data: any): Token {
    const token = new Token();
    try {
      token.access = data.access
        ? new AccessCodeAdapter().adapt(data.access)
        : new AccessCode();
      token.refresh = data.refresh
        ? new AccessCodeAdapter().adapt(data.refresh)
        : new AccessCode();
      token.employeeSetPasswordToken = data?.employeeSetPasswordToken
        ? new AccessCodeAdapter().adapt(data?.employeeSetPasswordToken)
        : new AccessCode();
    } catch (e) {
      console.log(e);
      throw e;
    }
    return token;
  }
}

export class RegisterResponse {
  success?: boolean;

  userId?: string;
}
@Injectable({
  providedIn: 'root',
})
export class RegisterResponseAdapter implements Adapter<RegisterResponse> {
  adapt(data: any): RegisterResponse {
    const registerResponse = new RegisterResponse();
    try {
      registerResponse.success = data.success;
      registerResponse.userId = data.userId;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return registerResponse;
  }
}
@Injectable({
  providedIn: 'root',
})
export class LoginResponseAdapter implements Adapter<LoginResponse> {
  adapt(data: any): LoginResponse {
    const login = new LoginResponse();
    try {
      login.userId = data.userId;
      login.tokens = data.tokens
        ? new TokenAdapter().adapt(data.tokens)
        : new Token();
      login.isFirstTimeLogin = data?.isFirstTimeLogin;
    } catch (e) {
      console.log(e);
      throw e;
    }
    return login;
  }
}
// export interface UserFormDetails {
//   username: FormControl<string>;
//   password: FormControl<string>;
// }
// export class LoginResponse {
//   userId?: string;
//   tokens?: Token;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class LoginResponseAdapter implements Adapter<LoginResponse> {
//   adapt(data: any): LoginResponse {
//     const login = new LoginResponse();
//     try {
//       login.userId = data.userId;
//       login.tokens = data.tokens
//         ? new TokenAdapter().adapt(data.tokens)
//         : new Token();
//     } catch (e) {
//       console.log(e);
//       throw e;
//     }
//     return login;
//   }
// }

// export class Token {
//   access?: AccessCode;
//   refresh?: AccessCode;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class TokenAdapter implements Adapter<Token> {
//   adapt(data: any): Token {
//     const token = new Token();
//     try {
//       token.access = data.access
//         ? new AccessCodeAdapter().adapt(data.access)
//         : new AccessCode();
//       token.refresh = data.refresh
//         ? new AccessCodeAdapter().adapt(data.refresh)
//         : new AccessCode();
//     } catch (e) {
//       console.log(e);
//       throw e;
//     }
//     return token;
//   }
// }

// export class AccessCode {
//   token?: string;
//   expires?: string;
// }
// export class AccessCodeAdapter implements Adapter<AccessCode> {
//   adapt(data: any): AccessCode {
//     const token = new AccessCode();
//     try {
//       token.token = data.token;
//       token.expires = data.expires;
//     } catch (e) {
//       console.log(e);
//       throw e;
//     }
//     return token;
//   }
// }
