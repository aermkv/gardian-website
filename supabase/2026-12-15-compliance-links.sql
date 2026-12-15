select set_config('cms.actor', 'claude:sync', false);

-- 3 new items: the second documents under the CTU Code, the AAR Intermodal Loading Guide and ISPM 15
insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values
  ('compliance','compliance','dg','Dangerous goods register','r2-doc','Regulation 2: document','MSC.1/Circ.1497',false,true,'https://wwwcdn.imo.org/localresources/en/OurWork/Safety/Documents/1497.pdf',453),
  ('compliance','compliance','dg','Dangerous goods register','r6-doc','Regulation 6: document','For products in closed containers and trailers (2/2024)',false,true,'https://aar.com/standards/DPLS-content-locked/2024%20Intermodal%20Loading%20Guide.pdf',462),
  ('compliance','compliance','dg','Dangerous goods register','r8-doc','Regulation 8: document','ISPM 15 (2018), PDF',false,true,'https://www.ippc.int/static/media/files/publication/en/2019/02/ISPM_15_2018_En_WoodPackaging_Post-CPM13_Rev_Annex1and2_Fixed_2019-02-01.pdf',467)
on conflict (doc, section, item) do nothing;

-- links on the regulation names (only where no link is set yet)
update cms.copy_items set is_link = true, href = 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.556%28108%29.pdf#page=3' where doc = 'compliance' and section = 'dg' and item = 'r1' and href is null;
update cms.copy_items set is_link = true, href = 'https://www.imo.org/en/ourwork/safety/pages/ctu-code.aspx' where doc = 'compliance' and section = 'dg' and item = 'r2' and href is null;
update cms.copy_items set is_link = true, href = 'https://quicksearch.dla.mil/qsDocDetails.aspx?ident_number=36253' where doc = 'compliance' and section = 'dg' and item = 'r3' and href is null;
update cms.copy_items set is_link = true, href = 'https://www.ecfr.gov/current/title-49/subtitle-B/chapter-I/subchapter-C/part-174/subpart-A/section-174.5' where doc = 'compliance' and section = 'dg' and item = 'r4' and href is null;
update cms.copy_items set is_link = true, href = 'https://aar.com/standards/damage-publications.php' where doc = 'compliance' and section = 'dg' and item = 'r5' and href is null;
update cms.copy_items set is_link = true, href = 'https://aar.com/standards/DPLS-content-locked/2024%20Intermodal%20Loading%20Guide.pdf' where doc = 'compliance' and section = 'dg' and item = 'r6' and href is null;
update cms.copy_items set is_link = true, href = 'https://aar.com/standards/documentServer.php?document=DPLS-content-locked%2FCircular_43.20250331.pdf' where doc = 'compliance' and section = 'dg' and item = 'r7' and href is null;
update cms.copy_items set is_link = true, href = 'https://www.ippc.int/en/publications/regulation-wood-packaging-material-international-trade-0/' where doc = 'compliance' and section = 'dg' and item = 'r8' and href is null;
update cms.copy_items set is_link = true, href = 'https://op.europa.eu/en/publication-detail/-/publication/30c7c1dc-f26e-44af-bd4c-2434b43edd7e/language-en' where doc = 'compliance' and section = 'dg' and item = 'r9' and href is null;

-- AAR Closed Car Loading Guides; AAR Circular 43-I replaces BOE Pamphlet 6C (only if the CMS text is unchanged)
update cms.copy_items set text = 'AAR Closed Car Loading Guides' where doc = 'compliance' and section = 'dg' and item = 'r5' and text = 'Association of American Railroads';
update cms.copy_items set text = 'AAR Circular No. 43-I' where doc = 'compliance' and section = 'dg' and item = 'r7' and text = 'Bureau of Explosives Pamphlet 6C';
update cms.copy_items set text = 'Section H: Explosives' where doc = 'compliance' and section = 'dg' and item = 'r7-ref' and text = 'BOE 6C';

update cms.copy_items set on_site = true where doc = 'compliance' and section = 'dg' and item like 'r%';
