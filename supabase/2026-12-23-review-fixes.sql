-- Website review fixes (Anton 2026-12-23): Gardian AI Assistant, Leadership, Bond / Load / Tension / Secure,
-- sentence-case headings on the product pages, Void Gard®, "reusable". Each update only changes text that still
-- reads as before, so anything already edited in the CMS is left alone.

update cms.tokens set value = 'Gardian AI Assistant' where id = 'assistant' and value = 'Gardian Assistant';
update cms.tokens set value = 'Void Gard®' where id = 'void-gard' and value = 'Void-Gard®';

update cms.copy_items set text = 'Bond {{ty-gard}} to the container sidewalls with our pressure-sensitive adhesive.' where doc = 'homepage' and section = 'assembly' and item = 's1' and text in ('{{ty-gard}} goes onto the walls of the empty container. No anchor points, nails or wood bracing.', 'Start with the empty container. No anchor points, nails or wood bracing.');
update cms.copy_items set text = 'Bond' where doc = 'homepage' and section = 'assembly' and item = 's1-title' and text = 'Prepare';
update cms.copy_items set text = 'Load your cargo.' where doc = 'homepage' and section = 'assembly' and item = 's2' and text = 'Load the cargo as usual, here IBC totes, two high.';
update cms.copy_items set text = 'Tension the {{ty-gard}} bands with our lightweight alloy tensioning tool.' where doc = 'homepage' and section = 'assembly' and item = 's3' and text = '{{ty-gard}} bands are pulled across the face of the load and tensioned.';
update cms.copy_items set text = 'Apply {{ty-patch}} to secure your load.' where doc = 'homepage' and section = 'assembly' and item = 's4' and text in ('{{ty-patch}} joins the bands at the face of the load, and the door closes. The load is secured for the journey.', '{{ty-patch}} seals each band to the container wall. The load is secured for the journey.');
update cms.copy_items set text = 'Secure' where doc = 'homepage' and section = 'assembly' and item = 's4-title' and text = 'Seal';
update cms.copy_items set text = 'General contact information' where doc = 'homepage' and section = 'contact' and item = 'gci' and text = 'General Contact Information';
update cms.copy_items set text = 'Load Planner | {{gardian}}' where doc = 'load-planner' and section = 'meta' and item = 'title' and text = '{{load-planner}} | {{gardian}}';
update cms.copy_items set text = 'General contact information' where doc = 'load-planner' and section = 'next' and item = 'contact' and text = 'General Contact Information';
update cms.copy_items set text = '{{assistant}} is typing…' where doc = 'shared' and section = 'chat' and item = 'typing' and text = '{{gardian}} AI Assistant is typing…';
update cms.copy_items set text = 'Our Story · News · Leadership · Careers · Sustainability' where doc = 'shared' and section = 'footer' and item = 'about' and text = 'Our Story · News · Team · Careers · Sustainability';
update cms.copy_items set text = 'Reusable shock-absorbent damage prevention' where doc = 'shock-gard' and section = 'intro' and item = 'heading' and text = 'Reusable Shock-Absorbent Damage Prevention';
update cms.copy_items set text = '{{shock-gard}} is a safe, reusable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.' where doc = 'shock-gard' and section = 'intro' and item = 'text' and text = '{{shock-gard}} is a safe, re-usable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.';
update cms.copy_items set text = '{{shock-gard}} is a safe, reusable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.' where doc = 'shock-gard' and section = 'meta' and item = 'description' and text = '{{shock-gard}} is a safe, re-usable shock-absorbent damage prevention system: impact-tested panels that protect cargo by rail, then go back into service.';
update cms.copy_items set text = '{{shock-gard}} products' where doc = 'shock-gard' and section = 'products' and item = 'h1' and text = '{{shock-gard}} Products';
update cms.copy_items set text = '{{shock-gard}} technical specifications' where doc = 'shock-gard' and section = 'specs' and item = 'heading' and text = '{{shock-gard}} Technical Specifications';
update cms.copy_items set text = '{{shock-gard}} circular economy' where doc = 'shock-gard-circular' and section = 'meta' and item = 'h1' and text = '{{shock-gard}} Circular Economy';
update cms.copy_items set text = 'How {{shock-gard}} works' where doc = 'shock-gard-how-it-works' and section = 'film' and item = 'h1' and text = 'How {{shock-gard}} Works';
update cms.copy_items set text = 'How {{shock-gard}} is made' where doc = 'shock-gard-how-its-made' and section = 'made' and item = 'heading' and text = 'How {{shock-gard}} Is Made';
update cms.copy_items set text = 'How to use {{shock-gard}}' where doc = 'shock-gard-how-to-use' and section = 'installation' and item = 'heading' and text = 'How to Use {{shock-gard}}';
update cms.copy_items set text = 'Meet the leadership' where doc = 'story' and section = 'next' and item = 'team-cta' and text = 'Meet the team';
update cms.copy_items set text = '{{shock-gard}} is a safe, reusable shock-absorbent damage prevention system. Instead of ending as waste after one trip, it goes back into service.' where doc = 'sustainability' and section = 'circular' and item = 'text' and text = '{{shock-gard}} is a safe, re-usable shock-absorbent damage prevention system. Instead of ending as waste after one trip, it goes back into service.';
update cms.copy_items set text = 'Flexible cargo restraint systems' where doc = 'ty-gard' and section = 'intro' and item = 'heading' and text = 'Flexible Cargo Restraint Systems';
update cms.copy_items set text = 'Each band of {{ty-gard-ds}} installs in about 3 minutes in four steps: bond, load, tension and secure.' where doc = 'ty-gard' and section = 'more' and item = 'how-to-use' and text = 'Each band of {{ty-gard-ds}} installs in about 3 minutes in four steps: prepare, load, tension and seal.';
update cms.copy_items set text = '{{ty-gard}} products' where doc = 'ty-gard' and section = 'products' and item = 'h1' and text = '{{ty-gard}} Products';
update cms.copy_items set text = '{{ty-gard}} technical specifications' where doc = 'ty-gard' and section = 'specs' and item = 'heading' and text = '{{ty-gard}} Technical Specifications';
update cms.copy_items set text = 'Install a band of {{ty-gard-ds}} in about 3 minutes: bond, load, tension and secure.' where doc = 'ty-gard-how-to-use' and section = 'meta' and item = 'description' and text = 'Install a band of {{ty-gard-ds}} in about 3 minutes: prepare, load, tension and seal.';
update cms.copy_items set text = 'How to use' where doc = 'ty-gard-how-to-use' and section = 'section' and item = 'heading' and text = 'How to Use';
update cms.copy_items set label = '1 Bond' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's1' and label = '1 Prepare';
update cms.copy_items set text = 'Bond' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's1-title' and text = 'Prepare';
update cms.copy_items set label = '1 Bond: title' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's1-title' and label = '1 Prepare: title';
update cms.copy_items set label = '4 Secure' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's4' and label = '4 Seal';
update cms.copy_items set text = 'Secure' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's4-title' and text = 'Seal';
update cms.copy_items set label = '4 Secure: title' where doc = 'ty-gard-how-to-use' and section = 'steps' and item = 's4-title' and label = '4 Seal: title';
update cms.copy_items set text = '{{ty-gard}} tools & accessories' where doc = 'ty-gard-tools' and section = 'section' and item = 'h1' and text = '{{ty-gard}} Tools & Accessories';
update cms.copy_items set text = 'Tools & accessories' where doc = 'ty-gard-tools' and section = 'section' and item = 'heading' and text = 'Tools & Accessories';
update cms.copy_items set text = '{{ty-gard}} tools & accessories' where doc = 'ty-gard-tools' and section = 'specs' and item = 'heading' and text = '{{ty-gard}} Tools & Accessories';

-- "re-usable" anywhere else in the CMS
update cms.copy_items set text = replace(text, 're-usable', 'reusable') where text like '%re-usable%';
