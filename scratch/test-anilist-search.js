fetch('https://graphql.anilist.co', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: `query ($search: String) {
      Page(page: 1, perPage: 1) {
        media(search: $search, type: ANIME) {
          id
          title { english romaji }
          format
          countryOfOrigin
          status
          description
          bannerImage
          coverImage { large extraLarge }
          studios(isMain: true) { nodes { name } }
        }
      }
    }`,
    variables: { search: 'Naruto' }
  })
}).then(r => r.json()).then(d => {
  console.log('Success:', d.data?.Page?.media?.[0]?.title);
  console.log('Format:', d.data?.Page?.media?.[0]?.format);
  console.log('Studio:', d.data?.Page?.media?.[0]?.studios?.nodes?.[0]?.name);
  console.log('Country:', d.data?.Page?.media?.[0]?.countryOfOrigin);
}).catch(console.error);
