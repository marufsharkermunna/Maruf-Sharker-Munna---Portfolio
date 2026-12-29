do $seed$
begin
  if exists (select 1 from profile) then raise exception 'Data already added'; end if;
insert into profile (full_name,title,short_intro,about_text,email,github_url,linkedin_url,profile_image_url) values
('Maruf Sharker Munna','Software Engineer & Data Science Enthusiast',
'Web development, AI and data science. Python, PHP and JavaScript.',
'Final-year Computer Science and Engineering student majoring in Data Science, with hands-on experience in web development, machine learning and AI-driven problem-solving. Interested in Explainable AI, screenwriting and filmmaking.',
'marufsharkermunna@gmail.com','https://github.com/marufsharkermunna','https://www.linkedin.com/in/maruf-sharker-munna/','/profile.jpg');

insert into education (degree,institution,location,start_date,end_date,major,description) values
('B.Sc. in Computer Science and Engineering','University of Liberal Arts Bangladesh (ULAB)','Dhaka','2022-10-01','2027-12-01','Data Science',
'Capstone: AI-driven jute plant disease detection and explainable AI prototypes.');

insert into projects (title,slug,short_description,github_url,live_url,technologies) values
('MediXon','medixon','Web app for sharing medical equipment and medicines.','https://github.com/marufsharkermunna/Medixon',null,'{HTML,JavaScript,PHP}'),
('The Daily Stellar','the-daily-stellar','Online news portal.',null,'https://the-daily-stellar.blogspot.com/','{HTML,CSS,Blogger}');

insert into skills (name,category)
select unnest(array['Python','PHP','JavaScript','HTML','CSS','C','C++','SQL']),'Development'
union all select unnest(array['Machine Learning','Deep Learning','NLP','Data Analysis','Explainable AI']),'Data Science & AI'
union all select unnest(array['Git','GitHub','VS Code','XAMPP','Figma','Canva']),'Tools & Design';

insert into certifications (title,issuer,credential_url)
select t,'Ostad','https://ostad.app/share/certificate/c'||n||'-maruf-sharker-munna' from (values
('AI diye Web Development: JavaScript with Claude Code',51349),
('AI-Powered Full Stack Development with Python & Django',51354),
('Python Shikhe Web Development Career 2026',51347),
('AI Builder: Create Agents & N8N',51351),
('Learn Excel, Win Your Career',51350),
('Break In' || 'to AI: The Complete AI ML Roadmap',51352),
('AI diye UI UX Design: Figma AI, Claude & Nano Banano',51353)) v(t,n);

insert into research (title,publication_type,publication_date,paper_url) values
('HOMEOSTASIS: A Closed-Loop Cryptographic Provenance and Homeostatic Control Framework for Detecting and Mitigating Generative Model Collapse in Recursive AI Ecosystems','Preprint','2026-10-01','https://doi.org/10.21203/rs.3.rs-10373786/v1'),
('AM-RAF: An Agentic, Retrieval-Augmented, Uncertainty-Gated Framework for Trustworthy Clinical Decision Support in Resource-Constrained Health Systems','Submitted manuscript','2026-07-01',null),
('MUNNA: A Multi-strategy, Uncertainty-driven, Nested Neuro-ensemble Algorithm for Disease Diagnosis with Closed-loop Explainability Feedback','Submitted manuscript','2026-07-01',null);

insert into films (title,award,organization,award_date,link_url,sort_order) values
('Between Two Worlds, Fragments of Her, Ashes of Humanity, Danger','Semi-Finalist (4 screenplays)','Student Filmmaker Spotlight, Beverly Hills, USA','2026-08-01',null,1),
('Homework (short film)','Official Selection','8th FICNOVA, Madrid, Spain','2026-07-01',null,2),
('Between Two Worlds, Fragments of Her, Ashes of Humanity','Official Selection','ICJ Film Award, Uzhhorod, Ukraine',null,'https://tbsgraduates.net/campus/ulab-student-filmmaker-maruf-sharker-munna-wins-recognition-at-icj-film-award-2026/',3),
('Between Two Worlds','Official Selection & Honorable Mention','Veterans Media Showcase, USA',null,null,4);
end
$seed$;
