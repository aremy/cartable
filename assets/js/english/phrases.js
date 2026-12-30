/** Phrases to say, [English, French], from the easiest series to the hardest */
export const PHRASES = {
    hello: { grade: 1, name: "Bonjour, merci", items: [
        ["Hello!", "Salut !"], ["Goodbye!", "Au revoir !"], ["Good morning!", "Bonjour ! (le matin)"], ["Good night!", "Bonne nuit !"], ["Thank you!", "Merci !"], ["Yes, please.", "Oui, s’il te plaît."],
        ["No, thank you.", "Non, merci."], ["How are you?", "Comment vas-tu ?"], ["I’m fine.", "Je vais bien."], ["I’m sorry.", "Je suis désolé."], ["See you soon!", "À bientôt !"]] },
    me: { grade: 1, name: "C’est moi", items: [
        ["What’s your name?", "Comment t’appelles-tu ?"], ["My name is Tom.", "Je m’appelle Tom."], ["How old are you?", "Quel âge as-tu ?"], ["I’m six.", "J’ai six ans."], ["I’m a boy.", "Je suis un garçon."], ["I’m a girl.", "Je suis une fille."],
        ["I’m happy.", "Je suis content."], ["This is my mum.", "C’est ma maman."], ["I have a cat.", "J’ai un chat."], ["I like red.", "J’aime le rouge."], ["I love you!", "Je t’aime !"]] },
    classroom: { grade: 2, name: "En classe", items: [
        ["Open your book.", "Ouvre ton livre."], ["Close the door.", "Ferme la porte."], ["Sit down.", "Assieds-toi."], ["Stand up.", "Lève-toi."], ["Listen to me.", "Écoute-moi."], ["Look at the board.", "Regarde le tableau."],
        ["Put your hand up.", "Lève la main."], ["Come here.", "Viens ici."], ["Be quiet, please.", "Un peu de silence, s’il te plaît."], ["Can you repeat, please?", "Peux-tu répéter, s’il te plaît ?"], ["I don’t know.", "Je ne sais pas."], ["I don’t understand.", "Je ne comprends pas."]] },
    tastes: { grade: 2, name: "J’aime, je voudrais", items: [
        ["I like apples.", "J’aime les pommes."], ["I don’t like cheese.", "Je n’aime pas le fromage."], ["I love chocolate.", "J’adore le chocolat."], ["Do you like milk?", "Aimes-tu le lait ?"], ["My favourite colour is blue.", "Ma couleur préférée est le bleu."],
        ["What’s your favourite animal?", "Quel est ton animal préféré ?"], ["I’m hungry.", "J’ai faim."], ["I’m thirsty.", "J’ai soif."], ["I want a banana.", "Je veux une banane."], ["Can I have some water, please?", "Puis-je avoir de l’eau, s’il te plaît ?"], ["Here you are.", "Voilà, tiens."]] },
    describe: { grade: 3, name: "Décrire", items: [
        ["I have got blue eyes.", "J’ai les yeux bleus."], ["She has got long hair.", "Elle a les cheveux longs."], ["He is very tall.", "Il est très grand."], ["It’s a big dog.", "C’est un gros chien."], ["Have you got a pet?", "As-tu un animal de compagnie ?"],
        ["I can swim.", "Je sais nager."], ["I can’t ski.", "Je ne sais pas skier."], ["Can you play the piano?", "Sais-tu jouer du piano ?"], ["My house is small.", "Ma maison est petite."], ["There are two birds.", "Il y a deux oiseaux."], ["Who is she?", "Qui est-elle ?"]] },
    today: { grade: 3, name: "Aujourd’hui", items: [
        ["What’s the weather like?", "Quel temps fait-il ?"], ["It’s sunny.", "Il y a du soleil."], ["It’s raining.", "Il pleut."], ["It’s very cold.", "Il fait très froid."], ["It’s windy.", "Il y a du vent."], ["What day is it today?", "Quel jour sommes-nous ?"],
        ["It’s Monday.", "Nous sommes lundi."], ["When is your birthday?", "Quand est ton anniversaire ?"], ["My birthday is in May.", "Mon anniversaire est en mai."], ["Happy birthday!", "Joyeux anniversaire !"], ["See you tomorrow!", "À demain !"]] },
    routine: { grade: 4, name: "Ma journée", items: [
        ["What time is it?", "Quelle heure est-il ?"], ["It’s ten o’clock.", "Il est dix heures."], ["It’s half past three.", "Il est trois heures et demie."], ["I get up at seven.", "Je me lève à sept heures."], ["I go to school by bus.", "Je vais à l’école en bus."],
        ["I have lunch at school.", "Je déjeune à l’école."], ["I play football on Saturdays.", "Je joue au football le samedi."], ["I go to bed at nine.", "Je me couche à neuf heures."], ["Where do you live?", "Où habites-tu ?"], ["I live in France.", "J’habite en France."], ["I live in a small town.", "J’habite dans une petite ville."]] },
    shop: { grade: 4, name: "Au magasin", items: [
        ["Can I help you?", "Puis-je vous aider ?"], ["How much is it?", "Combien ça coûte ?"], ["It’s five pounds.", "Ça coûte cinq livres."], ["What would you like?", "Que voudriez-vous ?"], ["I’d like a sandwich, please.", "Je voudrais un sandwich, s’il vous plaît."],
        ["Here is your change.", "Voici votre monnaie."], ["I’m looking for a coat.", "Je cherche un manteau."], ["It’s too small.", "C’est trop petit."], ["Have you got a bigger one?", "En avez-vous un plus grand ?"], ["That’s very expensive.", "C’est très cher."], ["I’ll take it.", "Je le prends."]] },
    street: { grade: 5, name: "Dans la rue", items: [
        ["Excuse me, I’m lost.", "Excusez-moi, je suis perdu."], ["Where is the station, please?", "Où est la gare, s’il vous plaît ?"], ["Go straight on.", "Allez tout droit."], ["Turn left at the bank.", "Tournez à gauche à la banque."], ["It’s on the right.", "C’est à droite."],
        ["The museum is next to the park.", "Le musée est à côté du parc."], ["The school is behind the church.", "L’école est derrière l’église."], ["Cross the bridge.", "Traversez le pont."], ["Is it far from here?", "Est-ce loin d’ici ?"], ["You can take the bus.", "Vous pouvez prendre le bus."], ["Can you help me, please?", "Pouvez-vous m’aider, s’il vous plaît ?"]] },
    doing: { grade: 5, name: "Que fais-tu ?", items: [
        ["What are you doing?", "Qu’es-tu en train de faire ?"], ["I’m reading a book.", "Je suis en train de lire un livre."], ["She is playing in the garden.", "Elle est en train de jouer dans le jardin."], ["They are watching TV.", "Ils sont en train de regarder la télé."], ["What do you do at the weekend?", "Que fais-tu le week-end ?"],
        ["I often go to the cinema.", "Je vais souvent au cinéma."], ["He never eats fish.", "Il ne mange jamais de poisson."], ["Do you want to play with me?", "Veux-tu jouer avec moi ?"], ["Let’s go to the park!", "Allons au parc !"], ["I think it’s a good idea.", "Je pense que c’est une bonne idée."], ["I was at home yesterday.", "J’étais à la maison hier."]] },
};

