-- Sample data: the same channels and blocks as src/data.ts.
-- IDs are written out by hand here so the block_channels rows can point at them.
-- (Normally you'd let gen_random_uuid() make them.)

insert into channels (id, title, description, kind) values
  ('00000000-0000-0000-0000-0000000000c1', 'The Remains of the Day', 'December pick. Kazuo Ishiguro.', 'book'),
  ('00000000-0000-0000-0000-0000000000c2', 'Piranesi', 'January pick. Susanna Clarke.', 'book'),
  ('00000000-0000-0000-0000-0000000000c3', 'Memory', 'How the books handle remembering and misremembering.', 'theme'),
  ('00000000-0000-0000-0000-0000000000c4', 'Houses', 'Buildings as characters.', 'theme');

insert into blocks (id, type, content, title, url, source, author, created_at) values
  ('00000000-0000-0000-0000-0000000000b1', 'quote',
   'What is the point of worrying oneself too much about what one could or could not have done?',
   'The pier scene', null, 'Day Six', 'Maya', '2026-12-02'),
  ('00000000-0000-0000-0000-0000000000b2', 'text',
   'Is Stevens an unreliable narrator, or just a polite one? Bring examples for the 18th.',
   'Discussion question', null, null, 'Ved', '2026-12-03'),
  ('00000000-0000-0000-0000-0000000000b3', 'link',
   'Interview where Ishiguro talks about writing the book in four weeks.',
   'Four-week draft', 'https://example.com/ishiguro-interview', null, 'Jonah', '2026-12-04'),
  ('00000000-0000-0000-0000-0000000000b4', 'text',
   'Darlington Hall feels like a second narrator. Every room has an opinion.',
   null, null, null, 'Priya', '2026-12-05'),
  ('00000000-0000-0000-0000-0000000000b5', 'quote',
   'The Beauty of the House is immeasurable; its Kindness infinite.',
   'Opening line', null, 'Part 1', 'Ved', '2026-12-08'),
  ('00000000-0000-0000-0000-0000000000b6', 'text',
   'Both narrators keep journals. Both journals leave things out.',
   'Pattern?', null, null, 'Maya', '2026-12-09');

insert into block_channels (block_id, channel_id) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c3'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000c4'),
  ('00000000-0000-0000-0000-0000000000b5', '00000000-0000-0000-0000-0000000000c2'),
  ('00000000-0000-0000-0000-0000000000b5', '00000000-0000-0000-0000-0000000000c4'),
  ('00000000-0000-0000-0000-0000000000b6', '00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000b6', '00000000-0000-0000-0000-0000000000c2'),
  ('00000000-0000-0000-0000-0000000000b6', '00000000-0000-0000-0000-0000000000c3');
