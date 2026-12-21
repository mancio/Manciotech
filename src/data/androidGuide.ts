import type {SiteLanguage} from "../i18n/locales";
import pl from "./guides/androidPipeline.pl.json";
import de from "./guides/androidPipeline.de.json";
import fr from "./guides/androidPipeline.fr.json";
import es from "./guides/androidPipeline.es.json";
import pt from "./guides/androidPipeline.pt.json";
import sl from "./guides/androidPipeline.sl.json";

export const GUIDE_DATE = "2026-12-21";
export const GUIDE_ASSETS = "/guides/android-pipeline/";

export type GuideBlock =
    | {kind: "paragraph"; text: string}
    | {kind: "list"; items: string[]}
    | {kind: "code"; label: string; code: string}
    | {kind: "figure"; image: string; alt: string; caption: string}
    | {kind: "links"; label: string; items: {text: string; href: string; download?: boolean}[]}
    | {kind: "table"; headers: string[]; rows: string[][]};

export interface GuideCopy {
    title: string;
    description: string;
    date: string;
    dateLabel: string;
    intro: string;
    toc: string;
    back: string;
    sourceNote: string;
    sections: {id: string; title: string; blocks: GuideBlock[]}[];
}

export const guideNav: Record<SiteLanguage, {label: string; intro: string; read: string}> = {
    "EN": {
        "label": "Guides",
        "intro": "Practical technical guides based on real projects and experiments.",
        "read": "Read the guide"
    },
    "IT": {
        "label": "Guide",
        "intro": "Guide tecniche pratiche, basate su progetti e prove reali.",
        "read": "Leggi la guida"
    },
    "PL": {
        "label": "Poradniki",
        "intro": "Praktyczne poradniki techniczne oparte na rzeczywistych projektach.",
        "read": "Przeczytaj poradnik"
    },
    "DE": {
        "label": "Anleitungen",
        "intro": "Praktische technische Anleitungen aus realen Projekten.",
        "read": "Anleitung lesen"
    },
    "FR": {
        "label": "Guides",
        "intro": "Guides techniques pratiques issus de projets réels.",
        "read": "Lire le guide"
    },
    "ES": {
        "label": "Guías",
        "intro": "Guías técnicas prácticas basadas en proyectos reales.",
        "read": "Leer la guía"
    },
    "PT": {
        "label": "Guias",
        "intro": "Guias técnicos práticos baseados em projetos reais.",
        "read": "Ler o guia"
    },
    "SL": {
        "label": "Vodniki",
        "intro": "Praktični tehnični vodniki na podlagi resničnih projektov.",
        "read": "Preberi vodnik"
    }
};

