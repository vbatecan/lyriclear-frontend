import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: '',
		loadComponent: () => import('./features/karaoke/karaoke-page/karaoke-page').then((m) => m.KaraokePage),
	},
	{ path: '**', redirectTo: '' },
];
