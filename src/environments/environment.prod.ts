export const environment = {
  production: true,
  apiUrl: 'http://10.0.12.122:3100/admin/',
  // apiUrl: 'http://10.0.12.65:3008/admin/',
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
  notificationCountLimit: '10',
  notificationCountTimeLimit: 60000,
};