export const SIX_PHRASES = {
    past: { grade: 6, name: "Raconter", items: [
        ["What did you do last weekend?", "Qu’as-tu fait le week-end dernier ?"], ["I went to the beach with my family.", "Je suis allé à la plage avec ma famille."], ["We saw a very good film.", "Nous avons vu un très bon film."], ["I didn’t go to school yesterday.", "Je ne suis pas allé à l’école hier."],
        ["Did you have a good holiday?", "As-tu passé de bonnes vacances ?"], ["It was great!", "C’était super !"], ["I was born in France.", "Je suis né en France."], ["Where were you last night?", "Où étais-tu hier soir ?"], ["She lost her keys two days ago.", "Elle a perdu ses clés il y a deux jours."], ["They played tennis all day.", "Ils ont joué au tennis toute la journée."], ["I had a lot of fun.", "Je me suis beaucoup amusé."]] },
    plans: { grade: 6, name: "Projets et règles", items: [
        ["What are you going to do tomorrow?", "Que vas-tu faire demain ?"], ["I’m going to visit London.", "Je vais visiter Londres."], ["He wants to be a doctor.", "Il veut être médecin."], ["You must wear a helmet.", "Tu dois porter un casque."], ["You mustn’t run in the corridor.", "Tu ne dois pas courir dans le couloir."],
        ["We have to go now.", "Nous devons partir maintenant."], ["You should eat more vegetables.", "Tu devrais manger plus de légumes."], ["Would you like to come with us?", "Voudrais-tu venir avec nous ?"], ["I’d love to!", "Avec grand plaisir !"], ["It will be sunny tomorrow.", "Il fera beau demain."], ["I’ll call you tonight.", "Je t’appellerai ce soir."]] },
    opinion: { grade: 6, name: "Donner son avis", items: [
        ["What do you think of this book?", "Que penses-tu de ce livre ?"], ["In my opinion, it’s boring.", "À mon avis, il est ennuyeux."], ["I agree with you.", "Je suis d’accord avec toi."], ["I don’t agree.", "Je ne suis pas d’accord."], ["You’re right.", "Tu as raison."], ["You’re wrong.", "Tu as tort."],
        ["I prefer science to history.", "Je préfère les sciences à l’histoire."], ["She is taller than her brother.", "Elle est plus grande que son frère."], ["It’s the best film of the year.", "C’est le meilleur film de l’année."], ["I’m good at maths.", "Je suis bon en maths."], ["I like it because it’s funny.", "J’aime bien parce que c’est drôle."], ["What does this word mean?", "Que veut dire ce mot ?"]] },
};
