const Q = `query ($page: Int) { Page(page: $page, perPage: 3) { media(type: ANIME, sort: POPULARITY_DESC) { id format episodes coverImage { extraLarge large } title { romaji english native } streamingEpisodes { title } nextAiringEpisode { episode } } } }`
const r = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: Q, variables: { page: 1 } }) })
console.log('status', r.status)
console.log(JSON.stringify(await r.json(), null, 1).slice(0, 1200))