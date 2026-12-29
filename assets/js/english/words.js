/**
 * The words to learn, from the easiest series to the hardest. `grade`: CP = 1 to CM2 = 5, 6e = 6.
 * A word is [English, French, drawing]. The drawing is assets/pictures/<name>.svg, or a number to write in digits.
 * British English. Every word needs its recording: see scripts/voice.py.
 */
export const WORDS = {
    colours: { grade: 1, name: "Couleurs", items: [
        ["red", "rouge", "colour-red"], ["blue", "bleu", "colour-blue"], ["green", "vert", "colour-green"], ["yellow", "jaune", "colour-yellow"],
        ["orange", "orange", "colour-orange"], ["black", "noir", "colour-black"], ["white", "blanc", "colour-white"], ["pink", "rose", "colour-pink"],
        ["purple", "violet", "colour-purple"], ["brown", "marron", "colour-brown"], ["grey", "gris", "colour-grey"]] },
    numbers: { grade: 1, name: "De 1 à 10", items: [
        ["one", "un", "1"], ["two", "deux", "2"], ["three", "trois", "3"], ["four", "quatre", "4"], ["five", "cinq", "5"],
        ["six", "six", "6"], ["seven", "sept", "7"], ["eight", "huit", "8"], ["nine", "neuf", "9"], ["ten", "dix", "10"]] },
    animals: { grade: 1, name: "Animaux", items: [
        ["cat", "chat", "cat"], ["dog", "chien", "dog"], ["rabbit", "lapin", "rabbit"], ["bird", "oiseau", "bird"], ["fish", "poisson", "fish"], ["horse", "cheval", "horse"],
        ["cow", "vache", "cow"], ["mouse", "souris", "mouse"], ["duck", "canard", "duck"], ["frog", "grenouille", "frog"], ["pig", "cochon", "pig"], ["sheep", "mouton", "sheep"]] },
    family: { grade: 1, name: "La famille", items: [
        ["mum", "maman", "woman"], ["dad", "papa", "man"], ["brother", "frère"], ["sister", "sœur"], ["baby", "bébé", "baby"], ["grandmother", "grand-mère", "old-woman"],
        ["grandfather", "grand-père", "old-man"], ["boy", "garçon", "boy"], ["girl", "fille", "girl"], ["friend", "ami", "friends"]] },
    body: { grade: 2, name: "Le corps", items: [
        ["head", "tête"], ["eye", "œil", "eye"], ["nose", "nez", "nose"], ["mouth", "bouche", "mouth"], ["ear", "oreille", "ear"], ["hand", "main", "hand"],
        ["arm", "bras", "arm"], ["leg", "jambe", "leg"], ["foot", "pied", "foot"], ["hair", "cheveux"], ["tooth", "dent", "tooth"], ["finger", "doigt", "finger"]] },
    food: { grade: 2, name: "À table", items: [
        ["apple", "pomme", "apple"], ["banana", "banane", "banana"], ["strawberry", "fraise", "strawberry"], ["bread", "pain", "bread"], ["cheese", "fromage", "cheese"], ["egg", "œuf", "egg"],
        ["milk", "lait", "milk"], ["water", "eau", "water"], ["cake", "gâteau", "cake"], ["chocolate", "chocolat", "chocolate"], ["ice cream", "glace", "ice-cream"], ["chicken", "poulet", "chicken"], ["rice", "riz", "rice"]] },
    teens: { grade: 2, name: "De 11 à 20", items: [
        ["eleven", "onze", "11"], ["twelve", "douze", "12"], ["thirteen", "treize", "13"], ["fourteen", "quatorze", "14"], ["fifteen", "quinze", "15"],
        ["sixteen", "seize", "16"], ["seventeen", "dix-sept", "17"], ["eighteen", "dix-huit", "18"], ["nineteen", "dix-neuf", "19"], ["twenty", "vingt", "20"]] },
    toys: { grade: 2, name: "Jouets et loisirs", items: [
        ["ball", "ballon", "ball"], ["doll", "poupée", "doll"], ["kite", "cerf-volant", "kite"], ["car", "voiture", "car"], ["bike", "vélo", "bike"], ["train", "train", "train"],
        ["teddy bear", "ours en peluche", "teddy-bear"], ["game", "jeu", "game"], ["robot", "robot", "robot"], ["book", "livre", "book"], ["puzzle", "puzzle", "puzzle"], ["drum", "tambour", "drum"]] },
    clothes: { grade: 3, name: "Vêtements", items: [
        ["shirt", "chemise"], ["trousers", "pantalon", "trousers"], ["dress", "robe", "dress"], ["skirt", "jupe"], ["shoe", "chaussure", "shoe"], ["sock", "chaussette", "sock"],
        ["hat", "chapeau", "hat"], ["coat", "manteau", "coat"], ["scarf", "écharpe", "scarf"], ["gloves", "gants", "gloves"], ["glasses", "lunettes", "glasses"], ["jumper", "pull"]] },
    school: { grade: 3, name: "À l’école", items: [
        ["pen", "stylo", "pen"], ["pencil", "crayon", "pencil"], ["ruler", "règle", "ruler"], ["rubber", "gomme"], ["scissors", "ciseaux", "scissors"], ["school bag", "cartable", "backpack"],
        ["teacher", "professeur", "teacher"], ["chair", "chaise", "chair"], ["desk", "bureau"], ["computer", "ordinateur", "computer"], ["school", "école", "school"], ["paper", "papier", "paper"]] },
    week: { grade: 3, name: "La semaine", items: [
        ["Monday", "lundi"], ["Tuesday", "mardi"], ["Wednesday", "mercredi"], ["Thursday", "jeudi"], ["Friday", "vendredi"], ["Saturday", "samedi"], ["Sunday", "dimanche"],
        ["yesterday", "hier"], ["today", "aujourd’hui"], ["tomorrow", "demain"]] },
    weather: { grade: 3, name: "Le temps qu’il fait", items: [
        ["sun", "soleil", "sun"], ["rain", "pluie", "rain"], ["wind", "vent", "wind"], ["snow", "neige", "snow"], ["cloud", "nuage", "cloud"], ["storm", "orage", "storm"],
        ["fog", "brouillard", "fog"], ["rainbow", "arc-en-ciel", "rainbow"], ["umbrella", "parapluie", "umbrella"], ["hot", "chaud", "hot"], ["cold", "froid", "cold"]] },
    year: { grade: 4, name: "Mois et saisons", items: [
        ["January", "janvier"], ["February", "février"], ["March", "mars"], ["April", "avril"], ["May", "mai"], ["June", "juin"], ["July", "juillet"], ["August", "août"],
        ["September", "septembre"], ["October", "octobre"], ["November", "novembre"], ["December", "décembre"],
        ["spring", "printemps"], ["summer", "été"], ["autumn", "automne"], ["winter", "hiver"]] },
    tens: { grade: 4, name: "De 21 à 1 000", items: [
        ["twenty-one", "vingt et un", "21"], ["thirty", "trente", "30"], ["forty", "quarante", "40"], ["fifty", "cinquante", "50"], ["sixty", "soixante", "60"], ["seventy", "soixante-dix", "70"],
        ["eighty", "quatre-vingts", "80"], ["ninety", "quatre-vingt-dix", "90"], ["a hundred", "cent", "100"], ["a thousand", "mille", "1000"]] },
    house: { grade: 4, name: "La maison", items: [
        ["house", "maison", "house"], ["kitchen", "cuisine"], ["bedroom", "chambre"], ["bathroom", "salle de bains"], ["living room", "salon"], ["garden", "jardin"],
        ["door", "porte", "door"], ["window", "fenêtre", "window"], ["bed", "lit", "bed"], ["sofa", "canapé", "sofa"], ["stairs", "escalier"], ["key", "clé", "key"]] },
    wild: { grade: 4, name: "Animaux sauvages", items: [
        ["lion", "lion", "lion"], ["tiger", "tigre", "tiger"], ["elephant", "éléphant", "elephant"], ["monkey", "singe", "monkey"], ["bear", "ours", "bear"], ["snake", "serpent", "snake"],
        ["wolf", "loup", "wolf"], ["fox", "renard", "fox"], ["butterfly", "papillon", "butterfly"], ["spider", "araignée", "spider"], ["bee", "abeille", "bee"], ["turtle", "tortue", "turtle"], ["owl", "hibou", "owl"]] },
    hobbies: { grade: 4, name: "Activités", items: [
        ["football", "football", "ball"], ["swimming", "natation", "swimming"], ["dancing", "danse", "dancing"], ["cycling", "cyclisme", "cycling"], ["skiing", "ski", "skiing"], ["climbing", "escalade", "climbing"],
        ["reading", "lecture", "book"], ["drawing", "dessin"], ["music", "musique", "music"], ["horse riding", "équitation", "horse-riding"], ["fishing", "pêche", "fishing"], ["running", "course à pied", "running"]] },
    verbs: { grade: 5, name: "Verbes", items: [
        ["eat", "manger"], ["drink", "boire"], ["sleep", "dormir"], ["run", "courir"], ["jump", "sauter"], ["read", "lire"], ["write", "écrire"], ["play", "jouer"],
        ["sing", "chanter"], ["listen", "écouter"], ["speak", "parler"], ["walk", "marcher"], ["open", "ouvrir"], ["close", "fermer"]] },
    town: { grade: 5, name: "En ville", items: [
        ["shop", "magasin", "shop"], ["hospital", "hôpital", "hospital"], ["station", "gare", "station"], ["park", "parc", "park"], ["library", "bibliothèque"], ["museum", "musée", "museum"],
        ["bank", "banque", "bank"], ["church", "église", "church"], ["street", "rue"], ["bridge", "pont", "bridge"], ["bakery", "boulangerie"], ["castle", "château", "castle"]] },
    transport: { grade: 5, name: "Transports", items: [
        ["plane", "avion", "plane"], ["boat", "bateau", "boat"], ["bus", "bus", "bus"], ["lorry", "camion", "lorry"], ["helicopter", "hélicoptère", "helicopter"], ["motorbike", "moto", "motorbike"],
        ["tractor", "tracteur", "tractor"], ["rocket", "fusée", "rocket"], ["underground", "métro", "underground"], ["taxi", "taxi", "taxi"], ["scooter", "trottinette", "scooter"]] },
    feelings: { grade: 5, name: "Comment je me sens", items: [
        ["happy", "content", "happy"], ["sad", "triste", "sad"], ["angry", "en colère", "angry"], ["tired", "fatigué", "tired"], ["scared", "effrayé", "scared"], ["surprised", "surpris", "surprised"],
        ["ill", "malade", "ill"], ["bored", "qui s’ennuie"], ["hungry", "qui a faim"], ["thirsty", "qui a soif"], ["proud", "fier"]] },
    opposites: { grade: 5, name: "Contraires", items: [
        ["big", "grand"], ["small", "petit"], ["long", "long"], ["short", "court"], ["fast", "rapide"], ["slow", "lent"], ["old", "vieux"], ["young", "jeune"],
        ["easy", "facile"], ["difficult", "difficile"], ["clean", "propre"], ["dirty", "sale"], ["full", "plein"], ["empty", "vide"]] },
};

