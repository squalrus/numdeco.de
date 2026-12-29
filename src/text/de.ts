import { en, type Text } from './en'

export const de: Text = {
  locale: 'de',

  back: 'Zurück',
  backToStart: 'Zum Start',
  next: 'Weiter',
  skip: 'Überspringen',
  close: 'Schließen',
  play: 'Spielen',
  playPractice: 'Training spielen',
  playForFun: 'Zum Spaß noch mal spielen',
  otherGames: 'Andere Spiele',
  comingSoon: 'Kommt bald',
  tryAgain: 'Noch mal',
  today: 'Heute',
  pointsUnit: 'Punkte',

  modes: { practice: 'Training', timeAttack: 'Gegen die Zeit', endless: 'Endlos' },
  dailyDeck: 'Tagesdeck',
  oneNumber: 'Eine Zahl',
  handPicked: 'Eigenes Deck',
  seconds: (count) => `${count} Sekunden`,
  secondsToStart: (count) => `${count} Sekunden zum Start`,
  numbers: (count) => (count === 1 ? '1 Zahl' : `${count} Zahlen`),
  decks: (count) => (count === 1 ? '1 Deck' : `${count} Decks`),
  points: (count) => (count === 1 ? '1 Punkt' : `${count} Punkte`),
  shortDate: (day, month) => `${day}. ${month}`,

  pages: {
    start: {
      title: 'Zahlen schreiben als Spiel – Num Decode',
      description:
        'Ein kostenloses Tippspiel mit langen Zahlwörtern: Lies die Zahl, tippe die Ziffern und fordere Freunde heraus.',
    },
    about: {
      title: 'So funktionieren deutsche Zahlen – Num Decode',
      description:
        'Wie deutsche Zahlwörter gebildet werden, mit Beispielen, und wie du sie in einem kostenlosen Spiel üben kannst.',
    },
    privacy: {
      title: 'Datenschutz – Num Decode',
      description:
        'Was mit deinen Daten passiert, wenn du Num Decode spielst: wer die Seite hostet, was im Browser bleibt und wen du fragen kannst.',
    },
    // Not used yet: the changelog is only at its English address.
    changelog: {
      title: 'Neuigkeiten – Num Decode',
      description: 'Alle Versionen von Num Decode, dem Spiel mit langen Zahlwörtern, in je einer Zeile.',
    },
    deck: {
      title: 'Du wurdest herausgefordert – Num Decode',
      description: 'Spiel dieselben Zahlen wie dein Freund: Lies die Wörter, tippe die Ziffern, schlag die Punktzahl.',
    },
  },

  shell: {
    home: 'Num Decode, Start',
    about: 'Über',
    privacy: 'Datenschutz',
    whatsNew: 'Neuigkeiten',
    stars: 'Sterne auf GitHub',
  },
  theme: { light: 'Zum hellen Design wechseln', dark: 'Zum dunklen Design wechseln' },
  sound: { on: 'Ton einschalten', off: 'Ton ausschalten' },
  picker: {
    title: 'Sprache der Zahlen',
    button: (name) => `Sprache der Zahlen: ${name}`,
    find: 'Sprache suchen',
    none: 'Keine passende Sprache.',
  },

  start: {
    tagline: 'Lies lange Zahlwörter, tippe die Ziffern',
    yourScore: 'Deine Punkte:',
    playDeck: 'Deck spielen',
    howItWorks: 'So geht’s',
    pastDays: 'Archiv',
    history: 'Verlauf',
  },

  entry: { answer: 'Deine Antwort', keypad: 'Tastenfeld', clear: 'Löschen', enter: 'Enter' },
  game: {
    quit: 'Beenden',
    round: (round, total) => `Zahl ${round} von ${total}`,
    score: (score) => `${score} Punkte`,
    lastSeconds: (seconds) => `Letzte ${seconds} s`,
    streakBonus: 'Serienbonus',
    correct: 'Richtig',
  },

  result: {
    replayFinished: 'Wiederholung beendet',
    firstTryCounts: 'Dein erster Versuch zählt:',
    notRecorded: (score) => `Diese Wiederholung: ${score}. Sie wird nicht gewertet.`,
    newBest: (before) => `Neue Bestleistung! Vorher: ${before}`,
    best: (score) => `Bestleistung: ${score}`,
    time: 'Zeit',
    numbers: 'Zahlen',
    accuracy: 'Genauigkeit',
    toBeat: 'Zu schlagen',
    playAgain: 'Noch mal spielen',
    share: 'Spiel teilen',
    changeMode: 'Modus wechseln',
    beat: (score) => `Du hast ${score} geschlagen!`,
    tied: (score) => `Gleichstand mit ${score}`,
    stillToBeat: (score) => `${score} noch nicht geschlagen`,
  },
  marks: { fast: 'schnell', slow: 'langsam', retried: 'wiederholt' },
  marksLabel: 'So lief jede Zahl',

  deckId: {
    label: (id) => `Deck-ID ${id}. Kopieren`,
    deck: (id) => `Deck ${id}`,
    copy: 'Deck-ID kopieren',
    copied: 'Deck-ID kopiert',
    failed: 'Kopieren fehlgeschlagen',
    failedLong: 'Die Deck-ID konnte nicht kopiert werden',
    byHand: 'Kopiere diese Deck-ID selbst:',
  },
  quitGame: 'Abgebrochen',
  playDeck: {
    title: 'Deck spielen',
    field: 'Deck-ID oder Link',
    wrong: 'Kein Deck hat diese ID. Prüfe sie auf Tippfehler.',
    opensOn: (day) => `Dieses Tagesdeck öffnet am ${day}`,
    help: 'Eine Deck-ID hat 8 Buchstaben und Ziffern. Du kannst auch einen Link einfügen.',
  },

  share: {
    copied: 'Kopiert',
    copiedLong: 'Kopiert. Füge es in eine Nachricht ein.',
    byHand: 'Kopiere diesen Link selbst:',
    challenged: 'Du wurdest herausgefordert',
    sharedDeck: 'Geteiltes Deck',
    scoreToBeat: 'Zu schlagen',
    newHere: 'Neu hier? So geht’s',
    alreadyPlayed: 'Dieses Deck hast du schon gespielt',
    recordedScore: 'Deine gewertete Punktzahl',
    played: (day, facts) => `Gespielt ${day} · ${facts}`,
    toBeat: (score) => `Zu schlagen: ${score}`,
    stays: ['Gewertet bleiben ', ' Punkte. Noch mal spielen ändert daran nichts.'],
    shareScore: 'Punktzahl teilen',
    broken: 'Dieser Link funktioniert nicht',
    brokenHelp: 'Vielleicht fehlt ein Teil. Lass ihn dir noch mal schicken oder wähle ein anderes Spiel.',
    newGame: 'Neues Spiel',
  },

  calendar: {
    title: 'Tagesdecks',
    weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    previous: 'Voriger Monat',
    next: 'Nächster Monat',
    completed: 'Gespielt',
    missed: 'Verpasst',
    future: 'Kommt noch',
    playToday: 'Heute spielen',
    seeToday: 'Heutige Punktzahl ansehen',
    leaderboard: 'Tägliche Bestenliste',
    notOpen: ', noch nicht offen',
    day: (date, isToday, state) => `${date}., ${isToday ? 'heute, ' : ''}${state}`,
    dayScore: (score) => `${score} Punkte`,
    dayNotPlayed: 'noch nicht gespielt',
    dayMissed: 'verpasst',
  },

  history: {
    title: 'Verlauf',
    bests: 'Bestleistungen',
    empty: 'Noch keine Ergebnisse',
    emptyHelp: 'Hier erscheint jedes Spiel, das du spielst.',
    replay: 'Wiederholung',
  },

  // Only shown to players using the English interface, because it teaches with English words.
  intro: en.intro,

  notFound: {
    text: 'Richtig gelesen. Hier gibt es nur keine Seite.',
    practice: 'Lieber trainieren',
  },

  about: {
    title: 'Über Num Decode',
    intro:
      'Num Decode ist ein kostenloses Spiel mit deutschen Zahlen. Du liest ein langes Zahlwort und tippst es in Ziffern, so schnell du kannst.',
    howToPlay: 'So wird gespielt',
    steps: [
      'Lies die Zahl auf dem Bildschirm.',
      'Tippe sie in Ziffern, ohne Punkte oder Leerzeichen.',
      'Drücke Enter. Ist sie falsch, versuchst du dieselbe Zahl noch mal.',
    ],
    languages:
      'Oben kannst du die Sprache der Zahlen wechseln, zum Beispiel zu English (German rules): englische Wörter in deutscher Reihenfolge, also „oneandtwenty“ für 21.',
    modes: 'Spielmodi',
    dailyDeck: 'Jeden Tag zehn neue Zahlen, für alle dieselben.',
    modeHelp: {
      practice: 'Zehn Zahlen ohne Zeitlimit.',
      timeAttack: 'So viele Zahlen wie möglich in 90 Sekunden.',
      endless: 'Du startest mit 30 Sekunden. Richtige Antworten bringen Zeit, falsche kosten welche.',
    },
    story: 'Die Geschichte',
    show: ['Ich habe „Zahlen schreiben“ in der deutschen Show ', ' gesehen und war völlig verwirrt.'],
    long: (number, letters) =>
      `Deutsche Zahlen sind verrückt lang. ${number} ist ein einziges Wort mit ${letters} Buchstaben:`,
    order:
      'Und man sagt die Einer vor den Zehnern, kann sie also nicht einmal in der Reihenfolge tippen, in der man sie liest. Wenn Zahlen so kompliziert sind, warum ändert man dann nicht einfach die Regeln? Ich verstehe es immer noch nicht.',
    built: 'Bis das jemand tut, gibt es hier einen Ort zum Üben.',
    unofficial: 'Num Decode ist inoffiziell und hat nichts mit der Show zu tun.',
    planned: [
      'Live gegen Freunde spielen',
      'Tägliche Bestenliste',
      'Eigene Decks bauen und teilen',
      'Modus nur zum Hören',
    ],
    formed: 'Wie deutsche Zahlen gebildet werden',
    rules: 'Einer kommen vor Zehnern, verbunden mit „und“. Unter einer Million ist alles ein Wort.',
    millions: ['Millionen sind die Ausnahme: ', ' steht für sich, mit Leerzeichen.'],
  },

  privacy: {
    title: 'Datenschutz',
    summary:
      'Du kannst ohne Konto spielen. Es gibt keine Werbung, keine Cookies und kein Tracking, und deine Punkte bleiben in deinem Browser. Zwei Unternehmen erhalten deine IP-Adresse: Netlify, das die Seite hostet, und GitHub, von dem die Zahl der Sterne kommt.',
    who: 'Wer verantwortlich ist',
    publisher: ['Num Decode wird von ', ' mit Sitz in den USA herausgegeben. Bei Fragen zum Datenschutz schreib an ', '.'],
    hosting: 'Hosting: Netlify',
    netlify:
      'Netlify, Inc. in den USA liefert die Seite aus. Wie jeder Webserver erhält Netlify dabei deine IP-Adresse, die Adresse der geöffneten Seite, die Uhrzeit und die Angaben deines Browsers über sich selbst. Ohne sie könnte Netlify dir die Seite nicht schicken und sie nicht vor Angriffen schützen.',
    links:
      'Die Adresse eines geteilten Decks enthält die Deck-ID und meist die Punktzahl des Absenders, aber keinen Namen.',
    netlifyPolicy: 'Datenschutzerklärung von Netlify (Englisch)',
    stars: 'Zahl der Sterne: GitHub',
    github:
      'Unten auf der Seite steht, wie viele Sterne das Projekt auf GitHub hat. Dafür fragt dein Browser direkt bei GitHub, Inc. in den USA nach. GitHub erhält dabei deine IP-Adresse und die Angaben deines Browsers über sich selbst. Die Zahl bleibt eine Stunde in deinem Browser gespeichert, bevor er wieder nachfragt. Über deine Spiele senden wir GitHub nichts.',
    githubPolicy: 'Datenschutzerklärung von GitHub (Englisch)',
    browser: 'Was dein Browser speichert',
    saved: 'Das Spiel speichert Folgendes im lokalen Speicher deines Browsers. Nichts davon wird an uns gesendet, außer einer Punktzahl, die du selbst per Link teilst:',
    savedItems: [
      'deine Einstellungen: helles oder dunkles Design, Ton und die gewählten englischen Regeln',
      'ob du die Anleitung „How it works“ schon gesehen hast',
      'deine Punkte, Bestleistungen und deinen Verlauf',
      'die Zahl der Sterne auf GitHub',
    ],
    clear:
      'Das alles bleibt, bis du die Daten dieser Seite in den Einstellungen deines Browsers löschst. Dann sind auch deine Punkte weg.',
    emails: 'Wenn du uns schreibst',
    emailUse:
      'Wir nutzen deine E-Mail-Adresse und Nachricht nur, um dir zu antworten, und löschen sie, wenn wir sie nicht mehr brauchen.',
    basis: 'Rechtsgrundlage und Datenübermittlung',
    legalBasis:
      'Rechtsgrundlage ist unser berechtigtes Interesse, eine sichere und funktionierende Seite zu betreiben, die Zahl der Sterne zu zeigen und Nachrichten zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Was dein Browser speichert, braucht das Spiel, um sich deine Einstellungen und Punkte zu merken.',
    transfer:
      'Netlify und GitHub verarbeiten Daten in den USA. Beide geben an, das EU-U.S. Data Privacy Framework einzuhalten.',
    rights: 'Deine Rechte',
    rightsList:
      'Wenn die DSGVO für dich gilt, kannst du Auskunft über deine Daten verlangen und sie berichtigen, löschen oder ihre Verarbeitung einschränken lassen. Du kannst der Nutzung widersprechen und dich bei der Datenschutzbehörde an deinem Wohnort beschweren.',
    useRights: ['Schreib dafür an ', '. Was in deinem Browser gespeichert ist, sehen wir nicht. Das kannst nur du löschen.'],
    updated: (day) => `Zuletzt geändert: ${day}`,
  },
}
