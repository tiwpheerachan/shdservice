-- 0022_backfill_checked_repaired_date — jobs now in 26 / 27 "ตรวจสอบแล้ว - พบ / ไม่พบอาการเสีย" get the repaired
-- date / by of the status change, as setStatus stamps it from now on, so the repair report lists them. Idempotent:
-- a job whose repaired date is already that late is left alone.
UPDATE job j
SET job_repaired_date = l.log_date, repaired_by_app_user_pk = l.action_by_app_user_pk
FROM (
  SELECT DISTINCT ON (job_pk) job_pk, job_status_id, log_date, action_by_app_user_pk
  FROM job_status_log
  WHERE job_status_id IN (26, 27)
  ORDER BY job_pk, log_date DESC, pk DESC
) l
WHERE j.pk = l.job_pk
  AND j.job_status_id = l.job_status_id
  AND (j.job_repaired_date IS NULL OR j.job_repaired_date < l.log_date);