/** For the 6e. The wrong answers of a series are picked in the same series */
export const SIX_WORDS = {
    routine: { grade: 6, name: "Ma journée", items: [
        ["wake up", "se réveiller"], ["get up", "se lever"], ["have a shower", "prendre une douche"], ["get dressed", "s’habiller"], ["have breakfast", "prendre le petit déjeuner"], ["brush my teeth", "me brosser les dents"],
        ["go to school", "aller à l’école"], ["have lunch", "déjeuner"], ["go home", "rentrer à la maison"], ["do my homework", "faire mes devoirs"], ["have dinner", "dîner"], ["go to bed", "aller se coucher"]] },
    subjects: { grade: 6, name: "Au collège", items: [
        ["history", "histoire"], ["geography", "géographie"], ["science", "sciences"], ["maths", "mathématiques"], ["PE", "éducation physique"], ["art", "arts plastiques"], ["French", "français"], ["English", "anglais"],
        ["break", "récréation"], ["timetable", "emploi du temps"], ["homework", "devoirs"], ["canteen", "cantine"], ["pupil", "élève"], ["classroom", "salle de classe"]] },
    frequency: { grade: 6, name: "Quand ?", items: [
        ["always", "toujours"], ["usually", "d’habitude"], ["often", "souvent"], ["sometimes", "parfois"], ["never", "jamais"], ["every day", "tous les jours"], ["now", "maintenant"],
        ["before", "avant"], ["after", "après"], ["then", "ensuite"], ["early", "tôt"], ["late", "tard"], ["last week", "la semaine dernière"], ["next year", "l’année prochaine"]] },
    jobs: { grade: 6, name: "Métiers", items: [
        ["doctor", "médecin", "doctor"], ["farmer", "agriculteur", "farmer"], ["firefighter", "pompier", "firefighter"], ["police officer", "policier", "police-officer"], ["cook", "cuisinier", "cook"], ["singer", "chanteur", "singer"],
        ["mechanic", "mécanicien", "mechanic"], ["pilot", "pilote", "pilot"], ["scientist", "scientifique", "scientist"], ["judge", "juge", "judge"], ["nurse", "infirmier"], ["baker", "boulanger"], ["engineer", "ingénieur"], ["lawyer", "avocat"]] },
    character: { grade: 6, name: "Caractère", items: [
        ["kind", "gentil"], ["funny", "drôle"], ["clever", "intelligent"], ["lazy", "paresseux"], ["brave", "courageux"], ["shy", "timide"], ["friendly", "sympathique"],
        ["quiet", "calme"], ["polite", "poli"], ["selfish", "égoïste"], ["helpful", "serviable"], ["hard-working", "travailleur"]] },
    directions: { grade: 6, name: "Se repérer", items: [
        ["turn left", "tourner à gauche"], ["turn right", "tourner à droite"], ["go straight on", "aller tout droit"], ["next to", "à côté de"], ["opposite", "en face de"], ["between", "entre"],
        ["behind", "derrière"], ["in front of", "devant"], ["near", "près de"], ["far from", "loin de"], ["crossroads", "carrefour"], ["map", "plan"]] },
    countries: { grade: 6, name: "Pays", items: [
        ["England", "Angleterre"], ["Scotland", "Écosse"], ["Wales", "pays de Galles"], ["Ireland", "Irlande"], ["the United States", "États-Unis"], ["Canada", "Canada"], ["Australia", "Australie"], ["India", "Inde"],
        ["Spain", "Espagne"], ["Germany", "Allemagne"], ["Italy", "Italie"], ["Greece", "Grèce"], ["Japan", "Japon"]] },
    nature: { grade: 6, name: "Nature", items: [
        ["tree", "arbre", "tree"], ["flower", "fleur", "flower"], ["mountain", "montagne", "mountain"], ["beach", "plage", "beach"], ["island", "île", "island"], ["forest", "forêt"], ["river", "rivière"],
        ["sea", "mer", "sea"], ["lake", "lac"], ["field", "champ"], ["leaf", "feuille", "leaf"], ["moon", "lune", "moon"], ["volcano", "volcan", "volcano"], ["earth", "Terre", "earth"]] },
    traps: { grade: 6, name: "Faux amis", items: [
        ["bookshop", "librairie"], ["library", "bibliothèque"], ["chips", "frites"], ["crisps", "chips"], ["cave", "grotte"], ["cellar", "cave"], ["coin", "pièce de monnaie"], ["corner", "coin"],
        ["journey", "trajet"], ["actually", "en fait"], ["currently", "actuellement"], ["rest", "se reposer"], ["stay", "rester"], ["money", "argent"]] },
};

