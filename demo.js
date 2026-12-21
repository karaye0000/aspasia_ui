import { translate } from './i18n.js';

const samples = {
  it: [
    'Comincia da un dettaglio. La forma, un segno o una decorazione possono suggerire come veniva usato il reperto.',
    'Osserva il materiale e la superficie. I segni di lavorazione possono raccontare come l’oggetto è stato realizzato. Le tracce d’usura possono dare indizi su come è stato maneggiato.',
    'Per approfondire, confronta il reperto con oggetti simili. Il luogo del ritrovamento e gli oggetti rinvenuti insieme aiutano a valutare le diverse interpretazioni.',
    'Una lettura specialistica distingue fra osservazione, confronto e ipotesi. La scheda di catalogo e i riferimenti bibliografici, quando disponibili, permettono di verificare le attribuzioni.',
    'Quali dettagli posso osservare?', 'Come si interpreta il contesto del ritrovamento?',
    'Prova a partire da questa domanda: quale dettaglio noti per primo?'
  ],
  en: [
    'Start with one detail. A shape, a mark or a decoration might give you a clue about how the object was used.',
    'Look at the material and the surface. Tool marks can show how the object was made. Wear can give clues about how people handled it.',
    'For more context, compare the object with similar finds. Where it was found, and what was found with it, can help evaluate different interpretations.',
    'A specialist reading distinguishes observation, comparison and hypothesis. Where available, the catalogue entry and published references can help verify an attribution.',
    'Which details should I look for?', 'How do archaeologists interpret the find context?',
    'Try starting with this question: which detail do you notice first?'
  ],
  fr: [
    'Commence par un détail. Une forme, une trace ou un décor peut suggérer l’usage de l’objet.',
    'Observe le matériau et la surface. Les traces d’outils peuvent indiquer comment l’objet a été fabriqué et les marques d’usure comment il a été manipulé.',
    'Compare ensuite l’objet à des découvertes similaires. Le lieu de découverte et les objets associés aident à examiner les interprétations.',
    'Une lecture spécialisée distingue observation, comparaison et hypothèse. La notice et les références disponibles permettent de vérifier une attribution.',
    'Quels détails observer ?', 'Comment interpréter le contexte de découverte ?',
    'Commence par poser cette question : quel détail remarques-tu en premier ?'
  ],
  es: [
    'Empieza por un detalle. La forma, una marca o una decoración pueden dar pistas sobre el uso de la pieza.',
    'Observa el material y la superficie. Las marcas de herramientas indican cómo se fabricó la pieza y el desgaste puede sugerir cómo se manipuló.',
    'Compárala con otras piezas similares. El lugar del hallazgo y los objetos que la acompañaban ayudan a valorar las interpretaciones.',
    'Un análisis especializado distingue observación, comparación e hipótesis. La ficha y las referencias disponibles permiten revisar una atribución.',
    '¿Qué detalles puedo observar?', '¿Cómo se interpreta el contexto del hallazgo?',
    'Empieza con esta pregunta: ¿qué detalle ves primero?'
  ],
  de: [
    'Beginne mit einem Detail. Form, Spuren oder Verzierungen geben Hinweise darauf, wie das Objekt verwendet wurde.',
    'Schau dir Material und Oberfläche an. Werkzeugspuren können die Herstellung erklären. Abnutzung verrät möglicherweise etwas über die Handhabung.',
    'Vergleiche das Objekt mit ähnlichen Funden. Der Fundort und die Beifunde helfen, verschiedene Deutungen abzuwägen.',
    'Eine fachliche Analyse unterscheidet Beobachtung, Vergleich und Hypothese. Katalogeintrag und Literatur helfen, Zuschreibungen zu prüfen.',
    'Auf welche Details kann ich achten?', 'Wie wird der Fundkontext gedeutet?',
    'Frag zuerst: Welches Detail fällt dir als Erstes auf?'
  ],
  pt: [
    'Começa com um pormenor. A forma, uma marca ou uma decoração podem dar pistas sobre o uso do objeto.',
    'Observa o material e a superfície. As marcas de ferramentas podem revelar como foi feito. Os sinais de desgaste sugerem como foi manuseado.',
    'Compara o objeto com achados semelhantes. O local da descoberta e os objetos associados ajudam a avaliar diferentes interpretações.',
    'Uma análise especializada distingue observação, comparação e hipótese. A ficha de catálogo e as referências disponíveis permitem rever uma atribuição.',
    'Que pormenores devo observar?', 'Como se interpreta o contexto do achado?',
    'Começa com esta pergunta: qual é o primeiro pormenor que encontras?'
  ],
  nl: [
    'Begin met één detail. Een vorm, een spoor of een versiering kan iets vertellen over het gebruik van het voorwerp.',
    'Bekijk het materiaal en het oppervlak. Gereedschapssporen geven aanwijzingen over de productie. Slijtage kan iets zeggen over het gebruik.',
    'Vergelijk het voorwerp met soortgelijke vondsten. De vindplaats en de andere vondsten helpen bij het afwegen van interpretaties.',
    'Een specialistische analyse onderscheidt observatie, vergelijking en hypothese. De catalogus en beschikbare bronnen helpen een toeschrijving te controleren.',
    'Op welke details kan ik letten?', 'Hoe wordt de vondstcontext geïnterpreteerd?',
    'Begin met de vraag: welk detail valt je als eerste op?'
  ],
  el: [
    'Ξεκίνα από μια λεπτομέρεια. Το σχήμα, ένα σημάδι ή ένα στολίδι μπορεί να δώσει στοιχεία για τη χρήση του αντικειμένου.',
    'Παρατήρησε το υλικό και την επιφάνεια. Τα ίχνη εργαλείων δείχνουν πώς κατασκευάστηκε και η φθορά πώς ίσως χρησιμοποιήθηκε.',
    'Σύγκρινε το αντικείμενο με παρόμοια ευρήματα. Ο τόπος και τα συνοδευτικά ευρήματα βοηθούν στην εξέταση των ερμηνειών.',
    'Η εξειδικευμένη ανάλυση διακρίνει παρατήρηση, σύγκριση και υπόθεση. Ο κατάλογος και οι διαθέσιμες πηγές επιτρέπουν τον έλεγχο της απόδοσης.',
    'Ποιες λεπτομέρειες να παρατηρήσω;', 'Πώς ερμηνεύεται το πλαίσιο του ευρήματος;',
    'Ξεκίνα με την ερώτηση: ποια λεπτομέρεια προσέχεις πρώτη;'
  ],
  zh: [
    '先找一个细节。形状、痕迹或纹饰，都可能透露这件展品曾经怎么使用。',
    '留意它的材料和表面。工具留下的痕迹可以帮助我们理解它的制作方式，磨损则可能反映了人们如何使用它。',
    '还可以把它和类似的发现对照。出土地点以及同处发现的物品，有助于比较不同解释。',
    '专业分析会区分可见现象、对比结果与推测。如果馆藏条目和参考文献可用，可以结合它们查核这些解释。',
    '我可以留意哪些细节？', '考古学家如何理解出土环境？',
    '可以先问一句：你第一眼留意到了哪个细节？'
  ],
  ar: [
    'ابدأ بتفصيل واحد. قد يمنحك الشكل أو الأثر أو الزخرفة فكرة عن طريقة استخدام القطعة.',
    'تأمل المادة والسطح. قد تكشف آثار الأدوات طريقة صنع القطعة، وقد تشير علامات التآكل إلى طريقة استخدامها.',
    'قارن القطعة بلقى مشابهة. يساعد موضع الاكتشاف واللقى المصاحبة في تقييم التفسيرات المختلفة.',
    'يميز التحليل المتخصص بين الملاحظة والمقارنة والفرضية. ويمكن مراجعة بطاقة الفهرس والمراجع المتاحة للتحقق من النسبة.',
    'ما التفاصيل التي يمكنني ملاحظتها؟', 'كيف يفسر علماء الآثار سياق الاكتشاف؟',
    'ابدأ بهذا السؤال: ما أول تفصيل تلاحظه؟'
  ]
};

