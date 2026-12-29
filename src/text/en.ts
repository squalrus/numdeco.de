import type { Language } from '../numbers/numberToWords'

/** Everything the player can read or hear in English, the original. Other languages follow its shape. */
export const en = {
  locale: 'en' as Language,

  back: 'Back',
  backToStart: 'Back to start',
  next: 'Next',
  skip: 'Skip',
  close: 'Close',
  play: 'Play',
  playPractice: 'Play Practice',
  playForFun: 'Play again for fun',
  otherGames: 'Other games',
  comingSoon: 'Coming soon',
  tryAgain: 'Try again',
  today: 'Today',
  pointsUnit: 'points',

  modes: { practice: 'Practice', timeAttack: 'Time Attack', endless: 'Endless' },
  dailyDeck: 'Daily deck',
  oneNumber: 'One number',
  handPicked: 'Hand-picked deck',
  seconds: (count: number) => `${count} seconds`,
  secondsToStart: (count: number) => `${count} seconds to start`,
  numbers: (count: number) => (count === 1 ? '1 number' : `${count} numbers`),
  decks: (count: number) => (count === 1 ? '1 deck' : `${count} decks`),
  points: (count: number) => (count === 1 ? '1 point' : `${count} points`),
  /** For example "28 Dec". */
  shortDate: (day: number, month: string) => `${day} ${month}`,

  /** For the browser's title, search results and link previews. The build writes them into the site's HTML. */
  pages: {
    start: {
      title: 'German Numbers Practice Game – Num Decode',
      description:
        'Practice German numbers with a free typing game. Read the long spelled-out number, type the digits, and challenge a friend to beat your score.',
    },
    about: {
      title: 'How German Numbers Work – Num Decode',
      description:
        'Why is 21 “einundzwanzig”? See how German numbers are formed, with examples, and how to practice reading them in a free game.',
    },
    privacy: {
      title: 'Privacy – Num Decode',
      description:
        'What happens to your data when you play Num Decode: who hosts the site, what stays in your browser, and who to contact.',
    },
    changelog: {
      title: 'What’s New – Num Decode',
      description: 'Every release of Num Decode, the German numbers practice game, one line each.',
    },
    deck: {
      title: 'You’ve Been Challenged – Num Decode',
      description: 'Play the same German-style numbers as your friend: read the words, type the digits, beat the score.',
    },
  },

  shell: {
    home: 'Num Decode, start',
    about: 'About',
    privacy: 'Privacy',
    whatsNew: 'What’s new',
    stars: 'Stars on GitHub',
  },
  theme: { light: 'Switch to light mode', dark: 'Switch to dark mode' },
  sound: { on: 'Turn sound on', off: 'Turn sound off' },
  picker: {
    title: 'Number language',
    button: (name: string) => `Number language: ${name}`,
    find: 'Find a language',
    none: 'No language matches.',
  },

  start: {
    tagline: 'Read German-style numbers, type the digits',
    yourScore: 'Your score:',
    playDeck: 'Play a deck',
    howItWorks: 'How it works',
    pastDays: 'Past days',
    history: 'History',
  },

  entry: { answer: 'Your answer', keypad: 'Keypad', clear: 'Clear', enter: 'Enter' },
  game: {
    quit: 'Quit',
    round: (round: number, total: number) => `Number ${round} of ${total}`,
    score: (score: number) => `Score ${score}`,
    lastSeconds: (seconds: number) => `Last ${seconds} s`,
    streakBonus: 'Streak bonus',
    correct: 'Correct',
  },

  result: {
    replayFinished: 'Replay finished',
    firstTryCounts: 'Your first try counts:',
    notRecorded: (score: number) => `This replay: ${score}. It isn’t recorded.`,
    newBest: (before: number) => `New personal best! Before: ${before}`,
    best: (score: number) => `Personal best: ${score}`,
    time: 'Time',
    numbers: 'Numbers',
    accuracy: 'Accuracy',
    toBeat: 'To beat',
    playAgain: 'Play again',
    share: 'Share this game',
    changeMode: 'Change mode',
    beat: (score: number) => `You beat ${score}!`,
    tied: (score: number) => `You tied with ${score}`,
    stillToBeat: (score: number) => `${score} still to beat`,
  },
  marks: { fast: 'fast', slow: 'slow', retried: 'retried' },
  marksLabel: 'How each number went',

  deckId: {
    label: (id: string) => `Deck ID ${id}. Copy it`,
    deck: (id: string) => `Deck ${id}`,
    copy: 'Copy deck ID',
    copied: 'Deck ID copied',
    failed: 'Couldn’t copy',
    failedLong: 'Couldn’t copy the deck ID',
    byHand: 'Copy this deck ID yourself:',
  },
  /** Marks a game the player quit. */
  quitGame: 'Quit',
  playDeck: {
    title: 'Play a deck',
    field: 'Deck ID or link',
    wrong: 'No deck has this ID. Check it for typos.',
    opensOn: (day: string) => `This daily deck opens on ${day}`,
    help: 'A deck ID has 8 letters and digits. You can also paste a link.',
  },

  share: {
    copied: 'Copied',
    copiedLong: 'Copied. Paste it into a message.',
    byHand: 'Copy this link yourself:',
    challenged: 'You’ve been challenged',
    sharedDeck: 'Shared deck',
    scoreToBeat: 'Score to beat',
    newHere: 'New here? See how it works',
    alreadyPlayed: 'You’ve played this deck',
    recordedScore: 'Your recorded score',
    played: (day: string, facts: string) => `Played ${day} · ${facts}`,
    toBeat: (score: number) => `Score to beat: ${score}`,
    /** Goes before and after the score. */
    stays: ['Your recorded score stays ', '. Playing again won’t change it.'],
    shareScore: 'Share my score',
    broken: 'That link doesn’t work',
    brokenHelp: 'Part of it may be missing. Ask your friend to send it again, or pick another game.',
    newGame: 'Play a new game',
  },

  calendar: {
    title: 'Daily decks',
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    previous: 'Previous month',
    next: 'Next month',
    completed: 'Completed',
    missed: 'Missed',
    future: 'Future',
    playToday: 'Play today',
    seeToday: 'See today’s score',
    leaderboard: 'Daily leaderboard',
    /** Read out after a day's number. */
    notOpen: ', not open yet',
    day: (date: number, isToday: boolean, state: string) =>
      `${date}, ${isToday ? 'today, ' : ''}${state}`,
    dayScore: (score: number) => `score ${score}`,
    dayNotPlayed: 'not played yet',
    dayMissed: 'missed',
  },

  history: {
    title: 'History',
    bests: 'Personal bests',
    empty: 'No results yet',
    emptyHelp: 'Every game you play shows up here.',
    replay: 'Replay',
  },

  intro: {
    step: (step: number, total: number) => `Step ${step} of ${total}`,
    /** One for each slide in intro/slides.ts. */
    slides: [
      {
        title: 'Start with a normal number',
        text: 'Forty-seven thousand, the way you’d write it.',
      },
      { title: 'Rule 1: No spaces', text: 'Find every space and hyphen.' },
      { title: 'Rule 1: No spaces', text: 'Close them all up.' },
      { title: 'Rule 2: Swap tens and ones', text: 'Find each pair.' },
      { title: 'Rule 2: Swap tens and ones', text: 'Ones first, joined by “and”.' },
    ],
    tryThree: 'Try three',
    hint: 'Tens and ones are swapped: oneandtwenty is 21.',
    backToShared: 'Back to your shared game',
    done: 'You’ve got it',
    doneHelp: 'Three numbers down. A practice deck is ten, with no time limit.',
  },

  notFound: {
    text: 'You read it right. There’s just no page here.',
    practice: 'Practice instead',
  },

  about: {
    title: 'About Num Decode',
    intro:
      'Num Decode is a free game for practicing German numbers. You read a long spelled-out number and type it in digits, as fast as you can.',
    howToPlay: 'How to play',
    steps: [
      'Read the number on the screen.',
      'Type it in digits, without commas or spaces.',
      'Press Enter. If it’s wrong, try the same number again.',
    ],
    languages:
      'New to German? Start with English (German rules): English words in German order, so 21 is “oneandtwenty”. For real German numbers, choose Deutsch at the top.',
    modes: 'Game modes',
    dailyDeck: 'Ten new numbers each day, the same for everyone.',
    modeHelp: {
      practice: 'Ten numbers with no time limit.',
      timeAttack: 'As many numbers as you can in 90 seconds.',
      endless: 'Start with 30 seconds. Right answers add time, and wrong ones take it away.',
    },
    story: 'The story',
    /** Goes before and after the name of the show. */
    show: [
      'I watched “Zahlen schreiben” on the German show ',
      ' and got completely confused.',
    ],
    long: (number: string, letters: number) =>
      `German numbers are crazy long. ${number} is a single word with ${letters} letters:`,
    order:
      'And you say the ones before the tens, so you can’t even type it in the order you read it. If numbers are this complicated, why not just change the rules for how they’re written? I still don’t understand.',
    built: 'Until someone changes them, I built a place to practice.',
    unofficial: 'Num Decode is unofficial and not connected to the show.',
    planned: [
      'Play live against friends',
      'Daily leaderboard',
      'Build and share your own decks',
      'Audio-only mode',
    ],
    formed: 'How German numbers are formed',
    rules: 'Ones come before tens, joined by “und”. Below a million, everything is one word.',
    /** Goes before and after the word "Million". */
    millions: ['Millions are the exception: ', ' stands apart, with spaces.'],
  },

  privacy: {
    title: 'Privacy',
    summary:
      'You can play without an account. There are no ads, no cookies and no tracking, and your scores stay in your browser. Two companies receive your IP address: Netlify, which hosts the site, and GitHub, which supplies the star count.',
    who: 'Who is responsible',
    /** Goes before the publisher's name, between it and the email address, and after that. */
    publisher: ['Num Decode is published by ', ', based in the United States. For anything about privacy, write to ', '.'],
    hosting: 'Hosting: Netlify',
    netlify:
      'Netlify, Inc. in the United States delivers the site. Like any web server, it receives your IP address, the address of the page you open, the time, and what your browser says about itself. Without that, it couldn’t send you the page or protect the site from attacks.',
    links:
      'The address of a shared deck contains the deck’s ID and usually the sender’s score, but no name.',
    netlifyPolicy: 'Netlify’s privacy policy',
    stars: 'Star count: GitHub',
    github:
      'The footer shows how many stars the project has on GitHub. To get that number, your browser asks GitHub, Inc. in the United States directly, so GitHub receives your IP address and what your browser says about itself. The number is then kept in your browser for an hour before it asks again. We don’t send GitHub anything about your games.',
    githubPolicy: 'GitHub’s privacy statement',
    browser: 'What your browser saves',
    saved: 'The game keeps these in your browser’s local storage. None of it is sent to us, except a score you choose to share in a link:',
    savedItems: [
      'your settings: light or dark mode, sound, and which English rules you chose',
      'whether you’ve seen How it works',
      'your scores, personal bests and history',
      'the GitHub star count',
    ],
    clear: 'They stay until you delete this site’s data in your browser’s settings. That deletes your scores too.',
    emails: 'If you write to us',
    emailUse: 'We use your email address and message only to answer you, and delete them when they’re no longer needed.',
    basis: 'Legal basis and data transfers',
    legalBasis:
      'Under the EU’s data protection law (GDPR), we rely on our legitimate interest in running a secure, working site, showing the project’s star count and answering messages (Article 6(1)(f)). What your browser saves is needed for the game to remember your settings and scores.',
    transfer:
      'Netlify and GitHub process data in the United States. Both state that they follow the EU-U.S. Data Privacy Framework.',
    rights: 'Your rights',
    rightsList:
      'If the GDPR applies to you, you can ask for a copy of your data, and have it corrected, deleted or restricted. You can object to its use, and complain to the data protection authority where you live.',
    /** Goes before and after the email address. */
    useRights: ['To use these rights, write to ', '. We can’t see what’s saved in your browser, so only you can delete that.'],
    updated: (day: string) => `Last updated: ${day}`,
  },
}

export type Text = typeof en