/** Heard one for the other: [English, French, what it could be taken for] */
export const PAIRS = [
    ["ship", "navire", "sheep|chip"], ["sheep", "mouton", "ship|cheap"], ["three", "trois", "tree|free"], ["tree", "arbre", "three|true"], ["bed", "lit", "bad|bird"], ["bad", "mauvais", "bed|bat"],
    ["mouse", "souris", "mouth|moose"], ["mouth", "bouche", "mouse|moth"], ["hair", "cheveux", "air|her"], ["eat", "manger", "heat|it"], ["think", "penser", "sink|thing"], ["coat", "manteau", "goat|cat"],
    ["thirteen", "treize", "thirty|fourteen"], ["thirty", "trente", "thirteen|forty"], ["fifteen", "quinze", "fifty|sixteen"], ["fifty", "cinquante", "fifteen|sixty"],
];

/** To write, by length and difficulty. All of them are in WORDS, which gives their meaning */
export const TO_WRITE = {
    three: { grade: 1, name: "3 lettres", items: ["cat", "dog", "red", "pig", "cow", "six", "ten", "one", "two", "mum", "dad", "boy"] },
    four: { grade: 2, name: "4 lettres", items: ["blue", "fish", "bird", "frog", "duck", "milk", "cake", "hand", "nose", "foot", "book", "ball", "five", "nine"] },
    five: { grade: 3, name: "5 lettres", items: ["green", "black", "brown", "apple", "bread", "horse", "mouse", "sheep", "seven", "eight", "three", "chair", "train", "water"] },
    double: { grade: 4, name: "Lettres doubles", items: ["yellow", "rabbit", "cheese", "school", "scissors", "football", "summer", "butterfly", "puzzle", "glasses", "swimming", "running"] },
    longer: { grade: 4, name: "Mots plus longs", items: ["orange", "purple", "window", "garden", "monkey", "pencil", "winter", "banana", "sister", "brother", "kitchen", "spider"] },
    calendar: { grade: 5, name: "Jours et mois", items: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "January", "February", "April", "August", "October"] },
    tricky: { grade: 5, name: "Mots difficiles", items: ["strawberry", "chocolate", "elephant", "umbrella", "trousers", "teacher", "library", "bridge", "yesterday", "tomorrow", "eighteen", "difficult"] },
};
