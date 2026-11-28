-- Approved reference candidates; no real or fictional clubs are seeded.
insert into public.university(name,domain) values
  ('San Diego State University','sdsu.edu'),
  ('University of California, San Diego','ucsd.edu'),
  ('University of San Diego','sandiego.edu'),
  ('California State University San Marcos','csusm.edu'),
  ('University of California, Los Angeles','ucla.edu'),
  ('University of Southern California','usc.edu'),
  ('University of California, Berkeley','berkeley.edu'),
  ('Stanford University','stanford.edu'),
  ('California State University, Long Beach','csulb.edu'),
  ('University of California, Irvine','uci.edu')
on conflict do nothing;

insert into public.category_type(type_name) values('Meet people') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Gaming'),
  ('Board Games'),
  ('Food'),
  ('Books'),
  ('Travel'),
  ('Social Events'),
  ('Language Exchange'),
  ('Anime and Manga'),
  ('Esports'),
  ('Tabletop RPGs'),
  ('Chess'),
  ('Trivia'),
  ('Comics'),
  ('Movies')
) v(name) where t.type_name='Meet people' on conflict do nothing;

insert into public.category_type(type_name) values('Food and hands-on hobbies') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Cooking'),
  ('Baking'),
  ('Coffee'),
  ('Sewing'),
  ('Woodworking'),
  ('3D Printing'),
  ('DIY Projects'),
  ('Puzzles'),
  ('Collecting'),
  ('Car Enthusiasts')
) v(name) where t.type_name='Food and hands-on hobbies' on conflict do nothing;

insert into public.category_type(type_name) values('Build your future') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Career Development'),
  ('Networking'),
  ('Leadership'),
  ('Entrepreneurship'),
  ('Public Speaking'),
  ('Mentorship'),
  ('Student Government'),
  ('Debate'),
  ('Finance'),
  ('Marketing'),
  ('Product Design'),
  ('Consulting'),
  ('Investing')
) v(name) where t.type_name='Build your future' on conflict do nothing;

insert into public.category_type(type_name) values('Create and perform') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Music'),
  ('Dance'),
  ('Film'),
  ('Theater'),
  ('Photography'),
  ('Writing'),
  ('Art and Design'),
  ('Crafts'),
  ('Music Production'),
  ('Singing'),
  ('Fashion'),
  ('Creative Writing'),
  ('Ceramics'),
  ('Digital Art'),
  ('Comedy')
) v(name) where t.type_name='Create and perform' on conflict do nothing;

insert into public.category_type(type_name) values('Get active') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Sports'),
  ('Fitness'),
  ('Hiking'),
  ('Outdoor Activities'),
  ('Yoga'),
  ('Wellness'),
  ('Recreational Teams'),
  ('Competitive Sports'),
  ('Basketball'),
  ('Soccer'),
  ('Volleyball'),
  ('Running'),
  ('Cycling'),
  ('Swimming'),
  ('Climbing'),
  ('Martial Arts'),
  ('Tennis'),
  ('Surfing'),
  ('Mental Health')
) v(name) where t.type_name='Get active' on conflict do nothing;

insert into public.category_type(type_name) values('Find your community') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Cultural Organizations'),
  ('International Students'),
  ('Faith and Spirituality'),
  ('LGBTQ+ Communities'),
  ('First-Generation Students'),
  ('Disability Community'),
  ('Transfer Students'),
  ('Women in STEM'),
  ('Veteran Students'),
  ('Commuter Students'),
  ('Graduate Students'),
  ('Interfaith Dialogue')
) v(name) where t.type_name='Find your community' on conflict do nothing;

insert into public.category_type(type_name) values('Make a difference') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Community Service'),
  ('Sustainability'),
  ('Advocacy'),
  ('Fundraising'),
  ('Tutoring'),
  ('Animal Welfare'),
  ('Civic Engagement'),
  ('Social Justice'),
  ('Public Health'),
  ('Environmental Action'),
  ('Food Security'),
  ('Gardening')
) v(name) where t.type_name='Make a difference' on conflict do nothing;

insert into public.category_type(type_name) values('Explore your subject') on conflict do nothing;
insert into public.category(type_id,category_name)
select t.type_id,v.name from public.category_type t cross join (values
  ('Business'),
  ('Health and Medicine'),
  ('Education'),
  ('Science'),
  ('Engineering'),
  ('Computer Science'),
  ('Law and Politics'),
  ('Research'),
  ('Robotics'),
  ('Electronics'),
  ('Hackathons'),
  ('Web Development'),
  ('Artificial Intelligence'),
  ('Data Science'),
  ('Psychology'),
  ('Astronomy'),
  ('Mathematics'),
  ('History'),
  ('Journalism')
) v(name) where t.type_name='Explore your subject' on conflict do nothing;

