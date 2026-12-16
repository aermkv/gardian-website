-- Sustainability page made general (2026-12-16): new sections, new intro copy. Safe to run again.
select set_config('cms.actor', 'claude:sync', false);

insert into cms.copy_docs (id, page_id, sort, title, note) values
  ('sustainability','sustainability',30,'Sustainability','Gardian as a whole. Why rail and the carbon calculator also appear on the Shock-Gard Circular Economy tab; the linear and circular economy items are used there only.')
on conflict (id) do update set note = excluded.note;

insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('sustainability','sustainability','approach','Responsible technology','caption','Caption','Responsible technology',false,false,null,371),
  ('sustainability','sustainability','approach','Responsible technology','heading','Heading','Cleaner materials, made to protect',false,false,null,372),
  ('sustainability','sustainability','approach','Responsible technology','lead','Lead','{{gardian}} continues to invest in R&D to make its products more sustainable without compromising the quality and standards the industry expects.',false,false,null,373),
  ('sustainability','sustainability','approach','Responsible technology','card-1-title','Card 1: title','100% PFAS free',false,false,null,374),
  ('sustainability','sustainability','approach','Responsible technology','card-1','Card 1','{{gardian}} products are manufactured without added PFAS and comply with, meet or exceed applicable PFAS regulations.',false,false,null,375),
  ('sustainability','sustainability','approach','Responsible technology','card-2-title','Card 2: title','Solventless, low-VOC adhesive',false,false,null,376),
  ('sustainability','sustainability','approach','Responsible technology','card-2','Card 2','{{ty-gard}} and {{ty-patch}} use a solventless, low-VOC adhesive cured with ultraviolet light instead of gas-fired ovens.',false,false,null,377),
  ('sustainability','sustainability','approach','Responsible technology','card-3-title','Card 3: title','Toward 100% biodegradable',false,false,null,378),
  ('sustainability','sustainability','approach','Responsible technology','card-3','Card 3','We are trialing soybean-based adhesives and soybean- and sugarcane-based polyester to replace petroleum-based materials.',false,false,null,379),
  ('sustainability','sustainability','approach','Responsible technology','card-4-title','Card 4: title','Lighter packaging, protected',false,false,null,380),
  ('sustainability','sustainability','approach','Responsible technology','card-4','Card 4','The EU PPWR limits packaging to what a product needs. Flexible load securement keeps lighter packaging from turning into damage.',false,false,null,381),
  ('sustainability','sustainability','products','Across our products','caption','Caption','Across our products',false,false,null,482),
  ('sustainability','sustainability','products','Across our products','heading','Heading','Less waste on every load',false,false,null,483),
  ('sustainability','sustainability','products','Across our products','lead','Lead','One-way blocking and bracing is used once and thrown away. {{gardian}} securement replaces it and keeps more freight moving by rail.',false,false,null,484),
  ('sustainability','sustainability','products','Across our products','card-1-meta','Card 1: label','{{ty-gard}}',false,false,null,485),
  ('sustainability','sustainability','products','Across our products','card-1-title','Card 1: title','Light, flexible securement',false,false,null,486),
  ('sustainability','sustainability','products','Across our products','card-1','Card 1','{{ty-gard}} restrains cargo across rail, ocean and trucking without wood bracing, anchor points or nails.',false,false,null,487),
  ('sustainability','sustainability','products','Across our products','card-1-cta','Card 1: link','Explore {{ty-gard}} →',false,true,'/products/ty-gard/',488),
  ('sustainability','sustainability','products','Across our products','card-2-meta','Card 2: label','{{shock-gard}}',false,false,null,489),
  ('sustainability','sustainability','products','Across our products','card-2-title','Card 2: title','Built to go back into service',false,false,null,490),
  ('sustainability','sustainability','products','Across our products','card-2','Card 2','{{shock-gard}} panels are reusable: instead of ending as waste after one trip, they return for the next load.',false,false,null,491),
  ('sustainability','sustainability','products','Across our products','card-2-cta','Card 2: link','{{shock-gard}} circular economy →',false,true,'/products/shock-gard/circular-economy/',492)
on conflict (doc, section, item) do nothing;

update cms.copy_items set section_label = 'Linear economy (Shock-Gard tab)' where doc = 'sustainability' and section = 'linear';
update cms.copy_items set section_label = 'Circular economy (Shock-Gard tab)' where doc = 'sustainability' and section = 'circular';

-- Changed copy: each line applies only if the CMS text is still the old text
update cms.copy_items set text = '{{gardian}} makes cargo securement with cleaner chemistry, reusable systems and more freight moved by rail: less waste and lower emissions on every load.' where doc = 'sustainability' and section = 'meta' and item = 'description' and text = 'One-way blocking and bracing is used once and thrown away. {{gardian}}’s reusable securement keeps materials in use and helps more freight move by rail.';
update cms.copy_items set text = 'Sustainable securement' where doc = 'sustainability' and section = 'intro' and item = 'heading' and text = 'Less waste on every load';
update cms.copy_items set text = '{{gardian}} protects cargo with less waste: PFAS-free products made with solventless adhesives, securement built for reuse, and systems that help more freight move by rail.' where doc = 'sustainability' and section = 'intro' and item = 'text' and text = 'One-way blocking and bracing is used once and thrown away. {{gardian}}’s reusable securement keeps materials in use and helps more freight move by rail.';
update cms.copy_items set text = 'See our approach' where doc = 'sustainability' and section = 'intro' and item = 'cta' and text = 'See how it works';
update cms.copy_items set href = '#approach' where doc = 'sustainability' and section = 'intro' and item = 'cta' and href = '#economy';
