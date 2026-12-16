select set_config('cms.actor', 'claude:sync', false);
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('sustainability','sustainability','regulation','1 · Regulation (PPWR)','calendar-title','Calendar: title','EU PPWR timeline',false,false,null,423),
  ('sustainability','sustainability','regulation','1 · Regulation (PPWR)','months','Calendar: months','Jan · Feb · Mar · Apr · May · Jun · Jul · Aug · Sep · Oct · Nov · Dec',false,false,null,424),
  ('sustainability','sustainability','regulation','1 · Regulation (PPWR)','mark-2026','Calendar: 2026 milestone','Delegated act',false,false,null,425),
  ('sustainability','sustainability','regulation','1 · Regulation (PPWR)','mark-2030','Calendar: 2030 milestone','Targets apply',false,false,null,426)
on conflict (doc, section, item) do nothing;
update cms.copy_items set text = 'Calendar running from 2026 to 2030, when the PPWR targets for packaging and dunnage apply', label = 'Calendar description (screen readers)' where doc = 'sustainability' and section = 'regulation' and item = 'chart' and text = 'Ring chart of PPWR thresholds on a 0 to 100% scale';
