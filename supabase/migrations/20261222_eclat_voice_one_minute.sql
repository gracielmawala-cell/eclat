begin;
alter table eclat_private.cards drop constraint eclat_voice_bounded;
alter table eclat_private.cards add constraint eclat_voice_bounded check (voice_payload is null or (length(voice_payload) between 20 and 600000 and voice_payload ~ '^[12]:audio/(webm|mp4|ogg|wav|mpeg):[A-Za-z0-9_-]+$'));
create or replace function eclat_private.create_with_voice(p_payload text,p_voice text)
returns text language plpgsql security definer set search_path='' as $$
declare v_code text; v_size bigint;
begin
 if p_voice is null or length(p_voice) not between 20 and 600000 or p_voice !~ '^[12]:audio/(webm|mp4|ogg|wav|mpeg):[A-Za-z0-9_-]+$' or ((left(p_payload,1)='3') <> (left(p_voice,1)='2')) then raise exception 'Invalid voice attachment' using errcode='22023'; end if;
 -- The existing creation function serializes writers and applies card/rate/expiry limits.
 v_code:=eclat_private.create_card(p_payload);
 select coalesce(sum(length(voice_payload)),0) into v_size from eclat_private.cards where voice_payload is not null;
 if v_size + length(p_voice)>50000000 then raise exception 'Voice storage limit reached' using errcode='P0001'; end if;
 update eclat_private.cards set voice_payload=p_voice where code=v_code;
 return v_code;
end $$;

commit;
