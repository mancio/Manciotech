import {additionalLocales} from "./locales";
// Empty while the screenshots with the redrawn cards are prepared: the gallery is hidden.
// Names are files in public/segnapunti; captions follow the same order in "screenshots".
export const segnapuntiScreenshots: readonly string[] = [];

const original = {
    IT: {
        title: "Prova Segnapunti in anteprima",
        intro: "Ciao, sono Andrea Mancini, sviluppatore di MancioTech. Sto cercando appassionati di giochi di carte e persone curiose che vogliano aiutarmi a migliorare Segnapunti, la mia app gratuita per Android.",
        features: ["Calcola i punti di Briscola e Scopa, compresa la primiera.", "Scansiona le carte con la fotocamera anche offline.", "Tieni il punteggio dei giocatori con il tabellone integrato.", "Scegli tra 86 lingue disponibili nell’app."],
        invitation: "La partecipazione è gratuita e volontaria. Prova l’app durante le tue partite e raccontami come ti trovi. Ti contatterò all’indirizzo indicato per inviarti le istruzioni e il link per partecipare al test pubblico su Google Play.",
        testNotice: "Questa pagina è il test pubblico di Segnapunti. Gli indirizzi email raccolti servono solo per darti accesso al test: non li cedo a terzi e non li uso per scopi commerciali.",
        formTitle: "Diventa tester",
        formLabel: "Il tuo indirizzo email Google e, se vuoi, un messaggio",
        placeholder: "nome@gmail.com\nMi piacerebbe provare Segnapunti…",
        privacy: "Inviando la candidatura, autorizzi il contatto per il test. Il messaggio viene trasmesso tramite FormSubmit.",
        privacyLink: "Informativa sulla privacy",
        submit: "Invia candidatura",
        sending: "Invio in corso…",
        invalid: "Inserisci un indirizzo email valido nel messaggio.",
        success: "Candidatura inviata! Ti contatterò per il test. Grazie per la disponibilità.",
        error: "Non è stato possibile confermare l’invio della candidatura. Puoi contattarmi direttamente per email.",
        directEmail: "Se il form non funziona, scrivimi a",
        galleryTitle: "Segnapunti in azione",
        screenshots: ["Calcolatore della Scopa e della primiera", "Calcolatore dei punti della Briscola", "Istruzioni per la scansione delle carte", "Tabellone dei giocatori"],
        back: "Scopri gli altri miei progetti",
    },
    EN: {
        title: "Try Segnapunti early",
        intro: "Hi, I’m Andrea Mancini, the developer behind MancioTech. I’m looking for card game enthusiasts and curious people to help me improve Segnapunti, my free Android app.",
        features: ["Calculate Briscola and Scopa scores, including primiera.", "Scan cards with your camera, even offline.", "Track players’ scores with the built-in scoreboard.", "Choose from 86 available app languages."],
        invitation: "Participation is free and voluntary. Try the app during your games and tell me how it works for you. I’ll contact you at the address you provide with instructions and the link to join the public test on Google Play.",
        testNotice: "This page is the public test of Segnapunti. The email addresses collected are used only to give you access to the test: I don’t share them with third parties or use them for commercial purposes.",
        formTitle: "Become a tester",
        formLabel: "Your Google account email address and an optional message",
        placeholder: "name@gmail.com\nI’d like to try Segnapunti…",
        privacy: "By applying, you agree to be contacted about the test. Your message is transmitted through FormSubmit.",
        privacyLink: "Privacy policy",
        submit: "Send application",
        sending: "Sending…",
        invalid: "Please include a valid email address in your message.",
        success: "Application sent! I’ll contact you about the test. Thank you for volunteering.",
        error: "We could not confirm that your application was sent. You can contact me directly by email.",
        directEmail: "If the form isn't working, email me at",
        galleryTitle: "Segnapunti in action",
        screenshots: ["Scopa and primiera calculator", "Briscola score calculator", "Card scanning instructions", "Player scoreboard"],
        back: "Discover my other projects",
    },
    PL: {
        title: "Wypróbuj Segnapunti przed premierą",
        intro: "Cześć, jestem Andrea Mancini, twórca MancioTech. Szukam miłośników gier karcianych i osób, które pomogą mi ulepszyć Segnapunti, moją bezpłatną aplikację na Androida.",
        features: ["Obliczaj punkty w grach Briscola i Scopa, w tym primiera.", "Skanuj karty aparatem, również offline.", "Zapisuj wyniki graczy na wbudowanej tablicy.", "Wybieraj spośród 86 dostępnych języków aplikacji."],
        invitation: "Udział jest bezpłatny i dobrowolny. Wypróbuj aplikację podczas gry i podziel się opinią. Skontaktuję się z Tobą pod podanym adresem i prześlę instrukcje oraz link do udziału w publicznym teście w Google Play.",
        testNotice: "Ta strona to publiczny test aplikacji Segnapunti. Zebrane adresy e-mail służą wyłącznie do udzielenia Ci dostępu do testów: nie przekazuję ich osobom trzecim ani nie wykorzystuję w celach komercyjnych.",
        formTitle: "Zostań testerem",
        formLabel: "Adres e-mail konta Google i opcjonalna wiadomość",
        placeholder: "nazwa@gmail.com\nChcę wypróbować Segnapunti…",
        privacy: "Wysyłając zgłoszenie, wyrażasz zgodę na kontakt w sprawie testów. Wiadomość jest przekazywana przez FormSubmit.",
        privacyLink: "Polityka prywatności",
        submit: "Wyślij zgłoszenie",
        sending: "Wysyłanie…",
        invalid: "Podaj prawidłowy adres e-mail w wiadomości.",
        success: "Zgłoszenie wysłane! Skontaktuję się z Tobą w sprawie testów. Dziękuję za chęć udziału.",
        error: "Nie udało się potwierdzić wysłania zgłoszenia. Możesz skontaktować się ze mną bezpośrednio e-mailem.",
        directEmail: "Jeśli formularz nie działa, napisz do mnie na adres",
        galleryTitle: "Segnapunti w akcji",
        screenshots: ["Kalkulator Scopa i primiera", "Kalkulator punktów Briscola", "Instrukcje skanowania kart", "Tablica wyników graczy"],
        back: "Odkryj moje pozostałe projekty",
    },
} as const;

type Copy = typeof original.EN;
type Widen<T> = T extends string ? string : T extends readonly unknown[] ? { -readonly [K in keyof T]: Widen<T[K]> } : T extends object ? { [K in keyof T]: Widen<T[K]> } : T;
export const segnapuntiInviteTranslations = {...original, ...Object.fromEntries(Object.entries(additionalLocales).map(([code, locale]) => [code,locale.invite]))} as Record<import("./locales").SiteLanguage,Widen<Copy>>;
