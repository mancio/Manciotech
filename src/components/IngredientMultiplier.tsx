import {DECREASE, INCREASE} from "../logic/Names";
import {useT} from "../i18n/useT";

interface IngredientMultiplierProps {
    onReset: () => void;
    multiplier: number;
    setMultiplier: (value: number) => void;
}

function IngredientMultiplier({ multiplier, setMultiplier, onReset }: IngredientMultiplierProps) {

    const tr=useT();
    const increment = 0.5;

    const buttonStyle = { background: "transparent",
        cursor: 'pointer', border: 'none' };

    function changeQuantity(type: string) {
        if (type === INCREASE) setMultiplier(multiplier + increment);
        if (type === DECREASE && multiplier > 0) setMultiplier(Math.max(0, multiplier - increment));
    }

    return (
        <div>
            <h3>{tr("Multiplier")}:
                <button disabled={multiplier <= 0} onClick={() => changeQuantity(DECREASE)} style={buttonStyle}>⬅️</button>
                X{Number(multiplier.toFixed(4))}
                <button onClick={() => changeQuantity(INCREASE)} style={buttonStyle}>➡️</button>
            </h3>
            <button type="button" className="ingredient-reset" onClick={onReset}>{tr("Reset quantities")}</button>
        </div>
    )
}

export default IngredientMultiplier;