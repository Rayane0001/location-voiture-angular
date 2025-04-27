import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const authToken = authService.getToken();

  // TODO: Récupérer cette URL depuis les fichiers environment.ts
  const apiUrl = 'http://localhost:8000/api';

  // Vérifier si la requête est destinée à notre API et si un token existe
  if (authToken && req.url.startsWith(apiUrl)) {
    // Cloner la requête pour ajouter le header d'authentification
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`
      }
    });
    // Passer la requête clonée au handler suivant
    return next(authReq);
  }

  // Pour les requêtes non API ou si pas de token, passer la requête originale
  return next(req);
};
