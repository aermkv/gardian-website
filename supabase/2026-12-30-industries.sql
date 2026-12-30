-- Industries page (/industries/), 2026-12-30: adds the page's copy to the CMS.
-- The page row is found by its URL, so its id in the CMS does not matter. Text already in the CMS is never overwritten. Safe to run again.
select set_config('cms.actor', 'claude:sync', false);

insert into cms.copy_docs (id, page_id, sort, title, note) values
  ('industries',(select id from cms.pages where url = '/industries/' order by id limit 1),28,'Industries','/industries/: the nine industries as 3D loads, then a list with a solution or case study for each. First-draft copy (2026-12-30).')
on conflict (id) do update set page_id = excluded.page_id, sort = excluded.sort, title = excluded.title, note = excluded.note;

insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort)
select v.doc, (select id from cms.pages where url = '/industries/' order by id limit 1), v.section, v.section_label, v.item, v.label, v.text, v.hidden, v.is_link, v.href, v.sort
from (values
  ('industries','loads','3D panel: loads by industry','food-title','Food & Beverage: title','Food & Beverage',false,false,null,336),
  ('industries','loads','3D panel: loads by industry','food','Food & Beverage','Cans, cases, kegs and fresh produce, dry or refrigerated, on road and rail.',false,false,null,337),
  ('industries','loads','3D panel: loads by industry','chemicals-title','Chemicals / Haz Mat: title','Chemicals / Haz Mat',false,false,null,338),
  ('industries','loads','3D panel: loads by industry','chemicals','Chemicals / Haz Mat','Drums and IBCs held to the container walls, so rows can’t shift or tip.',false,false,null,339),
  ('industries','loads','3D panel: loads by industry','automotive-title','Automotive: title','Automotive',false,false,null,340),
  ('industries','loads','3D panel: loads by industry','automotive','Automotive','Racks of components and reusable containers, with the gaps under control.',false,false,null,341),
  ('industries','loads','3D panel: loads by industry','defense-title','Defense: title','Defense',false,false,null,342),
  ('industries','loads','3D panel: loads by industry','defense','Defense','Dense, high-value loads that have to stay exactly where they were placed.',false,false,null,343),
  ('industries','loads','3D panel: loads by industry','pharma-title','Pharmaceuticals: title','Pharmaceuticals',false,false,null,344),
  ('industries','loads','3D panel: loads by industry','pharma','Pharmaceuticals','Cartons and totes, held in place from dock to door.',false,false,null,345),
  ('industries','loads','3D panel: loads by industry','consumer-title','Consumer Goods: title','Consumer Goods',false,false,null,346),
  ('industries','loads','3D panel: loads by industry','consumer','Consumer Goods','Floor-loaded cases, stacked pallets and bags, headed for retail.',false,false,null,347),
  ('industries','loads','3D panel: loads by industry','construction-title','Construction Materials: title','Construction Materials',false,false,null,348),
  ('industries','loads','3D panel: loads by industry','construction','Construction Materials','Heavy bags and bulk bags, kept from leaning into the empty space.',false,false,null,349),
  ('industries','loads','3D panel: loads by industry','agriculture-title','Agriculture: title','Agriculture',false,false,null,350),
  ('industries','loads','3D panel: loads by industry','agriculture','Agriculture','Produce bins, bulk bags and sacks, from the field to the port.',false,false,null,351),
  ('industries','loads','3D panel: loads by industry','paper-title','Pulp & Paper: title','Pulp & Paper',false,false,null,352),
  ('industries','loads','3D panel: loads by industry','paper','Pulp & Paper','Rolls and bales cushioned by reusable panels that protect their edges.',false,false,null,353),
  ('industries','solutions','List: a solution or case study per industry','learn-more','Link','Learn more',false,false,null,454),
  ('industries','solutions','List: a solution or case study per industry','food-product','Food & Beverage: product in the list','{{ty-gard}}',false,false,null,455),
  ('industries','solutions','List: a solution or case study per industry','food-caption','Food & Beverage: caption','Case study · {{ty-gard}}',false,false,null,456),
  ('industries','solutions','List: a solution or case study per industry','food-title','Food & Beverage: title','No more rejected loads',false,false,null,457),
  ('industries','solutions','List: a solution or case study per industry','food','Food & Beverage: abstract','A major retailer was turning away more than 30% of a coffee shipper’s loads because of shift and damage. Once the loads were secured with {{ty-gard}}, rejections went to zero.',false,false,null,458),
  ('industries','solutions','List: a solution or case study per industry','food-alt','Food & Beverage: image description','Palletized boxes in a trailer, held by {{ty-gard}} bands and sealed with {{ty-patch}}',true,false,null,459),
  ('industries','solutions','List: a solution or case study per industry','food-more','Food & Beverage: second link','See also: Beer by rail',false,false,null,460),
  ('industries','solutions','List: a solution or case study per industry','chemicals-product','Chemicals / Haz Mat: product in the list','{{ty-gard}}',false,false,null,461),
  ('industries','solutions','List: a solution or case study per industry','chemicals-caption','Chemicals / Haz Mat: caption','Solution · {{ty-gard}}',false,false,null,462),
  ('industries','solutions','List: a solution or case study per industry','chemicals-title','Chemicals / Haz Mat: title','Approved for dangerous goods',false,false,null,463),
  ('industries','solutions','List: a solution or case study per industry','chemicals','Chemicals / Haz Mat: abstract','{{ty-gard}} bands hold drums and IBCs to the walls of the container. {{gardian}} securement is tested and approved for general cargo and dangerous goods on road, rail and ocean.',false,false,null,464),
  ('industries','solutions','List: a solution or case study per industry','chemicals-alt','Chemicals / Haz Mat: image description','Rendering: drums in a container, held to its walls by {{ty-gard}} bands',true,false,null,465),
  ('industries','solutions','List: a solution or case study per industry','automotive-product','Automotive: product in the list','{{shock-gard}}',false,false,null,466),
  ('industries','solutions','List: a solution or case study per industry','automotive-caption','Automotive: caption','Solution · {{shock-gard}}',false,false,null,467),
  ('industries','solutions','List: a solution or case study per industry','automotive-title','Automotive: title','Racks that stay put by rail',false,false,null,468),
  ('industries','solutions','List: a solution or case study per industry','automotive','Automotive: abstract','Reusable {{shock-gard}} panels fill the gaps between racks of components in a boxcar and absorb the impacts along the way.',false,false,null,469),
  ('industries','solutions','List: a solution or case study per industry','automotive-alt','Automotive: image description','Racks of transmissions in a railcar, separated by {{shock-gard}} panels',true,false,null,470),
  ('industries','solutions','List: a solution or case study per industry','defense-product','Defense: product in the list','{{shock-gard}}',false,false,null,471),
  ('industries','solutions','List: a solution or case study per industry','defense-caption','Defense: caption','Case study · {{shock-gard}}',false,false,null,472),
  ('industries','solutions','List: a solution or case study per industry','defense-title','Defense: title','From the road back to the railroad',false,false,null,473),
  ('industries','solutions','List: a solution or case study per industry','defense','Defense: abstract','Damage by rail was pushing artillery projectiles onto the road. General Dynamics put {{shock-gard}} on trial in railcars, and it completed the trials with perfect results.',false,false,null,474),
  ('industries','solutions','List: a solution or case study per industry','defense-alt','Defense: image description','Rows of palletized artillery projectiles outside a warehouse',true,false,null,475),
  ('industries','solutions','List: a solution or case study per industry','pharma-product','Pharmaceuticals: product in the list','{{ty-gard}}',false,false,null,476),
  ('industries','solutions','List: a solution or case study per industry','pharma-caption','Pharmaceuticals: caption','Solution · {{ty-gard}}',false,false,null,477),
  ('industries','solutions','List: a solution or case study per industry','pharma-title','Pharmaceuticals: title','Every carton in its place',false,false,null,478),
  ('industries','solutions','List: a solution or case study per industry','pharma','Pharmaceuticals: abstract','Adhesive-backed {{ty-gard}} bands hold palletized cartons and totes to the walls of the trailer or container, so the load can’t move into the space around it.',false,false,null,479),
  ('industries','solutions','List: a solution or case study per industry','pharma-alt','Pharmaceuticals: image description','Rendering: palletized cartons in a container, secured by {{ty-gard}} and {{ty-patch}}',true,false,null,480),
  ('industries','solutions','List: a solution or case study per industry','consumer-product','Consumer Goods: product in the list','{{ty-gard}}',false,false,null,481),
  ('industries','solutions','List: a solution or case study per industry','consumer-caption','Consumer Goods: caption','Case study · {{ty-gard}}',false,false,null,482),
  ('industries','solutions','List: a solution or case study per industry','consumer-title','Consumer Goods: title','Load failures, down to zero',false,false,null,483),
  ('industries','solutions','List: a solution or case study per industry','consumer','Consumer Goods: abstract','Cases loaded straight onto the trailer floor are hard to keep in place. One shipper saw more than 80 of its floor loads fail in the worst weeks. With {{ty-gard}} across its network, failures dropped to zero.',false,false,null,484),
  ('industries','solutions','List: a solution or case study per industry','consumer-alt','Consumer Goods: image description','Trailer cut open to show floor-loaded boxes held in place by {{ty-gard}} bands',true,false,null,485),
  ('industries','solutions','List: a solution or case study per industry','construction-product','Construction Materials: product in the list','{{shock-gard}}',false,false,null,486),
  ('industries','solutions','List: a solution or case study per industry','construction-caption','Construction Materials: caption','Solution · {{shock-gard}}',false,false,null,487),
  ('industries','solutions','List: a solution or case study per industry','construction-title','Construction Materials: title','No room to lean',false,false,null,488),
  ('industries','solutions','List: a solution or case study per industry','construction','Construction Materials: abstract','Bagged materials are heavy, and they settle into every gap. {{shock-gard}} panels fill the voids between pallets and keep the stacks upright.',false,false,null,489),
  ('industries','solutions','List: a solution or case study per industry','construction-alt','Construction Materials: image description','Rendering: pallets of 50-lb bags in a railcar, braced by {{shock-gard}} panels',true,false,null,490),
  ('industries','solutions','List: a solution or case study per industry','agriculture-product','Agriculture: product in the list','{{ty-gard}}',false,false,null,491),
  ('industries','solutions','List: a solution or case study per industry','agriculture-caption','Agriculture: caption','Solution · {{ty-gard}}',false,false,null,492),
  ('industries','solutions','List: a solution or case study per industry','agriculture-title','Agriculture: title','Fresh produce, held in place',false,false,null,493),
  ('industries','solutions','List: a solution or case study per industry','agriculture','Agriculture: abstract','Bulk bins of produce travel in a refrigerated unit, held to its walls by {{ty-gard}} bands. The same system secures bulk bags in an ocean container.',false,false,null,494),
  ('industries','solutions','List: a solution or case study per industry','agriculture-alt','Agriculture: image description','Rendering: bulk bins of produce in a refrigerated trailer, secured by {{ty-gard}} and {{ty-patch}}',true,false,null,495),
  ('industries','solutions','List: a solution or case study per industry','paper-product','Pulp & Paper: product in the list','{{shock-gard}}',false,false,null,496),
  ('industries','solutions','List: a solution or case study per industry','paper-caption','Pulp & Paper: caption','Solution · {{shock-gard}}',false,false,null,497),
  ('industries','solutions','List: a solution or case study per industry','paper-title','Pulp & Paper: title','Protection down to the edge',false,false,null,498),
  ('industries','solutions','List: a solution or case study per industry','paper','Pulp & Paper: abstract','Paper rolls and pulp bales are easily damaged at the edges. {{shock-gard}} panels cushion them in the railcar, and come back to be used again.',false,false,null,499),
  ('industries','solutions','List: a solution or case study per industry','paper-alt','Pulp & Paper: image description','Rendering: stacked paper rolls in a railcar, protected by {{shock-gard}} panels',true,false,null,400),
  ('industries','meta','Meta','title','Page title','Industries | {{gardian}}',true,false,null,101),
  ('industries','meta','Meta','description','Meta description','Load securement by industry: food and beverage, chemicals, automotive, defense, pharmaceuticals, consumer goods, construction, agriculture, pulp and paper.',true,false,null,102),
  ('industries','hero','Hero (solid)','heading','Heading','Securement for your industry',false,false,null,203),
  ('industries','hero','Hero (solid)','intro','Text','Every industry ships differently, and every load has its weak spots. See how {{ty-gard}} and {{shock-gard}} protect yours.',false,false,null,204),
  ('industries','hero','Hero (solid)','cta','CTA','Find your industry',false,true,'#explore-products',205),
  ('industries','hero','Hero (solid)','crumb','Breadcrumb','Industries',false,false,null,206),
  ('industries','loads','3D panel: loads by industry','heading','Heading','What does your industry ship?',false,false,null,307),
  ('industries','solutions','List: a solution or case study per industry','caption','Caption','Solutions and case studies',false,false,null,408),
  ('industries','solutions','List: a solution or case study per industry','heading','Heading','What works in your industry',false,false,null,409),
  ('industries','planner','Load Planner','heading','Heading','Don’t see your industry? Tell us what you’re shipping.',false,false,null,510)
) as v(doc, section, section_label, item, label, text, hidden, is_link, href, sort)
on conflict (doc, section, item) do update set
  page_id = excluded.page_id, sort = excluded.sort, hidden = cms.copy_items.hidden or excluded.hidden,
  is_link = cms.copy_items.is_link or excluded.is_link, href = coalesce(cms.copy_items.href, excluded.href);

update cms.pages set copy_doc = 'industries' where url = '/industries/';

select count(*) as industries_items from cms.copy_items where doc = 'industries';
