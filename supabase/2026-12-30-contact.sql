-- Contact page (/contact/), 2026-12-30: adds the page's copy to the CMS and points the Load Planner's contact link to it.
-- The page row is found by its URL, so its id in the CMS does not matter. Text already in the CMS is never overwritten. Safe to run again.
select set_config('cms.actor', 'claude:sync', false);

insert into cms.copy_docs (id, page_id, sort, title, note) values
  ('contact',(select id from cms.pages where url = '/contact/' order by id limit 1),45,'Contact','/contact/: ways to reach Gardian, the inquiry form, phone and email, locations. The addresses are edited under Our Story, Locations.')
on conflict (id) do update set page_id = excluded.page_id, sort = excluded.sort, title = excluded.title, note = excluded.note;

insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort)
select v.doc, (select id from cms.pages where url = '/contact/' order by id limit 1), v.section, v.section_label, v.item, v.label, v.text, v.hidden, v.is_link, v.href, v.sort
from (values
  ('contact','topics','Inquiry form: topics','load','Topic 1','Securing a load',false,false,null,406),
  ('contact','topics','Inquiry form: topics','meeting','Topic 2 (Request a meeting selects it)','A meeting or demo',false,false,null,407),
  ('contact','topics','Inquiry form: topics','samples','Topic 3','Product samples',false,false,null,408),
  ('contact','topics','Inquiry form: topics','other','Topic 4','Something else',false,false,null,409),
  ('contact','form','Inquiry form','required','Required mark','Required',false,false,null,310),
  ('contact','form','Inquiry form','optional','Placeholder: optional field','Optional',false,false,null,311),
  ('contact','form','Inquiry form','name','Field: name','Name',false,false,null,312),
  ('contact','form','Inquiry form','company','Field: company','Company',false,false,null,313),
  ('contact','form','Inquiry form','email','Field: email','Email',false,false,null,314),
  ('contact','form','Inquiry form','phone','Field: phone','Phone',false,false,null,315),
  ('contact','form','Inquiry form','submit','Send button','Send inquiry',false,false,null,316),
  ('contact','form','Inquiry form','planner-link','Link to the Load Planner','Open the Load Planner',false,true,'/resources/load-planner/',317),
  ('contact','form','Inquiry form','caption','Caption','Submit an inquiry',false,false,null,318),
  ('contact','form','Inquiry form','heading','Heading','Tell us what you’re shipping',false,false,null,319),
  ('contact','form','Inquiry form','lead','Lead','A few lines are enough. A {{gardian}} specialist will read them and get back to you.',false,false,null,320),
  ('contact','form','Inquiry form','planner','Load Planner note','Have the details of your load at hand? The Load Planner asks the right questions and sends us everything at once.',false,false,null,321),
  ('contact','form','Inquiry form','error-required','Error: empty fields','Please fill in the marked fields.',false,false,null,322),
  ('contact','form','Inquiry form','error-email','Error: email','Please check the email address.',false,false,null,323),
  ('contact','form','Inquiry form','error-send','Error: not sent','That didn’t go through. Please try again, or call or email us.',false,false,null,324),
  ('contact','form','Inquiry form','topic','Topic question','How can we help?',false,false,null,325),
  ('contact','form','Inquiry form','when','Field: time for a meeting','Best time',false,false,null,326),
  ('contact','form','Inquiry form','when-hint','Placeholder: time for a meeting','Days and times that suit you',false,false,null,327),
  ('contact','form','Inquiry form','message-other','Field: message, when the topic is Something else','Your message',false,false,null,328),
  ('contact','form','Inquiry form','message','Field: message','What are you shipping?',false,false,null,329),
  ('contact','form','Inquiry form','message-hint','Placeholder: message','The cargo, how it travels, and what goes wrong today',false,false,null,330),
  ('contact','sent','Inquiry form: after sending','heading','Heading','Thank you',false,false,null,531),
  ('contact','sent','Inquiry form: after sending','text','Text','We have your inquiry. A {{gardian}} specialist will get back to you.',false,false,null,532),
  ('contact','sent','Inquiry form: after sending','preview','Note while the form is not connected','Preview: the form isn’t connected yet, so nothing was sent.',false,false,null,533),
  ('contact','sent','Inquiry form: after sending','again','Link: another inquiry','Write another',false,false,null,534),
  ('contact','direct','Phone, email, careers','phone','Phone number','1-800-523-6536',false,false,null,613),
  ('contact','direct','Phone, email, careers','email','Email address','sales@gardian.com',false,false,null,614),
  ('contact','hero','Hero (solid) with the list','inquiry','List 1','Submit an inquiry',false,false,null,215),
  ('contact','hero','Hero (solid) with the list','meeting','List 2','Request a meeting',false,false,null,216),
  ('contact','hero','Hero (solid) with the list','info','List 3','General contact information',false,false,null,217),
  ('contact','hero','Hero (solid) with the list','careers','List 4','Join our team',false,false,null,218),
  ('contact','direct','Phone, email, careers','careers-link','Careers: link (page not built yet)','See open positions',false,false,null,619),
  ('contact','meta','Meta','title','Page title','Contact Us | {{gardian}}',true,false,null,120),
  ('contact','meta','Meta','description','Meta description','Talk to a {{gardian}} cargo securement specialist: send an inquiry, request a meeting, or call 1-800-523-6536. Offices in Texas and Pennsylvania.',true,false,null,121),
  ('contact','hero','Hero (solid) with the list','heading','Heading','Contact us',false,false,null,222),
  ('contact','hero','Hero (solid) with the list','text','Text','Tell us what you ship and where it’s going. We’ll help you get it there intact.',false,false,null,223),
  ('contact','hero','Hero (solid) with the list','crumb','Breadcrumb','Contact Us',false,false,null,224),
  ('contact','direct','Phone, email, careers','caption','Caption','General contact information',false,false,null,625),
  ('contact','direct','Phone, email, careers','call','Phone: label','Call',false,false,null,626),
  ('contact','direct','Phone, email, careers','call-text','Phone: text','Talk to someone who knows your kind of load.',false,false,null,627),
  ('contact','direct','Phone, email, careers','write','Email: label','Write',false,false,null,628),
  ('contact','direct','Phone, email, careers','write-text','Email: text','For quotes, samples and questions about an order.',false,false,null,629),
  ('contact','direct','Phone, email, careers','careers','Careers: label','Careers',false,false,null,630),
  ('contact','direct','Phone, email, careers','careers-title','Careers: title','Join our team',false,false,null,631),
  ('contact','locations','Locations','caption','Caption','Locations',false,false,null,732),
  ('contact','locations','Locations','heading','Heading','Where to find us',false,false,null,733),
  ('contact','locations','Locations','map','Map description','Map of the United States with Plano and Lancaster, Texas, and Bensalem, Pennsylvania',true,false,null,734),
  ('contact','locations','Locations','directions','Link to the map','Directions',false,false,null,735)
) as v(doc, section, section_label, item, label, text, hidden, is_link, href, sort)
on conflict (doc, section, item) do update set
  page_id = excluded.page_id, sort = excluded.sort, hidden = cms.copy_items.hidden or excluded.hidden,
  is_link = cms.copy_items.is_link or excluded.is_link, href = coalesce(cms.copy_items.href, excluded.href);

update cms.pages set copy_doc = 'contact' where url = '/contact/';

update cms.copy_items set href = '/contact/'
where doc = 'load-planner' and section = 'next' and item = 'contact' and href = '/homepage-d/#contact';

select count(*) as contact_items from cms.copy_items where doc = 'contact';
