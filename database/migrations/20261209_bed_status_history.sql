-- MediOps 360: Historical bed occupancy tracking
-- Creates a timeline of bed status changes.
-- This migration is safe to apply to a database where the table
-- and triggers already exist.

BEGIN;

CREATE TABLE IF NOT EXISTS public.bed_status_history (
    id BIGSERIAL PRIMARY KEY,
    bed_id INTEGER NOT NULL REFERENCES public.beds(id),
    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Available', 'Occupied', 'Maintenance')),
    valid_from TIMESTAMPTZ NOT NULL,
    valid_to TIMESTAMPTZ,
    CONSTRAINT bed_history_valid_period
        CHECK (valid_to IS NULL OR valid_to > valid_from)
);

CREATE INDEX IF NOT EXISTS idx_bed_history_bed_period
    ON public.bed_status_history (bed_id, valid_from, valid_to);

CREATE OR REPLACE FUNCTION public.record_bed_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $function$
DECLARE
    change_time TIMESTAMPTZ := clock_timestamp();
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.bed_status_history
            (bed_id, status, valid_from)
        VALUES
            (NEW.id, NEW.status, change_time);

    ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
        UPDATE public.bed_status_history
        SET valid_to = change_time
        WHERE bed_id = NEW.id
          AND valid_to IS NULL;

        INSERT INTO public.bed_status_history
            (bed_id, status, valid_from)
        VALUES
            (NEW.id, NEW.status, change_time);
    END IF;

    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_beds_insert_history ON public.beds;

CREATE TRIGGER trg_beds_insert_history
AFTER INSERT ON public.beds
FOR EACH ROW
EXECUTE FUNCTION public.record_bed_status_change();

DROP TRIGGER IF EXISTS trg_beds_update_history ON public.beds;

CREATE TRIGGER trg_beds_update_history
AFTER UPDATE OF status ON public.beds
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.record_bed_status_change();

-- Establish a baseline only for beds that have no history yet.
INSERT INTO public.bed_status_history (bed_id, status, valid_from)
SELECT b.id, b.status, clock_timestamp()
FROM public.beds b
WHERE NOT EXISTS (
    SELECT 1
    FROM public.bed_status_history h
    WHERE h.bed_id = b.id
);

COMMIT;
