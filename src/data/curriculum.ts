import { ChapterMeta } from '../types/academy';

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch1',
    number: '01',
    slug: 'fondamentaux',
    route: '/chapitre/fondamentaux',
    title: 'Fondamentaux de la securite Web',
    shortTitle: 'Fondamentaux Web',
    description:
      'Authentification vs autorisation, HTTP 401/403, TLS/HSTS, Defense in Depth et simulations isolees des failles OWASP API (XSS, CSRF, Brute Force, BOLA).',
    durationMinutes: 15,
    badgeName: 'Socle Securite Web',
    subsections: [
      { id: 'auth-vs-authz', title: 'Authentification vs Autorisation & 401/403' },
      { id: 'roles-cia', title: 'Roles, Moindre Privilege, CIA & Defense in Depth' },
      { id: 'http-vs-https', title: 'HTTP vs HTTPS, TLS & HSTS' },
      { id: 'owasp-attacks', title: 'Laboratoire d’attaques isolees & OWASP API' },
    ],
    conceptGuide: {
      definition:
        'La securite Web repose sur deux verrous distincts : prouver une identite (Authentification -> 401 si absent/faux) puis verifier les permissions (Autorisation -> 403 si insuffisant), proteges en transport par TLS/HTTPS.',
      problem:
        'Confondre 401 et 403 casse la gestion d’erreur des clients API ; exposer une API sans HTTPS, sans defense en profondeur ou sans controle d’ownership (BOLA) permet le vol de comptes et de donnees.',
      internalMechanics: [
        '1. Transport TLS chiffre le canal TCP avant meme l’analyse des headers HTTP.',
        '2. Spring Security verifie d’abord la preuve d’identite (Authentication) puis les droits (Authorization).',
        '3. La couche metier / JPA applique enfin le controle d’appartenance objet (anti-BOLA).',
      ],
      bestPractices: [
        'Toujours retourner 401 Unauthorized (identite inconnue) et 403 Forbidden (droits insuffisants).',
        'Activer HTTPS + HSTS en production et appliquer le principe du moindre privilege (.anyRequest().authenticated()).',
        'Filtrer chaque requete metier par l’identite issue du SecurityContextHolder (jamais faire confiance a un userId client).',
      ],
      references: [
        {
          title: 'OWASP API Security Top 10 — API1:2023 (BOLA) & API2:2023',
          source: 'OWASP',
          url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/',
          note: 'Referentiel officiel des 10 vulnerabilites critiques d’API REST.',
        },
        {
          title: 'RFC 9110 — HTTP Semantics (401 Unauthorized & 403 Forbidden)',
          source: 'RFC 9110',
          url: 'https://www.rfc-editor.org/rfc/rfc9110#section-15.5.2',
          note: 'Definition normative des statuts HTTP d’authentification et d’autorisation.',
        },
        {
          title: 'Spring Security 6 — Security HTTP Response Headers (HSTS, CSP)',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html',
          note: 'Documentation officielle Spring Security 6.2 sur les headers de defense.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q1-1',
        question:
          'Un client appelle POST /api/v1/events sur EventPro avec des identifiants valides de role CLIENT. Quel code HTTP doit etre retourne ?',
        options: [
          '401 Unauthorized car il n’a pas le droit de creer d’evenement',
          '403 Forbidden car son identite est prouvee mais son role est insuffisant',
          '404 Not Found pour masquer l’endpoint',
          '302 Redirect vers la page de connexion',
        ],
        correctIndex: 1,
        explanation:
          '401 signifie "Qui etes-vous ?" (non authentifie ou identifiants invalides). 403 signifie "Je sais qui vous etes, mais vous n’avez pas la permission".',
      },
      {
        id: 'q1-2',
        question: 'Quelle faille correspond a un client #104 qui accede au billet /api/v1/reservations/105 d’un autre client en changeant simplement l’ID dans l’URL ?',
        options: [
          'XSS (Cross-Site Scripting)',
          'CSRF (Cross-Site Request Forgery)',
          'BOLA (Broken Object Level Authorization)',
          'Session Fixation',
        ],
        correctIndex: 2,
        explanation:
          'BOLA (anciennement IDOR, numero 1 de l’OWASP API Security Top 10) survient quand l’API verifie le role global mais oublie de verifier que l’utilisateur est proprietaire de l’objet cible.',
      },
      {
        id: 'q1-3',
        question: 'Quel en-tete force le navigateur a ne communiquer avec EventPro qu’en HTTPS, meme si l’utilisateur tape http:// ?',
        options: [
          'Strict-Transport-Security (HSTS)',
          'X-Content-Type-Options',
          'WWW-Authenticate',
          'Access-Control-Allow-Origin',
        ],
        correctIndex: 0,
        explanation:
          'HSTS (HTTP Strict Transport Security) indique au navigateur de convertir automatiquement toute tentative HTTP vers HTTPS pendant une duree max-age.',
      },
    ],
    whatIfs: [
      {
        id: 'w1-1',
        prompt: 'Que se passe-t-il si EventPro renvoie 200 OK sur une route privee par oubli d’authentification ?',
        consequence: 'Exposition directe de donnees sensibles (BOLA / Broken Authentication) et contournement total des controles metier.',
        severity: 'error',
        recommendation: 'Toujours appliquer une regle finale .anyRequest().authenticated() en fin de SecurityFilterChain (principe du refus par defaut).',
      },
      {
        id: 'w1-2',
        prompt: 'Que se passe-t-il si l’API est deployee en HTTP sans TLS devant HTTP Basic ?',
        consequence: 'Le header Authorization: Basic <base64> circule en clair sur le reseau et est immediatement lisible par n’importe quel sniffer.',
        severity: 'error',
        recommendation: 'HTTPS/TLS + HSTS sont absolument obligatoires des qu’un secret ou jeton transite.',
      },
    ],
  },
  {
    id: 'ch2',
    number: '02',
    slug: 'architecture',
    route: '/chapitre/architecture',
    title: 'Architecture interne de Spring Security',
    shortTitle: 'Architecture Interne',
    description:
      'Explorez le cheminement reel d’une requete HTTP de Tomcat jusqu’au Controller a travers DelegatingFilterProxy, FilterChainProxy et DaoAuthenticationProvider.',
    durationMinutes: 20,
    badgeName: 'Architecte FilterChain',
    subsections: [
      { id: 'lifecycle-sim', title: 'Simulation : Spring Security Request Lifecycle' },
      { id: 'delegation-chain', title: 'Flux conceptuel vs Ordre reel des filtres' },
      { id: 'auth-mechanics', title: 'AuthenticationManager, Provider & SecurityContext' },
    ],
    conceptGuide: {
      definition:
        'Spring Security s’execute comme une chaine ordonnee de filtres Servlet pilotees par FilterChainProxy avant que DispatcherServlet n’appelle vos Controllers.',
      problem:
        'Sans point d’entree unifie et sans ordre strict entre authentification, capture d’exceptions et autorisation, les controllers seraient exposes ou les erreurs renverraient HTTP 500.',
      internalMechanics: [
        'DelegatingFilterProxy (conteneur Tomcat) delegue vers le bean Spring FilterChainProxy.',
        'SecurityFilterChain selectionne la liste ordonnee de filtres selon le pattern HTTP.',
        'BasicAuthenticationFilter delegue a ProviderManager -> DaoAuthenticationProvider -> UserDetailsService.',
        'ExceptionTranslationFilter entoure AuthorizationFilter pour traduire les exceptions en 401/403.',
      ],
      bestPractices: [
        'Ne jamais court-circuiter SecurityContextHolder : lire l’utilisateur via Authentication injecte ou SecurityContextHolder.',
        'Comprendre pourquoi ExceptionTranslationFilter precede toujours AuthorizationFilter.',
        'Verifier que FilterChainProxy purge SecurityContextHolder dans un bloc finally (thread pool Tomcat).',
      ],
      references: [
        {
          title: 'Spring Security 6 — Servlet Security Architecture',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html',
          note: 'Schema officiel DelegatingFilterProxy, FilterChainProxy et SecurityFilterChain.',
        },
        {
          title: 'Spring Security 6 — DaoAuthenticationProvider & ProviderManager',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/dao-authentication-provider.html',
          note: 'Cycle d’authentification base utilisateur et PasswordEncoder.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q2-1',
        question: 'Quel composant fait le pont entre le conteneur de Servlets (Tomcat) et les beans geres par Spring ?',
        options: [
          'AuthorizationFilter',
          'DelegatingFilterProxy',
          'DaoAuthenticationProvider',
          'SecurityContextHolder',
        ],
        correctIndex: 1,
        explanation:
          'DelegatingFilterProxy est enregistre comme filtre Servlet standard et delegue chaque requete au bean Spring springSecurityFilterChain (FilterChainProxy).',
      },
      {
        id: 'q2-2',
        question: 'Dans quel ordre s’executent reellement ces trois filtres dans Spring Security 6 ?',
        options: [
          'AuthorizationFilter -> BasicAuthenticationFilter -> ExceptionTranslationFilter',
          'BasicAuthenticationFilter -> AuthorizationFilter -> ExceptionTranslationFilter',
          'BasicAuthenticationFilter -> ExceptionTranslationFilter -> AuthorizationFilter',
          'ExceptionTranslationFilter -> AuthorizationFilter -> BasicAuthenticationFilter',
        ],
        correctIndex: 2,
        explanation:
          'L’authentification (BasicAuthenticationFilter) s’execute avant ExceptionTranslationFilter, qui enveloppe lui-meme AuthorizationFilter afin de capturer ses exceptions.',
      },
      {
        id: 'q2-3',
        question: 'Quel objet stocke l’Authentication courante durant le traitement d’une requete sur un thread Tomcat ?',
        options: [
          'FilterChainProxy',
          'SecurityContextHolder',
          'ProviderManager',
          'UserDetailsService',
        ],
        correctIndex: 1,
        explanation:
          'SecurityContextHolder utilise par defaut un ThreadLocal pour rendre le SecurityContext accessible depuis les filtres, controleurs et services.',
      },
    ],
    whatIfs: [
      {
        id: 'w2-1',
        prompt: 'Que se passe-t-il si ExceptionTranslationFilter etait place APRES AuthorizationFilter ?',
        consequence: 'Les AccessDeniedException levees par AuthorizationFilter ne seraient pas interceptees et provoqueraient des erreurs 500 au lieu de 401/403.',
        severity: 'error',
        recommendation: 'Spring Security maintient un registre strict (FilterOrderRegistration) pour garantir que ExceptionTranslationFilter precede toujours AuthorizationFilter.',
      },
      {
        id: 'w2-2',
        prompt: 'Que se passe-t-il si FilterChainProxy ne vidait pas SecurityContextHolder en fin de requete ?',
        consequence: 'Tomcat reutilise ses threads (thread pool) : la requete suivante d’un visiteur anonyme pourrait heriter de l’identite ADMIN precedente !',
        severity: 'error',
        recommendation: 'FilterChainProxy garantit SecurityContextHolder.clearContext() dans un bloc finally.',
      },
    ],
  },
  {
    id: 'ch3',
    number: '03',
    slug: 'configuration',
    route: '/chapitre/configuration',
    title: 'Configuration Spring Security 6',
    shortTitle: 'Configuration SS6',
    description:
      'Maitrisez le Lambda DSL moderne, @Bean SecurityFilterChain, authorizeHttpRequests() et comparez avec l’ancien WebSecurityConfigurerAdapter.',
    durationMinutes: 18,
    badgeName: 'Maitre Lambda DSL',
    subsections: [
      { id: 'playground', title: 'Security Configuration Playground' },
      { id: 'matchers-roles', title: 'requestMatchers, hasRole vs hasAuthority' },
      { id: 'ss5-vs-ss6', title: 'Comparaison Spring Security 5 vs 6' },
    ],
    conceptGuide: {
      definition:
        'Spring Security 6 (Spring Boot 3.2.x) remplace l’heritage WebSecurityConfigurerAdapter par un @Bean SecurityFilterChain configure exclusivement en Lambda DSL.',
      problem:
        'L’ancien DSL (.and(), antMatchers, authorizeRequests) provoquait des ambiguites d’ordre et de chainage. Un mauvais ordre dans authorizeHttpRequests() inverse les permissions (first-match-wins).',
      internalMechanics: [
        'HttpSecurity construit une DefaultSecurityFilterChain evaluee au demarrage.',
        'authorizeHttpRequests() enregistre un AuthorizationFilter evaluant chaque requestMatchers de haut en bas.',
        'hasRole("ADMIN") ajoute le prefixe "ROLE_" ; hasAuthority("ROLE_ADMIN") compare la chaine exacte.',
      ],
      bestPractices: [
        'Toujours declarer les routes specifiques en premier et .anyRequest().authenticated() en dernier.',
        'Privilegier la syntaxe Lambda DSL SS6 (.csrf(csrf -> csrf.disable())) compatible Spring Security 7.',
        'Configurer SessionCreationPolicy.STATELESS pour toute API REST consommee sans session HTML.',
      ],
      references: [
        {
          title: 'Spring Security 6 — Lambda DSL & Authorize HttpServletRequests',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html',
          note: 'Reference officielle requestMatchers, hasRole vs hasAuthority.',
        },
        {
          title: 'Spring Boot 3.2 — Default Security Configuration',
          source: 'Spring Boot 3.2',
          url: 'https://docs.spring.io/spring-boot/docs/3.2.x/reference/html/web.html#web.security',
          note: 'Auto-configuration SecurityFilterChain dans Spring Boot 3.2.x.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q3-1',
        question: 'Quelle est la difference exacte entre hasRole("ADMIN") et hasAuthority("ADMIN") ?',
        options: [
          'Aucune difference, ce sont des alias identiques',
          'hasRole("ADMIN") recherche automatiquement "ROLE_ADMIN", alors que hasAuthority("ADMIN") recherche la chaine exacte "ADMIN"',
          'hasAuthority() est deprecie dans Spring Security 6',
          'hasRole() ne fonctionne qu’avec Form Login',
        ],
        correctIndex: 1,
        explanation:
          'hasRole("X") ajoute automatiquement le prefixe "ROLE_" avant de comparer avec les GrantedAuthority de UserDetails.',
      },
      {
        id: 'q3-2',
        question: 'Si vous placez .anyRequest().authenticated() AVANT .requestMatchers("/api/v1/events").permitAll(), que se passe-t-il ?',
        options: [
          'Spring Security reordonne automatiquement du plus specifique au plus general',
          'Une erreur de compilation Java se produit',
          'La premiere regle correspondante gagne (ou Spring leve une exception au demarrage pour regle apres anyRequest)',
          '/api/v1/events reste public',
        ],
        correctIndex: 2,
        explanation:
          'Les regles sont evaluees dans leur ordre de declaration (first-match-wins), et placer une regle apres anyRequest() est meme rejete au demarrage par Spring Security.',
      },
    ],
    whatIfs: [
      {
        id: 'w3-1',
        prompt: 'Que se passe-t-il si on declare .requestMatchers("/api/v1/**").authenticated() avant .requestMatchers(GET, "/api/v1/events").permitAll() ?',
        consequence: 'GET /api/v1/events correspond d’abord a /api/v1/** : la route devient privee (401) meme si permitAll() suit plus bas.',
        severity: 'warning',
        recommendation: 'Toujours declarer les exceptions publiques les plus specifiques EN PREMIER.',
      },
      {
        id: 'w3-2',
        prompt: 'Que se passe-t-il si on oublie .sessionManagement(STATELESS) sur une API REST ?',
        consequence: 'Spring Security peut creer des HttpSession et envoyer un cookie JSESSIONID, introduisant de l’etat memoire et des risques CSRF.',
        severity: 'warning',
        recommendation: 'Toujours configurer SessionCreationPolicy.STATELESS pour une API REST sans etat.',
      },
    ],
  },
  {
    id: 'ch4',
    number: '04',
    slug: 'http-basic',
    route: '/chapitre/http-basic',
    title: 'HTTP Basic Authentication',
    shortTitle: 'HTTP Basic',
    description:
      'Simulation en 10 etapes du mecanisme HTTP Basic, laboratoire Base64 en direct, challenge WWW-Authenticate et exigence absolue du HTTPS.',
    durationMinutes: 15,
    badgeName: 'Expert HTTP Basic',
    subsections: [
      { id: 'basic-sim', title: 'Simulation en 10 etapes du cycle HTTP Basic' },
      { id: 'base64-lab', title: 'Encodeur / Decodeur Base64 & Mythe du chiffrement' },
      { id: 'status-challenge', title: 'Reponses 200, 401 (WWW-Authenticate) et 403' },
    ],
    conceptGuide: {
      definition:
        'HTTP Basic (RFC 7617) transmet les identifiants a chaque requete via le header Authorization: Basic <base64(username:password)>, traite en mode stateless par BasicAuthenticationFilter.',
      problem:
        'Base64 est un encodage reversible sans cle secrete. Sans HTTPS/TLS, les mots de passe circulent en clair ; sans EntryPoint JSON, le challenge 401 reste peu lisible pour un front REST.',
      internalMechanics: [
        'BasicAuthenticationConverter lit Authorization: Basic ... et decoupe sur le premier ":".',
        'DaoAuthenticationProvider charge UserDetails et compare le mot de passe avec BCrypt.',
        'En cas d’absence ou d’erreur, RestAuthenticationEntryPoint retourne HTTP 401 + WWW-Authenticate: Basic realm="EventPro API".',
      ],
      bestPractices: [
        'Exiger imperativement HTTPS/TLS des qu’HTTP Basic est active.',
        'Combiner httpBasic() avec SessionCreationPolicy.STATELESS et un AuthenticationEntryPoint JSON.',
        'Pour des clients navigateurs grand public en production, faire evoluer vers OAuth2 / JWT a duree de vie courte.',
      ],
      references: [
        {
          title: 'RFC 7617 — The "Basic" HTTP Authentication Scheme',
          source: 'RFC 7617',
          url: 'https://www.rfc-editor.org/rfc/rfc7617',
          note: 'Specification normative du schema Basic, encodage Base64 et header WWW-Authenticate.',
        },
        {
          title: 'Spring Security 6 — Basic Authentication',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/basic.html',
          note: 'Fonctionnement de BasicAuthenticationFilter et BasicAuthenticationEntryPoint.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q4-1',
        question: 'Pourquoi dit-on que Base64 dans Authorization: Basic ... n’offre aucune confidentialite ?',
        options: [
          'Parce que Base64 utilise une cle publique trop courte',
          'Parce que Base64 est un simple encodage de transport reversible par n’importe qui sans cle',
          'Parce que Spring Security le decode en MD5',
          'Parce que le navigateur le stocke dans localStorage',
        ],
        correctIndex: 1,
        explanation:
          'Base64 permet uniquement de transporter des octets arbitraires sous forme ASCII dans un header HTTP. Tout intercepteur peut appeler atob() pour lire le mot de passe en clair.',
      },
      {
        id: 'q4-2',
        question: 'Que provoque le header HTTP WWW-Authenticate: Basic realm="EventPro API" dans une reponse 401 ?',
        options: [
          'Il force le serveur a creer un cookie JSESSIONID',
          'Il indique au client/navigateur le schema d’authentification attendu pour reessayer',
          'Il chiffre automatiquement le prochain appel',
          'Il donne le role ADMIN temporairement',
        ],
        correctIndex: 1,
        explanation:
          'WWW-Authenticate est le challenge standard RFC 7617 permettant au client HTTP de savoir quel schema utiliser (Basic) et pour quel domaine logique (realm).',
      },
    ],
    whatIfs: [
      {
        id: 'w4-1',
        prompt: 'Que se passe-t-il si un mot de passe contient le caractere ":" dans HTTP Basic ?',
        consequence: 'Spring Security coupe uniquement sur le PREMIER ":" (username:password). Le mot de passe fonctionne, mais un mauvais parser manuel echouerait.',
        severity: 'info',
        recommendation: 'Toujours utiliser split(":", 2) ou le decodeur natif de BasicAuthenticationConverter.',
      },
      {
        id: 'w4-2',
        prompt: 'Que se passe-t-il si le client envoie un header Basic valide sur une route permitAll() ?',
        consequence: 'BasicAuthenticationFilter authentifie tout de meme l’utilisateur et remplit SecurityContextHolder avant que AuthorizationFilter autorise la route publique.',
        severity: 'info',
        recommendation: 'Comportement utile pour personnaliser une vue publique selon que l’utilisateur est connecte ou anonyme.',
      },
    ],
  },
  {
    id: 'ch5',
    number: '05',
    slug: 'password-encoding',
    route: '/chapitre/password-encoding',
    title: 'Password Encoding & BCrypt',
    shortTitle: 'Password Encoding',
    description:
      'Anatomie du hash BCrypt, salage aleatoire, facteur de cout, verification matches(), DelegatingPasswordEncoder et comparatif Argon2 / SHA-256 / MD5.',
    durationMinutes: 16,
    badgeName: 'Gardien des Hashes',
    subsections: [
      { id: 'bcrypt-lab', title: 'Laboratoire BCrypt : Salt, Facteur de cout & Anatomy' },
      { id: 'matches-demo', title: 'Simulateur de verification matches(raw, encoded)' },
      { id: 'algo-comparison', title: 'DelegatingPasswordEncoder & Comparatif MD5/SHA/BCrypt/Argon2' },
    ],
    conceptGuide: {
      definition:
        'Le hachage adaptatif (BCrypt, Argon2) transforme un mot de passe en empreinte irreversible accompagnee d’un salt aleatoire unique et d’un facteur de cout reglable.',
      problem:
        'Stocker des mots de passe en clair ou haches avec MD5 / SHA-256 expose les utilisateurs a une compromission instantanee par Rainbow Tables et cassage GPU en cas de fuite SQL.',
      internalMechanics: [
        'encode() genere un salt aleatoire 128 bits et execute 2^cost iterations Blowfish.',
        'La chaine resultante ($2a$10$salt+hash) stocke l’algorithme, le cout et le salt ensemble.',
        'matches(raw, encoded) extrait le salt de l’empreinte stockee, rehache raw et compare en temps constant.',
      ],
      bestPractices: [
        'Toujours declarer un bean PasswordEncoder (BCryptPasswordEncoder ou Argon2 / DelegatingPasswordEncoder).',
        'Calibrer le facteur de cout (ex: 10 a 12) pour viser ~100-250ms sans provoquer de DoS CPU.',
        'Ne jamais reserver {noop} a autre chose que des tests unitaires locaux.',
      ],
      references: [
        {
          title: 'Spring Security 6 — Password Storage & DelegatingPasswordEncoder',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html',
          note: 'Architecture officielle BCryptPasswordEncoder, Argon2 et migration de hashes.',
        },
        {
          title: 'OWASP Password Storage Cheat Sheet',
          source: 'OWASP',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
          note: 'Recommandations Argon2id, BCrypt et parametres de cout.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q5-1',
        question: 'Pourquoi BCrypt produit-il deux hashes completement differents lorsque vous encodez deux fois le meme mot de passe ?',
        options: [
          'Parce qu’il est bogge et non deterministe a la verification',
          'Parce qu’il genere un salt aleatoire unique de 128 bits a chaque appel d’encode()',
          'Parce qu’il depend de l’adresse IP du serveur',
          'Parce qu’il chiffre avec la date du jour',
        ],
        correctIndex: 1,
        explanation:
          'Le salt aleatoire est integre directement dans la chaine finale ($2a$10$<22chars salt><hash>). Lors de matches(), BCrypt extrait ce salt pour verifier le mot de passe.',
      },
      {
        id: 'q5-2',
        question: 'Pourquoi ne faut-il JAMAIS utiliser SHA-256 brut ou MD5 pour stocker des mots de passe ?',
        options: [
          'Ils ne fonctionnent pas en Java 17',
          'Ils sont extremement rapides sur GPU, permettant des milliards d’essais par seconde par force brute ou Rainbow Tables',
          'Ils produisent des chaines trop longues pour PostgreSQL',
          'Ils sont reversibles mathematiquement',
        ],
        correctIndex: 1,
        explanation:
          'SHA-256 est concu pour la vitesse (verification d’integrite de fichiers), pas pour ralentir un attaquant. BCrypt et Argon2 sont volontairement couteux en calcul/memoire.',
      },
    ],
    whatIfs: [
      {
        id: 'w5-1',
        prompt: 'Que se passe-t-il si vous passez le facteur de cout BCrypt de 10 a 16 en production ?',
        consequence: 'Le cout est exponentiel (2^cost) : chaque verification passe d’environ 80ms a plusieurs secondes, provoquant un Deni de Service (CPU 100%) sur vos connexions.',
        severity: 'warning',
        recommendation: 'Calibrer le cost (souvent 10 a 12) pour viser ~100-250ms sur votre serveur de production.',
      },
      {
        id: 'w5-2',
        prompt: 'Que se passe-t-il si aucun PasswordEncoder bean n’est declare avec DelegatingPasswordEncoder ?',
        consequence: 'Les mots de passe en base sans prefixe {bcrypt} ou {noop} declenchent IllegalArgumentException: There is no PasswordEncoder mapped for the id "null".',
        severity: 'error',
        recommendation: 'Toujours declarer explicitement @Bean public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }.',
      },
    ],
  },
  {
    id: 'ch6',
    number: '06',
    slug: 'csrf-cors-sessions',
    route: '/chapitre/csrf-cors-sessions',
    title: 'CSRF, CORS et Sessions',
    shortTitle: 'CSRF · CORS · Sessions',
    description:
      'Trois laboratoires interactifs pour distinguer clairement protection CSRF, politique CORS navigateur (Angular -> Spring Boot) et gestion des sessions Stateful vs Stateless.',
    durationMinutes: 22,
    badgeName: 'Maitre Frontiere Web',
    subsections: [
      { id: 'csrf-lab', title: 'CSRF Lab : Site malveillant & Synchronizer Token' },
      { id: 'cors-lab', title: 'CORS Lab : Angular (:4200) -> Spring Boot (:8080)' },
      { id: 'session-lab', title: 'Session Lab : JSESSIONID, Flags & Stateful vs Stateless' },
    ],
    conceptGuide: {
      definition:
        'CSRF protege les sessions a cookies contre les soumissions forgees, CORS autorise explicitement un frontend sur une autre origine navigateur, et SessionCreationPolicy controle la creation de HttpSession.',
      problem:
        'Desactiver CSRF sur une app a cookies expose aux actions forcees ; oublier http.cors() bloque le preflight OPTIONS des SPA Angular/React ; laisser une API REST stateful reduit sa scalabilite.',
      internalMechanics: [
        'CorsFilter s’execute avant AuthorizationFilter pour repondre aux requetes preflight OPTIONS.',
        'CsrfFilter exige un token secret X-XSRF-TOKEN uniquement sur les requetes modifiantes avec session cookie.',
        'SessionCreationPolicy.STATELESS empeche HttpSession et cookie JSESSIONID.',
      ],
      bestPractices: [
        'Activer .cors(Customizer.withDefaults()) des qu’un frontend SPA consomme l’API depuis un autre port/domaine.',
        'Ne desactiver .csrf() que pour les API purement stateless sans cookies d’authentification.',
        'Sur toute session cookie, activer HttpOnly, Secure (HTTPS) et SameSite=Lax/Strict.',
      ],
      references: [
        {
          title: 'Spring Security 6 — Cross Site Request Forgery (CSRF) & CORS',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html',
          note: 'Quand activer ou desactiver CSRF et integration CorsFilter.',
        },
        {
          title: 'OWASP Cross-Site Request Forgery Prevention Cheat Sheet',
          source: 'OWASP',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html',
          note: 'Synchronizer Token Pattern et attributs SameSite.',
        },
        {
          title: 'MDN / Fetch Standard — Cross-Origin Resource Sharing (CORS)',
          source: 'MDN / Fetch',
          url: 'https://developer.mozilla.org/fr/docs/Web/HTTP/CORS',
          note: 'Preflight OPTIONS et en-tetes Access-Control-Allow-*.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q6-1',
        question: 'Quel composant applique reellement le blocage CORS lorsqu’une application Angular sur :4200 appelle une API sur :8080 ?',
        options: [
          'Le pare-feu Linux du serveur Spring Boot',
          'Le navigateur web de l’utilisateur',
          'Le filtre DaoAuthenticationProvider',
          'Le token CSRF',
        ],
        correctIndex: 1,
        explanation:
          'CORS est une protection executee par le navigateur (Same-Origin Policy). Curl ou Postman ignorent totalement CORS, mais le navigateur bloque la lecture de la reponse si Access-Control-Allow-Origin manque.',
      },
      {
        id: 'q6-2',
        question: 'Pourquoi peut-on desactiver csrf() sur l’API REST EventPro ?',
        options: [
          'Parce que EventPro utilise HTTPS',
          'Parce que EventPro n’utilise pas de cookies de session envoyes automatiquement, mais un header Authorization explicite a chaque requete',
          'Parce que CORS remplace CSRF',
          'Parce que Spring Security 6 supprime CsrfFilter',
        ],
        correctIndex: 1,
        explanation:
          'Une attaque CSRF exploite l’envoi automatique des cookies par le navigateur. Sans cookie d’authentification (STATELESS + header Authorization), un site tiers ne peut pas forger d’appel authentifie.',
      },
      {
        id: 'q6-3',
        question: 'Quel attribut de cookie empeche un script JavaScript malveillant (XSS) de lire JSESSIONID via document.cookie ?',
        options: ['SameSite=Lax', 'Max-Age=3600', 'HttpOnly', 'Domain=eventpro.fr'],
        correctIndex: 2,
        explanation:
          'Le flag HttpOnly interdit tout acces au cookie depuis JavaScript (document.cookie), protegeant l’identifiant de session contre le vol par XSS.',
      },
    ],
    whatIfs: [
      {
        id: 'w6-1',
        prompt: 'Que se passe-t-il si CORS autorise "*" (toutes origines) avec allowCredentials(true) ?',
        consequence: 'La specification Fetch interdit cette combinaison : Spring Boot leve une IllegalArgumentException au demarrage (utiliser allowedOriginPatterns).',
        severity: 'error',
        recommendation: 'Lister explicitement les origines de confiance comme http://localhost:4200.',
      },
      {
        id: 'w6-2',
        prompt: 'Que se passe-t-il si .cors() n’est pas active dans SecurityFilterChain alors qu’un @CrossOrigin existe ?',
        consequence: 'Spring Security rejette la requete preflight OPTIONS avec 401 avant meme qu’elle n’atteigne le Controller Spring MVC !',
        severity: 'warning',
        recommendation: 'Toujours activer .cors(Customizer.withDefaults()) dans SecurityFilterChain pour que CorsFilter passe avant AuthorizationFilter.',
      },
    ],
  },
  {
    id: 'ch7',
    number: '07',
    slug: 'form-login',
    route: '/chapitre/form-login',
    title: 'Form Login (Chapitre documentaire)',
    shortTitle: 'Form Login',
    description:
      'Comprehension du mecanisme classique Form Login (Stateful, redirection 302, LogoutFilter, successHandler) et comparaison avec HTTP Basic retenu pour EventPro.',
    durationMinutes: 12,
    badgeName: 'Culture Form Login',
    subsections: [
      { id: 'form-sim', title: 'Simulation : Cycle complet Form Login' },
      { id: 'handlers-logout', title: 'DefaultLoginPage, Handlers & LogoutFilter' },
      { id: 'basic-vs-form', title: 'Comparatif interactif : HTTP Basic vs Form Login' },
    ],
    conceptGuide: {
      definition:
        'Form Login est le mecanisme stateful historique de Spring Security pour applications HTML : il intercepte POST /login, cree une HttpSession (JSESSIONID) et redirige avec HTTP 302.',
      problem:
        'Dans une architecture API REST decouplee (EventPro + Angular/Mobile), une redirection 302 vers une page HTML /login casse les clients JSON qui attendent 401/403.',
      internalMechanics: [
        'UsernamePasswordAuthenticationFilter lit username, password et _csrf sur POST /login.',
        'SavedRequestAwareAuthenticationSuccessHandler stocke la session et redirige en 302.',
        'LogoutFilter intercepte POST /logout, invalide la session et supprime JSESSIONID.',
      ],
      bestPractices: [
        'Conserver Form Login pour les applications MVC / Thymeleaf rendues cote serveur avec CSRF actif.',
        'Choisir HTTP Basic (Stateless) ou OAuth2/JWT + RestAuthenticationEntryPoint pour une API REST comme EventPro.',
        'Toujours executer la deconnexion en POST /logout (jamais en GET) pour eviter les deconnexions CSRF.',
      ],
      references: [
        {
          title: 'Spring Security 6 — Form Login & UsernamePasswordAuthenticationFilter',
          source: 'Spring Security 6',
          url: 'https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/form.html',
          note: 'Cycle officiel du formulaire HTML, successHandler et LogoutFilter.',
        },
        {
          title: 'OWASP Session Management Cheat Sheet',
          source: 'OWASP',
          url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
          note: 'Bonnes pratiques sur JSESSIONID, regeneration a la connexion et logout.',
        },
      ],
    },
    quizzes: [
      {
        id: 'q7-1',
        question: 'Quel filtre intercepte POST /login lors de l’utilisation de formLogin() ?',
        options: [
          'BasicAuthenticationFilter',
          'UsernamePasswordAuthenticationFilter',
          'DefaultLoginPageGeneratingFilter',
          'CorsFilter',
        ],
        correctIndex: 1,
        explanation:
          'UsernamePasswordAuthenticationFilter ecoute POST /login, extrait les champs du formulaire HTML et delegue a AuthenticationManager.',
      },
      {
        id: 'q7-2',
        question: 'Pourquoi EventPro API n’utilise-t-il pas Form Login dans ce projet ?',
        options: [
          'Parce que Form Login est deprecie en Java 17',
          'Parce qu’EventPro est une API REST stateless consommee par des clients decouples, qui attendent des reponses JSON 401/403 et non des redirections HTML 302',
          'Parce que Form Login ne supporte pas BCrypt',
          'Parce que Form Login ne permet pas d’avoir des roles',
        ],
        correctIndex: 1,
        explanation:
          'Une API REST stateless doit retourner des statuts HTTP propres (401/403 JSON) plutot que rediriger vers une page HTML /login.',
      },
    ],
    whatIfs: [
      {
        id: 'w7-1',
        prompt: 'Que se passe-t-il si une API REST utilise formLogin() par defaut sans authenticationEntryPoint ?',
        consequence: 'Un client Angular recevra une redirection 302 vers /login (HTML) au lieu d’une erreur JSON 401 exploitable.',
        severity: 'warning',
        recommendation: 'Utiliser httpBasic() / JWT + RestAuthenticationEntryPoint pour les API REST.',
      },
    ],
  },
];

export const EVENTPRO_LAB_META: ChapterMeta = {
  id: 'eventpro-lab',
  number: 'LAB',
  slug: 'eventpro-lab',
  route: '/eventpro-lab',
  title: 'EventPro Security Lab',
  shortTitle: 'EventPro Lab',
  description:
    'Laboratoire applicatif complet de l’API de billetterie EventPro : simulateur de requetes REST, matrice des 5 roles, inspecteur d’erreurs 401/403 et SecurityFilterChain Visual Builder.',
  durationMinutes: 25,
  badgeName: 'Expert EventPro API',
  subsections: [
    { id: 'request-simulator', title: 'Simulateur de requetes HTTP EventPro' },
    { id: 'error-inspector', title: 'RestAuthenticationEntryPoint & AccessDeniedHandler' },
    { id: 'visual-builder', title: 'SecurityFilterChain Visual Builder (First-Match-Wins)' },
  ],
  conceptGuide: {
    definition:
      'EventPro Security Lab reunit un client REST style Postman, une base PostgreSQL simulee en direct et un generateur interactif de SecurityFilterChain pour valider la matrice des 5 roles.',
    problem:
      'Une seule regle mal ordonnee (/payments/** avant /payments/*/refund ou /events/** avant /events/*/stats) ouvre des failles critiques d’elevation de privileges.',
    internalMechanics: [
      'BasicAuthenticationFilter valide l’identite contre la table users (BCrypt) puis peuple SecurityContextHolder.',
      'AuthorizationFilter evalue les rules dans l’ordre strict (first-match-wins) avant le Controller.',
      'RestAuthenticationEntryPoint (401) et RestAccessDeniedHandler (403) retournent un JSON normalise avant toute requete SQL metier.',
    ],
    bestPractices: [
      'Placer toutes les routes specifiques (/stats, /refund, /reservations/** DELETE) avant les wildcards generaux.',
      'Distinguer clairement les statuts securite (401/403) des erreurs metier/BDD (404, 409, 503).',
      'Verifier systematiquement chaque couple (Endpoint x Role) contre la matrice d’autorisation EventPro.',
    ],
    references: [
      {
        title: 'Spring Security 6 — Handling Security Exceptions (EntryPoint & AccessDeniedHandler)',
        source: 'Spring Security 6',
        url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html#servlet-exceptiontranslationfilter',
        note: 'Delegation vers AuthenticationEntryPoint et AccessDeniedHandler.',
      },
      {
        title: 'OWASP API Security Top 10 — API5:2023 Broken Function Level Authorization',
        source: 'OWASP',
        url: 'https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/',
        note: 'Prevention des erreurs d’autorisation par role et methode HTTP.',
      },
      {
        title: 'RFC 7617 — HTTP Basic Challenge (WWW-Authenticate)',
        source: 'RFC 7617',
        url: 'https://www.rfc-editor.org/rfc/rfc7617',
        note: 'Format du header Basic et reponse 401 normative.',
      },
    ],
  },
  quizzes: [
    {
      id: 'qlab-1',
      question: 'Quel profil EventPro peut appeler POST /api/v1/check-in pour valider l’entree en salle ?',
      options: [
        'CLIENT et ORGANISATEUR',
        'AGENT_CONTROLE et ADMIN uniquement',
        'Tout utilisateur authentifie',
        'ORGANISATEUR uniquement',
      ],
      correctIndex: 1,
      explanation:
        'Le controle des billets a l’entree est strictement reserve aux roles AGENT_CONTROLE et ADMIN.',
    },
    {
      id: 'qlab-2',
      question: 'Quelle difference fondamentale existe entre un 403 renvoye par Spring Security et un 409 Conflict renvoye sur /api/v1/check-in ?',
      options: [
        '403 releve de l’autorisation (role insuffisant) ; 409 releve de la logique metier dans le Controller (ex: billet deja scanne)',
        'Les deux sont geres par RestAccessDeniedHandler',
        '409 est leve par BasicAuthenticationFilter',
        'Aucune difference dans EventPro',
      ],
      correctIndex: 0,
      explanation:
        'Spring Security valide l’identite et le role AVANT le Controller (401/403). Une fois dans le Controller, la logique metier gere les regles domaine (404, 409, 400).',
    },
  ],
  whatIfs: [
    {
      id: 'wlab-1',
      prompt: 'Que se passe-t-il si la regle POST /api/v1/payments/*/refund (ADMIN) est placee APRES /api/v1/payments/** (CLIENT) ?',
      consequence: 'First-match-wins : la regle /api/v1/payments/** capture le remboursement en premier ! Un CLIENT pourrait declencher un remboursement et un ADMIN serait bloque en 403.',
      severity: 'error',
      recommendation: 'Dans le Visual Builder, placer toujours les routes specifiques (/refund) AVANT le wildcard large (/payments/**).',
    },
  ],
};

export const ALL_MODULES: ChapterMeta[] = [...CHAPTERS, EVENTPRO_LAB_META];
