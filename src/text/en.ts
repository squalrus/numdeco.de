import type { DeckCounts } from '../decks/publishing'
import type { Language } from '../numbers/numberToWords'
import type { SoundChoice } from '../sound/soundStyles'
import type { ThemeId } from '../themes/themes'

/** For counts that can get large, such as "12,000". */
const large = (count: number) => count.toLocaleString('en')

/** Everything the player can read or hear in English, the original. Other languages follow its shape. */
export const en = {
  locale: 'en' as Language,

  back: 'Back',
  backToHome: 'Back to home',
  next: 'Next',
  close: 'Close',
  play: 'Play',
  playPractice: 'Play Practice',
  playForFun: 'Play again for fun',
  tryAgain: 'Try again',
  today: 'Today',
  pointsUnit: 'points',

  modes: { practice: 'Practice', timeAttack: 'Time Attack', endless: 'Endless', duel: 'Duel' },
  dailyDeck: 'Daily deck',
  oneNumber: 'One number',
  handPicked: 'Hand-picked deck',
  seconds: (count: number) => `${count} seconds`,
  secondsToStart: (count: number) => `${count} seconds to start`,
  numbers: (count: number) => (count === 1 ? '1 number' : `${count} numbers`),
  decks: (count: number) => (count === 1 ? '1 deck' : `${count} decks`),
  duration: (hours: number, minutes: number) => (hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`),
  games: (count: number) => (count === 1 ? '1 game' : `${count} games`),
  points: (count: number) => (count === 1 ? '1 point' : `${count} points`),
  /** For example "28 Dec". */
  shortDate: (day: number, month: string) => `${day} ${month}`,

  /** For the browser's title, search results and link previews. The build writes them into the site's HTML. */
  pages: {
    start: {
      title: 'German Numbers Practice Game – Num Decode',
      description:
        '777,777 is “siebenhundertsiebenundsiebzigtausendsiebenhundertsiebenundsiebzig”. Practice numbers like it in a free typing game, alone or with friends.',
    },
    daily: {
      title: 'Daily Deck: Ten New Numbers Every Day – Num Decode',
      description:
        'Ten new spelled-out numbers each day, the same for everyone. Type them in digits, get a grade, and compare your score with friends.',
    },
    practice: {
      title: 'Practice German Numbers, No Time Limit – Num Decode',
      description:
        'Read ten spelled-out numbers, type them in digits at your own pace, and get a grade from S+ to F. Free, with no account.',
    },
    timeAttack: {
      title: 'Time Attack: 90 Seconds of Numbers – Num Decode',
      description:
        'How many long spelled-out numbers can you type in digits in 90 seconds? A free German numbers game.',
    },
    endless: {
      title: 'Endless: Keep the Clock Running – Num Decode',
      description:
        'Start with 30 seconds. Every number you read and type right adds time, and mistakes take it away.',
    },
    pastDays: {
      title: 'Past Daily Decks – Num Decode',
      description:
        'Missed a day? Play any earlier daily deck of ten spelled-out numbers.',
    },
    playDeck: {
      title: 'Play a Deck – Num Decode',
      description:
        'Play any deck of numbers by its ID or link.',
    },
    popularDecks: {
      title: 'Popular Decks – Num Decode',
      description:
        'Decks of spelled-out numbers that other players liked or published, the most popular first.',
    },
    myDecks: {
      title: 'My Decks – Num Decode',
      description:
        'Build your own deck of numbers, to play and to share.',
    },
    history: {
      title: 'Stats – Num Decode',
      description:
        'Your progress, personal bests and games in this browser.',
    },
    lobby: {
      title: 'Play with Friends – Num Decode',
      description: 'Create a lobby or join one with a code. Play the same numbers as your friends at the same time, or be the fastest in a duel.',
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
    style: {
      title: 'Visual Patterns – Num Decode',
      description: 'The colours, buttons, icons and text styles of Num Decode, for the people who design it.',
    },
    deck: {
      title: 'You’ve Been Challenged – Num Decode',
      description: 'Play the same German-style numbers as your friend: read the words, type the digits, beat the score.',
    },
  },

  shell: {
    home: 'Num Decode, home',
    /** Leads to GitHub, where people choose between a bug and a suggestion. */
    reportIssue: 'Report an issue',
    about: 'About',
    privacy: 'Privacy',
    whatsNew: 'What’s new',
    stars: 'Stars on GitHub',
  },
  theme: {
    light: 'Switch to light mode',
    dark: 'Switch to dark mode',
    choose: 'Choose a theme',
    groups: { light: 'Light themes', dark: 'Dark themes' },
    names: {
      light: 'Light',
      dark: 'Dark',
      mint: 'Mint',
      ocean: 'Ocean',
      grayscale: 'Grayscale',
      sepia: 'Sepia',
      forest: 'Forest',
      rose: 'Rose',
      sunset: 'Sunset',
      vaporwave: 'Vaporwave',
      lime: 'Lime',
      cyberpunk: 'Cyberpunk',
      amber: 'Amber',
      outrun: 'Outrun',
      eighties: '80s',
      neon: 'Neon',
      darkwave: 'Darkwave',
    } satisfies Record<ThemeId, string>,
  },
  store: {
    title: 'Store',
    sounds: 'Sounds',
    /** On the button in the header, which has little room. */
    amount: (count: number) => (count > 999 ? '999+' : String(count)),
    coins: (count: number) => (count === 1 ? '1 coin' : `${large(count)} coins`),
    balance: (count: number) => (count === 1 ? 'You have 1 coin.' : `You have ${large(count)} coins.`),
    help: 'Every game you finish earns one coin.',
    owned: 'Yours',
  },
  sound: {
    on: 'Turn sound on',
    off: 'Turn sound off',
    choose: 'Choose a sound',
    listen: (name: string) => `Listen to ${name}`,
    names: {
      off: 'Off',
      on: 'On',
      marimba: 'Marimba',
      bells: 'Bells',
      frog: 'Frog',
      alarmClock: 'Alarm',
      duck: 'Duck',
      arcade: 'Arcade',
      fantasy: 'Fantasy',
      synth: 'Synth',
      cartoon: 'Cartoon',
      ufo: 'UFO',
    } satisfies Record<SoundChoice, string>,
  },
  picker: {
    title: 'Number language',
    button: (name: string) => `Number language: ${name}`,
    find: 'Find a language',
    none: 'No language matches.',
  },

  start: {
    tagline: 'Read German-style numbers, type the digits',
    /** What today's deck is, below its name. */
    dailyHelp: '10 new numbers, same for everyone',
    /** The button for someone's first game. */
    playDaily: 'Play today’s deck',
    yourScore: 'Your score',
    seeResult: 'See result',
    recentDays: 'Recent daily decks',
    allPastDays: 'All past days',
    modes: 'Game modes',
    noEnd: 'No end',
    howItWorks: 'How it works',
  },

  nav: {
    /** The navigation's name, for screen readers. */
    label: 'Main',
    start: 'Home',
    decks: 'Decks',
    /** For narrow phones. Wide screens say "Play with friends". */
    friends: 'Friends',
    inLobby: (code: string) => `Play with friends, in lobby ${code}`,
    /** Goes before the code, such as "Lobby K7PQ". */
    lobby: 'Lobby',
    leave: 'Leave',
    reallyLeave: (code: string) => `Leave lobby ${code}?`,
    stay: 'Stay',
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
    /** Goes before the letter, such as "A+". */
    grade: 'Grade',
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
    /** Beside My decks and Popular. */
    short: 'Play',
    field: 'Deck ID or link',
    wrong: 'No deck has this ID. Check it for typos.',
    opensOn: (day: string) => `This daily deck opens on ${day}`,
    help: 'A deck is a list of numbers to play. Type its ID, such as wrb1-w7v9, or paste a longer ID or a link.',
  },

  myDecks: {
    title: 'My decks',
    none: 'A deck is a list of numbers to play. Build one from any numbers you like.',
    newDeck: 'New deck',
    newName: (count: number) => `My deck ${count}`,
    addOne: 'Add',
    full: (most: number) => `This deck is full. A deck holds up to ${most} numbers.`,
    typeNumber: 'Add a number',
    typeHelp: (digits: number) => `Type it in digits, such as 100010. It can have up to ${digits}.`,
    double: 'This number is already in the deck.',
    name: 'Name',
    nameHelp: 'Only you see the name. It isn’t part of the link.',
    moveUp: (value: number) => `Move ${value} up`,
    moveDown: (value: number) => `Move ${value} down`,
    remove: (value: number) => `Remove ${value}`,
    share: 'Share this deck',
    delete: 'Delete deck',
    reallyDelete: 'Really? Press again',
  },

  /** For listed decks: those their makers published, and generated ones someone likes. */
  published: {
    /** Beside "My decks", under the title "Decks". */
    short: 'Popular',
    loading: 'Loading…',
    none: 'No decks here yet. Like one after you’ve played it, or build one under My decks and publish it.',
    /** The groups of buttons that narrow the list down. */
    type: 'Type of game',
    period: 'Time',
    allTypes: 'All',
    builtDecks: 'Built by players',
    periods: { today: 'Today', week: 'This week', all: 'All time' },
    noList: 'Couldn’t load the popular decks. Check your connection and try again.',
    counts: ({ started, completed, likes }: DeckCounts) =>
      `Started ${large(started)} · Finished ${large(completed)} · Liked ${large(likes)}`,
    /** In the list, below the likes. */
    finished: (count: number) => `Finished ${large(count)}`,
    like: 'Like this deck',
    /** Only screen readers say it. Others see an icon and the number. */
    dayLikes: (count: number) => (count === 1 ? '1 like' : `${large(count)} likes`),
    publish: 'Publish this deck',
    publishHelp:
      'Anyone can then find and play it under Popular decks, and see how often it’s finished and liked. Its name stays private.',
    takeDown: 'Take it down',
    takeDownHelp: 'This deck is published. Taking it down also deletes its counts.',
    locked: 'To change the numbers, take the deck down first.',
    problems: {
      taken: 'Someone has already published a deck with exactly these numbers.',
      tooMany: 'That was a lot at once. Wait a minute and try again.',
      failed: 'Couldn’t reach the server. Check your connection and try again.',
    },
  },

  lobby: {
    title: 'Play with friends',
    join: (code: string) => `Join lobby ${code}`,
    name: 'Your name',
    watchOnly: 'Only watch',
    watchHelp: 'For a big screen at a party, for example.',
    create: 'Create a lobby',
    creating: 'Creating…',
    haveCode: 'Have a code?',
    joinButton: 'Join',
    problems: {
      name: 'Enter a name so others know who you are.',
      code: 'A lobby code has 4 characters. Check it for typos.',
      outdated: 'There’s a new version. Reload the page and try again.',
      tooMany: 'You’ve created a lot of lobbies. Wait a minute and try again.',
      failed: 'Couldn’t reach the game server. Check your connection and try again.',
    },
    connecting: (code: string) => `Joining ${code}…`,
    noConnection: 'Can’t reach the game server. Still trying.',
    lost: 'Connection lost. Reconnecting…',
    code: 'Lobby code',
    /** Below the code, with the address where to type it in. */
    howToJoin: (address: string) => `Join at ${address}`,
    invite: 'Invite friends',
    invitation: 'Join my lobby in Num Decode! Who’s fastest at reading German-style numbers?',
    players: (count: number) => `Players (${count})`,
    spectators: (count: number) => `Watching (${count})`,
    you: 'You',
    host: 'Host',
    away: 'Away',
    /** Marks someone who may know the chosen deck's numbers. */
    played: 'Played this deck before',
    qrCode: 'QR code with the link to this lobby',
    remove: (name: string) => `Remove ${name}`,
    watchInstead: 'Watch instead',
    playInstead: 'Play instead',
    roleFull: {
      player: 'There’s no room for another player.',
      spectator: 'There’s no room for another spectator.',
    },
    noDeck: 'The host is choosing a game.',
    chooseGame: 'Choose a game',
    /** On the card of each game the host can choose, and of the chosen one. */
    choose: 'Choose',
    chosen: 'Chosen',
    start: 'Start',
    waitingFor: (host: string) => `Waiting for ${host} to start`,
    needsPlayer: 'At least one person has to play.',
    leave: 'Leave lobby',
    another: 'Join or create a lobby',
    reload: 'Reload',
    useHere: 'Play here instead',
    /** Why someone is no longer in a lobby. */
    endings: {
      notFound: { title: 'No lobby has this code', help: 'It may have ended. Check the code, or ask your friend for a new one.' },
      full: { title: 'This lobby is full', help: 'Try again when someone has left.' },
      removed: { title: 'You’re no longer in this lobby', help: 'The host removed you.' },
      replaced: { title: 'Open somewhere else', help: 'You’re in this lobby in another tab or window.' },
      ended: { title: 'This lobby has ended', help: 'Create a new one to keep playing.' },
      outdated: { title: 'There’s a new version', help: 'Reload the page to get back to the lobby.' },
    },
  },

  race: {
    getReady: 'Get ready',
    leaderboard: 'Leaderboard',
    finished: 'You’re done',
    running: 'Game in progress',
    waiting: 'Waiting for everyone to finish.',
    playNext: 'You can play in the next game.',
    over: 'Game over',
    youWin: 'You win!',
    wins: (name: string) => `${name} wins!`,
    tie: 'It’s a tie!',
    again: 'Play again',
    toLobby: 'Back to the lobby',
    end: 'End the game for everyone',
  },

  /** Texts for a duel that a race doesn't share. */
  duel: {
    needsPlayers: 'A duel needs at least two players.',
    help: 'Everyone answers each number once. The fastest right answer gets the point.',
    pointsToWin: 'Points to win',
    firstTo: (points: number) => `First to ${points}`,
    /** The fewest and the most points the host can choose. */
    firstToAny: (fewest: number, most: number) => `First to ${fewest}–${most} points`,
    /** Around the buttons that choose the points, as in "First to 4 points". */
    targetBefore: 'First to',
    targetAfter: 'points',
    players: (count: number) => `${count} players`,
    standings: 'Points',
    /** After answering, until everyone has. */
    waiting: 'Waiting for the other answers.',
    answered: 'Answered',
    /** While the answers are revealed one by one. */
    whoGotIt: 'Who got it?',
    lastNumber: 'Answers to the last number',
    wrong: 'Wrong',
    noAnswer: 'No answer',
    yourPoint: 'Your point!',
    point: (name: string) => `${name} gets the point`,
    nobody: 'Nobody got it',
    nextIn: (seconds: number) => `Next number in ${seconds}`,
    watching: 'You’re watching.',
    playNext: 'You can play in the next duel.',
    over: 'Duel over',
    won: 'Won',
    lost: 'Lost',
    again: 'Duel again',
    end: 'End the duel for everyone',
  },

  /** Above the card on a deck's or a mode's own page. */
  deckPage: {
    ready: 'Ready to play?',
    firstTry: 'Your first try is the one that counts.',
    beat: (score: number) => `Beat ${score} points on the same numbers. Your first try is the one that counts.`,
    played: 'How you did',
    playedHelp: 'Your first try counts, but you can play again as often as you like.',
    /** On a new deck's card. */
    scoring: 'Quick answers in a row score the most.',
  },

  share: {
    /** The last line of a shared game, above its link. */
    beatMe: 'Can you beat me on the same numbers?',
    copied: 'Copied',
    copiedLong: 'Copied. Paste it into a message.',
    byHand: 'Copy this link yourself:',
    challenged: 'You’ve been challenged',
    madeForYou: 'A deck made for you',
    sharedDeck: 'Shared deck',
    scoreToBeat: 'Score to beat',
    newHere: 'New here? See how it works',
    /** In place of a score. */
    notPlayed: 'Not played yet',
    playedOn: (day: string) => `Played ${day}`,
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
    /** Read out after a day's number. */
    notOpen: ', not open yet',
    day: (date: number, isToday: boolean, state: string) =>
      `${date}, ${isToday ? 'today, ' : ''}${state}`,
    dayScore: (score: number) => `score ${score}`,
    dayNotPlayed: 'not played yet',
    dayMissed: 'missed',
  },

  stats: {
    title: 'Stats',
    /** Opens the page of a game's deck. */
    view: 'View',
    lastGames: (count: number) => `Your last ${count} games`,
    /** Used until there are more games than fit. */
    storedGames: (count: number) => (count === 1 ? 'Your first game' : `All your ${count} games`),
    stored: (most: number) => `The last ${most} games are stored in this browser.`,
    numbersSolved: 'Numbers solved',
    firstTime: 'Right first time',
    perNumber: 'Time per number',
    timePlayed: 'Time played',
    gamesPerDay: 'Games per day',
    /** Follows the number of games. */
    in30Days: 'in the last 30 days',
    bestPerDay: 'Best score per day',
    /** Follows the day of the best score. */
    bestIn30Days: 'best in 30 days',
    /** Follows the line above, if there are duels. */
    withoutDuels: 'These numbers leave out duels.',
    noScore: 'No score',
    bests: 'Personal bests',
    /** Daily decks. "Streak" already means numbers in a row. */
    dailyRuns: 'Daily decks in a row',
    currentRun: 'Now',
    longestRun: 'Longest',
    days: (count: number) => (count === 1 ? '1 day' : `${count} days`),
    progress: 'Progress by week',
    thisWeek: 'This week',
    /** The day is the week's Monday, such as "28 Dec". */
    weekOf: (day: string) => `Week of ${day}`,
    noGames: 'No games',
    firstTriesOnly: 'Only the first try of a deck counts here.',
    byLength: 'Right first time by length',
    digits: (count: number) => (count === 1 ? '1 digit' : `${count} digits`),
    missed: 'Numbers missed most',
    missedTimes: (count: number) => (count === 1 ? 'Missed once' : `Missed ${count} times`),
    games: 'Games',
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
        text: 'This is how you’d write it in English.',
      },
      { title: 'Rule 1: Remove spaces', text: 'Find every space and hyphen.' },
      { title: 'Rule 1: Spaces removed', text: 'Close them all up.' },
      { title: 'Rule 2: Swap tens and ones', text: 'Find each pair.' },
      { title: 'Rule 2: Tens and ones swapped', text: 'Ones first, joined by “and”.' },
    ],
    tryThree: 'Try three numbers',
    gotIt: 'Got it',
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
      'New to German? Start with English, which uses English words in German order, so 21 is “oneandtwenty”. For real German numbers, choose Deutsch at the top.',
    modes: 'Game modes',
    dailyDeck: 'Ten new numbers each day, the same for everyone.',
    modeHelp: {
      practice: 'Ten numbers with no time limit.',
      timeAttack: 'As many numbers as you can in 90 seconds.',
      endless: 'Start with 30 seconds. Right answers add time, and wrong ones take it away.',
      duel: 'With friends: everyone answers each number once, and the fastest right answer gets the point.',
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
    formed: 'How German numbers are formed',
    rules: 'Ones come before tens, joined by “und”. Below a million, everything is one word.',
    /** Goes before and after the word "Million". */
    millions: ['Millions are the exception: ', ' stands apart, with spaces.'],
  },

  privacy: {
    title: 'Privacy',
    summary:
      'You can play without an account. There are no ads and no cookies, and we don’t track who you are. Your scores stay in your browser unless you share them or play with friends. We count visits and games, but only as totals. If you publish a deck, or like one the game made, everyone can see it and how popular it is, but not that it was you. Netlify, which hosts the site, GitHub, which supplies the star count, and Cloudflare, which hosts our server, receive your IP address.',
    who: 'Who is responsible',
    /** Goes before the publisher's name, between it and the email address, and after that. */
    publisher: ['Num Decode is published by ', ', based in the United States. For anything about privacy, write to ', '.'],
    hosting: 'Hosting: Netlify',
    netlify:
      'Netlify, Inc. in the United States delivers the site. Like any web server, it receives your IP address, the address of the page you open, the time, and what your browser says about itself. Without that, it couldn’t send you the page or protect the site from attacks.',
    links:
      'The address of a shared deck contains the deck’s ID and usually the sender’s score, and whether the deck is under Popular decks, but no name.',
    netlifyPolicy: 'Netlify’s privacy policy',
    stars: 'Star count: GitHub',
    github:
      'The footer shows how many stars the project has on GitHub. To get that number, your browser asks GitHub, Inc. in the United States directly, so GitHub receives your IP address and what your browser says about itself. The number is then kept in your browser for an hour before it asks again. We don’t send GitHub anything about your games.',
    githubPolicy: 'GitHub’s privacy statement',
    live: 'Playing with friends: Cloudflare',
    cloudflare:
      'When you create or join a lobby, your browser connects to our game server, which Cloudflare, Inc. in the United States hosts for us. Cloudflare receives your IP address and what your browser says about itself. The server uses the IP address briefly to limit how many lobbies someone can create or try to join.',
    lobbies:
      'The server stores the name you enter, whether you play or watch, the deck you choose, whether you’ve played it before, whether the host chose a duel and how many points win it, your scores in races and duels, how quickly and correctly you answered, and in a duel how slow your connection is. Everyone in the lobby sees them, so use a nickname if you like. They’re deleted with the lobby, 24 hours after it was created at the latest.',
    cloudflarePolicy: 'Cloudflare’s privacy policy',
    usage: 'Counting visits and games',
    counted:
      'To see what people use, your browser tells our server at Cloudflare when you open a page, start, finish or quit a game, cancel one before your first answer, open or finish How it works, share a deck, copy a deck’s ID, or create or share a lobby. It says which kind of page or game, the language, and whether the game is a first try, a replay, a race or a duel. The server adds one to a total for that hour.',
    notCounted:
      'For this, we store only these totals. They contain no IP address, no ID for you or your browser, and no decks, numbers or scores, so we can’t tell who did what, or whether two visits came from the same person. Cloudflare receives your IP address and what your browser says about itself with each message, and the server uses the IP address briefly to limit how many one visitor can send.',
    published: 'Popular decks and likes',
    publishing:
      'If you publish a deck you built, our server at Cloudflare stores its deck ID, which contains its numbers, the time, and a random key that lets your browser take it down. Everyone can see the deck and its counts, but not its name or who made it. It stays until you take it down, which deletes its counts too.',
    deckCounts:
      'When you start, finish or like a deck your browser knows is under Popular decks, alone or in a race, it tells the server, which adds one to that deck’s public total. Your browser also asks for these totals to show them. The server stores nothing about you, no scores, and not who did what. It uses your IP address briefly to limit how many messages one visitor can send, and how many decks they can add. A deck someone built is never part of this unless its maker published it, even if you share it.',
    likedDecks:
      'If you like a deck the game made for Practice, Time Attack or Endless, your browser sends the server its deck ID, a random code that says nothing about you. The server stores it with the time, and everyone can then find the deck under Popular decks. If you take your like back and nobody else likes the deck, the server deletes it and its counts.',
    dayLikes:
      'When you finish a daily deck on your first try, alone or in a race, or like one, your browser tells the server which day it’s for, and the server adds one to that day’s public total of finished games or likes. Your browser asks for a day’s totals to show its likes, on the home screen and after you’ve played that day’s deck. Under Popular decks, everyone can see both. The server stores only the totals.',
    recentLikes:
      'To show what’s popular today and this week, the server also stores how many likes each deck got on each of the last seven days. It deletes older days when the next like arrives.',
    resending:
      'If one of these messages doesn’t get through, your browser keeps it and tries again for up to 30 days. Each has a random code of its own, so the server doesn’t count it twice. The server stores the code and when it arrived, but not what it was for, and deletes it after 30 days, when the next message arrives. No code is used for a second message, so they can’t show which messages came from the same person.',
    browser: 'What your browser saves',
    saved: 'The game keeps these in your browser’s local storage. None of it is sent to us, except a score or deck you share in a link, your name, deck and scores when you play with friends, whether you’ve played a deck before, for the totals above, and what the section on popular decks and likes describes:',
    savedItems: [
      'your settings: theme and sound',
      'your coins and the themes and sounds you bought with them',
      'your scores, personal bests, history, including how your duels went, and how many games you play each day',
      'the decks you build, with their names',
      'which decks under Popular decks you’ve come across, whether you’ve started, finished or liked them, and the keys to your own',
      'which daily decks you liked',
      'finished games and likes the server hasn’t confirmed yet',
      'the name you last used in a lobby and, until you close the tab, your place in it',
      'the GitHub star count',
    ],
    clear: 'They stay until you delete this site’s data in your browser’s settings. That deletes your scores, your coins and what you bought too.',
    emails: 'If you write to us',
    emailUse: 'We use your email address and message only to answer you, and delete them when they’re no longer needed.',
    basis: 'Legal basis and data transfers',
    legalBasis:
      'Under the EU’s data protection law (GDPR), we rely on our legitimate interest in running a secure, working site and game server, knowing which parts of it are used, showing popular decks and how popular they and daily decks are, showing the project’s star count and answering messages (Article 6(1)(f)). What your browser saves is needed for the game to remember your settings, scores and coins.',
    transfer:
      'Netlify, GitHub and Cloudflare process data in the United States. All three state that they follow the EU-U.S. Data Privacy Framework.',
    rights: 'Your rights',
    rightsList:
      'If the GDPR applies to you, you can ask for a copy of your data, and have it corrected, deleted or restricted. You can object to its use, and complain to the data protection authority where you live.',
    /** Goes before and after the email address. */
    useRights: ['To use these rights, write to ', '. We can’t see what’s saved in your browser, so only you can delete that.'],
    updated: (day: string) => `Last updated: ${day}`,
  },
}

export type Text = typeof en
