export type TopicSeed = {
  date: string;
  hour: number;
  title: string;
  trial: boolean;
  newProposal: boolean;
  youtubeUrl: string;
  videoTitle: string;
  channelName: string;
  duration: string;
  concept: string;
  hostTips: string;
  questions: [string, string, string, string, string];
};

export const TOPIC_SEED: TopicSeed[] = [
  {
    date: "2027-01-21",
    hour: 19,
    title: "Why do we put things off?",
    trial: true,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=FWTNMzK9vG4",
    videoTitle: "Why you procrastinate even when it feels bad",
    channelName: "TED-Ed",
    duration: "5:45",
    concept:
      "Procrastination is less about laziness than the brain treating a dreaded task like a threat and dodging it. Being hard on yourself makes it worse; breaking the task down and being kinder to yourself helps.",
    hostTips:
      "Animated TED-Ed lesson that explains the brain side of putting things off and leaves room for everyone's own stories.",
    questions: [
      "What's something you're putting off right now, and what do you do instead?",
      "The video says we put off tasks that bring up dread, feeling incompetent, or insecurity. Which feeling shows up for you?",
      "It says many people procrastinate because they care too much and fear falling short. Does that match you?",
      "Is procrastination ever useful, like waiting until an idea settles?",
      "What actually gets you started: pressure, a smaller first step, or someone counting on you?",
    ],
  },
  {
    date: "2027-01-24",
    hour: 14,
    title: "Are we lonelier than we admit?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=zQEC9diyl-Y",
    videoTitle: "Loneliness and Our Craving for Community",
    channelName: "The School of Life",
    duration: "7:31",
    concept:
      "Many of us are sadder and more restless than we need to be because what's missing is community. The video argues modern life asks one partner to be everything, and imagines living among a close group of 20 or 30 people.",
    hostTips:
      "A School of Life film on loneliness as a lack of community, a different angle from the 2021 loneliness session.",
    questions: [
      "When did you last feel part of a group, not just around people?",
      "Do we expect too much from one partner or a few friends?",
      "The video links chasing success and fame to a hunger for connection. Do you buy that?",
      "Why is it so hard to drop in on people unannounced these days?",
      "Would you ever live somewhere with shared meals and shared spaces? What would you give up?",
    ],
  },
  {
    date: "2027-01-28",
    hour: 19,
    title: "Why is it so hard to change our minds?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=58jHhNzUHm4",
    videoTitle: "How can you change someone's mind? (hint: facts aren't always enough) - Hugo Mercier",
    channelName: "TED-Ed",
    duration: "4:39",
    concept:
      "Arguments change minds in some cases and backfire in others. They work better when they take into account what the other person already believes, who they trust, and what they value.",
    hostTips: "Animated TED-Ed lesson built around why arguments land or backfire, easy to debate.",
    questions: [
      "When did someone actually change your mind, and how did they do it?",
      "Why do facts sometimes make people dig in harder?",
      "Who do you trust enough to let them change your view?",
      "Is it fair to shape an argument around what the other person values, or is that manipulation?",
      "What's a belief you held strongly and later dropped?",
    ],
  },
  {
    date: "2027-01-31",
    hour: 14,
    title: "What makes a place feel like home?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=HY-E7l_Gfe4",
    videoTitle: "What Your Home Says About You...",
    channelName: "The School of Life",
    duration: "5:09",
    concept:
      "Making a home is one of the most meaningful things we do: we fill it with objects that reflect our values back to us. After a long time away we ache to get back, because home helps us remember who we are.",
    hostTips: "School of Life film on why home matters, tied to identity rather than decor tips.",
    questions: [
      "What makes a place feel like home to you?",
      "Is there an object in your home you'd never give up? Why that one?",
      "Can a place feel like home if you don't own anything in it?",
      "The video says we go home to remember who we are. Does that ring true?",
      "Do people who've moved a lot feel at home differently?",
    ],
  },
  {
    date: "2027-02-04",
    hour: 19,
    title: "Which conversations are we avoiding?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=5lKfPnIvf3Q",
    videoTitle: "How To Communicate More Honestly",
    channelName: "The School of Life",
    duration: "4:09",
    concept:
      "We try almost anything to avoid saying how we truly feel or what we honestly want, because saying it seems too dangerous. The video argues we should take that risk more often.",
    hostTips:
      "Short School of Life film about why we dodge saying what we feel, which is the heart of this topic.",
    questions: [
      "What's a conversation you've been putting off?",
      "Why does saying what we want feel dangerous?",
      "Is hinting ever kinder than saying it straight?",
      "When did being honest with someone go better than you feared?",
      "Are there things better left unsaid?",
    ],
  },
  {
    date: "2027-02-07",
    hour: 14,
    title: "Is being busy a way of hiding?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=LFsVUWDNNT8",
    videoTitle: "The Real Reason We Work So Hard",
    channelName: "The School of Life",
    duration: "2:01",
    concept:
      "We say we work hard because we have to, but the video suggests busyness also keeps us from stillness, from our own thoughts, and from questions we don't want to face.",
    hostTips:
      "Two-minute School of Life film that says straight out that we work hard partly to avoid stillness.",
    questions: [
      "How busy was your last week, and how much of it felt necessary?",
      "Do you feel uneasy when you have nothing to do?",
      "The video says we use noise from outside to drown out what's inside. Have you done that?",
      "Is being busy a badge of honor where you live or work?",
      "What would you have to face if you slowed down for a month?",
    ],
  },
  {
    date: "2027-02-11",
    hour: 19,
    title: "Can you disagree with someone and still belong?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=bNBhOtu0D50",
    videoTitle: "Dare to disagree - Margaret Heffernan",
    channelName: "TED-Ed",
    duration: "8:45",
    concept:
      "Most people avoid conflict, but good disagreement is how we think better together. Alice Stewart and her statistician George Kneale, whose job was to prove her wrong, show the value of thinking partners who aren't echo chambers.",
    hostTips:
      "Well-known TED talk on constructive disagreement, with stories that open up belonging and speaking up.",
    questions: [
      "Who's someone you disagree with but still respect?",
      "Have you ever kept quiet about a worry because you didn't want conflict?",
      "Is disagreeing well a kind of care, as the talk suggests?",
      "Why do groups end up agreeing with themselves?",
      "Can you stay close to someone whose views you really dislike?",
    ],
  },
  {
    date: "2027-02-14",
    hour: 14,
    title: "What do we owe strangers?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=7Z8TyGKOLys",
    videoTitle: "Would you pass the wallet test?",
    channelName: "TED-Ed",
    duration: "5:34",
    concept:
      "In a worldwide lost-wallet experiment, people returned wallets with cash more often than wallets without it, the opposite of what economists predicted. Seeing yourself as an honest person seems to push you to act honestly.",
    hostTips:
      "Animated TED-Ed lesson on a surprising honesty experiment, a natural way into what we owe strangers.",
    questions: [
      "If you found a wallet on the street, what would you do?",
      "Why might people return a wallet more often when it has money in it?",
      "What do we owe a stranger we'll never meet?",
      "Does thinking of yourself as honest change how you act?",
      "When has a stranger helped you, or let you down?",
    ],
  },
  {
    date: "2027-02-18",
    hour: 19,
    title: "What should we forgive, and what shouldn't we?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=d-K5btaxEFY",
    videoTitle: "How To Forgive",
    channelName: "The School of Life",
    duration: "3:35",
    concept:
      "Forgiving is hard because we're often the ones in the right. The video offers two ideas: people became who they are through troubles we can't see, and we all have faults of our own and will one day need forgiving too.",
    hostTips: "Short School of Life film on why forgiving is hard and what makes it possible.",
    questions: [
      "Is there something you found hard to forgive?",
      "Does understanding why someone acted badly make forgiving easier?",
      "Are there things that shouldn't be forgiven?",
      "Is forgiving mostly for the other person or for yourself?",
      "Does forgiving mean letting someone back in?",
    ],
  },
  {
    date: "2027-02-21",
    hour: 14,
    title: "How much of who we are do we actually choose?",
    trial: false,
    newProposal: false,
    youtubeUrl: "https://www.youtube.com/watch?v=xxrmOHJQRSs",
    videoTitle: "SARTRE ON: Bad Faith",
    channelName: "The School of Life",
    duration: "3:38",
    concept:
      "Sartre's 'bad faith' is lying to ourselves about our own freedom, acting as if we have no choice. The video treats that self-deception as something that undermines our chances of fulfillment.",
    hostTips:
      "Short School of Life philosophy film on self-deception about freedom, a fresh angle after the 2025 free will session.",
    questions: [
      "When have you said 'I have no choice' when you actually did?",
      "How much of who you are feels chosen, and how much given?",
      "Is it comforting or scary to think we're free?",
      "Do roles like job, parent, or partner make us act as if we can't change?",
      "Can blaming circumstances ever be honest?",
    ],
  },
  {
    date: "2027-02-25",
    hour: 19,
    title: "What do we want from work besides money?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=H91JDqeR_jg",
    videoTitle: "How to Find Meaningful Work",
    channelName: "The School of Life",
    duration: "5:32",
    concept:
      "It isn't only money we want from work; we also need it to feel meaningful. The video asks what meaningful work actually is and where to find more of it.",
    hostTips:
      "School of Life film that opens on exactly this question: it isn't only money we want from work.",
    questions: [
      "What do you get from work besides a paycheck?",
      "What would make your work feel meaningful?",
      "Can a job be meaningful even if nobody notices it?",
      "Would you take less money for more meaning?",
      "Is expecting work to be meaningful a luxury?",
    ],
  },
  {
    date: "2027-02-28",
    hour: 14,
    title: "Why do we compare ourselves to other people?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=oVzEtg5Qil4",
    videoTitle: "The Uses of Envy",
    channelName: "The School of Life",
    duration: "2:23",
    concept:
      "We usually treat envy as purely negative, but the video argues it's an emotion to accept and, carefully, learn from, because it points to what we actually want.",
    hostTips:
      "Short School of Life film that turns envy into something to learn from. Short, so there's lots of room to talk.",
    questions: [
      "Who do you compare yourself to most?",
      "Is envy always a bad thing?",
      "Can envying someone tell you what you really want?",
      "Has social media changed who we compare ourselves with?",
      "When did someone else's success make you happy instead of envious?",
    ],
  },
  {
    date: "2027-03-04",
    hour: 19,
    title: "What would we do with more free time?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=BSSqhe7mT2Y",
    videoTitle: "The Dangers of Having Too Little To Do",
    channelName: "The School of Life",
    duration: "5:03",
    concept:
      "We long to finish our work so we can have free time, but the video says empty time can bring on unease and self-doubt, because being busy protects us from those feelings.",
    hostTips:
      "School of Life film on why free time can be harder than we expect, a good twist on this topic.",
    questions: [
      "If you had a free month, what would you do with it?",
      "Have you ever felt flat or restless on vacation or after finishing something big?",
      "Why is doing nothing hard for some people?",
      "Is retirement something to look forward to or worry about?",
      "What does your ideal free day look like?",
    ],
  },
  {
    date: "2027-03-07",
    hour: 14,
    title: "Is it ever right to lie to protect someone?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=v1E0xsiYMr0",
    videoTitle: "Can Lying ever be Kind?",
    channelName: "The School of Life",
    duration: "6:19",
    concept:
      "Some lies protect a bigger truth about how we feel better than the literal truth does. The video uses the aunt's carrot cake to argue that kind people sometimes lie out of goodwill, not self-interest.",
    hostTips: "School of Life essay on kind lies, directly about lying to protect someone.",
    questions: [
      "Have you ever lied to spare someone's feelings?",
      "Is a kind lie still a lie?",
      "When does protecting someone become patronizing?",
      "Would you want people to be honest with you, even when it hurts?",
      "Are there lies that are really about protecting ourselves?",
    ],
  },
  {
    date: "2027-03-11",
    hour: 19,
    title: "How much of us is still our parents?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=GVuPCzGkUnc",
    videoTitle: "How to Get Your Parents Out of Your Head",
    channelName: "The School of Life",
    duration: "3:34",
    concept:
      "Our parents may have left more of a mark on us than we realize, commenting on our lives from inside our heads. The video suggests noticing those inner voices and separating them from what we actually want.",
    hostTips:
      "School of Life film on how parents stay in our heads.",
    questions: [
      "What's something you say that sounds just like a parent?",
      "Which of your parents' views stuck with you, for better or worse?",
      "Can you disagree with a parent and still be close?",
      "Do we owe our parents anything as adults?",
      "How do you tell your own voice from theirs?",
    ],
  },
  {
    date: "2027-03-14",
    hour: 14,
    title: "What are our phones costing us?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=LDcm6twPEJA",
    videoTitle: "The Problem With Our Phones",
    channelName: "The School of Life",
    duration: "5:33",
    concept:
      "Phones are hugely useful, but we pay for them in ways we don't fully notice, in our relationships, work, free time, and ability to sit with our own thoughts.",
    hostTips:
      "School of Life film on the hidden cost of phones.",
    questions: [
      "How many times did you check your phone today?",
      "When does your phone get in the way of the people you're with?",
      "Do you ever use your phone to avoid your own thoughts?",
      "Have you ever taken a break from your phone? How did it feel?",
      "What have phones given us that's worth the cost?",
    ],
  },
  {
    date: "2027-03-18",
    hour: 19,
    title: "Why do old friends still matter?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=EJJs0OALuW8",
    videoTitle: "Why Old Friends Matter",
    channelName: "The School of Life",
    duration: "4:48",
    concept:
      "Some friends stay in our lives mainly because we were friends long ago, even if our lives have gone different ways. Old friends connect us to earlier versions of ourselves and hold memories we might otherwise lose.",
    hostTips:
      "School of Life film on old friends.",
    questions: [
      "Who's an old friend you've kept in touch with, and why?",
      "Do you act differently around people who knew you years ago?",
      "Can a friendship last if you have little in common now?",
      "Is it okay to let some friendships fade?",
      "What makes a friendship last?",
    ],
  },
  {
    date: "2027-03-21",
    hour: 14,
    title: "Do we really want honest feedback?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=Dv6zYbapE6E",
    videoTitle: "Why Criticism Can Hurt so Much",
    channelName: "The School of Life",
    duration: "4:17",
    concept:
      "Criticism hurts not because we think it's undeserved, but often because it confirms a secret belief that we're not good enough. How much it hurts depends a lot on how much we like ourselves.",
    hostTips: "School of Life film on why criticism hurts, a direct fit for honest feedback.",
    questions: [
      "When did feedback stick with you longer than it should have?",
      "Do you ask for honest feedback, or hope not to get it?",
      "Why does criticism hurt more from some people than others?",
      "How can you give feedback so it can actually be heard?",
      "Is harsh feedback ever useful?",
    ],
  },
  {
    date: "2027-03-25",
    hour: 19,
    title: "Is ambition worth what it costs?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=8egCkIdwdf4",
    videoTitle: "The Problem With Over-achievement",
    channelName: "The School of Life",
    duration: "4:52",
    concept:
      "Achieving a lot sounds great, but over-achievers are often driven not only by interest but by a need to prove themselves to people, usually from childhood, whose love felt conditional.",
    hostTips: "School of Life film on the hidden cost of over-achievement.",
    questions: [
      "Are you ambitious? What are you chasing?",
      "What has ambition cost you or someone you know?",
      "Can ambition come from joy rather than a need to prove something?",
      "Is it possible to be content without achieving much?",
      "Who were you trying to impress when you worked hardest?",
    ],
  },
  {
    date: "2027-03-28",
    hour: 14,
    title: "Can money buy happiness after all?",
    trial: false,
    newProposal: true,
    youtubeUrl: "https://www.youtube.com/watch?v=juO4zxsjSjw",
    videoTitle: "Would winning the lottery make you happier? - Raj Raghunathan",
    channelName: "TED-Ed",
    duration: "4:36",
    concept:
      "Winning the lottery would feel amazing, but the joy may not last. The video explains hedonic adaptation, our tendency to get used to new circumstances and drift back toward our usual level of happiness.",
    hostTips:
      "Animated TED-Ed lesson on lottery winners and hedonic adaptation, a clear setup for the money and happiness debate.",
    questions: [
      "What would you do first if you won the lottery?",
      "Have you ever gotten something you wanted and then gotten used to it fast?",
      "Does money buy happiness up to a point?",
      "What has made you happy that money didn't buy?",
      "Would more money change who you spend time with?",
    ],
  },
];
