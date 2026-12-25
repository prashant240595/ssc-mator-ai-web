-- Merge duplicate / variant topic names in public.question_bank (2026-12-25).
-- Only subject/topic_name are updated; no questions are deleted. Idempotent:
-- once applied, every WHERE below matches zero rows.

UPDATE public.question_bank SET topic_name = 'Narration' WHERE subject = 'English' AND topic_name IN ('Miscellaneous');
UPDATE public.question_bank SET topic_name = 'Spelling' WHERE subject = 'English' AND topic_name IN ('Spelling Error', 'Spelling Correction', 'Spelling Check');
UPDATE public.question_bank SET topic_name = 'Series' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Letter Series', 'Number Series', 'Figure Series', 'Alphanumeric Series', 'Figure Completion');
UPDATE public.question_bank SET topic_name = 'Active/Passive Voice' WHERE subject = 'English' AND topic_name IN ('Voice');
UPDATE public.question_bank SET topic_name = 'Jul–Dec 2026 > National News' WHERE subject = 'Current Affairs' AND topic_name IN ('Jul–Dec 2026 > National & International News');
UPDATE public.question_bank SET topic_name = 'Spotting Errors' WHERE subject = 'English' AND topic_name IN ('Error Spotting', 'Spotting Error');
UPDATE public.question_bank SET topic_name = 'Coding-Decoding' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Coding Decoding');
UPDATE public.question_bank SET topic_name = 'Analogy' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Number Analogy', 'Word Analogy', 'Letter Analogy', 'Number Set');
UPDATE public.question_bank SET topic_name = 'Awards & Honours' WHERE subject = 'General Awareness' AND topic_name IN ('Awards', 'Awards and Honours');
UPDATE public.question_bank SET topic_name = 'Simple & Compound Interest' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Simple Interest', 'Compound Interest');
UPDATE public.question_bank SET topic_name = 'Mensuration' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Mensuration 2D', 'Mensuration 3D');
UPDATE public.question_bank SET topic_name = 'Synonyms & Antonyms' WHERE subject = 'English' AND topic_name IN ('Synonyms');
UPDATE public.question_bank SET topic_name = 'Books & Authors' WHERE subject = 'General Awareness' AND topic_name IN ('Literature', 'Books and Authors', 'Literature and Books');
UPDATE public.question_bank SET topic_name = 'Average' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Average/Mixture');
UPDATE public.question_bank SET topic_name = 'Embedded Figures' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Figure Embedded', 'Embedded Figure');
UPDATE public.question_bank SET topic_name = 'Percentage' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Percentage & Discount', 'Percentage/Elections', 'Discount');
UPDATE public.question_bank SET topic_name = 'Arithmetical Reasoning' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Arithmetic Reasoning', 'Mathematical Puzzles');
UPDATE public.question_bank SET topic_name = 'Time, Speed & Distance' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Time & Speed', 'Speed, Time and Distance', 'Speed Time and Distance');
UPDATE public.question_bank SET topic_name = 'Figure Folding' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Paper Folding', 'Paper Folding and Cutting');
UPDATE public.question_bank SET topic_name = 'Environment & Ecology' WHERE subject = 'General Awareness' AND topic_name IN ('Environment', 'Ecology and Environment');
UPDATE public.question_bank SET topic_name = 'Vocabulary' WHERE subject = 'English' AND topic_name IN ('Word Analogy');
UPDATE public.question_bank SET topic_name = 'Government Schemes' WHERE subject = 'General Awareness' AND topic_name IN ('Current Affairs/Schemes', 'Schemes', 'Schemes & Yojanas');
UPDATE public.question_bank SET topic_name = 'Classification' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Number Classification', 'Odd One Out', 'Letter Classification', 'Word Classification');
UPDATE public.question_bank SET topic_name = 'Mixture & Alligation' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Mixture & Allegation');
UPDATE public.question_bank SET topic_name = 'Science & Technology' WHERE subject = 'General Awareness' AND topic_name IN ('Science & Tech');
UPDATE public.question_bank SET topic_name = 'Sentence Improvement' WHERE subject = 'English' AND topic_name IN ('Phrase Replacement');
UPDATE public.question_bank SET topic_name = 'Trigonometry' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Heights & Distances');
UPDATE public.question_bank SET topic_name = 'Jul–Dec 2026 > Economy' WHERE subject = 'Current Affairs' AND topic_name IN ('Jul–Dec 2026 > Economy & Defence', 'Jul–Dec 2026 > Economy & Railways');
UPDATE public.question_bank SET topic_name = 'Simplification' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Fractions');
UPDATE public.question_bank SET topic_name = 'Geography' WHERE subject = 'General Awareness' AND topic_name IN ('Agriculture', 'Agriculture/Geography');
UPDATE public.question_bank SET subject = 'English', topic_name = 'Spotting Errors' WHERE subject = 'English Comprehension' AND topic_name IN ('Spotting Errors', 'Error Spotting');
UPDATE public.question_bank SET subject = 'Quantitative Aptitude', topic_name = 'Mixture & Alligation' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Mixture & Alligation');
UPDATE public.question_bank SET topic_name = 'Counting Figures' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Figure Counting');
UPDATE public.question_bank SET topic_name = 'Blood Relations' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Blood Relation');
UPDATE public.question_bank SET topic_name = 'Economy' WHERE subject = 'General Awareness' AND topic_name IN ('Economics');
UPDATE public.question_bank SET topic_name = 'Festivals' WHERE subject = 'General Awareness' AND topic_name IN ('Culture/Festivals');
UPDATE public.question_bank SET topic_name = 'Pipes and Cisterns' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Time & Work (Pipes)');
UPDATE public.question_bank SET subject = 'Quantitative Aptitude', topic_name = 'Ratio & Proportion' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Ratio & Proportion');
UPDATE public.question_bank SET topic_name = 'Algebra' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Arithmetic', 'Surds and Indices', 'Linear Equations', 'Word Problems', 'Mathematics');
UPDATE public.question_bank SET subject = 'English', topic_name = 'Synonyms & Antonyms' WHERE subject = 'English Comprehension' AND topic_name IN ('Antonyms', 'Synonyms');
UPDATE public.question_bank SET subject = 'English', topic_name = 'Spelling' WHERE subject = 'English Comprehension' AND topic_name IN ('Spelling');
UPDATE public.question_bank SET topic_name = 'Profit & Loss' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Profit & Loss (Dishonest Dealer)');
UPDATE public.question_bank SET topic_name = 'Geometry' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Geometry (Tangents)', 'Geometry (Circles)');
UPDATE public.question_bank SET topic_name = 'Polity' WHERE subject = 'General Awareness' AND topic_name IN ('Polity/Current Affairs', 'Current Affairs / Polity');
UPDATE public.question_bank SET topic_name = 'Time & Work' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Time and Work');
UPDATE public.question_bank SET topic_name = 'International Affairs' WHERE subject = 'General Awareness' AND topic_name IN ('International Organizations');
UPDATE public.question_bank SET topic_name = 'Grammar' WHERE subject = 'English' AND topic_name IN ('Grammar (Articles)', 'Grammar (Adverbs)');
UPDATE public.question_bank SET topic_name = 'Para Jumbles' WHERE subject = 'English' AND topic_name IN ('Sentence Rearrangement');
UPDATE public.question_bank SET topic_name = 'Ratio & Proportion' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Ratio/Coins');
UPDATE public.question_bank SET subject = 'Quantitative Aptitude', topic_name = 'Probability' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Probability');
UPDATE public.question_bank SET topic_name = 'Alphabet Test' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Word Arrangement');
UPDATE public.question_bank SET topic_name = 'Ranking' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Ranking and Arrangement');
UPDATE public.question_bank SET subject = 'Quantitative Aptitude', topic_name = 'Geometry' WHERE subject = 'General Intelligence and Reasoning' AND topic_name IN ('Geometry');
UPDATE public.question_bank SET topic_name = 'LCM & HCF' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('HCF and LCM');
UPDATE public.question_bank SET topic_name = 'Problems on Ages' WHERE subject = 'Quantitative Aptitude' AND topic_name IN ('Ages');

-- Split mapping: General Awareness / Science
UPDATE public.question_bank SET topic_name = 'Chemistry' WHERE id IN ('026e770e-dcc4-4d72-b593-0fcea6710869');
UPDATE public.question_bank SET topic_name = 'Physics' WHERE id IN ('9dcc5d94-9602-4a9f-8fa4-074af5289b8f');

-- Split mapping: General Awareness / Biography
UPDATE public.question_bank SET topic_name = 'Important Days' WHERE id IN ('0bdaf8b8-8044-40b6-9f60-127790a64c56');
UPDATE public.question_bank SET topic_name = 'Static GK' WHERE id IN ('4f83dee8-0feb-4f4a-ae98-62720b83cfc0', '8bd17621-cfe4-47f8-bfdc-ff617194adde');
