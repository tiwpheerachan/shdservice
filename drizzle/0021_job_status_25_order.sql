-- 0021_job_status_25_order — 25 "อยู่ระหว่างดำเนินการ - ไม่พบอาการเสีย" is Pending but 0007 gave it display_order 43, which
-- sorts it among the Repaired statuses (19 = 43) on every status list. 40 = the last Pending one (17); id breaks the tie.
UPDATE job_status SET display_order = 40 WHERE job_status_id = 25 AND display_order = 43;
