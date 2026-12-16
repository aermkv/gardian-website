select set_config('cms.actor', 'claude:sync', false);
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-title','Map: title','{{shock-gard}} panel RFID 0336108 · trip history',false,false,null,881),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map','Map description (screen readers)','Map of the lower 48 states and northern Mexico with the routes of one {{shock-gard}} panel: 14 cycles from Dallas through Nava, Coahuila to customer sites in Denver, Hutchins, Tucson, Carlisle, Marion, Atlanta and Chino and back, 39,635 miles in all',true,false,null,882),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-miles','Map: miles counter','Miles',false,false,null,883),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-cycle','Map: cycle counter','Cycle',false,false,null,884),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-of','Map: cycle counter, “of”','of',false,false,null,885),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-leg','Map: current leg','Now',false,false,null,886),
  ('sustainability','sustainability','reuse','5 · Reuse (Shock-Gard)','map-country','Map: country label','Mexico',false,false,null,887)
on conflict (doc, section, item) do nothing;
