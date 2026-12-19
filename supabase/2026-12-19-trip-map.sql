-- Trip map: new panel (SG-3-36-108-00140169, 25 cycles, 73,402 miles)
update cms.copy_items set text = '{{shock-gard}} panel RFID 00140169 · trip history'
  where doc = 'sustainability' and section = 'reuse' and item = 'map-title';
update cms.copy_items set text = 'Map of the lower 48 states and northern Mexico with the routes of one {{shock-gard}} panel: 25 cycles from Dallas through Nava, Coahuila to customer sites in Readville, Hutchins, Benicia, Arlington, Northlake, Ontario, Newark, Greenville, Levittown, Aurora, Houston and Tucson and back, 73,402 miles in all'
  where doc = 'sustainability' and section = 'reuse' and item = 'map';
