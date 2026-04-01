use major_project;
create table feedback(
id bigint unsigned auto_increment primary key,

interview_id bigint unsigned not null,
reviewer_id bigint unsigned not null,
reviewee_id bigint unsigned not null,
rating tinyint unsigned not null,
comments text null,
created_at timestamp default current_timestamp,
constraint chk_rating check (rating between 1 and 5),

constraint fk_feedback_interview
foreign key (interview_id)
references interviews(id)
on delete cascade,

constraint fk_feedback_reviewer
foreign key (reviewer_id)
references users(id)
on delete cascade,

constraint fk_feedback_reviewee
foreign key (reviewee_id)
references users(id)
on delete cascade,

constraint unique_feedback
unique (interview_id, reviewer_id)
);
