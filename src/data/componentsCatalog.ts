import { ComponentDetail } from '../types/academy';

export const COMPONENTS_CATALOG: Record<string, ComponentDetail> = {
  'client-http': {
    id: 'client-http',
    name: 'Client HTTP / Navigateur',
    javaClass: 'HttpClient / Browser',
    packagePath: 'Couche Reseau / Client',
    category: 'Client',
    summary:
      'Emetteur de la requete HTTP vers EventPro API (application Angular, client mobile, curl ou Postman). Transporte les en-tetes Authorization, Origin ou Cookie.',
    responsibilities: [
      'Construit la methode HTTP, l’URI cible et les en-tetes (Authorization, Content-Type).',
      'Interprete les codes retour 200, 401 (avec challenge WWW-Authenticate) ou 403.',
      'En mode navigateur, applique la Same-Origin Policy (CORS) et gere les cookies HttpOnly.'
    ],
    eventProNote: 'Dans EventPro, le frontend Angular ou les bornes de check-in envoient les requetes vers /api/v1/**.'
  },
  'servlet-container': {
    id: 'servlet-container',
    name: 'Conteneur de Servlets',
    javaClass: 'Tomcat / Servlet FilterChain',
    packagePath: 'jakarta.servlet',
    category: 'Servlet',
    summary:
      'Serveur web integre de Spring Boot (Apache Tomcat par defaut). Il recoit la socket HTTP, instancie HttpServletRequest et HttpServletResponse puis execute la chaine de filtres Servlet avant le DispatcherServlet.',
    responsibilities: [
      'Parse la requete HTTP brute en objets HttpServletRequest et HttpServletResponse.',
      'Declenche les filtres Servlet enregistres dans l’ordre configure.',
      'Ne connait pas les beans Spring nativement : il s’appuie sur DelegatingFilterProxy.'
    ],
    eventProNote: 'Tomcat ecoute sur le port 8080 et transmet chaque appel API au pont Spring Security.'
  },
  'delegating-filter-proxy': {
    id: 'delegating-filter-proxy',
    name: 'DelegatingFilterProxy',
    javaClass: 'DelegatingFilterProxy',
    packagePath: 'org.springframework.web.filter',
    category: 'Servlet',
    summary:
      'Pont officiel entre le cycle de vie du conteneur de Servlets (Jakarta EE) et le conteneur d’injection de dependances Spring (ApplicationContext).',
    responsibilities: [
      'Enregistre comme filtre Servlet standard aupres de Tomcat.',
      'Recherche le bean Spring nomme springSecurityFilterChain dans l’ApplicationContext.',
      'Delegue integralement le traitement de la requete a FilterChainProxy.'
    ],
    eventProNote: 'Grace a lui, nos filtres de securite EventPro peuvent injecter UserDetailsService ou PasswordEncoder via Spring.'
  },
  'filter-chain-proxy': {
    id: 'filter-chain-proxy',
    name: 'FilterChainProxy',
    javaClass: 'FilterChainProxy',
    packagePath: 'org.springframework.security.web',
    category: 'Filter',
    summary:
      'Point d’entree central de Spring Security (bean springSecurityFilterChain). Il selectionne la bonne SecurityFilterChain correspondant a l’URL entrante.',
    responsibilities: [
      'Detient la liste ordonnee des SecurityFilterChain declarees par @Bean.',
      'Selectionne la premiere SecurityFilterChain dont le RequestMatcher correspond a la requete.',
      'Garantit le nettoyage du SecurityContextHolder dans un bloc finally en fin de requete.'
    ],
    eventProNote: 'Si une API possede plusieurs chaines (/api/** vs /actuator/**), FilterChainProxy aiguille la requete des l’entree.'
  },
  'security-filter-chain': {
    id: 'security-filter-chain',
    name: 'SecurityFilterChain',
    javaClass: 'DefaultSecurityFilterChain',
    packagePath: 'org.springframework.security.web',
    category: 'Filter',
    summary:
      'Configuration encapsulant un RequestMatcher et une liste ordonnee de filtres de securite Spring Security 6 configures via HttpSecurity.',
    responsibilities: [
      'Definit quels filtres sont actifs (Basic, CSRF, CORS, Session, Authorization).',
      'Expose les regles authorizeHttpRequests() evaluees dans leur ordre de declaration.',
      'Remplace l’ancien WebSecurityConfigurerAdapter depuis Spring Security 5.7 / 6.x.'
    ],
    eventProNote: 'EventPro declare un @Bean SecurityFilterChain stateless avec httpBasic(), cors() et csrf().disable().'
  },
  'cors-filter': {
    id: 'cors-filter',
    name: 'CorsFilter',
    javaClass: 'CorsFilter',
    packagePath: 'org.springframework.web.filter',
    category: 'Filter',
    summary:
      'Filtre execute tres tot dans la chaine pour traiter les requetes Cross-Origin et repondre immediatement aux preflight OPTIONS avant toute authentification.',
    responsibilities: [
      'Verifie l’en-tete Origin face a la politique CorsConfigurationSource.',
      'Repond directement aux requetes OPTIONS preflight avec Access-Control-Allow-Origin.',
      'Ajoute les en-tetes CORS sur les reponses validees.'
    ],
    eventProNote: 'Indispensable pour autoriser le front Angular (http://localhost:4200) a consommer EventPro API.'
  },
  'csrf-filter': {
    id: 'csrf-filter',
    name: 'CsrfFilter',
    javaClass: 'CsrfFilter',
    packagePath: 'org.springframework.security.web.csrf',
    category: 'Filter',
    summary:
      'Protege les applications Stateful basees sur les cookies de session contre le Cross-Site Request Forgery via le Synchronizer Token Pattern.',
    responsibilities: [
      'Laisse passer les methodes sures (GET, HEAD, OPTIONS, TRACE).',
      'Exige un token CSRF valide sur POST, PUT, PATCH, DELETE lorsque les sessions cookies sont utilisees.',
      'Desactive explicitement sur les API REST purement stateless sans cookies d’authentification.'
    ],
    eventProNote: 'Desactive dans EventPro car l’authentification repose sur l’en-tete HTTP Basic explicite a chaque requete.'
  },
  'logout-filter': {
    id: 'logout-filter',
    name: 'LogoutFilter',
    javaClass: 'LogoutFilter',
    packagePath: 'org.springframework.security.web.authentication.logout',
    category: 'Filter',
    summary:
      'Intercepte les requetes de deconnexion (par defaut POST /logout), invalide la HttpSession, efface le SecurityContextHolder et redirige l’utilisateur.',
    responsibilities: [
      'Detecte les appels correspondant au LogoutRequestMatcher.',
      'Execute les LogoutHandler (invalidation session, suppression cookie JSESSIONID).',
      'Declenche le LogoutSuccessHandler (redirection ou HTTP 200).'
    ],
    eventProNote: 'Utilise principalement avec Form Login (chapitre 7), absent du workflow HTTP Basic stateless.'
  },
  'username-password-filter': {
    id: 'username-password-filter',
    name: 'UsernamePasswordAuthenticationFilter',
    javaClass: 'UsernamePasswordAuthenticationFilter',
    packagePath: 'org.springframework.security.web.authentication',
    category: 'Filter',
    summary:
      'Filtre dedie a Form Login. Intercepte POST /login, extrait les champs formulaire username/password et delegue a AuthenticationManager.',
    responsibilities: [
      'Intercepte uniquement les requetes POST /login (configurable).',
      'Construit un UsernamePasswordAuthenticationToken non authentifie.',
      'Invoque successHandler (creation HttpSession + redirection 302) ou failureHandler.'
    ],
    eventProNote: 'Documente au chapitre 7 pour la culture generale ; non utilise par EventPro API.'
  },
  'default-login-page-filter': {
    id: 'default-login-page-filter',
    name: 'DefaultLoginPageGeneratingFilter',
    javaClass: 'DefaultLoginPageGeneratingFilter',
    packagePath: 'org.springframework.security.web.authentication.ui',
    category: 'Filter',
    summary:
      'Genere automatiquement une page HTML /login minimaliste lorsque formLogin() est active sans page personnalisee.',
    responsibilities: [
      'Sert un formulaire HTML pret a l’emploi sur GET /login.',
      'Inclut automatiquement le champ cache _csrf dans le formulaire genere.',
      'Est desactive des qu’une page loginPage("/custom-login") est configuree.'
    ]
  },
  'basic-auth-filter': {
    id: 'basic-auth-filter',
    name: 'BasicAuthenticationFilter',
    javaClass: 'BasicAuthenticationFilter',
    packagePath: 'org.springframework.security.web.authentication.www',
    category: 'Filter',
    summary:
      'Intercepte l’en-tete HTTP Authorization: Basic <base64>, decode username:password et soumet un jeton d’authentification a AuthenticationManager.',
    responsibilities: [
      'Lit l’en-tete Authorization ; s’il est absent ou ne commence pas par Basic, laisse continuer la chaine (utilisateur reste anonyme).',
      'Decode le bloc Base64 et extrait username et password.',
      'Si l’authentification echoue, nettoie le contexte et appelle AuthenticationEntryPoint (HTTP 401).'
    ],
    eventProNote: 'Filtre d’authentification principal retenu pour le backend EventPro API.'
  },
  'exception-translation-filter': {
    id: 'exception-translation-filter',
    name: 'ExceptionTranslationFilter',
    javaClass: 'ExceptionTranslationFilter',
    packagePath: 'org.springframework.security.web.access',
    category: 'Filter',
    summary:
      'Garde-fou situe juste avant AuthorizationFilter. Il capture les exceptions de securite leveees en aval et les convertit en reponses HTTP propres.',
    responsibilities: [
      'Capture AuthenticationException (utilisateur non authentifie) -> declenche AuthenticationEntryPoint (401).',
      'Capture AccessDeniedException (authentifie mais role insuffisant) -> declenche AccessDeniedHandler (403).',
      'Ne capture pas les exceptions metier classiques du Controller.'
    ],
    eventProNote: 'Dans EventPro, il orchestre RestAuthenticationEntryPoint (401 JSON) et RestAccessDeniedHandler (403 JSON).'
  },
  'authorization-filter': {
    id: 'authorization-filter',
    name: 'AuthorizationFilter',
    javaClass: 'AuthorizationFilter',
    packagePath: 'org.springframework.security.web.access.intercept',
    category: 'Authorization',
    summary:
      'Dernier grand rempart avant le Controller (remplace FilterSecurityInterceptor dans Spring Security 6). Verifie si l’Authentication courante satisfait les regles requestMatchers.',
    responsibilities: [
      'Lit l’objet Authentication dans SecurityContextHolder.',
      'Evalue la premiere regle authorizeHttpRequests() correspondant a la requete.',
      'Autorise le passage au Controller ou leve AccessDeniedException / InsufficientAuthenticationException.'
    ],
    eventProNote: 'Verifie par exemple que seul CLIENT cree une reservation et seul ADMIN lit /api/v1/admin/dashboard.'
  },
  'authentication-manager': {
    id: 'authentication-manager',
    name: 'AuthenticationManager',
    javaClass: 'AuthenticationManager (Interface)',
    packagePath: 'org.springframework.security.authentication',
    category: 'Authentication',
    summary:
      'Contrat central responsable de valider un objet Authentication non verifie et de retourner un objet Authentication complet et authentifie.',
    responsibilities: [
      'Expose une unique methode : authenticate(Authentication authentication).',
      'Retourne un Authentication marque authenticated = true avec ses GrantedAuthority.',
      'Leve AuthenticationException (ex: BadCredentialsException) en cas d’echec.'
    ]
  },
  'provider-manager': {
    id: 'provider-manager',
    name: 'ProviderManager',
    javaClass: 'ProviderManager',
    packagePath: 'org.springframework.security.authentication',
    category: 'Authentication',
    summary:
      'Implementation standard d’AuthenticationManager. Il delegue la verification a une liste d’AuthenticationProvider jusqu’a ce que l’un d’eux accepte et valide le jeton.',
    responsibilities: [
      'Parcourt la liste des AuthenticationProvider et verifie supports(Class<?>).',
      'Delegue au provider compatible (souvent DaoAuthenticationProvider).',
      'Efface les identifiants sensibles (eraseCredentials) une fois l’authentification reussie.'
    ]
  },
  'dao-auth-provider': {
    id: 'dao-auth-provider',
    name: 'DaoAuthenticationProvider',
    javaClass: 'DaoAuthenticationProvider',
    packagePath: 'org.springframework.security.authentication.dao',
    category: 'Authentication',
    summary:
      'AuthenticationProvider specialise dans la verification username / password en s’appuyant sur un UserDetailsService et un PasswordEncoder.',
    responsibilities: [
      'Appelle userDetailsService.loadUserByUsername(username).',
      'Verifie l’etat du compte (enabled, accountNonLocked, etc.).',
      'Compare le mot de passe en clair avec le hash stocke via passwordEncoder.matches(raw, encoded).'
    ],
    eventProNote: 'Compare le mot de passe saisi avec le hash BCrypt stocke dans la table users d’EventPro.'
  },
  'user-details-service': {
    id: 'user-details-service',
    name: 'UserDetailsService',
    javaClass: 'UserDetailsService / EventProUserDetailsService',
    packagePath: 'org.springframework.security.core.userdetails',
    category: 'Authentication',
    summary:
      'Interface DAO chargee de recuperer les informations d’un utilisateur (identifiant, hash du mot de passe, roles) a partir de son username.',
    responsibilities: [
      'Implemente loadUserByUsername(String username) retournant un UserDetails.',
      'Leve UsernameNotFoundException si l’utilisateur est introuvable.',
      'Decouple le modele metier JPA (UserEntity) du modele de securite Spring.'
    ],
    eventProNote: 'Dans EventPro, mappe les roles metier en GrantedAuthority prefixees par ROLE_ (ex: ROLE_ORGANISATEUR).'
  },
  'password-encoder': {
    id: 'password-encoder',
    name: 'PasswordEncoder',
    javaClass: 'BCryptPasswordEncoder',
    packagePath: 'org.springframework.security.crypto.bcrypt',
    category: 'Authentication',
    summary:
      'Composant charge du hachage a sens unique des mots de passe lors de l’inscription et de la verification lors de la connexion.',
    responsibilities: [
      'encode(rawPassword) genere un salt aleatoire et produit un hash BCrypt.',
      'matches(rawPassword, encodedPassword) recalcule le hash avec le salt extrait et compare en temps constant.',
      'Empeche tout stockage de mot de passe en clair en base de donnees.'
    ],
    eventProNote: 'EventPro utilise BCryptPasswordEncoder avec un facteur de cout de 10 ou 12.'
  },
  'security-context-holder': {
    id: 'security-context-holder',
    name: 'SecurityContextHolder',
    javaClass: 'SecurityContextHolder',
    packagePath: 'org.springframework.security.core.context',
    category: 'Context',
    summary:
      'Conteneur ThreadLocal (par defaut) qui stocke le SecurityContext et l’objet Authentication pour la duree du traitement de la requete courante.',
    responsibilities: [
      'Rend l’utilisateur courant accessible partout (@Controller, @Service) via SecurityContextHolder.getContext().',
      'En mode STATELESS, n’est persiste dans aucune session : il est recree a chaque requete puis purge en fin de requete.',
      'En mode STATEFUL, est sauvegarde dans HttpSession entre deux requetes.'
    ],
    eventProNote: 'Permet a GET /api/v1/auth/me de renvoyer l’identite et le role de l’utilisateur connecte.'
  },
  'rest-auth-entry-point': {
    id: 'rest-auth-entry-point',
    name: 'RestAuthenticationEntryPoint',
    javaClass: 'AuthenticationEntryPoint (Custom EventPro)',
    packagePath: 'com.eventpro.security',
    category: 'Authorization',
    summary:
      'Declenche lorsqu’un client non authentifie tente d’acceder a une route protegee ou fournit de mauvais identifiants. Renvoie HTTP 401 avec payload JSON structure.',
    responsibilities: [
      'Fixe le statut HTTP 401 Unauthorized.',
      'Ajoute le header WWW-Authenticate: Basic realm="EventPro API".',
      'Serialise un objet JSON contenant timestamp, status, error, message et path.'
    ]
  },
  'rest-access-denied-handler': {
    id: 'rest-access-denied-handler',
    name: 'RestAccessDeniedHandler',
    javaClass: 'AccessDeniedHandler (Custom EventPro)',
    packagePath: 'com.eventpro.security',
    category: 'Authorization',
    summary:
      'Declenche lorsqu’un utilisateur est bien authentifie mais ne possede pas le role requis par la regle. Renvoie HTTP 403 Forbidden en JSON.',
    responsibilities: [
      'Fixe le statut HTTP 403 Forbidden.',
      'N’ajoute pas WWW-Authenticate (l’identite est deja prouvee, mais les droits manquent).',
      'Serialise la reponse JSON structuree d’EventPro.'
    ]
  },
  'controller-endpoint': {
    id: 'controller-endpoint',
    name: 'Controller Spring MVC',
    javaClass: '@RestController (EventPro)',
    packagePath: 'com.eventpro.controller',
    category: 'Endpoint',
    summary:
      'Derniere etape metier. Atteinte uniquement si tous les filtres d’authentification et AuthorizationFilter ont valide la requete.',
    responsibilities: [
      'Execute la logique metier (creation d’evenement, reservation, validation de billet).',
      'Peut injecter @AuthenticationPrincipal pour recuperer l’utilisateur courant.',
      'Retourne les DTO JSON et statuts metier (200 OK, 201 Created, 400 Bad Request, etc.).'
    ]
  }
};
