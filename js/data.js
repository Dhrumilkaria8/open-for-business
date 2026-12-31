// Static content: business types, rooms, roles, campaigns, setups, goals.
const TYPES = {
  pack: { name: 'Packaging maker', blurb: 'Boxes, mailers and bags for other businesses. Bulk orders, heavy materials.', item: 'box order', stock: 'cardboard and film',
    base: 36, price: 28, cost: 8.6, rate: 24, color: '#1f9d8b', shop: 'Trade counter', make: 'Production line',
    projects: ['Printed mailer boxes', 'Recycled kraft range', 'Food-safe cartons', 'Protective inserts', 'Luxury gift packaging'],
    setups: { stall: 'Sample stand', online: 'Online box shop', club: 'Repeat-order plan', trade: 'Wholesale contracts' } },
  cafe: { name: 'Coffee bar', blurb: 'Lots of small, quick orders. Speed wins.', item: 'coffee', stock: 'beans and milk',
    base: 60, price: 15, cost: 4, rate: 42, color: '#e4572e', shop: 'Coffee counter', make: 'Kitchen',
    projects: ['House blend', 'All-day breakfast', 'Cold brew range', 'Pastry counter', 'Signature roast'] },
  bike: { name: 'Bike workshop', blurb: 'Fewer jobs, better margins, patient customers.', item: 'repair', stock: 'parts',
    base: 26, price: 36, cost: 10, rate: 18, color: '#1c7ed6', shop: 'Service desk', make: 'Repair bay',
    projects: ['Same-day tune-up', 'Custom wheels', 'E-bike servicing', 'Refurbished bikes', 'Own-brand frame'] },
  studio: { name: 'App studio', blurb: 'Big tickets and cheap supplies, but the team costs more.', item: 'project', stock: 'cloud credits',
    base: 14, price: 72, cost: 11, rate: 9, color: '#6741d9', shop: 'Client desk', make: 'Code room',
    projects: ['Starter templates', 'Booking app kit', 'Care plan', 'Analytics add-on', 'Your own platform'] },
  fashion: { name: 'Clothing label', blurb: 'Taste matters most. Reputation moves fast.', item: 'garment', stock: 'fabric',
    base: 38, price: 25, cost: 7.5, rate: 27, color: '#d6336c', shop: 'Boutique', make: 'Sewing room',
    projects: ['Capsule wardrobe', 'Made to measure', 'Denim line', 'Recycled range', 'Runway collection'] }
};

const ROLES = {
  ops: { name: 'Operations', job: 'Operator', color: '#f2683c', does: 'Serves customers and fills orders' },
  mkt: { name: 'Marketing', job: 'Marketer', color: '#e8457c', does: 'Builds awareness and boosts campaigns' },
  fin: { name: 'Finance', job: 'Accountant', color: '#16967f', does: 'Cuts supply costs and tax, raises your loan limit' },
  ppl: { name: 'People', job: 'People lead', color: '#e89a0c', does: 'Lifts morale and attracts better applicants' },
  lab: { name: 'Product', job: 'Product developer', color: '#4c63e6', does: 'Develops new products customers pay more for' }
};

const ROOMS = {
  shop:   { role: 'ops', w: 6, d: 4, seats: 3, cost: 2600, up: 22, stage: 1, about: '3 operations spots where customers are served.' },
  make:   { role: 'ops', w: 5, d: 4, seats: 3, cost: 2200, up: 18, stage: 1, about: '3 more operations spots behind the scenes.' },
  mkt:    { name: 'Marketing studio', role: 'mkt', w: 5, d: 4, seats: 3, cost: 1800, up: 14, stage: 1, about: '3 desks for marketers.' },
  fin:    { name: 'Finance office', role: 'fin', w: 5, d: 4, seats: 3, cost: 1800, up: 14, stage: 1, about: '3 desks for accountants.' },
  store:  { name: 'Stockroom', w: 3, d: 3, cost: 900, up: 8, stage: 1, about: 'Room for more stock, so you run out less.' },
  brk:    { name: 'Break room', w: 4, d: 3, cost: 1200, up: 10, stage: 1, about: 'The team recovers more energy and morale.' },
  garden: { name: 'Courtyard', w: 2, d: 2, cost: 450, up: 3, stage: 1, about: 'A tree and a bench. Everyone feels a little better.' },
  ppl:    { name: 'People room', role: 'ppl', w: 5, d: 4, seats: 3, cost: 2000, up: 14, stage: 2, about: '3 desks for people leads.' },
  lab:    { name: 'Product lab', role: 'lab', w: 5, d: 4, seats: 3, cost: 3200, up: 24, stage: 1, about: '3 benches for product developers.' },
  lounge: { name: 'Customer lounge', w: 4, d: 3, cost: 1600, up: 12, stage: 2, about: 'Customers wait longer and leave happier.' },
  meet:   { name: 'Meeting room', w: 5, d: 4, cost: 3600, up: 20, stage: 3, about: 'Whole team works 8% better per level.' }
};
const roomName = (k, type) => k === 'shop' ? TYPES[type].shop : k === 'make' ? TYPES[type].make : ROOMS[k].name;

