-- Local-only normalized legacy mail, archived originals remain immutable.
create table island_account_draft.mail_history(
 world_id text not null,kind text not null check(kind in ('couple','village')),
 letter_id text not null check(length(letter_id) between 1 and 120),
 sender uuid not null,recipient uuid not null check(sender<>recipient),
 body text not null check(length(body)<=160), sent_at bigint not null check(sent_at between 0 and 8640000000000000),
 style text check(style is null or length(style)<=32),
 primary key(world_id,kind,letter_id),
 foreign key(world_id,sender) references island_account_draft.memberships(world_id,account_id),
 foreign key(world_id,recipient) references island_account_draft.memberships(world_id,account_id)
);
create index mail_history_sender on island_account_draft.mail_history(world_id,sender,sent_at desc);
create index mail_history_recipient on island_account_draft.mail_history(world_id,recipient,sent_at desc);
alter table island_account_draft.mail_history enable row level security;
revoke all on island_account_draft.mail_history from public,anon,authenticated,service_role;
create function public.island_account_mail_history_draft(p_nonce uuid,p_offset int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s island_account_draft.sessions%rowtype; l island_account_draft.leases%rowtype; result jsonb;
begin
 if p_offset is null or p_offset<0 or p_offset>10000 then raise invalid_parameter_value;end if;
 s:=island_account_draft.active_session(p_nonce);
 select * into strict l from island_account_draft.leases where account_id=s.account_id;
 select coalesce(jsonb_agg(value order by sent_at desc,kind,letter_id),'[]'::jsonb) into result from(
 select h.sent_at,h.kind,h.letter_id,
  jsonb_build_object('kind',h.kind,'id',h.letter_id,'from',a.seat,'to',b.seat,'text',h.body,'time',h.sent_at,'style',h.style) value
 from island_account_draft.mail_history h
 join island_account_draft.memberships a on a.world_id=h.world_id and a.account_id=h.sender
 join island_account_draft.memberships b on b.world_id=h.world_id and b.account_id=h.recipient
 where h.world_id=s.world_id and s.account_id in(h.sender,h.recipient)
 order by h.sent_at desc,h.kind,h.letter_id limit 50 offset p_offset
 ) entries;
 return jsonb_build_object('identity',jsonb_build_object('accountId',s.account_id,'worldId',s.world_id,'role',l.seat,'generation',l.generation),'letters',result);
end
$$;
revoke all on function public.island_account_mail_history_draft(uuid,int) from public,anon,authenticated,service_role;
grant execute on function public.island_account_mail_history_draft(uuid,int) to service_role;
