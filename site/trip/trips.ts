// Made-up trips for the sample app. Nothing here is a real person, booking or price.
export type Kind = 'see' | 'eat' | 'go' | 'stay' | 'out';
export type Stop = { id: string; day: number; time: string; kind: Kind; title: string; detail: string; likes: string[] };
export type Item = { id: string; group: string; text: string; packed: boolean };
export type Cost = { id: string; what: string; amount: number; by: string };
export type Trip = { id: string; name: string; when: string; soon: string; scene: Scene; days: { short: string; long: string }[]; people: string[]; stops: Stop[]; ideas: Omit<Stop, 'day' | 'likes'>[]; pack: Item[]; costs: Cost[]; budget: number; sky: [Sky, number][]; vote: Vote; notes: Note[]; tickets: Ticket[]; know: { name: string; value: string }[] };
export type Sky = 'sun' | 'cloud' | 'rain' | 'snow';
export type Vote = { question: string; until: string; options: { id: string; text: string; detail: string; by: string[] }[] };
export type Note = { id: string; by: string; when: string; text: string };
export type Ticket = { way: string; day: string; code: string; from: string; fromName: string; leave: string; to: string; toName: string; arrive: string; seat: string; gate: string };
export type Scene = 'city' | 'temple' | 'ice';

export const ME = 'Maya';
let n = 0;
export const newId = () => `n${n++}`;
const stop = (day: number, time: string, kind: Kind, title: string, detail: string, ...likes: string[]): Stop => ({ id: newId(), day, time, kind, title, detail, likes });
const idea = (time: string, kind: Kind, title: string, detail: string) => ({ id: newId(), time, kind, title, detail });
const pack = (group: string, ...texts: string[]): Item[] => texts.map((text) => ({ id: newId(), group, text: text.replace(/^\*/, ''), packed: text.startsWith('*') }));
const cost = (what: string, amount: number, by: string): Cost => ({ id: newId(), what, amount, by });
const option = (text: string, detail: string, ...by: string[]) => ({ id: newId(), text, detail, by });
const note = (by: string, when: string, text: string): Note => ({ id: newId(), by, when, text });