const LOTS = [
  { x0: 6, x1: 23, z0: 5, stage: 1, cost: 0, name: 'Corner lot' },
  { x0: 3, x1: 26, z0: 2, stage: 2, cost: 5000, name: 'Half block' },
  { x0: 0, x1: 29, z0: 0, stage: 3, cost: 14000, name: 'Full block' }
];
const GW = 30, GD = 18; // full grid; street side is z = 17

const STAGES = [
  { name: 'Corner start' },
  { name: 'Local favourite', rev: 7000, team: 4 },
  { name: 'Growing company', rev: 32000, rep: 58, depts: 3 },
  { name: 'Market leader', rev: 110000, rep: 66, setups: 2 },
  { name: 'Business empire', rev: 300000, rep: 70, ventures: 2 }
];

const TRAITS = {
  quick:   { name: 'Quick hands', about: '+12% output' },
  mentor:  { name: 'Mentor', about: 'Teammates learn faster' },
  steady:  { name: 'Steady', about: 'Tires slowly' },
  sunny:   { name: 'Sunny', about: 'Lifts team morale' },
  late:    { name: 'Often late', about: 'Cheaper, sometimes misses the morning' },
  hungry:  { name: 'Ambitious', about: 'Learns fast, wants raises' },
  picky:   { name: 'Perfectionist', about: 'Slower, happier customers' },
  thrifty: { name: 'Thrifty', about: 'Trims supply costs 3%' }
};
const NAMES = 'Amara Bilal Chen Dara Elif Farah Goran Hana Ines Jonah Kavya Luca Mei Noor Otis Priya Quinn Rafa Sana Tomas Uma Viktor Wren Ximena Yusuf Zola Aiko Bruno Celia Dev Emre Freya Gita Hugo Isla Jae Kofi Lena Mateo Nia'.split(' ');
const SURN = 'Adeyemi Bauer Costa Dutta Eriksen Fofana Garcia Haddad Ito Joshi Kim Lindqvist Mbeki Novak Okafor Patel Rossi Silva Tanaka Vargas'.split(' ');

const CAMPAIGNS = {
  flyers: { name: 'Neighbourhood flyers', cost: 180, days: 2, aw: 3, dem: 1.05, stage: 1, about: 'Cheap and local' },
  social: { name: 'Social media push', cost: 480, days: 4, aw: 4, dem: 1.1, stage: 1, about: 'Steady reach' },
  offer:  { name: 'Opening-week discount', cost: 350, days: 3, aw: 2, dem: 1.28, stage: 1, about: 'Big crowds. Check you can serve them' },
  radio:  { name: 'Local radio spot', cost: 1300, days: 5, aw: 6, dem: 1.12, stage: 2, about: 'The whole town hears you' },
  star:   { name: 'Influencer partnership', cost: 2600, days: 4, aw: 9, dem: 1.22, stage: 3, about: 'Loud, brief, expensive' },
  fest:   { name: 'Street festival sponsor', cost: 5200, days: 6, aw: 10, dem: 1.3, stage: 4, about: 'Everyone in the city knows your name' }
};
const AUDIENCE = {
  locals: { name: 'Locals', dem: 1, tol: 0, about: 'Loyal, average budget' },
  students: { name: 'Students', dem: 1.22, tol: -0.13, about: 'Many of them, price-sensitive' },
  pros: { name: 'Professionals', dem: 0.86, tol: 0.17, about: 'Fewer, happy to pay more' }
};
const STYLE = {
  fast: { name: 'Fast', speed: 1.2, sat: -7, about: '20% more orders, less care' },
  even: { name: 'Balanced', speed: 1, sat: 0, about: 'Sensible default' },
  care: { name: 'Careful', speed: 0.82, sat: 9, about: 'Fewer orders, happier customers' }
};
const HOURS = {
  short: { name: '10 to 4', open: 600, close: 960, about: 'Easy on the team' },
  std: { name: '9 to 6', open: 540, close: 1080, about: 'Standard day' },
  long: { name: '8 to 9', open: 480, close: 1260, about: 'More sales, tired team' }
};
const QUAL = {
  basic: { name: 'Budget', cost: 0.75, sat: -9, tol: -0.1, about: '25% cheaper' },
  std: { name: 'Standard', cost: 1, sat: 0, tol: 0, about: 'Reliable' },
  top: { name: 'Premium', cost: 1.45, sat: 9, tol: 0.16, about: 'Supports higher prices' }
};

