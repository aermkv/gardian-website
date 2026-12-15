select set_config('cms.actor', 'claude:sync', false);

-- Page names in the Copy tab
update cms.copy_docs set title = 'Shock-Gard · Overview & Products', note = 'Overview tab (film, anatomy of a panel) and Products tab, plus the parts every Shock-Gard tab shares.' where id = 'shock-gard';
update cms.copy_docs set note = 'From shock-gard.com/how-it-works: the loading film and the applications gallery (2026-12-15). The panel film and its anatomy are on the Overview tab.' where id = 'shock-gard-how-it-works';

-- The panel film, anatomy and components move from How It Works to the Shock-Gard page (Overview tab); edited text moves with them
update cms.copy_items set doc = 'shock-gard', page_id = 'shock-gard', section_label = 'Overview: film' where doc = 'shock-gard-how-it-works' and section = 'film';
update cms.copy_items set doc = 'shock-gard', page_id = 'shock-gard', section_label = 'Overview: anatomy of a panel' where doc = 'shock-gard-how-it-works' and section = 'register';
update cms.copy_items set doc = 'shock-gard', page_id = 'shock-gard', section_label = 'Overview: components' where doc = 'shock-gard-how-it-works' and section = 'components';

-- New copy: the How It Works film and applications gallery, and the Shock-Gard Products tab
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','auto','Application 1','Auto',false,false,null,371),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','auto-1','Auto, picture 1: description','Rendering: racks of transmissions held by {{shock-gard}} panels in a boxcar',true,false,null,372),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','auto-2','Auto, picture 2: description','Rendering: a boxcar of transmission racks secured with {{shock-gard}}',true,false,null,373),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','auto-3','Auto, picture 3: description','Racks of transmissions in a railcar with {{shock-gard}} panels between them',true,false,null,374),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','auto-4','Auto, picture 4: description','Moving a stack of {{shock-gard}} panels on a pallet jack',true,false,null,375),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases','Application 2','Cases',false,false,null,376),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-1','Cases, picture 1: description','A crew installing {{shock-gard}} panels against cased goods',true,false,null,377),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-2','Cases, picture 2: description','Rendering: a boxcar of cased goods secured with {{shock-gard}}',true,false,null,378),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-3','Cases, picture 3: description','Rendering: palletized cases in a railcar with {{shock-gard}} panels',true,false,null,379),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-4','Cases, picture 4: description','Unloading {{shock-gard}} panels from a trailer with a forklift',true,false,null,380),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-5','Cases, picture 5: description','{{shock-gard}} panels in a railcar loaded with cased goods',true,false,null,381),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-6','Cases, picture 6: description','{{shock-gard}} panels and an air bag between pallets of cased goods',true,false,null,382),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','cases-7','Cases, picture 7: description','Installing {{shock-gard}} panels between pallets of canned goods',true,false,null,383),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','kegs','Application 3','Kegs',false,false,null,384),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','kegs-1','Kegs, picture 1: description','Rendering: a railcar of beer kegs secured with {{shock-gard}}',true,false,null,385),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','kegs-2','Kegs, picture 2: description','Rendering: kegs on pallets held by {{shock-gard}} panels',true,false,null,386),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bags','Application 4','Bags',false,false,null,387),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bags-1','Bags, picture 1: description','Bulk bags in a railcar with {{shock-gard}} panels and an air bag',true,false,null,388),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bags-2','Bags, picture 2: description','Rendering: palletized bags held by {{shock-gard}} panels',true,false,null,389),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bags-3','Bags, picture 3: description','Rendering: a boxcar of bagged goods secured with {{shock-gard}}',true,false,null,390),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bins','Application 5','Bins',false,false,null,391),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bins-1','Bins, picture 1: description','Bins in a railcar with {{shock-gard}} panels and an air bag',true,false,null,392),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bins-2','Bins, picture 2: description','A loaded boxcar behind an AAR locomotive at the test track',true,false,null,393),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bins-3','Bins, picture 3: description','Rendering: wooden boxes in a boxcar secured with {{shock-gard}}',true,false,null,394),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','bins-4','Bins, picture 4: description','Installing {{shock-gard}} panels between stacked bins',true,false,null,395),
  ('shock-gard-how-it-works','shock-gard-how-it-works','film','Film: loading a railcar','h1','Page heading (screen readers)','How {{shock-gard}} Works',true,false,null,298),
  ('shock-gard-how-it-works','shock-gard-how-it-works','film','Film: loading a railcar','caption','Caption','Loading a railcar',false,false,null,299),
  ('shock-gard-how-it-works','shock-gard-how-it-works','film','Film: loading a railcar','label','Video description (screen readers)','Animation: a boxcar loaded and secured with {{shock-gard}} panels',true,false,null,200),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','caption','Caption','Applications',false,false,null,301),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','heading','Heading','One system for every kind of load',false,false,null,302),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','lead','Lead','Auto parts, cases, kegs, bags and bins: the same panels hold them in place from the loading dock to delivery.',false,false,null,303),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','prev','Previous button (screen readers)','Previous picture',true,false,null,304),
  ('shock-gard-how-it-works','shock-gard-how-it-works','applications','Applications gallery','next','Next button (screen readers)','Next picture',true,false,null,305),
  ('shock-gard','shock-gard','products','Products tab','title','Products tab: page title','{{shock-gard}} Products | {{gardian}}',true,false,null,737),
  ('shock-gard','shock-gard','products','Products tab','h1','Products tab: heading (screen readers)','{{shock-gard}} Products',true,false,null,738)
on conflict (doc, section, item) do nothing;

-- Changed in code (only where the CMS text is still the old one)
update cms.copy_items set text = 'How {{shock-gard}} secures a load: a boxcar loaded and secured with {{shock-gard}} panels, and the panels at work with auto parts, cases, kegs, bags and bins.' where doc = 'shock-gard-how-it-works' and section = 'meta' and item = 'description' and text = 'How a {{shock-gard}} panel absorbs impact and springs back: a shock-absorbent EPS foam core, spring-back sidewalls and fiber-reinforced facings.';
update cms.copy_items set text = 'Products' where doc = 'shock-gard' and section = 'portfolio' and item = 'heading' and text = 'Portfolio';

update cms.copy_items set on_site = (section <> 'film' or item <> 'h1') where doc = 'shock-gard' and section in ('film','register','components','products');
update cms.copy_items set on_site = true where doc = 'shock-gard-how-it-works';

-- Sitemap: the Products tab gets its own row; Shock-Gard's row is now the Overview
insert into cms.pages (id, sort, "group", url, h1, status, note, preview_url, copy_doc)
select 'shock-gard-products', p.sort, p."group", '/products/shock-gard/products/', 'Shock-Gard Products', 'built',
       'Products tab (formerly Portfolio, at /products/shock-gard/); the Overview tab is /products/shock-gard/.',
       'https://aermkv.github.io/gardian-landing-page-preview/products/shock-gard/products/', 'shock-gard'
  from cms.pages p where p.id = 'shock-gard'
on conflict (id) do nothing;
update cms.pages set note = 'Overview tab (since 2026-12-15): the panel film and anatomy of a panel. The range is on the Products tab.' where id = 'shock-gard';
update cms.pages set status = 'built', note = 'From shock-gard.com/how-it-works: the loading film and the applications gallery (2026-12-15).' where id = 'shock-gard-how-it-works' and status <> 'built';

-- SEO: the old Shock-Gard product page now goes to the Products tab
update cms.redirects set to_page = 'shock-gard-products' where from_site = 'shock-gard.com' and from_path = '/product/' and to_page = 'shock-gard';
