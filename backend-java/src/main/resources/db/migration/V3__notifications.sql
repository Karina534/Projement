create table notifications
(
    id bigserial primary key,
    created_at timestamp with time zone not null,
    recipient_id bigint not null references users (id) on delete cascade,
    actor_id bigint references users (id) on delete set null,
    project_id bigint references projects (id) on delete cascade,
    task_id bigint references tasks (id) on delete cascade,
    type varchar(40) not null check (type in (
        'PROJECT_MEMBER_ADDED',
        'TASK_ASSIGNED',
        'TASK_UPDATED',
        'TASK_STATUS_CHANGED',
        'TASK_COMMENT_ADDED'
    )),
    title varchar(160) not null,
    message varchar(500) not null,
    read_at timestamp with time zone
);

create index idx_notifications_recipient_created_at_id on notifications (recipient_id, created_at desc, id desc);
create index idx_notifications_recipient_read_at_created_at_id on notifications (recipient_id, read_at, created_at desc, id desc);
