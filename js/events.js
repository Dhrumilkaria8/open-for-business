// Situations. Each has a condition, a context and choices. Choices act through G (see sim.js) and return what happened.
const chance = p => Math.random() < p;
const EVENTS = [
  { id: 'regular', dept: 'ops', w: 3, title: 'A regular wants a favour', text: () => 'One of your first customers asks whether they can pay at the end of the month. Two people in the queue are listening.',
    choices: () => [
      { t: 'Open a tab for them', h: 'Goodwill, small risk', do: () => { G.rep(3); if (chance(.75)) { G.later('tabpaid', {}, 4); } else G.later('tablost', {}, 4); return 'They promise to settle up. The people behind them smile.'; } },
      { t: 'Politely say no', h: 'Safe, a little cold', do: () => { G.rep(-1); return 'They pay today and leave quietly.'; } }] },
  { id: 'tabpaid', w: 0, dept: 'fin', title: 'The tab gets paid', text: () => 'Your regular comes back, clears the tab and leaves a tip for the team.', choices: () => [{ t: 'Thank them', h: 'Small windfall', do: () => { G.cash(G.k(140), 'Tab settled'); G.aware(2); return 'They have been telling friends about you.'; } }] },
  { id: 'tablost', w: 0, dept: 'fin', title: 'The tab goes unpaid', text: () => 'Your regular has moved away without settling the tab.', choices: () => [
      { t: 'Write it off', h: 'Lose the money', do: () => { G.cash(-G.k(90), 'Unpaid tab'); return 'Lesson learned. Cash is cash.'; } },
      { t: 'Send a friendly reminder', h: 'Might work', do: () => { if (chance(.4)) return 'They apologise and pay in full.'; G.cash(-G.k(90), 'Unpaid tab'); return 'No reply. You write it off anyway.'; } }] },
  { id: 'bulk', dept: 'ops', w: 5, title: 'A big order lands', text: c => `An office down the road wants ${c.n} orders within 3 days. It pays ${money(c.pay)} on completion, but it eats into the time you have for walk-ins.`,
    ctx: () => { const n = Math.round(G.capacity() * rnd(.5, .85)); return { n, pay: Math.round(n * G.price() * 1.15) }; },
    choices: c => [
      { t: 'Take the contract', h: `Deliver ${c.n} in 3 days or lose reputation`, do: () => { S.contracts.push({ name: 'Office order', left: c.n, n: c.n, due: S.day + 3, pay: c.pay }); return 'Signed. Your team fills it whenever the queue is clear.'; } },
      { t: 'Pass this time', h: 'No risk', do: () => 'They thank you for being straight with them.' }] },
  { id: 'poach', dept: 'ppl', w: 4, when: () => G.crew().length > 0, ctx: () => ({ p: G.anyone() }), title: 'A rival is circling', text: c => `${G.name(c.p)} tells you a competitor has offered them a better salary. They would rather stay, but the gap is real.`,
    choices: c => [
      { t: 'Match the offer', h: 'Wage up 18%', do: () => { G.wage(c.p, 1.18); G.morale(18, c.p); return `${G.name(c.p)} stays, and works like it.`; } },
      { t: 'Offer a one-off bonus', h: money(G.k(300)), cost: G.k(300), do: () => { G.cash(-G.k(300), 'Retention bonus'); G.morale(8, c.p); return 'It buys time and some loyalty.'; } },
      { t: 'Wish them luck', h: 'They may leave', do: () => { if (chance(.6)) { const n = G.name(c.p); G.leave(c.p); return `${n} packs a box and says goodbye.`; } G.morale(-14, c.p); return `${G.name(c.p)} stays for now, but you can feel the chill.`; } }] },
  { id: 'clash', dept: 'ppl', w: 4, when: () => G.crew().length > 1, ctx: () => { const a = G.anyone(); return { a, b: G.anyone(a) }; }, title: 'Two teammates have fallen out', text: c => `${G.name(c.a)} and ${G.name(c.b)} are not speaking after an argument about who closes up. Everyone else has noticed.`,
    choices: c => [
      { t: 'Sit down with both of them', h: 'Costs both an hour of energy', do: () => { G.energy(-14, c.a); G.energy(-14, c.b); G.morale(8, c.a); G.morale(8, c.b); return 'Awkward, then honest, then fine.'; } },
      { t: 'Write a closing rota', h: 'Fair, impersonal', do: () => { G.morale(2, c.a); G.morale(2, c.b); return 'The rota goes on the wall. The argument has nowhere to go.'; } },
      { t: 'Let them work it out', h: 'Could go either way', do: () => { if (chance(.4)) { G.morale(5); return 'They sort it out over lunch.'; } G.morale(-8); return 'It drags on, and the mood drops for everyone.'; } }] },
  { id: 'critic', dept: 'mkt', w: 3, title: 'A reviewer is coming', text: () => 'A well-read local reviewer has booked a visit for tomorrow. They notice everything.',
    choices: () => [
      { t: 'Prepare hard tonight', h: 'Team loses energy, better odds', do: () => { G.energy(-18); G.later(S.rep + rnd(0, 40) > 62 ? 'goodreview' : 'badreview', {}, 1); return 'The place has never been so clean.'; } },
      { t: 'Carry on as normal', h: 'They see the real you', do: () => { G.later(S.rep + rnd(0, 30) > 72 ? 'goodreview' : 'badreview', {}, 1); return 'If the service is good, it will show.'; } }] },
  { id: 'goodreview', w: 0, dept: 'mkt', title: 'A glowing review', text: () => '"I wanted to find a fault and could not." The review is everywhere this morning.', choices: () => [
      { t: 'Frame it by the door', h: 'Lasting reputation', do: () => { G.rep(7); G.aware(5); return 'Every visitor reads it.'; } },
      { t: 'Turn it into adverts', h: money(G.k(260)) + ', wide reach', cost: G.k(260), do: () => { G.cash(-G.k(260), 'Review adverts', 'marketing'); G.aware(14); G.rep(3); return 'The quote is on every bus stop in the area.'; } }] },
  { id: 'badreview', w: 0, dept: 'mkt', title: 'A lukewarm review', text: () => '"Pleasant, forgettable." It could have been worse. It could have been much better.', choices: () => [
      { t: 'Reply publicly and thank them', h: 'Graceful', do: () => { G.rep(-1); G.aware(4); return 'People like how you handled it.'; } },
      { t: 'Fix what they mentioned', h: money(G.k(350)), cost: G.k(350), do: () => { G.cash(-G.k(350), 'Improvements'); G.rep(5); return 'Regulars notice the difference within days.'; } },
      { t: 'Ignore it', h: 'It stings', do: () => { G.rep(-5); return 'The review stays at the top of the search results.'; } }] },
  { id: 'machine', dept: 'ops', w: 4, title: 'Equipment breaks down', text: () => 'The machine your team relies on most has stopped with a loud clunk.',
    choices: () => [
      { t: 'Call the emergency engineer', h: money(G.k(S.insured ? 90 : 420)) + (S.insured ? ' after insurance' : ''), cost: G.k(S.insured ? 90 : 420), do: () => { G.cash(-G.k(S.insured ? 90 : 420), 'Emergency repair'); return 'Running again before the queue notices.'; } },
      { t: 'Patch it yourselves', h: 'Free, unreliable', do: () => { if (chance(.45)) { G.morale(4); return 'Tape, patience and a borrowed spanner. It works.'; } G.mod('ops', .7, 2, 'Broken equipment'); return 'It limps along at reduced speed for two days.'; } },
      { t: 'Replace it with a better one', h: money(G.k(950)) + ', faster for 12 days', cost: G.k(950), do: () => { G.cash(-G.k(950), 'New equipment'); G.mod('ops', 1.15, 12, 'New equipment'); return 'The new one is quicker and quieter.'; } }] },
  { id: 'supplier', dept: 'fin', w: 4, title: 'Your supplier raises prices', text: () => `The company that sends your ${TYPES[S.type].stock} says costs are going up from tomorrow.`,
    choices: () => [
      { t: 'Negotiate', h: S.pow.fin > .5 ? 'Your finance team likes the odds' : 'Harder without a finance team', do: () => { if (chance(.35 + S.pow.fin * .25)) { G.mod('cost', .94, 8, 'Better supplier terms'); return 'You leave with a discount instead.'; } G.mod('cost', 1.15, 6, 'Supplier price rise'); return 'They hold firm. Supplies cost 15% more for 6 days.'; } },
      { t: 'Switch to a new supplier', h: 'Cheaper, unproven', do: () => { if (chance(.6)) { G.mod('cost', .9, 8, 'New supplier'); return 'The new supplier is keen to impress.'; } G.stock(-.5); G.rep(-2); return 'The first delivery is half short.'; } },
      { t: 'Accept it', h: 'Supplies +12% for 6 days', do: () => { G.mod('cost', 1.12, 6, 'Supplier price rise'); return 'You keep a reliable partner, at a price.'; } }] },
  { id: 'inspect', dept: 'ops', w: 3, title: 'Surprise inspection', text: () => 'An inspector with a clipboard is at the door and would like to see everything.',
    choices: () => [
      { t: 'Show them around openly', h: 'Fine if you run a careful shop', do: () => { if (chance(S.style === 'fast' ? .4 : .8)) { G.rep(4); return 'Top marks. The certificate goes in the window.'; } G.cash(-G.k(300), 'Inspection fine'); return 'A few corners were cut. You pay a fine.'; } },
      { t: 'Close for an hour and tidy', h: 'Lose some trade today', do: () => { G.mod('demand', .85, 0, 'Closed for an hour'); G.rep(1); return 'You pass without drama.'; } }] },
  { id: 'viral', dept: 'mkt', w: 3, title: 'You are suddenly popular', text: () => 'A short video of your place has half a million views. Visitors are on their way.',
    choices: () => [
      { t: 'Ride the wave', h: 'Demand +45% for 2 days', do: () => { G.mod('demand', 1.45, 2, 'Viral video'); G.aware(9); return 'Brace yourselves.'; } },
      { t: 'Limit entry, protect service', h: 'Smaller boost, stronger reputation', do: () => { G.mod('demand', 1.15, 2, 'Viral video'); G.aware(6); G.rep(4); return 'The short queue outside only makes people more curious.'; } }] },
  { id: 'charity', dept: 'mkt', w: 3, title: 'The school needs a sponsor', text: () => 'The local school is short of money for its sports day and asks whether you can help.',
    choices: () => [
      { t: 'Sponsor the whole day', h: money(G.k(400)), cost: G.k(400), do: () => { G.cash(-G.k(400), 'School sponsorship', 'marketing'); G.rep(5); G.aware(7); G.morale(4); return 'Your name is on every shirt.'; } },
      { t: 'Lend a hand for the afternoon', h: 'Team energy instead of money', do: () => { G.energy(-10); G.rep(3); G.morale(5); return 'The team comes back sunburnt and happy.'; } },
      { t: 'Decline', h: 'Nothing gained or lost', do: () => 'They understand and try next door.' }] },
  { id: 'rival', dept: 'mkt', w: 4, when: () => S.day > 4, title: 'A rival opens nearby', text: () => 'A bright new competitor has opened two streets away with half-price offers.',
    choices: () => [
      { t: 'Match their prices', h: 'Hold customers, thinner margin', do: () => { S.price = Math.max(.7, +(S.price - .12).toFixed(2)); G.aware(3); return 'Your prices drop 12 points. Most customers stay.'; } },
      { t: 'Compete on quality', h: money(G.k(320)), cost: G.k(320), do: () => { G.cash(-G.k(320), 'Service upgrade'); G.rep(5); G.mod('demand', .94, 3, 'Rival nearby'); return 'Some leave for the offer. Many come back.'; } },
      { t: 'Do nothing', h: 'Demand −18% for 5 days', do: () => { G.mod('demand', .82, 5, 'Rival nearby'); return 'The novelty costs you a slow week.'; } }] },
  { id: 'raise', dept: 'ppl', w: 4, when: () => G.crew().some(p => p.skill >= 4.5 && p.days > 4), ctx: () => ({ p: pick(G.crew().filter(p => p.skill >= 4.5 && p.days > 4)).id }), title: 'Someone asks for a raise', text: c => `${G.name(c.p)} has prepared a short list of what they have done for the business. It is a good list.`,
    choices: c => [
      { t: 'Agree', h: 'Wage up 12%', do: () => { G.wage(c.p, 1.12); G.morale(16, c.p); return 'They try not to grin until they reach the corridor.'; } },
      { t: 'Offer training instead', h: money(G.k(240)), cost: G.k(240), do: () => { G.cash(-G.k(240), 'Training'); G.skill(c.p, .7); G.morale(6, c.p); return 'They come back with new tricks.'; } },
      { t: 'Not this month', h: 'Morale drops', do: () => { G.morale(-18, c.p); return 'They nod slowly and update their CV.'; } }] },
  { id: 'burnout', dept: 'ppl', w: 7, when: () => G.crew().some(p => p.energy < 38), ctx: () => ({ p: G.crew().slice().sort((a, b) => a.energy - b.energy)[0].id }), title: 'Someone is running on empty', text: c => `You find ${G.name(c.p)} asleep on a box in the back.`,
    choices: c => [
      { t: 'Send them home to rest', h: 'Away until tomorrow evening', do: () => { G.rest(c.p); G.morale(14, c.p); return 'They sleep for eleven hours.'; } },
      { t: 'Bring them a coffee', h: 'A short fix', do: () => { G.energy(18, c.p); G.morale(-3, c.p); return 'It gets them through the afternoon.'; } }] },
  { id: 'intern', dept: 'ppl', w: 3, when: () => G.crew().length > 0 && S.day > 3, title: 'A student wants experience', text: () => 'A student offers to help for a week in exchange for a reference and a small stipend.',
    choices: () => [
      { t: 'Welcome them', h: money(G.k(150)) + ', operations +10% for 6 days', cost: G.k(150), do: () => { G.cash(-G.k(150), 'Student stipend'); G.mod('ops', 1.1, 6, 'Student helper'); return 'Keen, curious and surprisingly tidy.'; } },
      { t: 'Not right now', h: 'No change', do: () => 'You promise to keep their details.' }] },
  { id: 'landlord', dept: 'fin', w: 3, when: () => S.day > 6, title: 'The landlord proposes a deal', text: () => 'Pay a lump sum now and your rent stays lower for good. Or leave things as they are.',
    choices: () => [
      { t: 'Pay the lump sum', h: money(G.k(900)) + ', rent down 15%', cost: G.k(900), do: () => { G.cash(-G.k(900), 'Rent deal'); S.rentX *= .85; return 'It pays for itself in time.'; } },
      { t: 'Ask for a longer lease instead', h: 'Depends on reputation', do: () => { if (S.rep > 60) { S.rentX *= .95; return 'They like having you here. Rent drops 5%.'; } return 'They would like to see how the next months go.'; } },
      { t: 'Leave it', h: 'No change', do: () => 'The rent stays as it is.' }] },
  { id: 'audit', dept: 'fin', w: 3, when: () => S.day > 8, title: 'The tax office has questions', text: () => 'A polite letter asks for receipts from your first week of trading.',
    choices: () => [
      { t: 'Hand it to finance', h: S.pow.fin > .5 ? 'They have it all on file' : 'Nobody is in finance yet', do: () => { if (S.pow.fin > .5) { G.cash(G.k(180), 'Tax refund'); return 'Your accountant finds you were owed a refund.'; } G.cash(-G.k(380), 'Tax penalty'); return 'The shoebox of receipts does not impress them.'; } },
      { t: 'Hire a specialist', h: money(G.k(220)), cost: G.k(220), do: () => { G.cash(-G.k(220), 'Tax specialist'); return 'Closed within the day.'; } }] },
  { id: 'theft', dept: 'fin', w: 2, when: () => S.day > 5, title: 'The till is short', text: () => 'Last night\'s cash does not add up, and nobody knows why.',
    choices: () => [
      { t: 'Install a better till', h: money(G.k(280)) + ', never again', cost: G.k(280), do: () => { G.cash(-G.k(280), 'New till'); S.seen.theft = 9999; return 'Every sale is now logged automatically.'; } },
      { t: 'Question the team', h: 'Risky for morale', do: () => { G.morale(-9); G.cash(-G.k(60), 'Till shortage'); return 'It was a counting mistake. Nobody enjoyed the conversation.'; } },
      { t: 'Let it go', h: 'Small loss', do: () => { G.cash(-G.k(120), 'Till shortage'); return 'You start counting twice.'; } }] },
  { id: 'idea', dept: 'lab', w: 4, when: () => G.crew().length > 0, ctx: () => ({ p: G.anyone() }), title: 'A teammate has an idea', text: c => `${G.name(c.p)} has sketched something new on a napkin and is very excited about it.`,
    choices: c => [
      { t: 'Fund a trial', h: money(G.k(300)) + ', could be great', cost: G.k(300), do: () => { G.cash(-G.k(300), 'Product trial'); G.morale(12, c.p); if (chance(.6)) { G.mod('demand', 1.14, 7, `${G.first(c.p)}'s idea`); G.rd(2); return 'Customers love it. Demand is up for a week.'; } return 'It flops, but the team loved that you tried.'; } },
      { t: 'Ask for a fuller plan', h: 'Slow and sensible', do: () => { G.rd(1.2); G.morale(3, c.p); return 'The plan goes to product development.'; } },
      { t: 'Stay focused', h: 'Morale dips', do: () => { G.morale(-7, c.p); return 'The napkin goes in the bin.'; } }] },
  { id: 'influx', dept: 'ops', w: 3, title: 'A coach party pulls up', text: () => 'Forty tourists step off a coach outside your door, all of them hungry to spend.',
    choices: () => [
      { t: 'All hands on deck', h: 'Everyone tires, many sales', do: () => { G.energy(-9); G.crowd(Math.round(TYPES[S.type].base * .32)); return 'The queue reaches the pavement.'; } },
      { t: 'Serve a set menu', h: 'Fewer sales, calmer', do: () => { G.crowd(Math.round(TYPES[S.type].base * .15)); return 'Quick, simple, and nobody panics.'; } }] },
  { id: 'investor', dept: 'fin', w: 3, when: () => S.day > 9 && !S.equity && S.stage > 1, title: 'An investor makes an offer', text: () => `${money(G.k(5500))} today, in return for 12% of your daily profit from now on.`,
    choices: () => [
      { t: 'Take the money', h: 'Grow now, share later', do: () => { G.cash(G.k(5500), 'Investment', 'funding'); S.equity = .12; return 'The money lands before the handshake ends.'; } },
      { t: 'Keep full ownership', h: 'It stays yours', do: () => { G.morale(5); return 'The team likes that you believe in it.'; } }] },
  { id: 'eco', dept: 'ops', w: 2, when: () => S.type !== 'pack', title: 'Customers ask about packaging', text: () => 'More people are asking whether your packaging can be recycled.',
    choices: () => [
      { t: 'Go fully recyclable', h: 'Supplies +5% for good reputation', do: () => { G.mod('cost', 1.05, 20, 'Recyclable packaging'); G.rep(6); G.aware(3); return 'People post pictures of the boxes.'; } },
      { t: 'Offer a discount for bringing your own', h: 'Cheap and cheerful', do: () => { G.rep(3); return 'Regulars start showing up with their own containers.'; } },
      { t: 'Explain why not yet', h: 'Honest', do: () => { G.rep(-2); return 'Some appreciate the honesty. Some do not.'; } }] },
  { id: 'power', dept: 'ops', w: 2, title: 'The power goes out', text: () => 'The whole street has gone dark in the middle of the day.',
    choices: () => [
      { t: 'Rent a generator', h: money(G.k(240)), cost: G.k(240), do: () => { G.cash(-G.k(240), 'Generator'); G.rep(3); return 'You are the only lit window on the street.'; } },
      { t: 'Serve by candlelight', h: 'Slower today, memorable', do: () => { G.mod('ops', .7, 0, 'Power cut'); G.aware(5); return 'Slower, and rather lovely.'; } }] },
  { id: 'wedding', dept: 'mkt', w: 3, when: () => S.stage > 1, ctx: () => { const n = Math.round(G.capacity() * 1.1); return { n, pay: Math.round(n * G.price() * 1.45) }; }, title: 'A premium client calls', text: c => `They want ${c.n} orders in 4 days for a private event, at a premium: ${money(c.pay)}.`,
    choices: c => [
      { t: 'Say yes', h: `${c.n} orders, 4 days`, do: () => { S.contracts.push({ name: 'Private event', left: c.n, n: c.n, due: S.day + 4, pay: c.pay }); return 'It is ambitious. The team starts planning.'; } },
      { t: 'Recommend a friend', h: 'Kind, no income', do: () => { G.rep(2); return 'Your friend owes you one.'; } }] },
  // Packaging maker only
  { id: 'launchbox', dept: 'ops', w: 6, when: () => S.type === 'pack', ctx: () => { const n = Math.round(G.capacity() * rnd(.8, 1.2)); return { n, pay: Math.round(n * G.price() * 1.25) }; }, title: 'A brand needs boxes for a launch', text: c => `A skincare brand launches next week and its supplier has let it down. It needs ${c.n} box runs in 3 days and will pay ${money(c.pay)}.`,
    choices: c => [
      { t: 'Accept the rush job', h: `${c.n} orders, 3 days`, do: () => { S.contracts.push({ name: 'Launch boxes', left: c.n, n: c.n, due: S.day + 3, pay: c.pay }); return 'The artwork arrives before you have hung up.'; } },
      { t: 'Offer half the run', h: 'Half the work, half the pay', do: () => { const n = Math.ceil(c.n / 2); S.contracts.push({ name: 'Launch boxes', left: n, n, due: S.day + 3, pay: Math.round(c.pay / 2) }); return 'They split the job between you and another maker.'; } },
      { t: 'Turn it down', h: 'No risk', do: () => 'They appreciate a quick answer.' }] },
  { id: 'misprint', dept: 'ops', w: 5, when: () => S.type === 'pack', title: 'A print run comes out wrong', text: () => 'The logo on a finished batch is two shades too dark. The customer has not seen it yet.',
    choices: () => [
      { t: 'Reprint the batch', h: 'Uses 15% of your stock space in materials', do: () => { G.stock(-.15); G.rep(4); return 'The customer never knows. Your team does, and is proud of it.'; } },
      { t: 'Tell them and offer a discount', h: money(G.k(160)), cost: G.k(160), do: () => { G.cash(-G.k(160), 'Misprint discount'); G.rep(2); return 'They take the discount and say the darker shade is growing on them.'; } },
      { t: 'Ship it and hope', h: 'Free, if nobody notices', do: () => { if (chance(.4)) return 'Nobody says a word.'; G.rep(-8); return 'They notice. So does everyone they talk to.'; } }] },
  { id: 'paper', dept: 'fin', w: 5, when: () => S.type === 'pack', title: 'Cardboard prices are about to jump', text: () => 'Your paper mill warns that board prices rise next week. You can lock in today\'s rate now.',
    choices: () => [
      { t: 'Lock in the rate', h: money(G.k(380)) + ', materials −10% for 8 days', cost: G.k(380), do: () => { G.cash(-G.k(380), 'Price lock', 'supplies'); G.mod('cost', .9, 8, 'Locked board price'); return 'You watch the market climb without you.'; } },
      { t: 'Use thinner board', h: 'Same cost, weaker boxes', do: () => { G.rep(-4); return 'Costs hold. A few boxes arrive with crushed corners.'; } },
      { t: 'Pay the new price', h: 'Materials +16% for 6 days', do: () => { G.mod('cost', 1.16, 6, 'Board price rise'); return 'Quality holds. Margins shrink for a while.'; } }] },
  { id: 'plastic', dept: 'lab', w: 4, when: () => S.type === 'pack', title: 'Customers want less plastic', text: () => 'Three trade customers have asked this week for mailers with no plastic in them.',
    choices: () => [
      { t: 'Switch to paper mailers', h: 'Materials +6% for 15 days, big reputation gain', do: () => { G.mod('cost', 1.06, 15, 'Paper mailers'); G.rep(8); G.aware(5); return 'Your customers print it on their own packaging.'; } },
      { t: 'Develop a compostable film', h: money(G.k(300)) + ', speeds up product work', cost: G.k(300), do: () => { G.cash(-G.k(300), 'Film research'); G.rd(2.5); G.rep(2); return 'The first samples smell faintly of corn.'; } },
      { t: 'Keep the current range', h: 'Cheaper for now', do: () => { G.rep(-3); return 'One of the three takes their orders elsewhere.'; } }] },
  { id: 'jam', dept: 'ops', w: 4, when: () => S.type === 'pack', title: 'The die-cutter keeps jamming', text: () => 'The die-cutter is chewing up one sheet in ten. The blade is worn out.',
    choices: () => [
      { t: 'Fit a new blade', h: money(G.k(260)) + ', output +10% for 8 days', cost: G.k(260), do: () => { G.cash(-G.k(260), 'Die-cutter blade'); G.mod('ops', 1.1, 8, 'Sharp new blade'); return 'Clean edges, first time, every time.'; } },
      { t: 'Slow the line down', h: 'Output −20% for 2 days', do: () => { G.mod('ops', .8, 2, 'Slow die-cutter'); return 'Fewer jams, longer days.'; } },
      { t: 'Keep it running flat out', h: 'Wastes material', do: () => { G.stock(-.25); return 'The scrap bin fills up fast.'; } }] },
  { id: 'overdraft', w: 0, dept: 'fin', title: 'You are out of money', text: () => `The account is ${money(Math.abs(S.cash))} overdrawn and wages are due. The bank wants an answer today.`,
    choices: () => [
      { t: 'Take an emergency loan', h: `${money(G.k(4000))} at normal interest`, do: () => { S.loan += G.k(4000); G.cash(G.k(4000), 'Emergency loan', 'funding'); return 'Breathing space. Look for what is losing money before it runs out.'; } },
      ...(S.equity < .4 ? [{ t: 'Sell a share of the business', h: `${money(G.k(5000))} for 15% of daily profit`, do: () => { S.equity += .15; G.cash(G.k(5000), 'Share sale', 'funding'); return 'No repayments, but the profits are no longer all yours.'; } }] : []),
      { t: 'Close the business', h: 'Ends this game', do: () => { S.over = true; return 'You lock the door for the last time, and keep everything you learned.'; } }] }
];

