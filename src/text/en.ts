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
        '777,777 is “siebenhundertsiebenundsiebzigtausendsiebenhundertsiebenundsiebzig”. Read numbers like it and type the digits, alone or with friends.',
    },
    daily: {
      title: 'Daily Deck: Ten New Numbers Every Day – Num Decode',
      description:
        'Ten new spelled-out numbers each day, the same for everyone. Type them in digits, get a grade, and play any day you missed.',
    },
    practice: {
      title: 'Practice German Numbers, No Time Limit – Num Decode',
      description:
        'Read ten spelled-out numbers, type them in digits at your own pace, and get a grade from S+ to F. No account needed.',
    },
    timeAttack: {
      title: 'Time Attack: 90 Seconds of Numbers – Num Decode',
      description:
        'How many long spelled-out numbers can you type in digits in 90 seconds? Every right answer scores, and speed earns more.',
    },
    endless: {
      title: 'Endless: Keep the Clock Running – Num Decode',
      description:
        'Start with 30 seconds. Every number you read and type right adds time, and mistakes take it away.',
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
        'Why is 21 “einundzwanzig”? See how German numbers are formed, with examples, and how to practice reading them in a game.',
    },
    privacy: {
      title: 'Privacy – Num Decode',
      description:
        'What happens to your data when you play Num Decode: who hosts the site, what stays in your browser, and who to contact.',
    },
    changelog: {
      title: 'What’s New – Num Decode',
      description: 'Every release of Num Decode, a game about reading German numbers, one line each.',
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
    menu: 'Menu',
    /** Leads to GitHub, where people choose between a bug and a suggestion. */
    reportIssue: 'Report an issue',
    about: 'About',
    privacy: 'Privacy',
    whatsNew: 'What’s new',
    stars: 'Stars on GitHub',
  },
  /** What this browser has saved, in a dialog from the menu. */
  savedData: {
    title: 'Saved data',
    help: 'This is saved in this browser, not in an account. You can clear it at any time.',
    nothing: 'Nothing is saved yet.',
    games: 'Games, with their scores and bests',
    dailyDecks: 'Daily decks played',
    likes: 'Daily decks you like',
    unsent: 'Plays and likes not sent yet',
    coins: 'Coins',
    bought: 'Themes and sounds you bought',
    name: 'Your name in lobbies',
    lobby: 'The lobby you’re in',
    kept: 'The theme and sound you use are saved too. Clearing keeps them.',
    clear: 'Clear saved data',
    question: 'Clear everything listed here?',
    noUndo: 'This can’t be undone.',
    losesBought: 'You also lose the themes and sounds you bought. The ones you use now stay until you switch.',
    cancel: 'Cancel',
    confirm: 'Clear',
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
      coffee: 'Coffee',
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
      touchtone: 'Touchtone',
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
    daily: 'Daily',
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
    beat: (score: number) => `You beat ${score}!`,
    tied: (score: number) => `You tied with ${score}`,
    stillToBeat: (score: number) => `${score} still to beat`,
  },
  marks: { fast: 'fast', slow: 'slow', retried: 'retried' },
  marksLabel: 'How each number went',

  deckId: {
    deck: (id: string) => `Deck ${id}`,
  },
  /** Marks a game the player quit. */
  quitGame: 'Quit',
  /** Everyone's counts of a daily deck. Only screen readers say them. Others see an icon and the number. */
  likes: {
    /** Read out. The last part says what a filled icon shows. */
    played: (count: number, byYou: boolean) => `Played ${large(count)}${byYou ? ', including you' : ''}`,
    count: (count: number, byYou: boolean) =>
      `${count === 1 ? '1 like' : `${large(count)} likes`}${byYou ? ', including yours' : ''}`,
    like: 'Like this deck',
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
    /** The name of a mode's new deck, on its card. */
    newDeck: 'New deck',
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
    shareDeck: 'Share this deck',
    broken: 'That link doesn’t work',
    brokenHelp: 'Part of it may be missing. Ask your friend to send it again, or pick another game.',
    newGame: 'Play a new game',
  },

  daily: {
    title: 'Daily decks',
    allDays: 'All days',
    showOlder: 'Show older days',
    /** Opens the legend, and is its title. Each entry has a name and what it means. */
    legend: 'What the symbols mean',
    days: 'Days',
    completed: ['Completed', 'Your score is below the date.'],
    missed: ['Missed', 'You can still play it.'],
    today: ['Today', 'The next deck starts at midnight.'],
    numbers: 'Your numbers',
    numbersHelp: 'One small square for each number you solved.',
    fast: ['Fast', 'Right the first time, in under 2 seconds per digit.'],
    slow: ['Slow', 'Right the first time, but slower than that.'],
    retried: ['Retried', 'Right only after a wrong answer.'],
    everyone: 'Everyone',
    plays: ['Plays', 'How many players played it.'],
    likes: ['Likes', 'How many players like it. Play a deck to like it.'],
    youToo: ['You too', 'Green and filled in: you’re one of them.'],
    playToday: 'Play today',
    /** Read out after a day's date. */
    notPlayed: 'not played yet',
    dayMissed: 'missed',
  },

  stats: {
    title: 'Stats',
    glance: 'At a glance',
    allGames: 'All your games',
    stored: (most: number) => `The last ${most} games are stored in this browser.`,
    numbersSolved: 'Numbers solved',
    timePlayed: 'Time played',
    dailyScores: 'Daily deck scores',
    dailyScoresNote: 'First tries only. If you play a past day’s deck today, its score shows on that day.',
    perDay: 'Day by day',
    firstTime: 'Right first time',
    perNumber: 'Time per number',
    bestScore: 'Best score',
    /** Follows the number of games, or what they come to. */
    in30Days: 'in the last 30 days',
    /** Follows the day of the best score. */
    bestIn30Days: 'best in 30 days',
    noScore: 'No score',
    bests: 'Personal bests',
    duels: 'Duels won and lost',
    duelCount: (count: number) => (count === 1 ? '1 duel' : `${count} duels`),
    duelsNote: 'Duels you quit don’t count here.',
    /** The grade of the average game. */
    overallGrade: 'Overall grade',
    grades: 'Your grades',
    graded: (count: number) => (count === 1 ? '1 game with a grade' : `${count} games with a grade`),
    gradesNote: (most: number) =>
      `First tries of daily decks and Practice in your last ${most} games. The overall grade is their average.`,
    dailyDays: 'Daily decks',
    /** The most days in a row. "Streak" already means numbers in a row. */
    longestRun: 'Longest run',
    /** The share of all days since the first daily deck. */
    daysPlayed: 'Days played',
    days: (count: number) => (count === 1 ? '1 day' : `${count} days`),
    noGames: 'No games',
    firstTriesOnly: 'Only the first try of a deck counts here.',
    speed: 'Fast, slow or retried',
    speedNote: 'First tries only, without duels. Fast is under 2 seconds per digit.',
    byLength: 'Right first time by length',
    digits: (count: number) => (count === 1 ? '1 digit' : `${count} digits`),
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
      'Num Decode is a game about German numbers. You read a long spelled-out number and type it in digits, as fast as you can.',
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
      'You can play without an account. There are no ads and no cookies, and we don’t track who you are. Your scores stay in your browser unless you share them or play with friends. We count visits and games, but only as totals. Everyone can see how many players played and like a daily deck, but not that you were one of them. Netlify, which hosts the site, GitHub, which supplies the star count, and Cloudflare, which hosts our server, receive your IP address.',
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
      'The menu shows how many stars the project has on GitHub. When you open it, your browser asks GitHub, Inc. in the United States directly for that number, so GitHub receives your IP address and what your browser says about itself. The number is then kept in your browser for an hour before it asks again. We don’t send GitHub anything about your games.',
    githubPolicy: 'GitHub’s privacy statement',
    live: 'Playing with friends: Cloudflare',
    cloudflare:
      'When you create or join a lobby, your browser connects to our game server, which Cloudflare, Inc. in the United States hosts for us. Cloudflare receives your IP address and what your browser says about itself. The server uses the IP address briefly to limit how many lobbies someone can create or try to join.',
    lobbies:
      'The server stores the name you enter, whether you play or watch, the deck you choose, whether you’ve played it before, whether the host chose a duel and how many points win it, your scores in races and duels, how quickly and correctly you answered, and in a duel how slow your connection is. Everyone in the lobby sees them, so use a nickname if you like. They’re deleted with the lobby, 24 hours after it was created at the latest.',
    cloudflarePolicy: 'Cloudflare’s privacy policy',
    usage: 'Counting visits and games',
    counted:
      'To see what people use, your browser tells our server at Cloudflare when you open a page, start, finish or quit a game, cancel one before your first answer, open or finish How it works, share a deck, or create or share a lobby. It says which kind of page or game, the language, and whether the game is a first try, a replay, a race or a duel. The server adds one to a total for that hour.',
    notCounted:
      'For this, we store only these totals. They contain no IP address, no ID for you or your browser, and no decks, numbers or scores, so we can’t tell who did what, or whether two visits came from the same person. Cloudflare receives your IP address and what your browser says about itself with each message, and the server uses the IP address briefly to limit how many one visitor can send.',
    dailyCounts: 'Played daily decks and likes',
    dayLikes:
      'When you finish a daily deck on your first try, or quit it after your first answer, alone or in a race, or when you like one, your browser tells the server which day it’s for, and the server adds one to that day’s public total of first tries or likes. Your browser asks for these totals to show them: for one day on the home screen, under Daily, on a daily deck’s page and with its result, and for whole months on the home screen, under Daily and, for the daily decks among your games, in Stats. Everyone can see both. The server stores only the totals: nothing about you, no scores, and not who did what. It uses your IP address briefly to limit how many messages one visitor can send. It hears nothing about any other deck, except one you play with friends.',
    resending:
      'If one of these messages doesn’t get through, your browser keeps it and tries again for up to 30 days. Each has a random code of its own, so the server doesn’t count it twice. The server stores the code and when it arrived, but not what it was for, and deletes it after 30 days, when the next message arrives. No code is used for a second message, so they can’t show which messages came from the same person.',
    browser: 'What your browser saves',
    saved: 'The game keeps these in your browser’s local storage. None of it is sent to us, except a score or deck you share in a link, your name, deck and scores when you play with friends, whether you’ve played a deck before, for the totals above, and what the section on played daily decks and likes describes:',
    savedItems: [
      'your settings: theme and sound',
      'your coins and the themes and sounds you bought with them',
      'your scores, personal bests, history, including how your duels went, how many games you play each day and in total, how many numbers you solved and how long you played',
      'which daily decks you liked',
      'finished games and likes the server hasn’t confirmed yet',
      'the name you last used in a lobby and, until you close the tab, your place in it',
      'the GitHub star count',
    ],
    clear: 'They stay in this browser until you clear them, which you can do at any time: open Saved data in the menu. That deletes your scores, your coins and what you bought too, but keeps the theme and sound you use. To delete those as well, delete this site’s data in your browser’s settings. Public totals that already counted you don’t change, and if you play or like a daily deck again after clearing, it’s counted again.',
    emails: 'If you write to us',
    emailUse: 'We use your email address and message only to answer you, and delete them when they’re no longer needed.',
    basis: 'Legal basis and data transfers',
    legalBasis:
      'Under the EU’s data protection law (GDPR), we rely on our legitimate interest in running a secure, working site and game server, knowing which parts of it are used, showing how popular daily decks are, showing the project’s star count and answering messages (Article 6(1)(f)). What your browser saves is needed for the game to remember your settings, scores and coins.',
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
