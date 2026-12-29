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
}
