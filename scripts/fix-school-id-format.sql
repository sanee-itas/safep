-- Fix school ID format: strip trailing digits from code (MWE001 → MWE)
CREATE OR REPLACE FUNCTION public.generate_school_user_id(_school_id uuid)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE
  _code text;
  _seq  integer;
  _year text;
BEGIN
  SELECT COALESCE(code, 'SCH') INTO _code FROM public.schools WHERE id = _school_id;
  -- Strip trailing digits so MWE001 → MWE
  _code := regexp_replace(upper(_code), '[0-9]+$', '');
  _year := to_char(now(), 'YYYY');

  INSERT INTO public.school_id_sequences (school_id, last_seq)
  VALUES (_school_id, 1)
  ON CONFLICT (school_id) DO UPDATE
    SET last_seq = school_id_sequences.last_seq + 1
  RETURNING last_seq INTO _seq;

  RETURN _code || '-' || _year || '-' || lpad(_seq::text, 4, '0');
END;
$$;

-- Fix existing bad IDs on invitations
UPDATE public.invitations
SET school_user_id = regexp_replace(school_user_id, '^([A-Z]+)[0-9]+-', '\1-')
WHERE school_user_id ~ '^[A-Z]+[0-9]+-';
