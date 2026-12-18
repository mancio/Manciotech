import {MENU} from "../logic/Names";
import BetterButton from "../components/BetterButton";
import {useSiteNavigate} from "../i18n/SiteLanguage";
import '../App.css';
import {useT} from '../i18n/useT';
import {askToStop, farts, playArmageddonFart, playRandomFart, playSingleFart} from "../logic/Functions";
import Poop from '../pictures/buttons/fart.svg';

function Fart(){

    const navigate = useSiteNavigate();
    const tr=useT();

    return(
        <div>
            <div className='recipe-box'>
                <h1 style={{fontSize:"1.5em"}}>{tr("Fart for fun")}</h1>
                <h3>💩 {tr("Click a button and listen a fart")} 💩</h3>
                <img src={Poop} alt="" width="100" height="100"/>
                <div className="button-grid">
                    <BetterButton click={() => playRandomFart()} text={tr("Random Fart")}/>
                    {farts.map(fart => (
                        <BetterButton
                            click={() => playSingleFart(fart.name)}
                            text={tr(fart.name)}
                            key={fart.name}
                        />
                    ))}

                    <BetterButton click={() => playArmageddonFart()} text={tr("Armageddon")}/>
                    <BetterButton click={() => askToStop()} text={tr("Stop farting")}/>
                </div>

            </div>
            <BetterButton text={tr("Back")} click={() => navigate(MENU)}/>
        </div>
    )
}

export default Fart;