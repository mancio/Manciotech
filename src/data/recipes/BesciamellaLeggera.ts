import type {Recipe} from './types';

export const besciamellaLeggera: Recipe = {
    id: 25,
    key: "besciamellaLeggera",
    pictures: [
        {index: 0, url: "https://www.gzrecipes.com/content/uploads/sites/2/2025/12/3-1-7-6938242b0cb6a4-25355683.jpg"},
    ],
    video: "https://www.youtube.com/watch?v=eC0p97OdyE0",
    i18n: {
        IT: {
            title: "Besciamella classica",
            slug: "besciamellaleggera",
            servings: "Circa 500 ml",
            ingredients: [
                "500 ml di latte intero",
                "50 g di burro",
                "50 g di farina 00",
                "Sale fino q.b.",
                "Noce moscata q.b.",
            ],
            steps: [
                "Scaldare il latte in un pentolino senza portarlo a bollore.",
                "Sciogliere il burro a fuoco dolce in una casseruola. Unire la farina e cuocere per 1–2 minuti, mescolando con una frusta e senza far scurire il composto.",
                "Versare il latte caldo poco alla volta, mescolando con la frusta dopo ogni aggiunta per evitare grumi.",
                "Portare a un leggero bollore e cuocere a fuoco dolce per 5–6 minuti, mescolando, finché la salsa vela il dorso di un cucchiaio.",
                "Aggiustare di sale e profumare con noce moscata grattugiata. Togliere dal fuoco.",
            ],
            notes: "Se non la usi subito, copri la besciamella con pellicola a contatto per evitare che si formi la pellicina.",
        },
        EN: {
            title: "Classic Bechamel Sauce",
            slug: "lightbechamelsauce",
            servings: "About 500 ml",
            ingredients: [
                "500 ml whole milk",
                "50 g butter",
                "50 g plain flour",
                "Fine salt to taste",
                "Nutmeg to taste",
            ],
            steps: [
                "Warm the milk in a small saucepan without letting it boil.",
                "Melt the butter in a saucepan over low heat. Whisk in the flour and cook for 1–2 minutes, whisking without letting the mixture brown.",
                "Gradually whisk in the warm milk, mixing well after each addition to prevent lumps.",
                "Bring to a gentle simmer and cook over low heat for 5–6 minutes, stirring, until the sauce coats the back of a spoon.",
                "Season with salt and freshly grated nutmeg, then take the sauce off the heat.",
            ],
            notes: "If you are not using the sauce right away, press cling film directly onto the surface to prevent a skin from forming.",
        },
        PL: {
            title: "Klasyczny sos beszamelowy",
            slug: "lekkisosbeszamelowy",
            servings: "Około 500 ml",
            ingredients: [
                "500 ml pełnego mleka",
                "50 g masła",
                "50 g mąki pszennej",
                "Sól do smaku",
                "Gałka muszkatołowa do smaku",
            ],
            steps: [
                "Podgrzać mleko w rondelku, nie doprowadzając go do wrzenia.",
                "Rozpuścić masło w rondlu na małym ogniu. Dodać mąkę i podgrzewać przez 1–2 minuty, mieszając trzepaczką i nie dopuszczając do zrumienienia.",
                "Stopniowo wlewać ciepłe mleko, mieszając trzepaczką po każdej porcji, aby nie powstały grudki.",
                "Doprowadzić do lekkiego wrzenia i gotować na małym ogniu przez 5–6 minut, mieszając, aż sos zacznie oblepiać grzbiet łyżki.",
                "Doprawić solą i świeżo startą gałką muszkatołową, a następnie zdjąć z ognia.",
            ],
            notes: "Jeśli sos nie będzie używany od razu, przykryć go folią spożywczą tak, aby dotykała powierzchni. Zapobiegnie to powstaniu kożucha.",
        },
    },
};