// Extra ways to run the same business.
const SETUPS = {
  stall:  { name: 'Street stall', cost: 1500, up: 25, dem: 0.22, cut: 0.9, stage: 1, about: 'Sells to people walking past.' },
  online: { name: 'Online store', cost: 3400, up: 40, dem: 0.4, cut: 0.92, stage: 2, about: 'Orders from anywhere, no queue at the counter.' },
  club:   { name: "Members' club", cost: 2800, up: 20, dem: 0.12, cut: 1.1, stage: 2, about: 'Regulars pay a little more and bring friends.' },
  van:    { name: 'Delivery vans', cost: 6200, up: 95, dem: 0.55, cut: 1.05, stage: 3, about: 'Reaches the other side of town.' },
  trade:  { name: 'Trade accounts', cost: 7500, up: 60, dem: 0.9, cut: 0.72, stage: 3, about: 'Bulk orders at lower prices.' }
};
const setupName = k => (TYPES[S.type].setups || {})[k] || SETUPS[k].name;
const SIZES = [['Small', 0.55], ['Normal', 1], ['Big', 1.6]];
const VENTURE = { cost: 16000, stage: 3, base: 620 };

const GOALS = [
  { t: 'Hire your first teammate', r: 300, ok: s => s.staff.length > 1 },
  { t: 'Run a marketing campaign', r: 300, ok: s => s.stats.campaigns > 0 },
  { t: 'Build a marketing studio', r: 500, ok: s => s.rooms.some(r => r.k === 'mkt') },
  { t: 'Make a daily profit of ₹3,000', r: 500, ok: s => s.stats.bestDay >= 300 },
  { t: 'Put someone in finance', r: 600, ok: s => s.staff.some(p => p.role === 'fin') },
  { t: 'Serve 300 orders', r: 700, ok: s => s.stats.served >= 300 },
  { t: 'Open a new setup', r: 800, ok: s => Object.keys(s.setups).length > 0 },
  { t: 'Upgrade any room', r: 600, ok: s => s.rooms.some(r => r.lv > 1) },
  { t: 'Build a team of 6', r: 1000, ok: s => s.staff.length >= 6 },
  { t: 'Launch a new product', r: 1200, ok: s => s.done.length > 0 },
  { t: 'Reach a 75 reputation', r: 1500, ok: s => s.rep >= 75 },
  { t: 'Make a daily profit of ₹15,000', r: 2000, ok: s => s.stats.bestDay >= 1500 },
  { t: 'Expand the lot', r: 1500, ok: s => s.lot > 0 },
  { t: 'Start a second business', r: 4000, ok: s => s.ventures.length > 0 },
  { t: 'Reach ₹10 lakh in cash', r: 10000, ok: s => s.cash >= 100000 },
  { t: 'Finish 50 orders by hand', r: 1500, ok: s => (s.stats.hand || 0) >= 50 },
  { t: 'Put three designs on sale', r: 2500, ok: s => (s.designs || []).length >= 3 },
  { t: 'Buy out a rival', r: 5000, ok: s => (s.stats.bought || 0) > 0 }
];