// Everyday nuances: small things that nudge the day.
const NUANCES = [
  { when: () => S.type === 'pack' && G.crew().length, go: p => { G.morale(5); return [`${p.first} built a fort out of sample boxes.`, 'Knock first!']; } },
  { when: () => S.type === 'pack', go: () => { G.aware(2); return ['An unboxing video features one of your boxes.']; } },
  { when: () => S.type === 'pack', go: () => { G.stock(-.06); return ['A pallet of board got damp by the door.']; } },
  { when: () => G.crew().length, go: p => { G.energy(6, p.id); return [`${p.first} brought pastries for everyone.`, 'Help yourselves!']; } },
  { when: () => G.crew().length, go: p => { G.morale(10, p.id); G.morale(3); return [`It is ${p.first}'s birthday. The team sings, badly.`, 'You remembered!']; } },
  { when: () => G.crew().length, go: p => { G.energy(-8, p.id); return [`${p.first} slept badly and is a little slow.`, 'So tired...']; } },
  { when: () => G.crew().length, go: p => { G.rep(1); return [`${p.first} remembered a regular's name.`, 'The usual?']; } },
  { when: () => G.crew().length, go: p => { G.morale(-3, p.id); return [`The printer jammed on ${p.first} again.`, 'Not again!']; } },
  { when: () => G.crew().length, go: p => { G.skill(p.id, .15); return [`${p.first} found a quicker way to do things.`, 'Watch this!']; } },
  { when: () => G.crew().length, go: p => { G.cash(-G.k(20), 'Breakages'); return [`${p.first} dropped a tray. A small loss.`, 'Oops.']; } },
  { when: () => G.crew().length > 1, go: p => { G.morale(4); return [`${p.first} told a joke that is still going round.`, 'Ha!']; } },
  { when: () => 1, go: () => { G.cash(G.k(35), 'Tip'); return ['A happy customer left a large tip.']; } },
  { when: () => 1, go: () => { G.aware(1.5); return ['Someone tagged you in a photo.']; } },
  { when: () => 1, go: () => { G.rep(-1); return ['A customer found the wrong thing in their bag.']; } },
  { when: () => 1, go: () => { G.mod('demand', .93, 0, 'Roadworks'); return ['Roadworks outside. Slightly fewer visitors today.']; } },
  { when: () => 1, go: () => { G.mod('demand', 1.1, 0, 'Market day'); return ['It is market day. The street is busy.']; } },
  { when: () => 1, go: () => { G.stock(.12); return ['The supplier sent a few extra boxes by mistake.']; } },
  { when: () => S.rooms.some(r => r.k === 'garden'), go: () => { G.morale(3); return ['Lunch in the courtyard today.']; } },
  { when: () => S.rooms.some(r => r.k === 'brk'), go: () => { G.energy(5); return ['Somebody fixed the break room coffee machine.']; } }
];