const originalGuide: Record<"IT" | "EN", GuideCopy> = {
    "IT": {
        "title": "Pubblicare un’app Android su Google Play con GitHub Actions",
        "description": "Guida pratica alla CI/CD Android con OIDC, Workload Identity Federation, firma AAB e canali di test. Il caso reale di Segnapunti su Android 16.",
        "date": "21 dicembre 2026",
        "dateLabel": "Scritta il",
        "intro": "Questa guida nasce dal rilascio reale di Segnapunti 1.5.0. Partiamo da un repository Android e arriviamo a un aggiornamento su Google Play Internal Testing, con autenticazione temporanea, firma dell’Android App Bundle (AAB), controlli automatici e una diagnosi concreta dei problemi incontrati. Il tag v1.5.0-alpha.2 (versionCode 11) ha corretto il problema dei banner sul dispositivo Android 16 utilizzato durante la prova.",
        "toc": "In questa guida",
        "back": "Torna alle guide",
        "sourceNote": "Le immagini illustrate riportano percorsi di navigazione e valori di esempio. Seleziona un’immagine per aprirla a grandezza naturale. Le etichette delle console possono cambiare con la lingua, l’account e gli aggiornamenti di Google o GitHub.",
        "sections": [
            {
                "id": "overview",
                "title": "Come funziona la pipeline",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Il push di un tag di release su un commit di main avvia GitHub Actions. Il job test verifica il tag, compila il progetto, esegue lint e smoke test su emulatore. Se i controlli riescono, il job release ottiene un token Google temporaneo tramite OIDC, decide il versionCode, crea e firma il bundle, lo invia a Play e conferma l’edit."
                    },
                    {
                        "kind": "figure",
                        "image": "pipeline-flow.webp",
                        "alt": "Flusso da Git tag a controlli CI, OIDC, firma AAB e Internal Testing",
                        "caption": "Il percorso effettivamente seguito dal rilascio della correzione."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Tag Git",
                            "Traccia Play",
                            "Come parte"
                        ],
                        "rows": [
                            [
                                "v1.5.0-alpha.1",
                                "Internal testing (internal)",
                                "Push tag"
                            ],
                            [
                                "v1.5.0-beta.1",
                                "Closed testing (alpha per impostazione predefinita)",
                                "Push tag"
                            ],
                            [
                                "v1.5.0-rc.1",
                                "Open testing (beta)",
                                "Push tag"
                            ],
                            [
                                "v1.5.0",
                                "Production",
                                "Test sul push, pubblicazione con run manuale e conferma"
                            ]
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "I suffissi Git sono una convenzione di questo workflow. Gli identificativi delle tracce Play devono corrispondere a quelli del proprio account. La versione visibile può essere sempre 1.5.0, mentre il versionCode aumenta a ogni bundle pubblicato."
                    }
                ]
            },
            {
                "id": "play-setup",
                "title": "1. Preparare l’app in Google Play Console",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Servono un account sviluppatore Play Console verificato, un'app Android con package definitivo, accesso al proprio repository GitHub e un progetto Google Cloud. Per l’esempio sono stati usati Java 17, Gradle Wrapper, compileSdk e targetSdk 36 (Android 16), minSdk 24. Controlla sempre i requisiti Play e le versioni degli SDK per il tuo progetto."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Apri Google Play Console e crea l’app, scegliendo nome, lingua, tipo di app e distribuzione. Completa le dichiarazioni necessarie, la scheda dello store, Data safety, privacy policy e i requisiti di test che si applicano al tuo account.",
                            "In Test and release → App integrity verifica Google Play App Signing. La chiave di upload firma il bundle che invii. Google usa la chiave di firma dell’app per gli APK consegnati agli utenti.",
                            "Crea una chiave di upload PKCS12 solo se il progetto non dispone già di una chiave registrata. Per aggiornare un’app esistente usa la chiave corretta. Conserva una copia protetta del file e delle password.",
                            "Prepara una prima release manuale in Test and release → Testing → Internal testing. Carica un AAB firmato e seleziona la lista dei tester. È necessario che l’app e il primo artefatto esistano in Play Console prima delle operazioni Edits della Developer API."
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Esempio per una nuova app · macchina fidata con Java e Gradle",
                        "code": "keytool -genkeypair -v -storetype PKCS12 -keystore upload.p12 \\\n  -alias upload -keyalg RSA -keysize 2048 -validity 10000\nkeytool -list -storetype PKCS12 -keystore upload.p12\n\n./gradlew --no-daemon bundleRelease\njarsigner -keystore upload.p12 -storetype PKCS12 \\\n  -signedjar app-release-signed.aab \\\n  app/build/outputs/bundle/release/app-release.aab upload\njarsigner -verify app-release-signed.aab"
                    },
                    {
                        "kind": "paragraph",
                        "text": "I comandi chiedono le password in modo interattivo. Per una build già configurata con una signingConfig Gradle usa il bundle che risulta effettivamente firmato, evitando una seconda firma involontaria."
                    },
                    {
                        "kind": "figure",
                        "image": "play-console.webp",
                        "alt": "Percorsi di Google Play Console per internal testing, App integrity, Users and permissions e App bundle explorer",
                        "caption": "Apri le voci dal pannello di Play Console. In App bundle explorer controlla anche i codici delle versioni storiche."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Per certi account personali nuovi, Google richiede un test chiuso prima di concedere accesso al rilascio pubblico. Il canale interno serve per le prove immediate e il percorso di approvazione verso la produzione dipende dall’account."
                    },
                    {
                        "kind": "links",
                        "label": "Apri le console e le guide ufficiali",
                        "items": [
                            {
                                "text": "Google Play Console",
                                "href": "https://play.google.com/console"
                            },
                            {
                                "text": "Play App Signing",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9842756"
                            },
                            {
                                "text": "Configurare i test",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            },
                            {
                                "text": "Requisiti per nuovi account personali",
                                "href": "https://support.google.com/googleplay/android-developer/answer/14151465"
                            },
                            {
                                "text": "Google Play Developer API — Edits",
                                "href": "https://developers.google.com/android-publisher/edits"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "cloud",
                "title": "2. Configurare Google Cloud e OIDC",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "L’obiettivo è consentire a GitHub Actions di impersonare un service account soltanto per la durata del rilascio, senza scaricare o salvare una chiave JSON permanente. Workload Identity Federation (WIF) verifica il token OIDC firmato da GitHub e lo scambia con credenziali Google temporanee."
                    },
                    {
                        "kind": "figure",
                        "image": "google-cloud.webp",
                        "alt": "Menu Google Cloud per API, service account, Workload Identity Federation e binding IAM",
                        "caption": "Mappa delle operazioni nella Cloud Console. Cloud Shell permette di ripeterle con gcloud."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Apri Cloud Console, seleziona o crea un progetto e abilita Google Play Android Developer API, IAM, IAM Service Account Credentials API e Security Token Service.",
                            "Recupera gli ID numerici immutabili del repository e del proprietario. Usali nel filtro al posto dei soli nomi, che potrebbero essere riutilizzati.",
                            "Crea un pool WIF e un service account per il test. Se ti servirà la produzione, usa anche un pool e un'identità separati con permessi Play diversi.",
                            "Nel provider OpenID Connect imposta l’issuer di GitHub, la mappatura delle claim e il filtro che ammette esclusivamente il repository, il workflow e i tag autorizzati. Per la produzione richiedi anche workflow_dispatch. Associa il principal federato al service account con roles/iam.workloadIdentityUser."
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Recuperare gli ID sul proprio computer con GitHub CLI",
                        "code": "gh auth login\ngh api repos/OWNER/REPOSITORY --jq '.id'\ngh api repos/OWNER/REPOSITORY --jq '.owner.id'"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Apri Cloud Shell e sostituisci tutti i valori di esempio nel comando seguente. Il ciclo crea soltanto l’identità test. Aggiungi production alla lista soltanto se vuoi predisporre anche l’identità separata di produzione. Se le risorse esistono, verifica prima le configurazioni e modifica soltanto quanto necessario."
                    },
                    {
                        "kind": "code",
                        "label": "Configurazione WIF · Bash",
                        "code": "set -euo pipefail\nPROJECT_ID=\"your-cloud-project-id\"\nREPO=\"OWNER/REPOSITORY\"\nREPO_ID=\"YOUR_REPOSITORY_ID\"\nOWNER_ID=\"YOUR_OWNER_ID\"\ngcloud config set project \"$PROJECT_ID\"\nPROJECT_NUMBER=$(gcloud projects describe \"$PROJECT_ID\" --format=\"value(projectNumber)\")\ngcloud services enable androidpublisher.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com\n\nCOMMON=\"assertion.repository_id == '$REPO_ID' && assertion.repository_owner_id == '$OWNER_ID' && assertion.workflow_ref.startsWith('$REPO/.github/workflows/android-release.yml@refs/tags/')\"\nTEST_CONDITION=\"$COMMON && assertion.ref.matches('^refs/tags/v[0-9]+[.][0-9]+[.][0-9]+-(alpha|beta|rc)[.][1-9][0-9]*$')\"\nPROD_CONDITION=\"$COMMON && assertion.ref.matches('^refs/tags/v[0-9]+[.][0-9]+[.][0-9]+$') && assertion.event_name == 'workflow_dispatch'\"\n\n# Use \"test production\" only when you need both identities.\nfor STAGE in test; do\n  POOL=\"android-play-$STAGE\"\n  SA=\"android-play-$STAGE\"\n  SA_EMAIL=\"$SA@$PROJECT_ID.iam.gserviceaccount.com\"\n  if [ \"$STAGE\" = test ]; then\n    CONDITION=\"$TEST_CONDITION\"\n  else\n    CONDITION=\"$PROD_CONDITION\"\n  fi\n  gcloud iam service-accounts create \"$SA\" --display-name=\"Android Play $STAGE\"\n  gcloud iam workload-identity-pools create \"$POOL\" --location=global --display-name=\"Android Play $STAGE\"\n  gcloud iam workload-identity-pools providers create-oidc github \\\n    --location=global --workload-identity-pool=\"$POOL\" \\\n    --issuer-uri=\"https://token.actions.githubusercontent.com\" \\\n    --attribute-mapping=\"google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.repository_owner_id=assertion.repository_owner_id,attribute.workflow_ref=assertion.workflow_ref,attribute.ref=assertion.ref,attribute.event_name=assertion.event_name\" \\\n    --attribute-condition=\"$CONDITION\"\n  gcloud iam service-accounts add-iam-policy-binding \"$SA_EMAIL\" \\\n    --role=roles/iam.workloadIdentityUser \\\n    --member=\"principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/$REPO_ID\"\n  printf \"%s provider: projects/%s/locations/global/workloadIdentityPools/%s/providers/github\\n\" \"$STAGE\" \"$PROJECT_NUMBER\" \"$POOL\"\n  printf \"%s service account: %s\\n\" \"$STAGE\" \"$SA_EMAIL\"\ndone"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Annota il percorso provider projects/…/providers/github e l’indirizzo del service account che ottieni. Sono identificatori della configurazione, non password. Non inserire nella guida o nel repository i valori reali della propria infrastruttura quando non sono necessari. Aspetta la propagazione delle policy IAM."
                    },
                    {
                        "kind": "links",
                        "label": "Riferimenti",
                        "items": [
                            {
                                "text": "Google Cloud Console",
                                "href": "https://console.cloud.google.com/"
                            },
                            {
                                "text": "Workload Identity Federation per le pipeline",
                                "href": "https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines"
                            },
                            {
                                "text": "Configurare Google Play Developer API",
                                "href": "https://developers.google.com/android-publisher/getting_started"
                            },
                            {
                                "text": "GitHub Action di autenticazione Google",
                                "href": "https://github.com/google-github-actions/auth"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "play-permissions",
                "title": "3. Autorizzare l’identità in Play Console",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "La creazione del service account in Google Cloud da sola non gli concede accesso al catalogo Google Play. In Play Console apri Manage account → Users and permissions e invita l’indirizzo che hai appena creato. Limita la visibilità e i permessi alla singola app."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Identità test: può visualizzare le informazioni necessarie per determinare il versionCode e creare release nelle tracce di test. Escludi esplicitamente le autorizzazioni per la produzione.",
                            "Identità produzione: se configurata, concedi solo i permessi necessari per le release pubbliche e la lettura delle versioni, separati dal test. Mantieni i permessi finanziari, gestione ordini e amministrazione globale disattivati se non servono alla pipeline.",
                            "In Internal testing → Testers crea o seleziona la lista e ottieni il link di adesione. In App bundle explorer verifica il massimo versionCode mai caricato, comprese le release non più attive o scartate. Imposta il floor di sicurezza con quel valore."
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "Il workflow usa la Developer API e autorizzazioni Play per la pubblicazione, non per gestire acquisti o leggere dati finanziari. Se l’app vende prodotti, configura tale funzione separatamente."
                    },
                    {
                        "kind": "links",
                        "label": "Riferimenti",
                        "items": [
                            {
                                "text": "Utenti e permessi (procedura API)",
                                "href": "https://developers.google.com/android-publisher/getting_started"
                            },
                            {
                                "text": "Configurare una traccia di test",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "github",
                "title": "4. Configurare GitHub Actions e i segreti",
                "blocks": [
                    {
                        "kind": "figure",
                        "image": "github-settings.webp",
                        "alt": "Percorsi GitHub Settings Secrets and variables Actions, Rulesets e workflow Actions",
                        "caption": "Le variabili configurano la release. I secrets conservano i dati della firma."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Nel repository apri Settings → Secrets and variables → Actions. Crea le repository variables e i repository secrets indicati. Tutti i valori qui sotto sono esempi, da sostituire con quelli del tuo progetto. Il file AAB firmato verrà generato su un runner temporaneo."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Repository variable",
                            "Valore / funzione"
                        ],
                        "rows": [
                            [
                                "PLAY_PACKAGE_NAME",
                                "com.example.app"
                            ],
                            [
                                "WIF_TEST_PROVIDER",
                                "projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/android-play-test/providers/github"
                            ],
                            [
                                "PLAY_TEST_SERVICE_ACCOUNT",
                                "android-play-test@YOUR_PROJECT.iam.gserviceaccount.com"
                            ],
                            [
                                "WIF_PRODUCTION_PROVIDER / PLAY_PRODUCTION_SERVICE_ACCOUNT",
                                "Valori produzione separati, se configurati"
                            ],
                            [
                                "ADMOB_APP_ID / ADMOB_BANNER_ID / PLAY_PUBLIC_KEY",
                                "ID AdMob e chiave pubblica RSA di Play"
                            ],
                            [
                                "PLAY_VERSION_CODE_FLOOR",
                                "Massimo versionCode storico, es. 9"
                            ],
                            [
                                "PLAY_INTERNAL_TRACK / PLAY_CLOSED_TRACK / PLAY_OPEN_TRACK",
                                "internal / alpha / beta (o gli ID reali)"
                            ]
                        ]
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Repository secret",
                            "Funzione"
                        ],
                        "rows": [
                            [
                                "KEYSTORE_BASE64",
                                "File PKCS12 originale codificato Base64"
                            ],
                            [
                                "KEYSTORE_PASSWORD",
                                "Password del keystore"
                            ],
                            [
                                "KEY_ALIAS",
                                "Alias della chiave di upload"
                            ],
                            [
                                "KEY_PASSWORD",
                                "Password chiave se differente dalla password del keystore"
                            ]
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Impostare i secrets senza stampare il keystore (Linux / WSL)",
                        "code": "# In a trusted Bash environment (Linux / WSL).\nbase64 -w 0 upload.p12 | gh secret set KEYSTORE_BASE64 -R OWNER/REPOSITORY\ngh secret set KEYSTORE_PASSWORD -R OWNER/REPOSITORY\ngh secret set KEY_ALIAS -R OWNER/REPOSITORY\n# Only if different from the keystore password:\ngh secret set KEY_PASSWORD -R OWNER/REPOSITORY"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Su macOS usa base64 -i upload.p12 per il primo comando. In Windows puoi usare l’interfaccia GitHub o WSL. Non salvare keystore, Base64, password, token o chiavi private nei file di progetto, in screenshot o nei log. Base64 codifica i byte e non protegge la riservatezza del file."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Nelle regole GitHub proteggi main e i tag di rilascio dove il piano lo consente. È importante che soltanto collaboratori autorizzati possano cambiare il workflow e creare tag ammessi dal provider WIF. Le action negli esempi sono fissate a commit SHA verificati nella configurazione usata per Segnapunti."
                    },
                    {
                        "kind": "links",
                        "label": "Guide GitHub",
                        "items": [
                            {
                                "text": "Gestire i secrets di Actions",
                                "href": "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets"
                            },
                            {
                                "text": "Variabili di configurazione di Actions",
                                "href": "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/store-information-in-variables"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "workflow",
                "title": "5. Aggiungere i file della pipeline al progetto",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Scarica i tre file di esempio. Sono una variante generica della pipeline usata nel caso reale, con package e nomi dei progetti sostituibili. Salvali rispettivamente in .github/workflows/android-release.yml, scripts/play_release.py e scripts/test_play_release.py. È previsto un modulo Android chiamato app. Se il tuo progetto ha un’altra struttura, adatta il percorso del bundle e i task Gradle."
                    },
                    {
                        "kind": "links",
                        "label": "File di esempio da scaricare",
                        "items": [
                            {
                                "text": "android-release.yml",
                                "href": "/guides/android-pipeline/examples/android-release.yml.txt",
                                "download": true
                            },
                            {
                                "text": "play_release.py",
                                "href": "/guides/android-pipeline/examples/play_release.py.txt",
                                "download": true
                            },
                            {
                                "text": "test_play_release.py",
                                "href": "/guides/android-pipeline/examples/test_play_release.py.txt",
                                "download": true
                            }
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "Il workflow è organizzato in due job. test usa Ubuntu, installa esplicitamente SDK Android 36 e build tools 35.0.0, testa il client Python con risposte simulate, esegue Gradle e avvia l’emulatore x86_64 con KVM. release è subordinato al test e usa permissions id-token: write solo dove servono le credenziali Google. L'action di autenticazione emette un access token con scope androidpublisher, senza file di credenziali persistenti."
                    },
                    {
                        "kind": "code",
                        "label": "Configurazione Gradle essenziale per versionCode e versionName",
                        "code": "android {\n    compileSdk 36\n    defaultConfig {\n        applicationId 'com.example.app'\n        minSdk 24\n        targetSdk 36\n        versionCode providers.gradleProperty('releaseVersionCode')\n            .map { it.toInteger() }.orElse(1).get()\n        versionName providers.gradleProperty('releaseVersionName')\n            .orElse('1.0.0').get()\n    }\n    buildFeatures {\n        buildConfig true\n    }\n}\n// In the app's production configuration, read these Gradle properties:\n// releaseAdmobAppId, releaseAdmobBannerId, releasePlayPublicKey"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Nel progetto Android collega anche le proprietà releaseAdmobAppId, releaseAdmobBannerId e releasePlayPublicKey alle impostazioni dell’SDK, al manifest e alla BuildConfig o alle risorse dell’app. L’esempio presuppone che la monetizzazione sia configurata. Per un’app priva di AdMob e Billing rimuovi il relativo controllo e i tre parametri dalla build di rilascio."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Il client play_release.py apre un edit, interroga bundle, APK e tracce per calcolare il prossimo versionCode con il floor impostato. Il job genera il nuovo AAB, firma una copia con jarsigner/PKCS12, verifica la firma, rinnova il token e apre un nuovo edit. Ricontrolla il codice e si ferma se la traccia contiene una bozza o rollout in corso. Carica il bundle, aggiorna la traccia, valida l’edit e lo conferma. Se qualcosa fallisce prima del commit, tenta di eliminare l’edit."
                    },
                    {
                        "kind": "paragraph",
                        "text": "I due endpoint :validate e :commit accettano POST senza corpo. I test simulati verificano la sequenza, l’allocazione del versionCode e l’assenza di upload con codice già usato. Il workflow serializza le pubblicazioni all’interno del repository. Avvia un rilascio per volta e tieni presente che GitHub può sostituire un run in attesa."
                    },
                    {
                        "kind": "code",
                        "label": "Controlli locali prima del push",
                        "code": "python3 -m unittest discover -s scripts -p 'test_*.py'\n./gradlew --no-daemon assembleDebug testDebugUnitTest lintDebug\n./gradlew --no-daemon connectedDebugAndroidTest"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Per connectedDebugAndroidTest serve un emulatore avviato o un dispositivo connesso. Su Windows usa python e gradlew.bat. Gli esempi non includono il codice della tua applicazione. Verifica e adatta test, package, firma, Gradle e configurazione Play prima di utilizzarli."
                    },
                    {
                        "kind": "links",
                        "label": "API e autenticazione",
                        "items": [
                            {
                                "text": "Edits Android Publisher API",
                                "href": "https://developers.google.com/android-publisher/edits"
                            },
                            {
                                "text": "Google GitHub Actions auth",
                                "href": "https://github.com/google-github-actions/auth"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "monetization",
                "title": "6. Configurare AdMob, Billing e tester di licenza",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Questa parte riguarda le app che monetizzano con banner e acquisti in-app, come Segnapunti."
                    },
                    {
                        "kind": "figure",
                        "image": "monetization.webp",
                        "alt": "Percorsi in AdMob per Apps, ad unit e Privacy & messaging, e in Play Console per prodotti e chiave pubblica RSA",
                        "caption": "Usa il package corretto per la stessa app. I prezzi vengono letti da Google Play."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "In AdMob → Apps registra l’app con il package corrispondente e crea una unità banner. Copia App ID e Ad unit ID nella configurazione di release. Gli ID di test ufficiali vanno usati durante lo sviluppo e la diagnosi.",
                            "In Privacy & messaging di AdMob configura i messaggi necessari per il consenso. L’app usa UMP per controllare se può richiedere annunci prima di inizializzare il sistema pubblicitario. Next-Gen richiede l’App ID nel codice di inizializzazione e, per UMP, nel manifest.",
                            "In Play Console → Monetize → Products crea e attiva un prodotto non consumabile remove_ads_forever con acquisto una tantum. Per l’opzione mensile crea remove_ads_monthly con piano base monthly a rinnovo automatico. Configura prezzo e disponibilità. Puoi usare nomi differenti soltanto se aggiornati anche nel codice.",
                            "Individua la chiave RSA pubblica nella configurazione di monetizzazione Play. Segnapunti verifica localmente le firme e lo stato degli acquisti, li conferma con acknowledgePurchase e ricontrolla entrambi i tipi di prodotto all’apertura. Per una verifica antifrode più completa Google indica la verifica e la gestione delle revoche lato server."
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "Per effettuare acquisti finti, configura anche Manage account → License testing e seleziona una lista di account tester, salva, verifica il consenso di partecipazione al test interno e installa usando lo stesso account. La lista dei tester della traccia interna e quella di License testing hanno scopi differenti."
                    },
                    {
                        "kind": "figure",
                        "image": "license-testing.webp",
                        "alt": "Percorsi License testing, Internal testing Testers e Play apps order management per revocare un ordine",
                        "caption": "Verifica la lista e la casella di selezione. I dati mostrati nell’illustrazione sono astratti."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Quando appare la schermata di acquisto Google Play, scegli il metodo di pagamento di prova (approvazione automatica) e verifica il messaggio di test prima di confermare. Un tester normale può invece effettuare acquisti reali. Dopo l’acquisto confermato il banner deve sparire. Per ripetere l’acquisto non consumabile, trova il relativo ordine di prova in Manage account → Play apps order management, esegui il rimborso con revoca del diritto e riapri l’app. Anche per l’abbonamento occorre revocare l’accesso se vuoi rimuoverlo subito."
                    },
                    {
                        "kind": "links",
                        "label": "Console e documentazione",
                        "items": [
                            {
                                "text": "AdMob",
                                "href": "https://admob.google.com/"
                            },
                            {
                                "text": "SDK Next-Gen",
                                "href": "https://developers.google.com/admob/android/next-gen/quick-start"
                            },
                            {
                                "text": "UMP e privacy",
                                "href": "https://developers.google.com/admob/android/next-gen/privacy"
                            },
                            {
                                "text": "Configurazione Google Play Billing",
                                "href": "https://developer.android.com/google/play/billing/getting-ready"
                            },
                            {
                                "text": "Test di acquisto",
                                "href": "https://developer.android.com/google/play/billing/test"
                            },
                            {
                                "text": "Rimborsi e revoche",
                                "href": "https://support.google.com/googleplay/android-developer/answer/2741495"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "first-release",
                "title": "7. Creare un tag, pubblicare in internal testing e verificare",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Dopo il merge delle modifiche su main, aggiorna il branch locale. Verifica che il commit sia quello che vuoi distribuire. Il suffisso alpha identifica il canale interno nel workflow di esempio."
                    },
                    {
                        "kind": "code",
                        "label": "Tag iniziale e monitoraggio",
                        "code": "git checkout main\ngit pull --ff-only\ngit tag -a v1.5.0-alpha.1 -m \"1.5.0 internal test\"\ngit push origin v1.5.0-alpha.1\n\n# To check the tag workflow:\ngh run list --workflow android-release.yml --branch v1.5.0-alpha.1"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Entra in GitHub → Actions → Android CI and Play release e seleziona il run relativo al tag v1.5.0-alpha.1. Verifica i job test e release e il riepilogo che riporta track e versionCode. Poi apri Play Console → Internal testing per confermare che il nuovo bundle sia quello previsto."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Per una correzione, crea un nuovo commit su main e un nuovo tag, senza spostare o riutilizzare quello già distribuito. Nel caso reale, il secondo tag alpha ha pubblicato versionCode 11."
                    },
                    {
                        "kind": "code",
                        "label": "Esempio di tag successivo, dopo aver aggiornato main",
                        "code": "git tag -a v1.5.0-alpha.2 -m \"Fix for internal testing\"\ngit push origin v1.5.0-alpha.2"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Google Play può impiegare minuti o qualche ora a distribuire l’aggiornamento. Apri lo stesso link del test interno con l’account che ha aderito. VersionName 1.5.0 non identifica una build in modo univoco. Controlla versionCode, che distingue le due release."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Per closed o open testing usa rispettivamente i suffissi beta o rc, dopo aver verificato tracce, tester, paesi e requisiti del tuo account. Per la produzione, il tag stabile esegue soltanto i test. Il workflow consente il rilascio pubblico solo con avvio manuale sul tag stabile, conferma esplicita e identità produzione separata. Il template usa uno stato completed, cioè rollout al 100%."
                    },
                    {
                        "kind": "code",
                        "label": "Solo per un rilascio pubblico intenzionale",
                        "code": "# Optional: only for an intentional production release.\ngit tag -a v1.5.0 -m \"1.5.0\"\ngit push origin v1.5.0\n# Wait for the tests, then explicitly confirm:\ngh workflow run android-release.yml --ref v1.5.0 -f confirm_production=true"
                    },
                    {
                        "kind": "links",
                        "label": "Riferimenti",
                        "items": [
                            {
                                "text": "Canali di test",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            },
                            {
                                "text": "Stato e pubblicazione degli aggiornamenti",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9859654"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "problems",
                "title": "8. Problemi che abbiamo incontrato e correzioni",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Le prime iterazioni della pipeline non erano tutte compatibili con gli strumenti e i dispositivi usati nel dicembre 2026. Segnapunti ha richiesto alcune correzioni prima che il flusso fosse affidabile. Le riporto perché possono ridurre il tempo di diagnosi durante progetti simili."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Problema",
                            "Correzione applicata"
                        ],
                        "rows": [
                            [
                                "Setup SDK del runner",
                                "Non presupporre la disponibilità di sdkmanager e del platform richiesto. È stata aggiunta android-actions/setup-android, con SDK 36 e build tools 35.0.0 dichiarati."
                            ],
                            [
                                "Emulatore Android senza spazio",
                                "Ridotta la partizione dati virtuale a 2 GB e liberato spazio dagli strumenti inutilizzati del runner GitHub effimero. Evita quelle cancellazioni su macchine personali."
                            ],
                            [
                                "API Android meno recenti",
                                "Il codice della fotocamera chiamava WindowInsets.CONSUMED anche su API 24–29. Aggiunto controllo della versione e consumo compatibile degli insets, con controllo separato per display cutout da API 28."
                            ],
                            [
                                "Test dipendenti dalla lingua dell’emulatore",
                                "Il test verificava stringhe italiane su un dispositivo con lingua diversa. Ora imposta temporaneamente it-IT e ripristina la preferenza al termine."
                            ],
                            [
                                "Traduzioni mancanti dopo l’installazione Play",
                                "Il selettore lingua offline richiede tutte le risorse. Disabilitato il language split dell’AAB per questa app. È una scelta specifica che può aumentare la dimensione del download."
                            ],
                            [
                                "Shell e richieste Edits non valide",
                                "Corretta la sintassi Bash delle espressioni [[ ... ]] e la firma del bundle è stata separata dalla build Gradle. Su :validate e :commit rimossi i corpi JSON vuoti. I test del client riproducono il flusso API."
                            ]
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "Questi cambiamenti si aggiungono alla correzione più visibile sui banner. Il vecchio SDK Mobile Ads 25.5.0 ha restituito l’errore «Unable to obtain a JavascriptEngine» su Android 16, anche con una WebView aggiornata e dopo il riavvio del telefono. In logcat l’inizializzazione falliva all’interno di Google Play Services. Altri sviluppatori avevano descritto lo stesso sintomo nel forum SDK. Alla data della guida era disponibile anche Legacy 25.6.0. Il confronto che abbiamo eseguito riguarda Legacy 25.5.0 e Next-Gen 1.7.0 sul nostro dispositivo. Controllare le release notes prima di scegliere una versione evita di basarsi su esempi obsoleti."
                    },
                    {
                        "kind": "figure",
                        "image": "diagnostics.webp",
                        "alt": "Diagnosi ADB: versione 10, Legacy SDK fallito, Next-Gen 1.7.0 funziona, versione 11 Internal testing",
                        "caption": "Confronto sperimentale sullo stesso telefono, con sole unità pubblicitarie di prova."
                    },
                    {
                        "kind": "paragraph",
                        "text": "La prova decisiva è stata compilare due piccole app isolate sullo stesso dispositivo, con un banner di prova ufficiale Google. Legacy riproduceva l’errore. GMA Next-Gen 1.7.0 mostrava il banner. Google descrive Next-Gen come un SDK con meno dipendenze dalla comunicazione tra processi. La sostituzione è stata verificata anche in una copia completa di Segnapunti prima del commit su main."
                    },
                    {
                        "kind": "code",
                        "label": "Modifica SDK verificata nel caso reale",
                        "code": "// app/build.gradle (GMA Next-Gen)\nimplementation 'com.google.android.libraries.ads.mobile.sdk:ads-mobile-sdk:1.7.0'\n// AndroidManifest.xml: keep the AdMob application ID for UMP.\n// Initialize MobileAds on a background thread after checking consent;\n// use BannerAdRequest + AdLoadCallback<BannerAd> to load the banner.\n// Official adaptive test banner: ca-app-pub-3940256099942544/9214589741"
                    },
                    {
                        "kind": "paragraph",
                        "text": "La migrazione ha cambiato l’inizializzazione (thread in background), le API del banner e i callback, che aggiornano l’interfaccia sul thread principale. Il controllo del consenso UMP e dei diritti Billing è rimasto parte del flusso. Il test locale e Android Lint sono riusciti, poi GitHub Actions ha superato anche gli smoke test e inviato la release v1.5.0-alpha.2 su internal."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Dopo l’upload il telefono mostrava ancora versionCode 10, con il vecchio SDK. Il nome versione era ancora 1.5.0. Dopo la propagazione dell’aggiornamento 11, il banner è apparso e un acquisto di prova lo ha rimosso correttamente. La lezione è verificare la build effettivamente installata prima di attribuire il comportamento alla correzione."
                    },
                    {
                        "kind": "code",
                        "label": "Controlli ADB su Linux / WSL (sostituisci il package)",
                        "code": "adb devices -l\nadb shell dumpsys package com.example.app | grep -E 'versionCode=|versionName=|installerPackageName='\nadb logcat -d -s SegnapuntiAds SegnapuntiBilling Ads"
                    },
                    {
                        "kind": "code",
                        "label": "Filtro versionCode in PowerShell",
                        "code": "adb shell dumpsys package com.example.app | Select-String 'versionCode=|versionName=|installerPackageName='"
                    },
                    {
                        "kind": "paragraph",
                        "text": "I log originali contenevano anche identificativi del dispositivo e dettagli dei servizi. Da condividere pubblicamente sono sufficienti il messaggio d’errore, la versione Android, l’SDK e l’esito di un test riproducibile, eliminando ID, token, email e dati dell’account."
                    },
                    {
                        "kind": "links",
                        "label": "Fonti e approfondimenti",
                        "items": [
                            {
                                "text": "Diagnosi degli errori AdMob",
                                "href": "https://developers.google.com/admob/android/ad-load-errors"
                            },
                            {
                                "text": "Forum internazionale Google Mobile Ads SDK",
                                "href": "https://groups.google.com/g/google-admob-ads-sdk/c/_ToTcxuO6FQ"
                            },
                            {
                                "text": "Benefici di Next-Gen",
                                "href": "https://developers.google.com/admob/android/next-gen/migration/benefits"
                            },
                            {
                                "text": "Guida di migrazione Next-Gen",
                                "href": "https://developers.google.com/admob/android/next-gen/migration"
                            }, {"text": "Note di rilascio AdMob Legacy", "href": "https://developers.google.com/admob/android/rel-notes"},
                            {
                                "text": "Banner di test Next-Gen",
                                "href": "https://developers.google.com/admob/android/next-gen/banner"
                            },
                            {
                                "text": "Configurazione dei language split",
                                "href": "https://developer.android.com/guide/app-bundle/configure-base"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "local",
                "title": "9. Eseguire i controlli anche in locale",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Il modo più semplice per replicare build e lint in locale è Gradle con Android SDK e Java. Un GitHub self-hosted runner Ubuntu permette di eseguire il workflow GitHub e mantenere il meccanismo OIDC sul proprio hardware. Alla data della guida, l’uso self-hosted non consuma la quota di calcolo dei runner ospitati da GitHub. Restano i costi della propria macchina e le quote degli eventuali artifact e cache."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Docker e act possono simulare parte delle azioni. act non implementa l’URL OIDC di GitHub, quindi non consente di riprodurre la pubblicazione WIF del workflow senza adattamenti. L’emulatore Linux necessita di accesso KVM, mentre il normale Android Emulator Windows può utilizzare WHPX. Per Docker su Windows con WSL2 verifica /dev/kvm nel backend effettivo, non soltanto nel sistema host."
                    },
                    {
                        "kind": "code",
                        "label": "Controllo KVM (host Linux)",
                        "code": "ls -l /dev/kvm\n# Solo se un amministratore ha verificato la CPU e il modulo:\n# sudo modprobe kvm-amd  # CPU AMD\n# sudo modprobe kvm-intel  # CPU Intel\n# Per un container Linux già configurato:\ndocker run --rm --device=/dev/kvm ubuntu:24.04 ls -l /dev/kvm"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Sul PC di prova i moduli KVM erano presenti ma il dispositivo mancava prima del caricamento temporaneo del modulo AMD. Una chiamata KVM_CREATE_VM eseguita nel container ha avuto successo. L’avvio effettivo dell’emulatore rimane una verifica distinta. Non eseguire alla cieca le operazioni di pulizia spazio del runner GitHub nella propria macchina."
                    },
                    {
                        "kind": "links",
                        "label": "Riferimenti",
                        "items": [
                            {
                                "text": "GitHub self-hosted runner",
                                "href": "https://docs.github.com/en/actions/concepts/runners/self-hosted-runners"
                            },
                            {
                                "text": "Limiti di act",
                                "href": "https://nektosact.com/not_supported.html"
                            },
                            {
                                "text": "Accelerazione hardware dell’emulatore",
                                "href": "https://developer.android.com/studio/run/emulator-acceleration"
                            }
                        ]
                    }
                ]
            }
        ]
    },
    "EN": {
        "title": "Publish an Android app to Google Play with GitHub Actions",
        "description": "A practical Android CI/CD guide with OIDC, Workload Identity Federation, AAB signing and test tracks. Lessons from Segnapunti on Android 16.",
        "date": "21 December 2026",
        "dateLabel": "Written on",
        "intro": "This guide follows the real Segnapunti 1.5.0 release. It takes an Android repository through Google Play Internal Testing with temporary authentication, signed Android App Bundles (AAB), automated checks and a practical diagnosis of the issues we encountered. The v1.5.0-alpha.2 tag (versionCode 11) fixed missing banners on the Android 16 phone used for testing.",
        "toc": "In this guide",
        "back": "Back to guides",
        "sourceNote": "The illustrated navigation maps use example values. Select an image to open it at full size. Console labels can differ by language, account and later Google or GitHub updates.",
        "sections": [
            {
                "id": "overview",
                "title": "How the pipeline works",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Pushing a release tag on a commit in main triggers GitHub Actions. The test job validates the tag, builds the project, runs lint and emulator smoke tests. When checks pass, the release job receives a temporary Google token via OIDC, allocates a versionCode, builds and signs the bundle, uploads it and commits the Play edit."
                    },
                    {
                        "kind": "figure",
                        "image": "pipeline-flow.webp",
                        "alt": "Git tag, automated CI checks, OIDC, AAB signing and Internal Testing",
                        "caption": "The actual path followed by the corrective release."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Git tag",
                            "Play track",
                            "Trigger"
                        ],
                        "rows": [
                            [
                                "v1.5.0-alpha.1",
                                "Internal testing (internal)",
                                "Tag push"
                            ],
                            [
                                "v1.5.0-beta.1",
                                "Closed testing (default alpha)",
                                "Tag push"
                            ],
                            [
                                "v1.5.0-rc.1",
                                "Open testing (beta)",
                                "Tag push"
                            ],
                            [
                                "v1.5.0",
                                "Production",
                                "Tests on push, release via manual run and confirmation"
                            ]
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "Git suffixes are conventions of this workflow. The Play track IDs must match those configured in your account. The displayed version can remain 1.5.0 while versionCode increases for every published bundle."
                    }
                ]
            },
            {
                "id": "play-setup",
                "title": "1. Prepare the app in Google Play Console",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "You need a verified Play developer account, an Android app with its final application ID, access to a GitHub repository and a Google Cloud project. The example uses Java 17, the Gradle wrapper, compileSdk and targetSdk 36 (Android 16) and minSdk 24. Check the current Play requirements and SDK versions for your project."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Open Google Play Console and create the app with its name, language, app type and distribution. Complete the applicable declarations, store listing, Data safety, privacy policy and account-specific testing requirements.",
                            "Open Test and release → App integrity to check Play App Signing. The upload key signs your uploaded bundle. Google uses the app signing key for the APKs delivered to users.",
                            "Create a PKCS12 upload key only if the app has no registered upload key. For an existing app, use its existing authorized key. Keep a protected backup of the file and passwords.",
                            "Prepare an initial manual release in Test and release → Testing → Internal testing. Upload a signed AAB and select a tester list. The app and a first artifact must exist in the Play Console before using the publishing API Edits operations."
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Example for a new app · trusted machine with Java and Gradle",
                        "code": "keytool -genkeypair -v -storetype PKCS12 -keystore upload.p12 \\\n  -alias upload -keyalg RSA -keysize 2048 -validity 10000\nkeytool -list -storetype PKCS12 -keystore upload.p12\n\n./gradlew --no-daemon bundleRelease\njarsigner -keystore upload.p12 -storetype PKCS12 \\\n  -signedjar app-release-signed.aab \\\n  app/build/outputs/bundle/release/app-release.aab upload\njarsigner -verify app-release-signed.aab"
                    },
                    {
                        "kind": "paragraph",
                        "text": "The commands prompt for passwords interactively. If your Gradle build already has a signing configuration, use the bundle that is actually signed and avoid signing it a second time."
                    },
                    {
                        "kind": "figure",
                        "image": "play-console.webp",
                        "alt": "Google Play Console paths for internal testing, App integrity, Users and permissions and App bundle explorer",
                        "caption": "Open these areas in Play Console. Use App bundle explorer to check historical version codes."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Some new personal developer accounts must complete closed testing before obtaining production access. Internal testing is for early validation. The requirements for a public rollout depend on the account."
                    },
                    {
                        "kind": "links",
                        "label": "Official consoles and documentation",
                        "items": [
                            {
                                "text": "Google Play Console",
                                "href": "https://play.google.com/console"
                            },
                            {
                                "text": "Play App Signing",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9842756"
                            },
                            {
                                "text": "Configure testing",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            },
                            {
                                "text": "New personal-account testing requirements",
                                "href": "https://support.google.com/googleplay/android-developer/answer/14151465"
                            },
                            {
                                "text": "Google Play Developer API — Edits",
                                "href": "https://developers.google.com/android-publisher/edits"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "cloud",
                "title": "2. Configure Google Cloud and OIDC",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "The goal is for GitHub Actions to impersonate a service account only during a release, without downloading or storing a long-lived JSON key. Workload Identity Federation (WIF) uses GitHub's signed OIDC token to obtain short-lived Google credentials."
                    },
                    {
                        "kind": "figure",
                        "image": "google-cloud.webp",
                        "alt": "Google Cloud menu paths for APIs, service accounts, Workload Identity Federation and IAM binding",
                        "caption": "The Cloud Console navigation map. You can perform the same operations in Cloud Shell with gcloud."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Select or create your Google Cloud project. Enable the Google Play Android Developer API, IAM, IAM Service Account Credentials API and Security Token Service.",
                            "Find the immutable numeric IDs for the repository and its owner. Use these in the provider conditions instead of relying only on names that can be reused.",
                            "Create a WIF pool and a service account for test releases. If you also need production, create a separate pool and identity with different Play permissions.",
                            "Set the GitHub issuer, claim mapping and condition on the OpenID Connect provider. Restrict it to your repository, workflow and allowed tags. Require workflow_dispatch for production and bind the federated principal to the service account through roles/iam.workloadIdentityUser."
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Find the numeric IDs using GitHub CLI",
                        "code": "gh auth login\ngh api repos/OWNER/REPOSITORY --jq '.id'\ngh api repos/OWNER/REPOSITORY --jq '.owner.id'"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Open Cloud Shell and replace the example values below. The loop creates the test identity only. Add production to the loop when a separate production identity is needed. If resources already exist, inspect their configuration and modify only what is required."
                    },
                    {
                        "kind": "code",
                        "label": "WIF configuration · Bash",
                        "code": "set -euo pipefail\nPROJECT_ID=\"your-cloud-project-id\"\nREPO=\"OWNER/REPOSITORY\"\nREPO_ID=\"YOUR_REPOSITORY_ID\"\nOWNER_ID=\"YOUR_OWNER_ID\"\ngcloud config set project \"$PROJECT_ID\"\nPROJECT_NUMBER=$(gcloud projects describe \"$PROJECT_ID\" --format=\"value(projectNumber)\")\ngcloud services enable androidpublisher.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com\n\nCOMMON=\"assertion.repository_id == '$REPO_ID' && assertion.repository_owner_id == '$OWNER_ID' && assertion.workflow_ref.startsWith('$REPO/.github/workflows/android-release.yml@refs/tags/')\"\nTEST_CONDITION=\"$COMMON && assertion.ref.matches('^refs/tags/v[0-9]+[.][0-9]+[.][0-9]+-(alpha|beta|rc)[.][1-9][0-9]*$')\"\nPROD_CONDITION=\"$COMMON && assertion.ref.matches('^refs/tags/v[0-9]+[.][0-9]+[.][0-9]+$') && assertion.event_name == 'workflow_dispatch'\"\n\n# Use \"test production\" only when you need both identities.\nfor STAGE in test; do\n  POOL=\"android-play-$STAGE\"\n  SA=\"android-play-$STAGE\"\n  SA_EMAIL=\"$SA@$PROJECT_ID.iam.gserviceaccount.com\"\n  if [ \"$STAGE\" = test ]; then\n    CONDITION=\"$TEST_CONDITION\"\n  else\n    CONDITION=\"$PROD_CONDITION\"\n  fi\n  gcloud iam service-accounts create \"$SA\" --display-name=\"Android Play $STAGE\"\n  gcloud iam workload-identity-pools create \"$POOL\" --location=global --display-name=\"Android Play $STAGE\"\n  gcloud iam workload-identity-pools providers create-oidc github \\\n    --location=global --workload-identity-pool=\"$POOL\" \\\n    --issuer-uri=\"https://token.actions.githubusercontent.com\" \\\n    --attribute-mapping=\"google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.repository_owner_id=assertion.repository_owner_id,attribute.workflow_ref=assertion.workflow_ref,attribute.ref=assertion.ref,attribute.event_name=assertion.event_name\" \\\n    --attribute-condition=\"$CONDITION\"\n  gcloud iam service-accounts add-iam-policy-binding \"$SA_EMAIL\" \\\n    --role=roles/iam.workloadIdentityUser \\\n    --member=\"principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/$REPO_ID\"\n  printf \"%s provider: projects/%s/locations/global/workloadIdentityPools/%s/providers/github\\n\" \"$STAGE\" \"$PROJECT_NUMBER\" \"$POOL\"\n  printf \"%s service account: %s\\n\" \"$STAGE\" \"$SA_EMAIL\"\ndone"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Record the resulting provider resource path and service-account email. They are configuration identifiers. Avoid including real infrastructure identifiers in public guides or repositories when unnecessary. Allow IAM policy changes to propagate."
                    },
                    {
                        "kind": "links",
                        "label": "References",
                        "items": [
                            {
                                "text": "Google Cloud Console",
                                "href": "https://console.cloud.google.com/"
                            },
                            {
                                "text": "Workload Identity Federation for deployment pipelines",
                                "href": "https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines"
                            },
                            {
                                "text": "Configure Google Play Developer API",
                                "href": "https://developers.google.com/android-publisher/getting_started"
                            },
                            {
                                "text": "Google authentication GitHub Action",
                                "href": "https://github.com/google-github-actions/auth"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "play-permissions",
                "title": "3. Authorize the identity in Play Console",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Creating a Google Cloud service account alone grants it no access to the Play catalogue. Open Manage account → Users and permissions and invite the service account email. Scope visibility and permissions to the intended app."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Test identity: grant access to app information required to determine versionCode and permission to release to test tracks. Exclude production release permissions.",
                            "Production identity, if configured: grant only the required production release and read permissions, separately from test. Leave financial access, order management and global administration disabled unless separately needed.",
                            "In Internal testing → Testers select the list and obtain the opt-in link. In App bundle explorer identify the highest versionCode ever uploaded, including inactive or discarded releases. Use it as the safety floor."
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "The publishing pipeline uses Play Developer API permissions for releasing an app. Monetization and order management are configured separately."
                    },
                    {
                        "kind": "links",
                        "label": "References",
                        "items": [
                            {
                                "text": "Service account and Play permissions",
                                "href": "https://developers.google.com/android-publisher/getting_started"
                            },
                            {
                                "text": "Set up testing tracks",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "github",
                "title": "4. Configure GitHub Actions variables and secrets",
                "blocks": [
                    {
                        "kind": "figure",
                        "image": "github-settings.webp",
                        "alt": "GitHub paths for Settings Secrets and variables Actions, Rulesets and workflow Actions",
                        "caption": "Variables configure the release. Secrets protect the signing credentials."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Open your repository's Settings → Secrets and variables → Actions. Create the listed repository variables and secrets. Replace the illustrative values with your own configuration. The signed AAB is built on a temporary runner."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Repository variable",
                            "Value / purpose"
                        ],
                        "rows": [
                            [
                                "PLAY_PACKAGE_NAME",
                                "com.example.app"
                            ],
                            [
                                "WIF_TEST_PROVIDER",
                                "projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/android-play-test/providers/github"
                            ],
                            [
                                "PLAY_TEST_SERVICE_ACCOUNT",
                                "android-play-test@YOUR_PROJECT.iam.gserviceaccount.com"
                            ],
                            [
                                "WIF_PRODUCTION_PROVIDER / PLAY_PRODUCTION_SERVICE_ACCOUNT",
                                "Separate production values, only if configured"
                            ],
                            [
                                "ADMOB_APP_ID / ADMOB_BANNER_ID / PLAY_PUBLIC_KEY",
                                "Your AdMob identifiers and Play public RSA key"
                            ],
                            [
                                "PLAY_VERSION_CODE_FLOOR",
                                "Highest historical versionCode, e.g. 9"
                            ],
                            [
                                "PLAY_INTERNAL_TRACK / PLAY_CLOSED_TRACK / PLAY_OPEN_TRACK",
                                "internal / alpha / beta (or actual IDs)"
                            ]
                        ]
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Repository secret",
                            "Purpose"
                        ],
                        "rows": [
                            [
                                "KEYSTORE_BASE64",
                                "Base64-encoded original PKCS12 file"
                            ],
                            [
                                "KEYSTORE_PASSWORD",
                                "Keystore password"
                            ],
                            [
                                "KEY_ALIAS",
                                "Upload-key alias"
                            ],
                            [
                                "KEY_PASSWORD",
                                "Key password, only if different from keystore password"
                            ]
                        ]
                    },
                    {
                        "kind": "code",
                        "label": "Set secrets without printing the keystore (Linux / WSL)",
                        "code": "# In a trusted Bash environment (Linux / WSL).\nbase64 -w 0 upload.p12 | gh secret set KEYSTORE_BASE64 -R OWNER/REPOSITORY\ngh secret set KEYSTORE_PASSWORD -R OWNER/REPOSITORY\ngh secret set KEY_ALIAS -R OWNER/REPOSITORY\n# Only if different from the keystore password:\ngh secret set KEY_PASSWORD -R OWNER/REPOSITORY"
                    },
                    {
                        "kind": "paragraph",
                        "text": "On macOS use base64 -i upload.p12 in the first command. On Windows use GitHub's UI or WSL. Keep the keystore, its encoded data, passwords, tokens and private keys out of project files, screenshots and logs. Base64 encodes bytes and provides no confidentiality."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Protect main and release tags with rulesets where your account plan supports them. Ensure only authorized contributors can change the workflow or create tags that match the provider condition. The example actions are pinned to commit SHAs used for the Segnapunti setup."
                    },
                    {
                        "kind": "links",
                        "label": "GitHub documentation",
                        "items": [
                            {
                                "text": "Use Actions secrets",
                                "href": "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets"
                            },
                            {
                                "text": "Store information in Actions variables",
                                "href": "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/store-information-in-variables"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "workflow",
                "title": "5. Add the pipeline files to the project",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Download the three examples. They are a generic adaptation of the real pipeline, with replaceable project and package names. Save them as .github/workflows/android-release.yml, scripts/play_release.py and scripts/test_play_release.py. The template assumes an Android module named app. Adapt the bundle path and Gradle tasks if your project differs."
                    },
                    {
                        "kind": "links",
                        "label": "Download example files",
                        "items": [
                            {
                                "text": "android-release.yml",
                                "href": "/guides/android-pipeline/examples/android-release.yml.txt",
                                "download": true
                            },
                            {
                                "text": "play_release.py",
                                "href": "/guides/android-pipeline/examples/play_release.py.txt",
                                "download": true
                            },
                            {
                                "text": "test_play_release.py",
                                "href": "/guides/android-pipeline/examples/test_play_release.py.txt",
                                "download": true
                            }
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "The workflow has two jobs. test uses Ubuntu, explicitly installs Android SDK 36 and build tools 35.0.0, tests the Python client with mocked responses, runs Gradle and starts an x86_64 emulator with KVM. release depends on successful checks and grants id-token: write only to the release job. The Google auth action obtains an access token with androidpublisher scope without a persistent credentials file."
                    },
                    {
                        "kind": "code",
                        "label": "Essential Gradle versionCode and versionName configuration",
                        "code": "android {\n    compileSdk 36\n    defaultConfig {\n        applicationId 'com.example.app'\n        minSdk 24\n        targetSdk 36\n        versionCode providers.gradleProperty('releaseVersionCode')\n            .map { it.toInteger() }.orElse(1).get()\n        versionName providers.gradleProperty('releaseVersionName')\n            .orElse('1.0.0').get()\n    }\n    buildFeatures {\n        buildConfig true\n    }\n}\n// In the app's production configuration, read these Gradle properties:\n// releaseAdmobAppId, releaseAdmobBannerId, releasePlayPublicKey"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Wire releaseAdmobAppId, releaseAdmobBannerId and releasePlayPublicKey into your Android SDK settings, manifest and BuildConfig or resources. The example assumes monetization is configured. For an app without AdMob or Billing, remove the corresponding check and three properties from the release build."
                    },
                    {
                        "kind": "paragraph",
                        "text": "The play_release.py client creates an edit, reads bundles, APKs and tracks and uses the configured floor to choose the next versionCode. The job builds the new AAB, signs a separate copy with jarsigner and the PKCS12 key, verifies the signature, refreshes the token and creates a new edit. The client checks the code again and stops if the target track has a draft or staged rollout. It uploads the bundle, updates the track, validates and commits the edit. On failure before commit it attempts to discard it."
                    },
                    {
                        "kind": "paragraph",
                        "text": "The :validate and :commit endpoints use POST with no request body. Mocked tests cover the call sequence, code allocation and rejection before upload if the code is already used. Concurrency serializes releases in the repository. Trigger one at a time because GitHub may replace a waiting run."
                    },
                    {
                        "kind": "code",
                        "label": "Local checks before pushing",
                        "code": "python3 -m unittest discover -s scripts -p 'test_*.py'\n./gradlew --no-daemon assembleDebug testDebugUnitTest lintDebug\n./gradlew --no-daemon connectedDebugAndroidTest"
                    },
                    {
                        "kind": "paragraph",
                        "text": "connectedDebugAndroidTest requires a running emulator or attached device. On Windows use python and gradlew.bat. The examples do not contain your application logic. Review and adapt the package name, tests, signing, Gradle and Play configuration before using them."
                    },
                    {
                        "kind": "links",
                        "label": "API and authentication",
                        "items": [
                            {
                                "text": "Edits Android Publisher API",
                                "href": "https://developers.google.com/android-publisher/edits"
                            },
                            {
                                "text": "Google GitHub Actions auth",
                                "href": "https://github.com/google-github-actions/auth"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "monetization",
                "title": "6. Configure AdMob, Billing and license testers",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "This step applies to apps with banners and in-app purchases, such as Segnapunti."
                    },
                    {
                        "kind": "figure",
                        "image": "monetization.webp",
                        "alt": "AdMob paths for Apps, ad units and Privacy & messaging, plus Play Console products and public RSA key",
                        "caption": "Use the same application ID. Google Play supplies the localized prices."
                    },
                    {
                        "kind": "list",
                        "items": [
                            "Register the app in AdMob → Apps and create a banner ad unit. Put the App ID and Ad unit ID into the release configuration. Use official test IDs while developing and diagnosing ads.",
                            "Configure applicable consent messages in AdMob Privacy & messaging. The app uses UMP to check whether ads may be requested before initializing the SDK. Next-Gen needs the App ID during initialization and in the manifest for UMP.",
                            "Open Play Console → Monetize → Products. Create and activate a non-consumable one-time product remove_ads_forever. For the monthly option create remove_ads_monthly with an automatically renewing monthly base plan named monthly. Set pricing and availability. Match any different product names in your app code.",
                            "Find the public RSA licensing key in Play monetization setup. Segnapunti verifies purchase signatures and state locally, acknowledges verified purchases and checks both product types when the app opens. Google recommends server-side verification and revocation handling for stronger fraud prevention."
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "For simulated purchases, also configure Manage account → License testing, select and save the desired email list, opt into the internal track and install with the same account. Internal-track testers and license testers serve different purposes."
                    },
                    {
                        "kind": "figure",
                        "image": "license-testing.webp",
                        "alt": "License testing, Internal testing Testers and Play apps order management navigation",
                        "caption": "Select the list and save. This is an illustration without account details."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Choose a test payment instrument with automatic approval in the Google Play checkout and verify that the dialog identifies the transaction as a test before confirming. Ordinary testers can make real purchases. After a successful purchase, the banner should disappear. To repeat a non-consumable purchase, find the test order in Manage account → Play apps order management and refund and revoke it, then reopen the app. A subscription also needs revocation to end its access immediately."
                    },
                    {
                        "kind": "links",
                        "label": "Consoles and documentation",
                        "items": [
                            {
                                "text": "AdMob",
                                "href": "https://admob.google.com/"
                            },
                            {
                                "text": "Next-Gen SDK",
                                "href": "https://developers.google.com/admob/android/next-gen/quick-start"
                            },
                            {
                                "text": "UMP and privacy",
                                "href": "https://developers.google.com/admob/android/next-gen/privacy"
                            },
                            {
                                "text": "Play Billing setup",
                                "href": "https://developer.android.com/google/play/billing/getting-ready"
                            },
                            {
                                "text": "Test purchases",
                                "href": "https://developer.android.com/google/play/billing/test"
                            },
                            {
                                "text": "Refund and revoke purchases",
                                "href": "https://support.google.com/googleplay/android-developer/answer/2741495"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "first-release",
                "title": "7. Create a tag, publish to internal testing and verify",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "After merging changes to main, update the local branch and verify the commit to be released. The alpha suffix routes releases to the internal track in this example."
                    },
                    {
                        "kind": "code",
                        "label": "Initial tag and workflow monitoring",
                        "code": "git checkout main\ngit pull --ff-only\ngit tag -a v1.5.0-alpha.1 -m \"1.5.0 internal test\"\ngit push origin v1.5.0-alpha.1\n\n# To check the tag workflow:\ngh run list --workflow android-release.yml --branch v1.5.0-alpha.1"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Open GitHub → Actions → Android CI and Play release and select the run for v1.5.0-alpha.1. Check both jobs and the release summary, which lists the track and versionCode. Then open Play Console → Internal testing to confirm the new bundle."
                    },
                    {
                        "kind": "paragraph",
                        "text": "For a fix, make a new commit on main and create a new tag. Avoid moving or reusing a released tag. In the actual case, the second alpha tag published versionCode 11."
                    },
                    {
                        "kind": "code",
                        "label": "Example follow-up tag after updating main",
                        "code": "git tag -a v1.5.0-alpha.2 -m \"Fix for internal testing\"\ngit push origin v1.5.0-alpha.2"
                    },
                    {
                        "kind": "paragraph",
                        "text": "Google Play can take minutes or occasionally hours to deliver the update. Open the same internal testing opt-in link with an enrolled account. The visible version 1.5.0 does not uniquely identify the build. Check the versionCode to distinguish releases."
                    },
                    {
                        "kind": "paragraph",
                        "text": "For closed or open testing, use beta or rc suffixes after checking tracks, testers, countries and your account requirements. A stable production tag runs tests on a push. An actual production release requires a manual run on the stable tag, explicit confirmation and a distinct production identity. The template uses completed status, a 100% rollout."
                    },
                    {
                        "kind": "code",
                        "label": "Only for an intentional public release",
                        "code": "# Optional: only for an intentional production release.\ngit tag -a v1.5.0 -m \"1.5.0\"\ngit push origin v1.5.0\n# Wait for the tests, then explicitly confirm:\ngh workflow run android-release.yml --ref v1.5.0 -f confirm_production=true"
                    },
                    {
                        "kind": "links",
                        "label": "References",
                        "items": [
                            {
                                "text": "Testing tracks",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9845334"
                            },
                            {
                                "text": "Review and publish updates",
                                "href": "https://support.google.com/googleplay/android-developer/answer/9859654"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "problems",
                "title": "8. Problems we encountered and how we fixed them",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "Some early iterations were incompatible with the tools and devices in use in December 2026. Segnapunti needed several corrections before the workflow became reliable. These are practical lessons from the repository and the actual device investigation."
                    },
                    {
                        "kind": "table",
                        "headers": [
                            "Problem",
                            "Applied correction"
                        ],
                        "rows": [
                            [
                                "Runner SDK setup",
                                "Do not assume sdkmanager and a specific platform are already present. Added android-actions/setup-android with SDK 36 and build tools 35.0.0."
                            ],
                            [
                                "Emulator disk space",
                                "Reduced virtual userdata to 2 GB and freed space from unused libraries on the ephemeral GitHub-hosted runner. Avoid those deletions on personal machines."
                            ],
                            [
                                "Older Android APIs",
                                "Camera code used WindowInsets.CONSUMED on API 24–29. Added an Android version check and compatible inset consumption, with a separate display-cutout check from API 28."
                            ],
                            [
                                "Emulator locale-dependent tests",
                                "Italian string assertions ran on a different locale. The smoke test now sets it-IT temporarily and restores the previous language when done."
                            ],
                            [
                                "Missing translations after Play install",
                                "The offline language selector needs all resources. Disabled AAB language splitting for this app. This choice may increase the download size."
                            ],
                            [
                                "Invalid shell and Edits requests",
                                "Fixed Bash [[ ... ]] expressions, separated signing from the Gradle build, and removed empty JSON bodies on :validate and :commit. Mocked client tests cover the API sequence."
                            ]
                        ]
                    },
                    {
                        "kind": "paragraph",
                        "text": "The most visible issue was missing banners. Legacy Mobile Ads SDK 25.5.0 returned “Unable to obtain a JavascriptEngine” on Android 16 despite an updated WebView and a phone restart. Logcat showed that initialization failed inside Google Play Services. Other developers reported the same symptom in the SDK forum. Legacy 25.6.0 was also available on the guide date. Our controlled comparison covers Legacy 25.5.0 and Next-Gen 1.7.0 on the test handset. Check current release notes before selecting an SDK version."
                    },
                    {
                        "kind": "figure",
                        "image": "diagnostics.webp",
                        "alt": "ADB diagnosis: version 10, Legacy SDK failed, Next-Gen 1.7.0 loaded, version 11 Internal testing",
                        "caption": "A controlled comparison on the same handset using official test ads only."
                    },
                    {
                        "kind": "paragraph",
                        "text": "The decisive test was building two tiny isolated apps on the same handset with official Google test banner units. Legacy reproduced the error. GMA Next-Gen 1.7.0 displayed a banner. Google describes Next-Gen as having fewer dependencies on inter-process communication. We verified the replacement in a full local copy of Segnapunti before committing it to main."
                    },
                    {
                        "kind": "code",
                        "label": "SDK migration verified in the real case",
                        "code": "// app/build.gradle (GMA Next-Gen)\nimplementation 'com.google.android.libraries.ads.mobile.sdk:ads-mobile-sdk:1.7.0'\n// AndroidManifest.xml: keep the AdMob application ID for UMP.\n// Initialize MobileAds on a background thread after checking consent;\n// use BannerAdRequest + AdLoadCallback<BannerAd> to load the banner.\n// Official adaptive test banner: ca-app-pub-3940256099942544/9214589741"
                    },
                    {
                        "kind": "paragraph",
                        "text": "The migration changed initialization to a background thread, updated the banner APIs and dispatched UI callbacks on the main thread. The UMP consent and Billing entitlement checks stayed in the app. The local build and Android Lint passed, and GitHub Actions then passed the emulator smoke tests and uploaded the v1.5.0-alpha.2 release to internal testing."
                    },
                    {
                        "kind": "paragraph",
                        "text": "After upload the phone still reported versionCode 10 and the legacy SDK. VersionName remained 1.5.0. Once the update to versionCode 11 propagated, the banner appeared and a simulated purchase correctly hid it. The lesson is to verify the installed build before blaming a proposed fix."
                    },
                    {
                        "kind": "code",
                        "label": "ADB checks on Linux / WSL (replace the package)",
                        "code": "adb devices -l\nadb shell dumpsys package com.example.app | grep -E 'versionCode=|versionName=|installerPackageName='\nadb logcat -d -s SegnapuntiAds SegnapuntiBilling Ads"
                    },
                    {
                        "kind": "code",
                        "label": "VersionCode filter in PowerShell",
                        "code": "adb shell dumpsys package com.example.app | Select-String 'versionCode=|versionName=|installerPackageName='"
                    },
                    {
                        "kind": "paragraph",
                        "text": "The original logs also contained device identifiers and service details. In public reports, share only the relevant error, Android version, SDK and reproducible test result. Remove device IDs, tokens, emails and account data."
                    },
                    {
                        "kind": "links",
                        "label": "Sources and further reading",
                        "items": [
                            {
                                "text": "AdMob error diagnostics",
                                "href": "https://developers.google.com/admob/android/ad-load-errors"
                            },
                            {
                                "text": "International Google Mobile Ads SDK forum",
                                "href": "https://groups.google.com/g/google-admob-ads-sdk/c/_ToTcxuO6FQ"
                            },
                            {
                                "text": "Benefits of Next-Gen",
                                "href": "https://developers.google.com/admob/android/next-gen/migration/benefits"
                            },
                            {
                                "text": "Next-Gen migration guide",
                                "href": "https://developers.google.com/admob/android/next-gen/migration"
                            }, {"text": "Legacy AdMob release notes", "href": "https://developers.google.com/admob/android/rel-notes"},
                            {
                                "text": "Next-Gen test banner",
                                "href": "https://developers.google.com/admob/android/next-gen/banner"
                            },
                            {
                                "text": "Configure language splitting",
                                "href": "https://developer.android.com/guide/app-bundle/configure-base"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "local",
                "title": "9. Run the checks locally",
                "blocks": [
                    {
                        "kind": "paragraph",
                        "text": "A straightforward way to reproduce the build and lint checks is Gradle with the Android SDK and Java. A GitHub self-hosted Ubuntu runner runs the real GitHub workflow while preserving OIDC on your hardware. As of the guide date, self-hosted execution does not consume your included GitHub-hosted compute quota. Your own infrastructure costs and artifact or cache quotas still apply."
                    },
                    {
                        "kind": "paragraph",
                        "text": "Docker and act can simulate some Actions. act lacks the GitHub OIDC URL, so this workflow's WIF publication cannot be reproduced without changes. The Linux emulator needs access to KVM, while the native Android Emulator on Windows can use WHPX. On Docker Desktop and WSL2, check /dev/kvm in the actual backend, not just on the host."
                    },
                    {
                        "kind": "code",
                        "label": "KVM check (Linux host)",
                        "code": "ls -l /dev/kvm\n# Only after an administrator checks the CPU and module:\n# sudo modprobe kvm-amd  # AMD CPU\n# sudo modprobe kvm-intel  # Intel CPU\n# In an already configured Linux container:\ndocker run --rm --device=/dev/kvm ubuntu:24.04 ls -l /dev/kvm"
                    },
                    {
                        "kind": "paragraph",
                        "text": "On our test PC, the KVM modules existed but the device was missing until the AMD module was temporarily loaded. KVM_CREATE_VM from a Docker container succeeded. Booting an actual emulator is a separate verification step. Do not copy the disposable GitHub runner's cleanup commands onto your own machine."
                    },
                    {
                        "kind": "links",
                        "label": "References",
                        "items": [
                            {
                                "text": "GitHub self-hosted runners",
                                "href": "https://docs.github.com/en/actions/concepts/runners/self-hosted-runners"
                            },
                            {
                                "text": "act limitations",
                                "href": "https://nektosact.com/not_supported.html"
                            },
                            {
                                "text": "Android Emulator acceleration",
                                "href": "https://developer.android.com/studio/run/emulator-acceleration"
                            }
                        ]
                    }
                ]
            }
        ]
    }
};

export const androidGuide: Record<SiteLanguage, GuideCopy> = {
    ...originalGuide,
    PL: pl as GuideCopy,
    DE: de as GuideCopy,
    FR: fr as GuideCopy,
    ES: es as GuideCopy,
    PT: pt as GuideCopy,
    SL: sl as GuideCopy,
};
