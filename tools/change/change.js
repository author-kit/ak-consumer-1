import DA_SDK from 'https://da.live/nx/utils/sdk.js';
import { crawl } from 'https://da.live/nx/public/utils/tree.js';

const path = '/author-kit/angel-demo/blog';

(async function init() {
  // eslint-disable-next-line no-unused-vars
  const { context, token, actions } = await DA_SDK;

  const callback = async (item) => {
    // Die if not a document
    if (!item.path.endsWith('.html')) return;

    const opts = { headers: { Authorization: `Bearer ${token}` } };

    // Fetch the doc & convert to DOM
    const resp = await fetch(`https://admin.da.live/source${item.path}`, opts);
    if (!resp.ok) {
        console.log('Could not fetch item');
        return;
    }
    const text = await resp.text();
    const dom = new DOMParser().parseFromString(text, 'text/html');

    const metadata = dom.querySelector('.metadata');
    const metaRows = [...metadata.querySelectorAll(':scope > div')];
    const tagRow = metaRows.find((row) => {
        const key = row.querySelector(':scope > div:first-child');
        return key.textContent === 'Tags';
    });
    tagRow.children[1].textContent.replace('caas:content-type/blog', 'angel-is-cool');

    const html = dom.body.outerHTML;
    const data = new Blob([html], { type: 'text/html' });

    const body = new FormData();
    body.append('data', data);

    const postOpts = { method: 'POST', body, headers: { Authorization: `Bearer ${token}` } };
    const { status } = await fetch(`https://admin.da.live/source${item.path}`, postOpts);
    console.log(status);
  };

  // Crawl the tree of content
  const { results } = crawl({ path, callback, concurrent: 50 });
  await results;
}());