export const TRIPS: Trip[] = [
  {
    id: 'lisbon', name: 'Lisbon', when: '16–19 April', soon: 'In 3 weeks', scene: 'city', people: ['Maya', 'Jonas', 'Priya', 'Tom'], budget: 1800,
    days: [{ short: 'Fri', long: 'Friday 16 April' }, { short: 'Sat', long: 'Saturday 17 April' }, { short: 'Sun', long: 'Sunday 18 April' }, { short: 'Mon', long: 'Monday 19 April' }],
    stops: [
      stop(0, '11:20', 'go', 'Land at the airport', 'Metro to the old town, 25 minutes', 'Jonas'), stop(0, '13:00', 'stay', 'Drop the bags', 'Flat with the blue door, third floor', 'Maya'), stop(0, '16:30', 'see', 'Walk up to the castle', 'Best light an hour before sunset', 'Priya', 'Tom', 'Maya'), stop(0, '20:00', 'eat', 'Grilled fish by the river', 'Table for four, booked', 'Tom', 'Jonas'),
      stop(1, '09:00', 'eat', 'Custard tarts', 'Get there before the queue does', 'Maya', 'Priya', 'Tom', 'Jonas'), stop(1, '10:30', 'go', 'Yellow tram to the hill', 'Sit on the right for the view', 'Priya'), stop(1, '14:00', 'see', 'Tile museum', 'Closed on Mondays', 'Maya'), stop(1, '21:30', 'out', 'Fado in a tiny bar', 'Cash only', 'Jonas', 'Priya'),
      stop(2, '08:40', 'go', 'Train to Sintra', '40 minutes, every half hour', 'Maya', 'Tom'), stop(2, '10:00', 'see', 'The palace in the clouds', 'Bring a jacket, it’s windy', 'Priya', 'Maya'), stop(2, '18:00', 'see', 'Sunset at the cape', 'The western end of the continent', 'Tom', 'Jonas', 'Maya'),
      stop(3, '10:00', 'eat', 'One last coffee', 'The kiosk in the square', 'Jonas'), stop(3, '15:10', 'go', 'Fly home', 'Leave the flat by noon'),
    ],
    ideas: [idea('12:30', 'eat', 'Lunch at the market hall', 'From Priya'), idea('17:00', 'out', 'Boat on the river', 'From Tom'), idea('11:00', 'see', 'Flea market', 'From Jonas')],
    pack: [...pack('Papers', '*Passports', '*Flight tickets', 'Travel insurance'), ...pack('Clothes', '*Walking shoes', 'Light jacket', 'Swimwear'), ...pack('Bits', 'Plug adapter', 'Sun cream', '*Camera')],
    costs: [cost('Flat, three nights', 540, 'Maya'), cost('Flights', 392, 'Jonas'), cost('Fish dinner deposit', 60, 'Tom'), cost('Palace tickets', 80, 'Priya')],
    sky: [['sun', 21], ['sun', 23], ['cloud', 19], ['rain', 17]],
    vote: { question: 'Where do we eat on Saturday?', until: 'Closes on Friday', options: [option('Grilled fish by the river', 'Outside, 20 minutes on foot', 'Priya', 'Tom'), option('The small place with music', 'Book by Thursday', 'Jonas'), option('Cook at the flat', 'The market is next door')] },
    notes: [note('Priya', 'Yesterday', 'I found a tram that goes all the way up. No more stairs!'), note('Tom', 'Yesterday', 'My knees thank you.'), note('Jonas', '9:12', 'Flights are paid. The seats are together this time.')],
    tickets: [{ way: 'Out', day: 'Friday 16 April', code: 'AW 218', from: 'BER', fromName: 'Berlin', leave: '08:10', to: 'LIS', toName: 'Lisbon', arrive: '11:20', seat: '14A–D', gate: 'B12' }, { way: 'Back', day: 'Monday 19 April', code: 'AW 219', from: 'LIS', fromName: 'Lisbon', leave: '15:10', to: 'BER', toName: 'Berlin', arrive: '20:05', seat: '9C–F', gate: 'B4' }],
    know: [{ name: 'Flat', value: 'Blue door, third floor' }, { name: 'Door code', value: 'Maya has it' }, { name: 'Clock', value: 'One hour behind Berlin' }, { name: 'Say thank you', value: 'Obrigada, obrigado' }],
  },
  {
    id: 'kyoto', name: 'Kyoto', when: '2–4 November', soon: 'In the autumn', scene: 'temple', people: ['Maya', 'Priya'], budget: 2600,
    days: [{ short: 'Mon', long: 'Monday 2 November' }, { short: 'Tue', long: 'Tuesday 3 November' }, { short: 'Wed', long: 'Wednesday 4 November' }],
    stops: [
      stop(0, '10:05', 'go', 'Fast train from Tokyo', 'Seats on the right see the mountain', 'Maya', 'Priya'), stop(0, '15:00', 'stay', 'Check in at the inn', 'Shoes off at the door', 'Priya'), stop(0, '18:30', 'eat', 'Noodles in the lane', 'No bookings, short wait', 'Maya'),
      stop(1, '06:30', 'see', 'The thousand gates', 'Quiet before eight', 'Maya', 'Priya'), stop(1, '13:00', 'eat', 'Tofu lunch', 'By the temple garden', 'Priya'),
      stop(2, '09:30', 'see', 'Bamboo path', 'Then the bridge', 'Maya'), stop(2, '16:20', 'go', 'Train back', 'Platform 12'),
    ],
    ideas: [idea('15:30', 'eat', 'Tea house', 'From Priya'), idea('19:30', 'out', 'Lanterns by the river', 'From Maya')],
    pack: [...pack('Papers', 'Passports', 'Rail passes'), ...pack('Clothes', 'Warm layers', 'Shoes that slip off'), ...pack('Bits', 'Pocket wifi', 'Coins for shrines')],
    costs: [cost('Inn, two nights', 460, 'Priya'), cost('Rail passes', 520, 'Maya')],
    sky: [['cloud', 16], ['sun', 18], ['sun', 17]],
    vote: { question: 'What do we do on the last morning?', until: 'Closes in October', options: [option('Tea by the garden', 'One hour, sitting on the floor', 'Priya'), option('Walk along the canal', 'Best before nine', 'Maya'), option('Sleep in', 'We are on holiday')] },
    notes: [note('Priya', 'Monday', 'The leaves should be red that week.'), note('Priya', 'Monday', 'And I booked the inn with the wooden bath.')],
    tickets: [{ way: 'Out', day: 'Monday 2 November', code: 'Fast train 211', from: 'TYO', fromName: 'Tokyo', leave: '07:50', to: 'KYO', toName: 'Kyoto', arrive: '10:05', seat: '7D, 7E', gate: 'Track 16' }, { way: 'Back', day: 'Wednesday 4 November', code: 'Fast train 236', from: 'KYO', fromName: 'Kyoto', leave: '16:20', to: 'TYO', toName: 'Tokyo', arrive: '18:35', seat: '5A, 5B', gate: 'Track 12' }],
    know: [{ name: 'Inn', value: 'Shoes off at the door' }, { name: 'Dinner', value: 'Served at 18:30 sharp' }, { name: 'Cash', value: 'Shrines take coins only' }, { name: 'Say thank you', value: 'Arigatō' }],
  },
  {
    id: 'iceland', name: 'Iceland', when: '11–13 January', soon: 'Next winter', scene: 'ice', people: ['Maya', 'Jonas', 'Tom'], budget: 2200,
    days: [{ short: 'Mon', long: 'Monday 11 January' }, { short: 'Tue', long: 'Tuesday 12 January' }, { short: 'Wed', long: 'Wednesday 13 January' }],
    stops: [
      stop(0, '12:00', 'go', 'Pick up the car', 'Winter tyres are included', 'Jonas'), stop(0, '15:00', 'see', 'Hot spring', 'Bring your own towel', 'Maya', 'Tom', 'Jonas'), stop(0, '22:00', 'out', 'Look for northern lights', 'Drive away from town', 'Tom', 'Maya'),
      stop(1, '11:00', 'see', 'Black beach', 'Stay well back from the waves', 'Jonas'), stop(1, '14:00', 'eat', 'Lamb soup', 'Free refills', 'Tom'),
      stop(2, '10:30', 'see', 'The big waterfall', 'You will get wet', 'Maya'), stop(2, '17:45', 'go', 'Fly home', 'Fill the tank first'),
    ],
    ideas: [idea('13:00', 'see', 'Ice cave', 'From Jonas'), idea('09:30', 'eat', 'Cinnamon buns', 'From Tom')],
    pack: [...pack('Papers', 'Driving licence', 'Car booking'), ...pack('Clothes', 'Wool socks', 'Waterproof trousers', 'Swimwear'), ...pack('Bits', 'Head torch', 'Tripod')],
    costs: [cost('Car, three days', 310, 'Jonas'), cost('Cabin', 420, 'Tom')],
    sky: [['snow', -2], ['cloud', 0], ['sun', -5]],
    vote: { question: 'Which walk do we take?', until: 'Closes in December', options: [option('The frozen waterfall', '40 minutes each way', 'Tom', 'Jonas'), option('The black beach', 'Flat, but windy', 'Maya'), option('Stay in the hot spring', 'No walk at all')] },
    notes: [note('Jonas', 'Sunday', 'The car has spikes in its tyres. I checked twice.'), note('Tom', 'Sunday', 'I bring the thermos.')],
    tickets: [{ way: 'Out', day: 'Monday 11 January', code: 'AW 540', from: 'BER', fromName: 'Berlin', leave: '08:30', to: 'KEF', toName: 'Iceland', arrive: '11:15', seat: '21A–C', gate: 'C4' }, { way: 'Back', day: 'Wednesday 13 January', code: 'AW 541', from: 'KEF', fromName: 'Iceland', leave: '17:40', to: 'BER', toName: 'Berlin', arrive: '22:20', seat: '18D–F', gate: 'D22' }],
    know: [{ name: 'Cabin', value: 'The key is under the red stone' }, { name: 'Light', value: 'From 11 to 16' }, { name: 'Fuel', value: 'Fill up before the mountain' }, { name: 'Say thank you', value: 'Takk' }],
  },
];

/** Who pays whom so that everyone has paid the same: the one who is owed most gets it from the one who owes most. */
export function settle(people: string[], costs: Cost[]): { from: string; to: string; amount: number }[] {
  const cents = costs.reduce((sum, c) => sum + Math.round(c.amount * 100), 0), each = Math.floor(cents / people.length), extra = cents - each * people.length;
  const left = people.map((name, i) => ({ name, has: costs.filter((c) => c.by === name).reduce((sum, c) => sum + Math.round(c.amount * 100), 0) - each - (i < extra ? 1 : 0) }));
  const out: { from: string; to: string; amount: number }[] = [];
  for (;;) {
    left.sort((a, b) => b.has - a.has);
    const top = left[0]!, low = left.at(-1)!, amount = Math.min(top.has, -low.has);
    if (amount <= 0) return out;
    out.push({ from: low.name, to: top.name, amount: amount / 100 }); top.has -= amount; low.has += amount;
  }
}
