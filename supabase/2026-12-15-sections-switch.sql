select set_config('cms.actor', 'claude:sync', false);
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('shared','home','footer','Footer','sections-label','Light / dark switch (screen readers)','Page colors',true,false,null,216),
  ('shared','home','footer','Footer','sections-light','Light / dark switch: light','Light',false,false,null,217),
  ('shared','home','footer','Footer','sections-dark','Light / dark switch: dark','Dark',false,false,null,218)
on conflict (doc, section, item) do nothing;
