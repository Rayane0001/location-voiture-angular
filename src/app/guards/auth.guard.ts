import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean | UrlTree => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  const token = auth.getToken();
  const user  = auth.getCurrentUser();

  // 1) Non authentifié → renvoyer vers login
  if (!token) {
    return router.parseUrl('/login');
  }

  // 2) Si la route spécifie des rôles, on vérifie que le rôle de l'utilisateur figure dans la liste
  const allowedRoles = route.data['roles'] as string[] | undefined;
  if (allowedRoles && allowedRoles.length > 0) {
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());
    const userRole = user?.role.toLowerCase() ?? '';
    if (!normalizedAllowed.includes(userRole)) {
      // rôle non autorisé → renvoyer vers l’accueil
      return router.parseUrl('/');
    }
  }

  // 3) Tout est bon → autoriser
  return true;
};
