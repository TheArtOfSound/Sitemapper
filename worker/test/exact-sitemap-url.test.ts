import { describe, expect, it } from 'vitest';
import { normalizeUrl, isSitemapUrl, addEntry, deepPage } from '../index.js';
import { normalizePageUrl } from '../../src/utils/url.js';
import { buildPageFromHtml } from '../../src/core/page.js';

const origin = 'https://example.com';
const slash = origin + '/article/';
const bare = origin + '/article';
const html = '<title>Example article page</title><meta name="description" content="A fictional article for testing the exact URL identity in an audit."><link rel="canonical" href="' + slash + '">';

describe('declared sitemap URL identity', () => {
  it('preserves slash, query and case-sensitive path; removes fragment', () => {
    for (const normalize of [normalizeUrl, normalizePageUrl]) {
      expect(normalize('https://EXAMPLE.com:443/Article/?page=2#fragment')).toBe(origin + '/Article/?page=2');
      expect(normalize(slash)).not.toBe(normalize(bare));
    }
  });
  it('keeps both declared resources and treats product pages as pages', () => {
    const entries = new Map();
    for (const u of [slash, bare, origin + '/products/sitemapper/', origin + '/tools/sitemap-checker/', origin + '/sitemap.xml']) addEntry(entries,u);
    expect([...entries.keys()]).toEqual([slash,bare,origin+'/products/sitemapper/',origin+'/tools/sitemap-checker/']);
    expect(isSitemapUrl(origin+'/sitemap-index.xml')).toBe(true);
    expect(isSitemapUrl(origin+'/sitemap/')).toBe(true);
  });
  it('reports real redirects but not direct slash URLs', () => {
    expect(deepPage({url:slash},200,slash,html,'text/html',{hops:0,loop:false}).issues.some(i=>i.code==='REDIRECTED_URL')).toBe(false);
    expect(deepPage({url:bare},200,slash,html,'text/html',{hops:1,loop:false}).issues.some(i=>i.code==='REDIRECTED_URL')).toBe(true);
    expect(buildPageFromHtml({url:slash},200,slash,html).issues.some(i=>i.code==='REDIRECTED_URL')).toBe(false);
    expect(buildPageFromHtml({url:bare},200,slash,html,{chain:[{url:bare,status:301,location:slash}],loop:false}).issues.some(i=>i.code==='REDIRECTED_URL')).toBe(true);
  });
});
