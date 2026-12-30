import { en, type Text } from './en.ts'

/** For counts that can get large, such as "12.000". */
const large = (count: number) => count.toLocaleString('de')

export const de: Text = {
  locale: 'de',

  back: 'Zurück',
  backToStart: 'Zum Start',
  next: 'Weiter',
  close: 'Schließen',
  play: 'Spielen',
  playPractice: 'Training spielen',
  playForFun: 'Zum Spaß noch mal spielen',
  tryAgain: 'Noch mal',
  today: 'Heute',
  pointsUnit: 'Punkte',

  modes: { practice: 'Training', timeAttack: 'Gegen die Zeit', endless: 'Endlos', duel: 'Duell' },
  dailyDeck: 'Tagesdeck',
  oneNumber: 'Eine Zahl',
  handPicked: 'Eigenes Deck',
  seconds: (count) => `${count} Sekunden`,
  secondsToStart: (count) => `${count} Sekunden zum Start`,
  numbers: (count) => (count === 1 ? '1 Zahl' : `${count} Zahlen`),
  decks: (count) => (count === 1 ? '1 Deck' : `${count} Decks`),
  duration: (hours, minutes) => (hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`),
  games: (count) => (count === 1 ? '1 Spiel' : `${count} Spiele`),
  points: (count) => (count === 1 ? '1 Punkt' : `${count} Punkte`),
  shortDate: (day, month) => `${day}. ${month}`,

  pages: {
    start: {
      title: 'Zahlen schreiben als Spiel – Num Decode',
      description:
        '777.777 heißt siebenhundertsiebenundsiebzigtausendsiebenhundertsiebenundsiebzig. Lies lange Zahlwörter und tippe die Ziffern, allein oder mit Freunden.',
    },
    daily: {
      title: 'Tagesdeck: jeden Tag zehn Zahlen – Num Decode',
      description:
        'Jeden Tag zehn neue Zahlwörter, für alle dieselben. Tippe sie in Ziffern, hol dir eine Bewertung und vergleiche dich mit Freunden.',
    },
    practice: {
      title: 'Zahlen schreiben ohne Zeitlimit – Num Decode',
      description:
        'Lies zehn lange Zahlwörter, tippe sie in deinem Tempo in Ziffern und hol dir eine Bewertung von S+ bis F. Kostenlos, ohne Konto.',
    },
    timeAttack: {
      title: 'Gegen die Zeit: 90 Sekunden Zahlen – Num Decode',
      description:
        'Wie viele lange Zahlwörter schaffst du in 90 Sekunden? Ein kostenloses Tippspiel.',
    },
    endless: {
      title: 'Endlos: Halte die Uhr am Laufen – Num Decode',
      description:
        'Du startest mit 30 Sekunden. Jede richtige Zahl bringt Zeit, jeder Fehler kostet welche.',
    },
    pastDays: {
      title: 'Frühere Tagesdecks – Num Decode',
      description:
        'Einen Tag verpasst? Spiel jedes frühere Tagesdeck mit zehn Zahlwörtern.',
    },
    playDeck: {
      title: 'Deck spielen – Num Decode',
      description:
        'Spiel ein beliebiges Zahlendeck mit seiner ID oder seinem Link.',
    },
    popularDecks: {
      title: 'Beliebte Decks – Num Decode',
      description:
        'Zahlendecks, die anderen gefallen oder die sie veröffentlicht haben, die beliebtesten zuerst.',
    },
    myDecks: {
      title: 'Meine Decks – Num Decode',
      description:
        'Baue dein eigenes Zahlendeck oder speichere eins, um es wieder zu spielen.',
    },
    history: {
      title: 'Statistik – Num Decode',
      description:
        'Dein Fortschritt, deine Bestleistungen und Spiele in diesem Browser.',
    },
    lobby: {
      title: 'Mit Freunden spielen – Num Decode',
      description: 'Erstelle eine Lobby oder tritt mit einem Code bei. Spielt ein Rennen mit denselben Zahlen, oder antworte im Duell als Erster.',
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
    // Not used yet either.
    style: {
      title: 'Gestaltung – Num Decode',
      description: 'Die Farben, Knöpfe, Symbole und Textstile von Num Decode, für alle, die es gestalten.',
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
    dailyHelp: '10 neue Zahlen, für alle gleich',
    playDaily: 'Tagesdeck spielen',
    yourScore: 'Deine Punkte',
    seeResult: 'Ergebnis ansehen',
    recentDays: 'Letzte Tagesdecks',
    allPastDays: 'Alle früheren Tage',
    modes: 'Spielmodi',
    noEnd: 'Ohne Ende',
    howItWorks: 'So geht’s',
  },

  nav: {
    label: 'Hauptmenü',
    start: 'Start',
    decks: 'Decks',
    friends: 'Freunde',
    inLobby: (code) => `Mit Freunden spielen, in Lobby ${code}`,
    lobby: 'Lobby',
    leave: 'Verlassen',
    reallyLeave: (code) => `Lobby ${code} verlassen?`,
    stay: 'Bleiben',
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
    grade: 'Bewertung',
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
    short: 'Spielen',
    field: 'Deck-ID oder Link',
    wrong: 'Kein Deck hat diese ID. Prüfe sie auf Tippfehler.',
    opensOn: (day) => `Dieses Tagesdeck öffnet am ${day}`,
    help: 'Ein Deck ist eine Liste von Zahlen zum Spielen. Tippe seine ID ein, zum Beispiel wrb1-w7v9, oder füge eine längere ID oder einen Link ein.',
  },

  myDecks: {
    title: 'Meine Decks',
    none: 'Ein Deck ist eine Liste von Zahlen zum Spielen. Baue eins aus beliebigen Zahlen oder speichere eins, das du geschickt bekommst.',
    add: 'Zahlen in ein Deck legen',
    addTo: 'Hinzufügen zu',
    newDeck: 'Neues Deck',
    newName: (count) => `Mein Deck ${count}`,
    addOne: 'Hinzufügen',
    added: 'Hinzugefügt',
    addNumber: (value) => `${value} hinzufügen`,
    full: (most) => `Dieses Deck ist voll. Ein Deck fasst bis zu ${most} Zahlen.`,
    open: (name) => `„${name}“ öffnen`,
    typeNumber: 'Zahl hinzufügen',
    typeHelp: (digits) => `Tippe sie in Ziffern, zum Beispiel 100010. Höchstens ${digits} Ziffern.`,
    double: 'Diese Zahl ist schon im Deck.',
    hidden: 'Seine Zahlen stehen hier, sobald du es gespielt hast.',
    save: 'Deck speichern',
    saved: 'Gespeichert',
    savedAs: 'Gespeichert in Meine Decks als',
    unsave: 'Aus Meine Decks entfernen',
    name: 'Name',
    nameHelp: 'Den Namen siehst nur du. Er steht nicht im Link.',
    moveUp: (value) => `${value} nach oben`,
    moveDown: (value) => `${value} nach unten`,
    remove: (value) => `${value} entfernen`,
    share: 'Deck teilen',
    delete: 'Deck löschen',
    reallyDelete: 'Wirklich? Noch mal drücken',
  },

  published: {
    title: 'Beliebte Decks',
    short: 'Beliebt',
    loading: 'Wird geladen …',
    none: 'Hier gibt es noch keine Decks. Markiere eins nach dem Spielen mit „Gefällt mir“, oder baue eins unter Meine Decks und veröffentliche es.',
    type: 'Art des Spiels',
    period: 'Zeitraum',
    allTypes: 'Alle',
    builtDecks: 'Selbst gebaut',
    periods: { today: 'Heute', week: 'Diese Woche', all: 'Insgesamt' },
    noList: 'Die beliebten Decks konnten nicht geladen werden. Prüfe deine Verbindung und versuch es noch mal.',
    counts: ({ started, completed, saves, likes }) =>
      `Gestartet: ${large(started)} · Geschafft: ${large(completed)} · Gespeichert: ${large(saves)} · Gefällt: ${large(likes)}`,
    finished: (count) => `Geschafft: ${large(count)}`,
    like: 'Gefällt mir',
    dayLikes: (count) => `Gefällt: ${large(count)}`,
    publish: 'Deck veröffentlichen',
    publishHelp:
      'Alle können es dann unter Beliebte Decks finden und spielen und sehen, wie oft es gestartet, geschafft und gespeichert wurde und wie vielen es gefällt. Den Namen siehst weiter nur du.',
    takeDown: 'Veröffentlichung beenden',
    takeDownHelp: 'Dieses Deck ist veröffentlicht. Beendest du das, werden auch seine Zähler gelöscht.',
    locked: 'Um die Zahlen zu ändern, beende zuerst die Veröffentlichung.',
    problems: {
      taken: 'Jemand hat schon ein Deck mit genau diesen Zahlen veröffentlicht.',
      tooMany: 'Das war viel auf einmal. Warte eine Minute und versuch es noch mal.',
      failed: 'Der Server ist nicht erreichbar. Prüfe deine Verbindung und versuch es noch mal.',
    },
  },

  lobby: {
    title: 'Mit Freunden spielen',
    join: (code) => `Lobby ${code} beitreten`,
    name: 'Dein Name',
    watchOnly: 'Nur zuschauen',
    watchHelp: 'Zum Beispiel für einen großen Bildschirm auf einer Party.',
    create: 'Lobby erstellen',
    creating: 'Wird erstellt …',
    haveCode: 'Hast du einen Code?',
    joinButton: 'Beitreten',
    problems: {
      name: 'Gib einen Namen ein, damit andere dich erkennen.',
      code: 'Ein Lobby-Code hat 4 Zeichen. Prüfe ihn auf Tippfehler.',
      outdated: 'Es gibt eine neue Version. Lade die Seite neu und versuch es noch mal.',
      tooMany: 'Du hast viele Lobbys erstellt. Warte eine Minute und versuch es noch mal.',
      failed: 'Der Spielserver ist nicht erreichbar. Prüfe deine Verbindung und versuch es noch mal.',
    },
    connecting: (code) => `Beitritt zu ${code} …`,
    noConnection: 'Der Spielserver ist nicht erreichbar. Wir versuchen es weiter.',
    lost: 'Verbindung verloren. Wird wiederhergestellt …',
    code: 'Lobby-Code',
    howToJoin: (address) => `Beitreten auf ${address}`,
    invite: 'Freunde einladen',
    invitation: 'Komm in meine Lobby in Num Decode! Wer liest lange Zahlwörter am schnellsten?',
    players: (count) => `Spieler (${count})`,
    spectators: (count) => `Zuschauer (${count})`,
    you: 'Du',
    host: 'Host',
    away: 'Abwesend',
    played: 'Kennt dieses Deck schon',
    qrCode: 'QR-Code mit dem Link zu dieser Lobby',
    remove: (name) => `${name} entfernen`,
    justWatch: 'Nur zuschauen',
    playToo: 'Mitspielen',
    roleFull: {
      player: 'Für weitere Spieler ist kein Platz.',
      spectator: 'Für weitere Zuschauer ist kein Platz.',
    },
    deck: 'Deck',
    game: 'Spiel',
    noDeck: 'Der Host wählt gerade ein Deck.',
    chooseDeck: 'Deck wählen',
    otherDeck: 'Anderes Deck',
    useDeck: 'Nehmen',
    start: 'Rennen starten',
    waitingFor: (host) => `${host} startet das Rennen`,
    needsPlayer: 'Mindestens eine Person muss mitspielen.',
    leave: 'Lobby verlassen',
    another: 'Lobby erstellen oder beitreten',
    reload: 'Neu laden',
    useHere: 'Hier weiterspielen',
    endings: {
      notFound: { title: 'Keine Lobby hat diesen Code', help: 'Vielleicht ist sie schon beendet. Prüfe den Code oder lass dir einen neuen schicken.' },
      full: { title: 'Diese Lobby ist voll', help: 'Versuch es wieder, wenn jemand gegangen ist.' },
      removed: { title: 'Du bist nicht mehr in dieser Lobby', help: 'Der Host hat dich entfernt.' },
      replaced: { title: 'Woanders geöffnet', help: 'Du bist in einem anderen Tab oder Fenster in dieser Lobby.' },
      ended: { title: 'Diese Lobby ist beendet', help: 'Erstelle eine neue, um weiterzuspielen.' },
      outdated: { title: 'Es gibt eine neue Version', help: 'Lade die Seite neu, um in die Lobby zurückzukehren.' },
    },
  },

  race: {
    getReady: 'Mach dich bereit',
    leaderboard: 'Rangliste',
    finished: 'Geschafft',
    running: 'Das Rennen läuft',
    waiting: 'Warten, bis alle fertig sind.',
    playNext: 'Beim nächsten Rennen kannst du mitspielen.',
    over: 'Rennen beendet',
    youWin: 'Du hast gewonnen!',
    wins: (name) => `${name} gewinnt!`,
    tie: 'Unentschieden!',
    again: 'Noch ein Rennen',
    toLobby: 'Zurück zur Lobby',
    end: 'Rennen für alle beenden',
  },

  duel: {
    start: 'Duell starten',
    waitingFor: (host) => `${host} startet das Duell`,
    needsPlayers: 'Für ein Duell braucht es mindestens zwei Spieler.',
    help: 'Die erste richtige Antwort holt den Punkt. Bei einer falschen bist du für diese Zahl raus.',
    pointsToWin: 'Punkte zum Sieg',
    firstTo: (points) => `Bis ${points} Punkte`,
    players: (count) => `${count} Spieler`,
    standings: 'Punkte',
    out: 'Für diese Zahl bist du raus',
    outShort: 'Raus',
    yourPoint: 'Dein Punkt!',
    point: (name) => `Punkt für ${name}`,
    nobody: 'Kein Punkt',
    lastLeft: 'Alle anderen waren raus',
    nextIn: (seconds) => `Nächste Zahl in ${seconds}`,
    watching: 'Du schaust zu.',
    playNext: 'Beim nächsten Duell kannst du mitspielen.',
    over: 'Duell beendet',
    won: 'Gewonnen',
    lost: 'Verloren',
    again: 'Noch ein Duell',
    end: 'Duell für alle beenden',
  },

  share: {
    beatMe: 'Schaffst du mit denselben Zahlen mehr?',
    copied: 'Kopiert',
    copiedLong: 'Kopiert. Füge es in eine Nachricht ein.',
    byHand: 'Kopiere diesen Link selbst:',
    challenged: 'Du wurdest herausgefordert',
    madeForYou: 'Ein Deck für dich',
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
    notOpen: ', noch nicht offen',
    day: (date, isToday, state) => `${date}., ${isToday ? 'heute, ' : ''}${state}`,
    dayScore: (score) => `${score} Punkte`,
    dayNotPlayed: 'noch nicht gespielt',
    dayMissed: 'verpasst',
  },

  stats: {
    title: 'Statistik',
    lastGames: (count) => `Deine letzten ${count} Spiele`,
    storedGames: (count) => (count === 1 ? 'Dein erstes Spiel' : `Alle deine ${count} Spiele`),
    stored: (most) => `Die letzten ${most} Spiele sind in diesem Browser gespeichert.`,
    numbersSolved: 'Gelöste Zahlen',
    firstTime: 'Sofort richtig',
    perNumber: 'Zeit pro Zahl',
    timePlayed: 'Spielzeit',
    gamesPerDay: 'Spiele pro Tag',
    in30Days: 'in den letzten 30 Tagen',
    bestPerDay: 'Beste Punktzahl pro Tag',
    bestIn30Days: 'Bestwert',
    withoutDuels: 'Duelle zählen hier nicht mit.',
    noScore: 'Keine Punktzahl',
    bests: 'Bestleistungen',
    dailyRuns: 'Tagesdecks in Folge',
    currentRun: 'Aktuell',
    longestRun: 'Längste Serie',
    days: (count) => (count === 1 ? '1 Tag' : `${count} Tage`),
    progress: 'Fortschritt pro Woche',
    thisWeek: 'Diese Woche',
    weekOf: (day) => `Woche ab ${day}`,
    noGames: 'Keine Spiele',
    firstTriesOnly: 'Hier zählt nur der erste Versuch eines Decks.',
    byLength: 'Sofort richtig nach Länge',
    digits: (count) => (count === 1 ? '1 Ziffer' : `${count} Ziffern`),
    missed: 'Am häufigsten verfehlt',
    missedTimes: (count) => (count === 1 ? '1-mal verfehlt' : `${count}-mal verfehlt`),
    games: 'Spiele',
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
      'Oben kannst du die Sprache der Zahlen wechseln, zum Beispiel zu English: englische Wörter in deutscher Reihenfolge, also „oneandtwenty“ für 21.',
    modes: 'Spielmodi',
    dailyDeck: 'Jeden Tag zehn neue Zahlen, für alle dieselben.',
    modeHelp: {
      practice: 'Zehn Zahlen ohne Zeitlimit.',
      timeAttack: 'So viele Zahlen wie möglich in 90 Sekunden.',
      endless: 'Du startest mit 30 Sekunden. Richtige Antworten bringen Zeit, falsche kosten welche.',
      duel: 'Mit Freunden: Die erste richtige Antwort holt den Punkt, bei einer falschen bist du für diese Zahl raus.',
    },
    story: 'Die Geschichte',
    show: ['Ich habe „Zahlen schreiben“ in der deutschen Show ', ' gesehen und war völlig verwirrt.'],
    long: (number, letters) =>
      `Deutsche Zahlen sind verrückt lang. ${number} ist ein einziges Wort mit ${letters} Buchstaben:`,
    order:
      'Und man sagt die Einer vor den Zehnern, kann sie also nicht einmal in der Reihenfolge tippen, in der man sie liest. Wenn Zahlen so kompliziert sind, warum ändert man dann nicht einfach die Regeln? Ich verstehe es immer noch nicht.',
    built: 'Bis das jemand tut, gibt es hier einen Ort zum Üben.',
    unofficial: 'Num Decode ist inoffiziell und hat nichts mit der Show zu tun.',
    formed: 'Wie deutsche Zahlen gebildet werden',
    rules: 'Einer kommen vor Zehnern, verbunden mit „und“. Unter einer Million ist alles ein Wort.',
    millions: ['Millionen sind die Ausnahme: ', ' steht für sich, mit Leerzeichen.'],
  },

  privacy: {
    title: 'Datenschutz',
    summary:
      'Du kannst ohne Konto spielen. Es gibt keine Werbung und keine Cookies, und wir verfolgen nicht, wer du bist. Deine Punkte bleiben in deinem Browser, außer du teilst sie oder spielst mit Freunden. Besuche und Spiele zählen wir, aber nur als Summen. Veröffentlichst du ein Deck oder gefällt dir eins, das das Spiel erstellt hat, können alle es sehen und wie beliebt es ist, aber nicht, dass du es warst. Deine IP-Adresse erhalten Netlify, das die Seite hostet, GitHub, von dem die Zahl der Sterne kommt, und Cloudflare, das unseren Server hostet.',
    who: 'Wer verantwortlich ist',
    publisher: ['Num Decode wird von ', ' mit Sitz in den USA herausgegeben. Bei Fragen zum Datenschutz schreib an ', '.'],
    hosting: 'Hosting: Netlify',
    netlify:
      'Netlify, Inc. in den USA liefert die Seite aus. Wie jeder Webserver erhält Netlify dabei deine IP-Adresse, die Adresse der geöffneten Seite, die Uhrzeit und die Angaben deines Browsers über sich selbst. Ohne sie könnte Netlify dir die Seite nicht schicken und sie nicht vor Angriffen schützen.',
    links:
      'Die Adresse eines geteilten Decks enthält die Deck-ID, meist die Punktzahl des Absenders und ob das Deck unter Beliebte Decks steht, aber keinen Namen.',
    netlifyPolicy: 'Datenschutzerklärung von Netlify (Englisch)',
    stars: 'Zahl der Sterne: GitHub',
    github:
      'Unten auf der Seite steht, wie viele Sterne das Projekt auf GitHub hat. Dafür fragt dein Browser direkt bei GitHub, Inc. in den USA nach. GitHub erhält dabei deine IP-Adresse und die Angaben deines Browsers über sich selbst. Die Zahl bleibt eine Stunde in deinem Browser gespeichert, bevor er wieder nachfragt. Über deine Spiele senden wir GitHub nichts.',
    githubPolicy: 'Datenschutzerklärung von GitHub (Englisch)',
    live: 'Mit Freunden spielen: Cloudflare',
    cloudflare:
      'Wenn du eine Lobby erstellst oder ihr beitrittst, verbindet sich dein Browser mit unserem Spielserver, den Cloudflare, Inc. in den USA für uns hostet. Cloudflare erhält dabei deine IP-Adresse und die Angaben deines Browsers über sich selbst. Der Server nutzt die IP-Adresse kurz, um zu begrenzen, wie viele Lobbys jemand erstellen oder ausprobieren kann.',
    lobbies:
      'Der Server speichert den Namen, den du eingibst, ob du spielst oder zuschaust, das Deck, das du auswählst, ob du es schon kennst, ob der Host ein Duell gewählt hat und bis wie viele Punkte es geht, deine Punkte in Rennen und Duellen, wie schnell und richtig du geantwortet hast und bei Duellen, wie langsam deine Verbindung ist. Alle in der Lobby sehen das, also nimm gern einen Spitznamen. Es wird mit der Lobby gelöscht, spätestens 24 Stunden nachdem sie erstellt wurde.',
    cloudflarePolicy: 'Datenschutzerklärung von Cloudflare (Englisch)',
    usage: 'Besuche und Spiele zählen',
    counted:
      'Damit wir sehen, was genutzt wird, meldet dein Browser unserem Server bei Cloudflare, wenn du eine Seite öffnest, ein Spiel startest, beendest oder abbrichst, „How it works“ öffnest oder abschließt, ein Deck teilst oder speicherst, eine Deck-ID kopierst oder eine Lobby erstellst oder teilst. Er nennt dabei die Art der Seite oder des Spiels, die Sprache und ob es ein erster Versuch, eine Wiederholung, ein Rennen oder ein Duell ist. Der Server erhöht dann eine Summe für diese Stunde um eins.',
    notCounted:
      'Dafür speichern wir nur diese Summen. Sie enthalten keine IP-Adresse, keine Kennung für dich oder deinen Browser und keine Decks, Zahlen oder Punkte. Wir können also nicht sehen, wer was getan hat oder ob zwei Besuche von derselben Person stammen. Cloudflare erhält bei jeder Meldung deine IP-Adresse und die Angaben deines Browsers über sich selbst, und der Server nutzt die IP-Adresse kurz, um zu begrenzen, wie viele Meldungen jemand senden kann.',
    published: 'Beliebte Decks und „Gefällt mir“',
    publishing:
      'Wenn du ein selbst gebautes Deck veröffentlichst, speichert unser Server bei Cloudflare seine Deck-ID, die seine Zahlen enthält, den Zeitpunkt und einen zufälligen Schlüssel, mit dem dein Browser die Veröffentlichung beenden kann. Alle können das Deck und seine Zähler sehen, aber nicht seinen Namen oder von wem es ist. Es bleibt, bis du die Veröffentlichung beendest. Dann werden auch seine Zähler gelöscht.',
    deckCounts:
      'Wenn du ein Deck, von dem dein Browser weiß, dass es unter Beliebte Decks steht, startest, schaffst, speicherst oder mit „Gefällt mir“ markierst, meldet er das dem Server. Der erhöht dann die öffentliche Summe dieses Decks um eins. Dein Browser fragt diese Summen auch ab, um sie anzuzeigen. Der Server speichert nichts über dich, keine Punkte und nicht, wer was getan hat. Er nutzt deine IP-Adresse kurz, um zu begrenzen, wie viele Meldungen jemand senden und wie viele Decks jemand hinzufügen kann. Ein selbst gebautes Deck ist davon nie betroffen, solange es nicht veröffentlicht wurde, auch wenn du es teilst oder speicherst.',
    likedDecks:
      'Wenn du ein Deck, das das Spiel für Training, Gegen die Zeit oder Endlos erstellt hat, mit „Gefällt mir“ markierst, sendet dein Browser dem Server seine Deck-ID, einen zufälligen Code, der nichts über dich verrät. Der Server speichert sie mit dem Zeitpunkt, und alle können das Deck dann unter Beliebte Decks finden. Nimmst du das zurück und gefällt das Deck sonst niemandem, löscht der Server es samt seinen Zählern.',
    dayLikes:
      'Wenn du ein Tagesdeck zum ersten Mal schaffst oder mit „Gefällt mir“ markierst, meldet dein Browser dem Server, um welchen Tag es geht, und der Server erhöht die öffentliche Summe der geschafften Spiele oder der „Gefällt mir“ dieses Tages um eins. Um zu zeigen, wie vielen ein Tagesdeck gefällt, fragt dein Browser die Summen des Tages ab: auf der Startseite und nachdem du das Tagesdeck gespielt hast. Unter Beliebte Decks können alle beide Summen sehen. Der Server speichert nur die Summen.',
    recentLikes:
      'Um zu zeigen, was heute und diese Woche beliebt ist, speichert der Server auch, wie oft ein Deck an jedem der letzten sieben Tage mit „Gefällt mir“ markiert wurde. Ältere Tage löscht er, sobald das nächste „Gefällt mir“ eintrifft.',
    browser: 'Was dein Browser speichert',
    saved: 'Das Spiel speichert Folgendes im lokalen Speicher deines Browsers. Nichts davon wird an uns gesendet, außer Punktzahlen oder Decks, die du per Link teilst, deinem Namen, Deck und deinen Punkten, wenn du mit Freunden spielst, für die Summen oben, ob du ein Deck schon gespielt hast, und was der Abschnitt über beliebte Decks und „Gefällt mir“ beschreibt:',
    savedItems: [
      'deine Einstellungen: helles oder dunkles Design und Ton',
      'ob du die Anleitung „How it works“ schon gesehen hast',
      'deine Punkte, Bestleistungen, deinen Verlauf, auch wie deine Duelle ausgingen, und wie viele Spiele du pro Tag spielst',
      'die Decks, die du baust oder speicherst, mit ihren Namen',
      'welche Decks unter Beliebte Decks du kennst, ob du sie gestartet, geschafft, gespeichert oder mit „Gefällt mir“ markiert hast, und die Schlüssel zu deinen eigenen',
      'welche Tagesdecks dir gefallen',
      'den Namen, den du zuletzt in einer Lobby benutzt hast, und deinen Platz darin, bis du den Tab schließt',
      'die Zahl der Sterne auf GitHub',
    ],
    clear:
      'Das alles bleibt, bis du die Daten dieser Seite in den Einstellungen deines Browsers löschst. Dann sind auch deine Punkte weg.',
    emails: 'Wenn du uns schreibst',
    emailUse:
      'Wir nutzen deine E-Mail-Adresse und Nachricht nur, um dir zu antworten, und löschen sie, wenn wir sie nicht mehr brauchen.',
    basis: 'Rechtsgrundlage und Datenübermittlung',
    legalBasis:
      'Rechtsgrundlage ist unser berechtigtes Interesse, eine sichere und funktionierende Seite mit Spielserver zu betreiben, zu wissen, welche Teile davon genutzt werden, beliebte Decks und die Beliebtheit von ihnen und den Tagesdecks zu zeigen, die Zahl der Sterne zu zeigen und Nachrichten zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Was dein Browser speichert, braucht das Spiel, um sich deine Einstellungen und Punkte zu merken.',
    transfer:
      'Netlify, GitHub und Cloudflare verarbeiten Daten in den USA. Alle drei geben an, das EU-U.S. Data Privacy Framework einzuhalten.',
    rights: 'Deine Rechte',
    rightsList:
      'Wenn die DSGVO für dich gilt, kannst du Auskunft über deine Daten verlangen und sie berichtigen, löschen oder ihre Verarbeitung einschränken lassen. Du kannst der Nutzung widersprechen und dich bei der Datenschutzbehörde an deinem Wohnort beschweren.',
    useRights: ['Schreib dafür an ', '. Was in deinem Browser gespeichert ist, sehen wir nicht. Das kannst nur du löschen.'],
    updated: (day) => `Zuletzt geändert: ${day}`,
  },
}
