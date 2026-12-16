/**
 * Leadership page people (/about/team/; Anton 2026-12-16, from gardian.com/team). Copy edited in the CMS (doc team);
 * portraits are hotlinked from gardian.com until they're moved into this repo. Mark Burgett (bio on the old page, not
 * listed in either group) is left out.
 */
import { copy } from './cms';

const T = copy('team');

export interface Person { id: string; name: string; role: string; photo?: string; bio: string[] }

export const LEADERSHIP: Person[] = [
  {
    id: 'matthew-bullock',
    name: T('leadership.matthew-bullock-name', 'Matthew Bullock', { label: 'Matthew Bullock: name' }),
    role: T('leadership.matthew-bullock-role', 'Chief Executive Officer', { label: 'Matthew Bullock: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/07/Bullock_2.jpeg',
    bio: [
      T('leadership.matthew-bullock-bio-1', 'Matthew became CEO of Gardian Holdings in 1997 and is the inventor of the Ty-Gard® and Shock-Gard® products. He is widely known as a logistics and securement leader with deep relationships with rail, ocean and trucking regulatory bodies.', { label: 'Matthew Bullock: bio 1' }),
      T('leadership.matthew-bullock-bio-2', 'Matthew earned a Bachelor of Science in Mechanical Engineering from George Washington University. In his spare time, he enjoys sailing, tennis and traveling with his wife and three sons.', { label: 'Matthew Bullock: bio 2' }),
    ],
  },
  {
    id: 'david-joyce',
    name: T('leadership.david-joyce-name', 'David Joyce', { label: 'David Joyce: name' }),
    role: T('leadership.david-joyce-role', 'Chief Financial Officer', { label: 'David Joyce: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/07/Joyce.jpeg',
    bio: [
      T('leadership.david-joyce-bio-1', 'David joined Gardian Holdings as Chief Financial Officer following Somera’s acquisition of the business in April 2024. Previously, he was a Partner and Chief Financial Officer at Paladin Private Equity and was the Chief Financial Officer of two successful private-equity-backed companies, Wineshipping and Resource Environmental Solutions.', { label: 'David Joyce: bio 1' }),
      T('leadership.david-joyce-bio-2', 'David earned a Bachelor of Business Administration from Texas A&M and is a Texas licensed CPA. In his spare time, he enjoys fishing, collecting wine and making his famous 12-hour BBQ.', { label: 'David Joyce: bio 2' }),
    ],
  },
  {
    id: 'steve-mote',
    name: T('leadership.steve-mote-name', 'Steve Mote', { label: 'Steve Mote: name' }),
    role: T('leadership.steve-mote-role', 'Chief Operating Officer', { label: 'Steve Mote: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/07/Mote_2.jpeg',
    bio: [
      T('leadership.steve-mote-bio-1', 'Steve became COO of Gardian Holdings following Somera’s acquisition of the business in April 2024. Previously, Steve was GM of Shock-Gard® and also provided operational and commercial support for Ty-Gard®, and spent 16 years at Greif, serving as Vice President & General Manager for 7 years.', { label: 'Steve Mote: bio 1' }),
      T('leadership.steve-mote-bio-2', 'Steve earned a Bachelor of Science in Biochemistry from Baylor University and a Master of Business Administration (M.B.A.) from the University of Houston-Clear Lake. In his spare time, he enjoys all things outdoors, traveling and spending time with family.', { label: 'Steve Mote: bio 2' }),
    ],
  },
  {
    id: 'david-fox',
    name: T('leadership.david-fox-name', 'David Fox', { label: 'David Fox: name' }),
    role: T('leadership.david-fox-role', 'Chief Commercial Officer', { label: 'David Fox: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2025/09/David_Fox-scaled.jpg',
    bio: [
      T('leadership.david-fox-bio-1', 'David serves as the Chief Commercial Officer (CCO) of Gardian Holdings, where he leads the company’s commercial strategy, market expansion and client engagement efforts. With a focus on driving growth through innovation, partnerships and operational excellence, David plays a key role in shaping the future direction of the organization.', { label: 'David Fox: bio 1' }),
      T('leadership.david-fox-bio-2', 'Prior to joining Gardian Holdings, David spent 38 years with DHL, holding senior executive leadership roles across global markets. During this time, he built a track record of scaling businesses, leading high-performing teams and delivering sustainable growth in a highly competitive logistics industry.', { label: 'David Fox: bio 2' }),
      T('leadership.david-fox-bio-3', 'Known for a collaborative and strategic leadership style, David is passionate about building strong customer relationships, unlocking new market opportunities and empowering teams to deliver exceptional results.', { label: 'David Fox: bio 3' }),
    ],
  },
];

export const BOARD: Person[] = [
  {
    id: 'eric-hauser',
    name: T('board.eric-hauser-name', 'Eric Hauser', { label: 'Eric Hauser: name' }),
    role: T('board.eric-hauser-role', 'Chairman of the Board', { label: 'Eric Hauser: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/08/Eric-Hauser.jpg',
    bio: [
      T('board.eric-hauser-bio-1', 'Eric is the Founder and Managing Partner of Somera Private Equity. Previously, Eric was a Partner at Paladin Private Equity and held multiple roles in the Global Industrials Group at Goldman Sachs and in the Aerospace, Defense, and Government M&A Group at Houlihan Lokey. Eric also co-founded and currently serves on the Board of Directors for Mbody.', { label: 'Eric Hauser: bio 1' }),
      T('board.eric-hauser-bio-2', 'Eric earned a Bachelor of Science in Business Administration from Georgetown University.', { label: 'Eric Hauser: bio 2' }),
    ],
  },
  { id: 'board-matthew-bullock', name: T('board.board-matthew-bullock-name', 'Matthew Bullock', { label: 'Matthew Bullock: name' }), role: T('board.board-matthew-bullock-role', 'Chief Executive Officer', { label: 'Matthew Bullock: role' }), photo: 'https://gardian.com/wp-content/uploads/2024/07/Bullock_2.jpeg', bio: [] },
  {
    id: 'reid-dove',
    name: T('board.reid-dove-name', 'Reid Dove', { label: 'Reid Dove: name' }),
    role: T('board.reid-dove-role', 'Director', { label: 'Reid Dove: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/08/Reid-Dove.jpg',
    bio: [
      T('board.reid-dove-bio-1', 'Reid is the Chairman of AAA Cooper Transportation, a subsidiary of Knight-Swift Transportation Holdings, the largest truckload carrier in the U.S. He joined AAA Cooper Transportation in 1994 and previously served in multiple roles within the company, including CEO for 24 years. Reid currently serves on the Board of Directors of Knight-Swift Transportation Holdings in connection with their acquisition of AAA Cooper Transportation.', { label: 'Reid Dove: bio 1' }),
      T('board.reid-dove-bio-2', 'Reid earned a Bachelor of Science in Supply Chain from Auburn University.', { label: 'Reid Dove: bio 2' }),
    ],
  },
  {
    id: 'howard-hammond',
    name: T('board.howard-hammond-name', 'Howard Hammond', { label: 'Howard Hammond: name' }),
    role: T('board.howard-hammond-role', 'Director', { label: 'Howard Hammond: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/08/Howard-Hammond.jpg',
    bio: [
      T('board.howard-hammond-bio-1', 'Howard is the President & CEO of City National Bank, a subsidiary of the Royal Bank of Canada. Previously, Howard held numerous roles at Fifth Third Bancorp, including Head of Consumer Banking and Head of Retail Banking. Howard currently serves on the Board of Directors of City National Bank and the Executive Committee of RBC’s U.S. intermediate holding company.', { label: 'Howard Hammond: bio 1' }),
      T('board.howard-hammond-bio-2', 'Howard earned a Bachelor’s degree from the State University of New York at Albany and a Master of Business Administration (M.B.A.) from Wagner College.', { label: 'Howard Hammond: bio 2' }),
    ],
  },
  {
    id: 'don-traubert',
    name: T('board.don-traubert-name', 'Don Traubert', { label: 'Don Traubert: name' }),
    role: T('board.don-traubert-role', 'Observer', { label: 'Don Traubert: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2024/08/Don-Traubert.jpg',
    bio: [
      T('board.don-traubert-bio-1', 'Don is a Director with PSP Capital Partners, where he focuses on the Advanced Industrials sector. In addition to transaction sourcing and execution, Don serves on the boards of PSP portfolio companies StormTrap and E.B. Bradley Company. Previously, Don was an Associate at BDT Capital Partners and an Analyst in the Consumer / Retail Group at Goldman Sachs.', { label: 'Don Traubert: bio 1' }),
      T('board.don-traubert-bio-2', 'Don earned a Bachelor of Arts from Yale University and a Master of Business Administration (M.B.A.) from Harvard Business School.', { label: 'Don Traubert: bio 2' }),
    ],
  },
  {
    id: 'john-meier',
    name: T('board.john-meier-name', 'Rear Admiral John Meier', { label: 'Rear Admiral John Meier: name' }),
    role: T('board.john-meier-role', 'Observer', { label: 'Rear Admiral John Meier: role' }),
    photo: 'https://gardian.com/wp-content/uploads/2025/10/john.jpg',
    bio: [
      T('board.john-meier-bio-1', 'Rear Adm. John F. Meier, a native of Export, Pennsylvania, graduated from the United States Naval Academy in 1986 with a Bachelor of Science in General Engineering. He completed flight training in Beeville, Texas, and was “winged” as a Naval Aviator in August 1988.', { label: 'Rear Admiral John Meier: bio 1' }),
      T('board.john-meier-bio-2', 'Meier’s operational assignments include Electronic Attack Squadron-141 (VAQ-141), Carrier Air Wing Two (CVW-2), VAQ-128, and executive officer onboard USS Harry S. Truman (CVN-75). Command tours include VAQ-136, USS Gunston Hall (LSD-44), Precommissioning Unit Gerald R. Ford (CVN-78) and, most recently, Carrier Strike Group Ten (CSG-10), which earned the Humanitarian Service award.', { label: 'Rear Admiral John Meier: bio 2' }),
      T('board.john-meier-bio-3', 'Meier’s shore assignments include senior operations officer and emergency actions officer for the Chairman of the Joint Chiefs of Staff in the National Military Command Center, assistant commander, Navy Personnel Command for Career Management (PERS-4), and commander, Navy Warfare Development Command.', { label: 'Rear Admiral John Meier: bio 3' }),
      T('board.john-meier-bio-4', 'Meier has participated in operations around the world since Desert Storm, led Southern Partnership Station and built the crew and culture of USS Gerald R. Ford (CVN-78) as her first commanding officer. He has accumulated over 4,000 flight hours and 675 carrier landings, and assumed command of Naval Air Force Atlantic on May 1, 2020. His decorations include the Legion of Merit and various other personal and unit-level awards.', { label: 'Rear Admiral John Meier: bio 4' }),
    ],
  },
];

// the CEO sits on the board too: same bio as in the leadership list
BOARD[1].bio = LEADERSHIP[0].bio;
