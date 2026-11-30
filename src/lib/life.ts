// the life page's words, shared by the page and its markdown (life.md), so the two never drift

export const LIFE_LEDE = 'cycling, mountains, solo trips, films, hans zimmer and books. and jaipur at twilight.';

export const ANNECY = [
	'in 2020 i broke my spine in a cycling accident. cycling was my thing, and in my head i never really got over it. i stayed off the bike for years, stopped moving much, put on weight, and got scared of riding.',
	"in october 2025 i was in annecy and rented a bike anyway. i kept telling myself: 5 km out, 5 km back, that's plenty. go any further and i might not make it back.",
	"i loved it so much that i rode like i'd never stopped. 50 km, all the way around the lake. i came back a different person.",
];

export const TREKS_NOTE = "i trek solo too. i sign up with an organised group of people i've never met.";

export const TREKS = [
	{
		name: 'kedarkantha',
		when: 'dec 2025',
		facts: ['20 kg on my back', '12k ft', '24 km', '4 days'],
		text: 'my first trek. i was scared the whole way, and it was hard, emotionally too. i came back different.',
	},
	{
		name: 'brahmatal',
		when: 'dec 2025',
		facts: ['over new year'],
		text: 'i got altitude sickness (ams) for the first time, and pushed through it.',
	},
	{
		name: 'dayara bugyal',
		when: 'jan 2026',
		facts: ['20 kg again', '+ an oxygen cylinder', '3 days to the top'],
		text: "on the way up i also carried my trek leader's oxygen cylinder, all 3 days to the summit.",
	},
] as const;

export const ALONE =
	'on every trek i sneak off for an hour or two to some quiet corner of the mountain and just sit and stare, and think things over. no phone, no music, just me and the mountains.';
export const BAGS =
	"a habit i picked up: on local treks around jaipur i carry garbage bags and pick up trash. honestly it doesn't change much, people litter the same spots again within a day. but it feels good to do.";

export const SOLO = 'solo travel is the greatest influence in my life.';
export const CITIES = [
	{ name: 'interlaken', country: 'switzerland' },
	{ name: 'lucerne', country: 'switzerland' },
	{ name: 'salzburg', country: 'austria' },
];

/** lucerne, from mt pilatus */
export const PILATUS = 'from mt pilatus, above lucerne, i saw a church standing all alone on the mountain. so lonely, yet so powerful. the king of all churches.';

/** a trek in switzerland */
export const GRINDELWALD = [
	'grindelwald, switzerland',
	'i fell sick out of nowhere and went on the trek anyway. one step after another, and i got graced with utmost beauty.',
] as const;

export const DUNE = 'the greatest film of my lifetime. i hold it in almost religious reverence.';
export const WATCH_QUOTE = "for me it's the details, always the details.";
export const WATCH = [
	{ k: 'first watch', v: 'the story.' },
	{ k: 'every rewatch', v: 'the details, and the making of it.' },
] as const;
export const NOTICE = [
	'i can tell exactly where a cgi camera move takes over from the real footage.',
	"i watch as if i'm the camera, so a move no real camera operator could pull off takes me out of it a little. it doesn't ruin the film though.",
	'i love close-ups and silent acting.',
	'i usually catch the leitmotifs on the second watch.',
];

export const ZIMMER = "the one composer i always come back to. i've been listening to him since i found him in 2018.";
export const TRACKS = [
	{ t: 'kiss the ring', f: 'dune: part two' },
	{ t: 'a time of quiet between the storms', f: 'dune' },
	{ t: 'flight', f: 'man of steel' },
	{ t: 'honor', f: 'the pacific' },
	{ t: 'one day', f: "pirates of the caribbean: at world's end" },
	{ t: 'final ascent', f: 'no time to die' },
] as const;
export const DRIVE =
	"when one of these comes on while i'm driving, i move to the slow lane and drive really slowly. or i pull over and just listen.";

export const BOOKS = 'i grew up on harry potter, the mahabharata, the ramayana and agatha christie. i was hooked on novels.';

export const BUILDING = [
	'as a kid i cycled a lot, built bridges and castles out of mud, and stuck cardboard together into boxes and little machines. it made me so happy.',
	"these days there's always a science video on: veritasium, startalk, or big civil engineering builds. i'm an engineer at heart, always looking for something that inspires me.",
];

export const HOME = [
	'i live in jaipur. twilight is when it feels most like home.',
];

/** neapolitan pizza, the favourite */
export const PIZZA = [
	'neapolitan pizza is my favourite food.',
	'i have one every week, always from the same place. i had about 4 on the europe trip alone.',
];

/** a word of hindi beside each part of the page: plain hindi, not urdu loanwords */
export const HI = {
	life: ['जीवन', 'life'],
	annecy: ['फिर से', 'again'],
	mountains: ['पहाड़', 'mountains'],
	solo: ['यात्रा', 'journey'],
	cinema: ['सिनेमा', 'cinema'],
	zimmer: ['संगीत', 'music'],
	books: ['पुस्तकें', 'books'],
	building: ['निर्माण', 'building'],
	pizza: ['पिज़्ज़ा', 'pizza'],
	jaipur: ['गोधूलि', 'twilight, the hour of cow-dust'],
	human: ['मनुष्य', 'human'],
} as const;

export const SCARED = ['in the age of ai, what makes a human a human?'];
