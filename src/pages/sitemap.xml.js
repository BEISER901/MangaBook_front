import { createClient } from '@/utils/supabase/client'
const EXTERNAL_DATA_URL = 'https://mangabook.me/manga';

function generateSiteMap(mangaList) {
  return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
     <!--We manually set the two URLs we know already-->
     <url>
       <loc>https://mangabook.me/</loc>
     </url>
     ${mangaList
       .map(({ lat_name }) => {
         return `
       <url>
           <loc>${`${EXTERNAL_DATA_URL}/${lat_name}`}</loc>
       </url>
     `;
       })
       .join('')}
   </urlset>
 `;
}

function SiteMap() {
  // getServerSideProps will do the heavy lifting
}

export async function getServerSideProps({ res }) {
  // We make an API call to gather the URLs for our site
  const supabase = createClient()
  const {data, error} = await supabase.from('MangaList').select('lat_name')

  // We generate the XML sitemap with the posts data
  const sitemap = generateSiteMap(data);

  res.setHeader('Content-Type', 'text/xml');
  // we send the XML to the browser
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default SiteMap;