const wordHints = {
  it: 'ciao cosa come posso reperto questo questa della perché grazie museo voglio quali raccontami chi quando dove sono',
  en: 'hi hello what how can this that where why the about tell could please thank explain when who is',
  fr: 'bonjour que peux cela cette pourquoi merci avec dans pour comment objet musée quelle quels est',
  es: 'hola qué cómo puedo esta este dónde gracias quiero pieza para museo cuál cuáles',
  de: 'hallo was wie kann dieses dieses wo danke warum über und ich der das',
  pt: 'olá que como posso este onde obrigado para você uma posso objeto sobre foi',
  nl: 'hoi wat hoe kan deze waar waarom dank het een dit voorwerp',
};

export function detectLanguage(question, fallback) {
  if (/\p{Script=Han}/u.test(question)) return 'zh';
  if (/\p{Script=Arabic}/u.test(question)) return 'ar';
  if (/\p{Script=Greek}/u.test(question)) return 'el';
  const words = new Set(question.toLowerCase().match(/\p{L}+/gu));
  const scores = Object.entries(wordHints).map(([code, hints]) => [
    code, hints.split(' ').filter(word => words.has(word)).length
  ]).sort((a, b) => b[1] - a[1]);
  return scores[0][1] > scores[1][1] ? scores[0][0] : fallback;
}

// Replace these demo functions with the chat and transcription integrations.
export async function makeReply({ question, language, preferences, turnIndex }) {
  await new Promise(resolve => setTimeout(resolve, 750));
  const code = detectLanguage(question, language);
  const [brief, material, context, specialist, detailPrompt, contextPrompt, companion] = samples[code];
  const lengths = [1, 2, 4];
  const length = Math.max(lengths[preferences.depth], lengths[turnIndex % lengths.length]);
  const focus = preferences.interests.includes('materials') ? material : context;
  const explanatory = focus === material ? [brief, material, context, specialist] : [brief, context, material, specialist];
  const paragraphs = explanatory.slice(0, length);
  if (preferences.companion) paragraphs.unshift(companion);
  return { language: code, paragraphs, suggestions: [detailPrompt, contextPrompt] };
}

export async function transcribe(language) {
  return translate(language, 'transcript');
}

export function makeSummary(turns, language) {
  const ui = key => translate(language, key);
  const shorten = question => {
    const chars = Array.from(question.replace(/\s+/gu, ' ').trim());
    return chars.length <= 135 ? chars.join('') : chars.slice(0, 132).join('') + '…';
  };
  const recent = turns.slice(-2);
  const questions = recent.map(turn => '“' + shorten(turn.question) + '”').join(' · ');
  return ui('summaryIntro') + ' ' + questions + '\n\n' + recent.at(-1).reply.paragraphs[0];
}
