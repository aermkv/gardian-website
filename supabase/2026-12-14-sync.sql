-- Gardian CMS sync 2026-12-14 (Claude): new copy from the site, and one heading renamed in code.
-- Never overwrites text someone has edited in the CMS. Safe to run twice.
select set_config('cms.actor', 'claude:sync', false);

-- 20 new items: Ty-Gard Overview (band unrolling + 3D model labels), Ty-Gard Products tab, Load Planner / Pro switch
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('load-planner','load-planner','switch','Load Planner / Load Planner Pro switch','try','Load Planner: link to Pro, light part','Try the',false,false,null,513),
  ('load-planner','load-planner','switch','Load Planner / Load Planner Pro switch','pro','Pro version name','Load Planner Pro',false,false,null,514),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','caption','Caption','{{ty-gard}} technology',false,false,null,816),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','heading','Heading','{{ty-gard}}, unrolled',false,false,null,817),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s1-title','Step 1: title','A 7-layer composite',false,false,null,818),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s1','Step 1','Engineered textile coated with UV-cured, high-strength pressure-sensitive acrylic adhesive (PSA).',false,false,null,819),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s2-title','Step 2: title','Approved for road, rail and sea',false,false,null,820),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s2','Step 2','Secures general and dangerous cargo packaged in drums, FIBCs, IBCs, pallets and loose cargo.',false,false,null,821),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s3-title','Step 3: title','Easy Peel (EZP™) technology',false,false,null,822),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','s3','Step 3','{{gardian}}’s Easy Peel technology allows for ergonomic removal once the load arrives.',false,false,null,823),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-1','Model label: layer 1','Perforated White Stitchbond PET Fabric',false,false,null,824),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-2','Model label: layer 2','Acetate Dispersion Adhesive',false,false,null,825),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-3','Model label: layer 3','1500 Denier PET Fiber',false,false,null,826),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-4','Model label: layer 4','Blue Acrylic PSA',false,false,null,827),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-5','Model label: layer 5','Perforated PET Carrier',false,false,null,828),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-6','Model label: layer 6','Acrylic PSA – Wall Side',false,false,null,829),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-7','Model label: layer 7','Printed PET Release Liner',false,false,null,830),
  ('ty-gard','ty-gard','unroll','Overview: band unrolling (scroll animation)','layer-ez','Model label: perforation','EZ Peel Perforation',false,false,null,831),
  ('ty-gard','ty-gard','products','Products tab','title','Products tab: page title','{{ty-gard}} Products | {{gardian}}',true,false,null,920),
  ('ty-gard','ty-gard','products','Products tab','h1','Products tab: heading (screen readers)','{{ty-gard}} Products',true,false,null,921)
on conflict (doc, section, item) do nothing;
update cms.copy_items set on_site = true where doc in ('ty-gard','load-planner') and section in ('unroll','products','switch');

-- Ty-Gard: the "Portfolio" tab is now "Products" (only if the CMS still says Portfolio)
update cms.copy_items set text = 'Products' where doc = 'ty-gard' and section = 'portfolio' and item = 'heading' and text = 'Portfolio';

select doc, section, count(*) from cms.copy_items where (doc, section) in (('ty-gard','unroll'),('ty-gard','products'),('load-planner','switch')) group by 1,2;
