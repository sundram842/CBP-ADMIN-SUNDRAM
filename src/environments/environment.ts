// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  // Local mock API, see mock-server/. Swap these two lines for the real one.
  apiUrl: 'http://localhost:3000/admin/',
  // apiUrl: 'http://10.0.12.122:3100/admin/',
  assetsUrl: '',
  // assetsUrl: 'http://10.0.12.29:2012/',
  versionCheckURL: '/version.json',
  // SOCKET_ENDPOINT: 'http://socket-api.hellonurse.info'
  SOCKET_ENDPOINT: 'http://10.0.12.29:6002/socket.io/',
  //Logo
  partnerLogo: '../assets/Rudra_logos/Rudra-logo-black@2x.png',
  loginpageBackground: '../assets/Email_background.png',
  sellIconImg: '../assets/selliconimg.png',
  sampleProfileImage: '../assets/Profileimage.png',
  socialLoginIcons: {
    google: '../assets/icons/gIcon.png',
    apple: '../assets/icons/apple.png',
    facebook: '../assets/icons/fcb.png',
  },

  appTheme: 'violet',
  deactivatePayCycal: true,

  //Classes not Found
  noRecordsFound: './assets/Classesnotfound.png',

  mockApiUrl: 'https://07bbd629-989a-4983-b549-f3ac86b6ea9c.mock.pstmn.io/',
  useMockApi: false,
  clientId: '1',
  platform: 'admin',
  referralClaim: 30,
  limit: 2,
  notificationCountTimeLimit: 60000,
  notificationCountLimit: '10',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
