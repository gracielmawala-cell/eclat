'use strict';
(() => {
 const bank={
 christmas:[
  ['Une pensée pour toi sous les lumières de Noël.','Joyeux Noël ! Que la paix entre chez toi et y reste.','De loin ou de près, tu es dans mes pensées ce Noël.','Un Noël tout doux pour toi et les tiens.'],
  ['Si je pouvais glisser une chose sous ton sapin, ce serait une journée entière avec tous ceux qui te manquent.','Quand je pense à mes plus beaux Noëls, je revois les gens autour de la table. Tu fais partie de ces souvenirs qui me réchauffent.','Même si les fêtes sont différentes cette année, j’espère que tu trouveras un moment de calme et une bonne raison de sourire.','J’aimerais être là pour te souhaiter joyeux Noël de vive voix. En attendant, cette petite carte fait le voyage à ma place.'],
  ['J’ai vérifié la liste du père Noël. Pour les cadeaux, ça passe de justesse !','Le vrai miracle de Noël, ce serait qu’on arrive à prendre une photo de famille où tout le monde regarde au bon endroit.','Mon cadeau arrive en musique. Bonne nouvelle, tu n’auras même pas à ramasser le papier !','Joyeux Noël ! Je te réserve la plus belle part du gâteau. Tu as environ cinq minutes.'],
  ['Mon amour, même sans guirlandes, il suffit que tu sois là pour que la maison s’illumine.','Mon moment préféré de Noël, c’est quand tout redevient calme et qu’il reste juste nous deux.','Ce soir, je fais un vœu tout simple. Que nous ayons encore beaucoup de Noëls à inventer ensemble.','J’ai pensé à mille façons de te faire plaisir. Je commence par ces mots que j’aime te dire chaque jour. Je t’aime.'],
  ['Que la naissance de Jésus renouvelle ton espérance et apporte la paix dans ta maison.','En cette nuit de Noël, je remercie Dieu de t’avoir placé sur mon chemin.','Que la lumière de Bethléem accompagne tes pas et ceux de ta famille. Joyeux Noël !','Je prie pour que ce Noël apporte du réconfort à ton cœur et une joie durable à ton foyer.']
 ],
 newyear:[
  ['Bonne année ! Que de belles surprises trouvent ton adresse.','Douze mois pour oser ce qui te tient à cœur.','À ta santé, à tes projets et à nos prochaines retrouvailles !','Une nouvelle année, et toujours autant de raisons de croire en toi.'],
  ['Quand minuit sonnera, je penserai à tout ce que tu as traversé pour arriver jusque-là. Je te souhaite une année plus douce.','J’espère que cette année tu auras du temps pour les choses que tu remets toujours à plus tard et qui te rendent si heureux.','Je te souhaite des matins où tu as hâte de te lever et des soirs où tu peux enfin souffler.','Parmi les choses que je veux garder de l’année passée, il y a nos conversations. J’espère qu’on en aura encore beaucoup.'],
  ['Ma bonne résolution, c’est de répondre plus vite à tes messages. Je commence par te souhaiter bonne année à temps !','Cette année, on réalise nos rêves. Pour le réveil à cinq heures, on en reparle en février.','Je te souhaite autant de bonnes nouvelles que de messages dans le groupe de famille à minuit.','Que ta batterie tienne toute la journée, que ton Wi-Fi soit rapide et que tes projets avancent encore plus vite !'],
  ['À minuit, mon premier souhait sera de passer encore une année à tes côtés.','Mon amour, je veux remplir ce nouveau calendrier de rendez-vous avec toi, même les jours ordinaires.','Le chiffre sur le calendrier change. Mon endroit préféré reste près de toi. Bonne année, mon amour.','J’ai hâte de découvrir les endroits où cette année nous emmènera et les souvenirs qu’on en rapportera à deux.'],
  ['Que Dieu guide tes décisions et te donne la paix à chaque étape de cette année.','Je prie pour que cette année t’apporte la santé, la sagesse et la force de poursuivre tes rêves.','En ce premier jour de l’an, je confie au Seigneur tes projets et ceux de ta famille.','Que la grâce de Dieu t’accompagne de janvier à décembre, dans les grands jours comme dans les petits.']
 ],
 birthday:[
  ['Joyeux anniversaire ! Aujourd’hui, on te célèbre.','Une bougie de plus, mille possibilités devant toi.','Quelle chance de te connaître ! Très bel anniversaire.','À toi et à cette belle année qui commence aujourd’hui !'],
  ['Le jour de ton anniversaire me donne une bonne excuse pour te dire à quel point ta présence compte dans ma vie.','Je te souhaite de recevoir aujourd’hui un peu de toute la gentillesse que tu offres autour de toi.','Quand je repense à nos meilleurs souvenirs, je me dis qu’on devrait vite en créer d’autres. Joyeux anniversaire !','Prends le temps de regarder tout le chemin parcouru. Tu peux être fier de toi et profiter pleinement de ta journée.'],
  ['Le nombre de bougies reste confidentiel. Le gâteau, lui, se partage !','Tu as officiellement le droit de choisir la musique et de prendre la plus grosse part. Profites-en, ça dure un jour !','J’ai voulu mettre toutes les bougies sur cette carte, mais mon téléphone a commencé à chauffer.','Aujourd’hui, on oublie les calculs. On compte seulement les cadeaux et les parts de gâteau !'],
  ['Joyeux anniversaire à la personne dont le sourire change toute ma journée. Je t’aime.','Mon amour, si je pouvais revivre un seul instant, je choisirais celui où nos chemins se sont croisés.','Aujourd’hui, je fête le jour où le monde a accueilli la personne qui allait tant compter pour moi.','Je veux être là pour te voir souffler tes bougies et pour t’aider à réaliser les vœux que tu gardes secrets.'],
  ['Je rends grâce à Dieu pour ta vie. Qu’il veille sur toi tout au long de cette nouvelle année.','Que le Seigneur bénisse tes projets et t’entoure de personnes sincères. Joyeux anniversaire !','En ce jour particulier, je prie pour ta santé et pour la paix de ton cœur.','Que Dieu te donne la force de grandir dans la foi et la joie de voir tes efforts porter du fruit.']
 ],
 thanks:[
  ['Ton geste a fait toute la différence. Merci !','Merci d’avoir trouvé le temps pour moi.','Tu as su être là au bon moment. Merci du fond du cœur.','Un grand merci pour ce petit geste qui compte tant.'],
  ['Tu as pris le temps de m’écouter sans chercher à tout résoudre. C’était exactement ce dont j’avais besoin.','Tu ne mesures peut-être pas ce que ton aide a changé pour moi. Je voulais que tu saches que je ne l’oublierai pas.','Il y a des jours où une seule personne suffit pour retrouver du courage. Ce jour-là, c’était toi. Merci.','Ce qui me touche le plus, c’est que tu as remarqué que j’avais besoin d’aide avant même que je trouve les mots pour la demander.'],
  ['Je te dois un grand merci et probablement aussi un bon repas. Tu choisis le menu !','J’ai cherché un trophée pour la personne la plus serviable. En attendant la livraison, voici ta carte officielle.','Si la gentillesse se payait au kilomètre, je serais encore en train de compter. Merci !','Cette carte vaut un merci, un sourire et un service à réclamer quand tu veux.'],
  ['Merci, mon amour, de rendre les journées ordinaires si précieuses.','J’aime la façon dont tu prends soin de nous dans les petits gestes du quotidien. Je les remarque tous. Merci.','Merci de croire en mes rêves, même les jours où moi-même j’en doute. Je t’aime.','Avec toi, je peux parler de tout ou simplement me taire. Merci de m’offrir cette confiance.'],
  ['Je remercie Dieu pour ton aide et je prie pour que ta générosité te revienne au centuple.','Que le Seigneur te bénisse pour le temps et la patience que tu m’as offerts.','Ton geste a été une réponse à mes prières. Merci du fond du cœur.','Dans mes prières ce soir, je dirai merci pour toi et pour le bien que tu fais autour de toi.']
 ],
 celebrate:[
  ['Tu l’as fait ! Bravo pour cette belle victoire.','Toute cette persévérance a payé. Félicitations !','Quelle belle nouvelle ! Je fête ça avec toi.','Une étape de plus vers ton rêve. Bravo !'],
  ['Je me souviens du jour où tu m’as parlé de ce projet pour la première fois. Te voir arriver jusque-là me fait tellement plaisir.','Derrière cette réussite, je vois les heures de travail que personne n’a comptées. Tu mérites de savourer ce moment.','Tu as continué même quand le résultat semblait loin. C’est ce que j’admire le plus dans ton parcours.','Garde une trace de cette journée. La prochaine fois que tu douteras de toi, rappelle-toi ce que tu viens d’accomplir.'],
  ['J’avais dit que tu réussirais. Merci de me donner raison avec autant de talent !','On applaudit maintenant ou tu as encore un autre exploit à nous annoncer ?','Ton prochain défi sera de répondre à tous les messages de félicitations. Courage !','J’espère que tu as prévu de la place pour tous les applaudissements. Les miens arrivent en musique !'],
  ['Mon amour, je connais les sacrifices derrière cette victoire. J’ai tellement de joie à te voir réussir.','Te voir réaliser ce rêve dont on parlait le soir est un bonheur immense. Bravo, mon amour !','J’admire ta détermination autant que j’aime ton sourire. Aujourd’hui, je veux surtout te voir savourer ta victoire.','Cette réussite est la tienne. Merci de me laisser partager ta joie et rêver avec toi à la suite.'],
  ['Que Dieu bénisse cette réussite et t’accorde la sagesse pour la suite. Félicitations !','Je rends grâce au Seigneur avec toi pour cette belle nouvelle et pour le chemin parcouru.','Tes efforts portent leurs fruits. Que Dieu te guide dans les responsabilités qui t’attendent.','Que cette victoire fortifie ta foi et t’encourage à mettre tes talents au service des autres.']
 ]
 };
 const text=$('message'),history=[],decks=new Map();
 
 function showText(value){
  text.value=value;text.dispatchEvent(new Event('input',{bubbles:true}));
  show('undoIdea',history.length>0);
  $('ideaStatus').textContent=history.length?'Message proposé. Tu peux le modifier.':'Texte précédent rétabli.';
 }
 $('suggest').onclick=()=>{
  const occasion=$('occasion').value;if(!bank[occasion])return;
  const tone=$('tone').value,key=occasion+':'+tone;
  const choices=tone==='all'?[...occasions[occasion].messages,...bank[occasion].flat()]:bank[occasion][Number(tone)];
  let deck=decks.get(key);
  if(!deck?.length){
   deck=choices.slice();
   for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
   decks.set(key,deck);
  }
  if(deck.length>1&&deck[deck.length-1]===text.value)deck.unshift(deck.pop());
  history.push(text.value);if(history.length>40)history.shift();
  showText(deck.pop());
 };
 $('undoIdea').onclick=()=>{if(history.length)showText(history.pop())};
})();
