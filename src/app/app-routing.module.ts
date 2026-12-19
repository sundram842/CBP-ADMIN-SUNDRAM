import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { ChangePasswordGuard } from './core/guards/forgot-password.guard';

const routes: Routes = [
  {
    path: 'login',
    loadChildren: () =>
      import('./login/login.module').then((m) => m.LoginModule),
  },
  // { path: 'login', loadChildren: () => import('./login/login.module').then((m) => m.LoginModule) },
  // { path: '', loadChildren: () => import('./login/login.module').then((m) => m.LoginModule) },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: '',
    // canActivate: [AuthGuard],
    loadComponent: () =>
      import('./layout/layout/layout.component').then(
        (m) => m.AppLayoutComponent,
      ),
    children: [
      {
        path: 'pending-assignment',
        loadComponent: () =>
          import(
            './global/components/pending-assignment/pending-assignment.component'
          ).then((m) => m.PendingAssignmentComponent),
      },
      // {
      //   path: 'notifications',
      //   canActivate: [AuthGuard],
      //   loadComponent: () =>
      //     import(
      //       './global/components/view-all-notifications/view-all-notifications.component'
      //     ).then((m) => m.ViewAllNotificationsComponent),
      // },
      {
        path: 'profile',
        canActivate: [AuthGuard],
        loadComponent: () =>
          import('./profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'terms',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./term/term.module').then((m) => m.TermModule),
      },
      {
        path: 'batches',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./batch/batch.module').then((m) => m.BatchModule),
      },
      {
        path: 'classes',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./class/class.module').then((m) => m.ClassModule),
      },
      {
        path: 'employees',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./employee/employee.module').then((m) => m.EmployeeModule),
      },
      {
        path: 'student',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./student/student.module').then((m) => m.StudentModule),
      },
      {
        path: 'location',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./location/location.module').then((m) => m.LocationModule),
      },
      {
        path: 'special-days',
        canActivate: [AuthGuard],
        loadChildren: () =>
          import('./special-days/special-days.module').then(
            (m) => m.SpecialDaysModule,
          ),
      },
      // {
      //   path: 'leave-requests',
      //   canActivate: [AuthGuard],
      //   loadChildren: () =>
      //     import('./leave-requests/leave-requests.module').then(
      //       (m) => m.LeaveRequestsModule,
      //     ),
      // },
    ],
  },
  {
    path: 'forgot-password/:step',
    canActivate: [ChangePasswordGuard],
    loadComponent: () =>
      import(
        './global/components/forgot-password/forgot-password.component'
      ).then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import(
        './global/components/forgot-password/forgot-password.component'
      ).then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'set-password',
    loadComponent: () =>
      import(
        './global/components/forgot-password/forgot-password.component'
      ).then((m) => m.ForgotPasswordComponent),
  },
  {
    path: '404',
    loadComponent: () =>
      import('./global/components/not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
  },
  { path: '**', redirectTo: '/404' },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
