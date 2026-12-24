import {useState} from "react";
import type {FormEvent} from "react";
import {Link} from "react-router-dom";
import {useSiteLanguage, useSitePath} from "../i18n/SiteLanguage";
import {segnapuntiInviteTranslations, segnapuntiScreenshots} from "../i18n/segnapuntiInviteTranslations";
import {SEGNAPUNTI_TEST_PATHS} from "../logic/Names";
import {CONTACT_EMAIL, sendContactMessage} from "../logic/contact";
import "./SegnapuntiInvite.css";

export default function SegnapuntiInvite() {
    const {language, setLanguage} = useSiteLanguage();
    const t = segnapuntiInviteTranslations[language];
    const sitePath=useSitePath();
    const [message, setMessage] = useState("");
    const [honeypot, setHoneypot] = useState("");
    const [status, setStatus] = useState<"idle" | "invalid" | "sending" | "success" | "error">("idle");

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (status === "sending" || honeypot) return;
        const email = message.match(/[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/i)?.[0];
        if (!email) {
            setStatus("invalid");
            return;
        }
        setStatus("sending");
        try {
            await sendContactMessage({
                message: message.trim(),
                email,
                _replyto: email,
                _subject: "Segnapunti · candidatura tester",
                _template: "table",
                _url: "https://manciotech.net" + SEGNAPUNTI_TEST_PATHS[language],
                _honey: honeypot,
            });
            setMessage("");
            setStatus("success");
        } catch {
            setStatus("error");
        }
    }

    return (
        <main className="segnapunti-invite" lang={language.toLowerCase()}>
            <div className="segnapunti-invite-hero">
                <section className="segnapunti-invite-intro">
                    <img className="segnapunti-invite-icon" src="/segnapunti.svg" alt="" width="76" height="76"/>
                    <h1>{t.title}</h1>
                    <p>{t.intro}</p>
                    <ul>{t.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
                    <p>{t.invitation}</p>
                    <p className="segnapunti-invite-notice" role="note">{t.testNotice}</p>
                </section>
                <section className="segnapunti-invite-contact" aria-labelledby="segnapunti-form-title">
                    <h2 id="segnapunti-form-title">{t.formTitle}</h2>
                    <form onSubmit={submit} noValidate>
                        <label htmlFor="segnapunti-message">{t.formLabel}</label>
                        <textarea id="segnapunti-message" name="message" rows={6} required maxLength={2000}
                            value={message} placeholder={t.placeholder} disabled={status === "sending"}
                            onChange={event => { setMessage(event.target.value); setStatus("idle"); }}/>
                        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" hidden
                            value={honeypot} onChange={event => setHoneypot(event.target.value)}/>
                        <p className="segnapunti-invite-privacy">{t.privacy} <Link to={sitePath("/cookies")} onClick={() => setLanguage(language)}>{t.privacyLink}</Link>.</p>
                        <button className="segnapunti-invite-submit" type="submit" disabled={status === "sending"}>
                            {status === "sending" ? t.sending : t.submit}
                        </button>
                        {status === "success" && <p className="segnapunti-invite-success" role="status">{t.success}</p>}
                        {(status === "invalid" || status === "error") &&
                            <p className="segnapunti-invite-error" role="alert">{status === "invalid" ? t.invalid : t.error}
                            </p>}
                        <p className="segnapunti-invite-direct-email">{t.directEmail} <a href={"mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("Segnapunti · candidatura tester") + "&body=" + encodeURIComponent(message.trim())}>{CONTACT_EMAIL}</a>.</p>
                    </form>
                </section>
            </div>
            {segnapuntiScreenshots.length > 0 && <section className="segnapunti-invite-gallery">
                <h2>{t.galleryTitle}</h2>
                <div className="segnapunti-invite-shots">
                    {segnapuntiScreenshots.map((shot, index) => <figure key={shot}>
                        <img src={"/segnapunti/" + shot + ".jpg"} alt={t.screenshots[index]} width="720" height="1280" loading="lazy"/>
                        <figcaption>{t.screenshots[index]}</figcaption>
                    </figure>)}
                </div>
            </section>}
            <Link className="segnapunti-invite-return" to={sitePath("/")} onClick={() => setLanguage(language)}>{t.back} <span aria-hidden="true">→</span></Link>
        </main>
    );
}
