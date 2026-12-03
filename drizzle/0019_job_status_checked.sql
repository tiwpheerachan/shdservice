-- 0019_job_status_checked — job_status 26 / 27 "ตรวจสอบแล้ว - พบ / ไม่พบอาการเสีย": in-progress statuses (Pending)
-- on the บันทึกงานซ่อม page, listed right after 2 อยู่ระหว่างดำเนินการ (display_order 30, id breaks the tie). The legacy
-- dump has no such rows, so a reload gets them back here. Idempotent: each added only while its id is free.
INSERT INTO job_status (job_status_id, job_status_name, display_order, job_status_group, is_active)
SELECT v.id, v.name, 30, 'Pending', true
FROM (VALUES (26, 'ตรวจสอบแล้ว - พบอาการเสีย'), (27, 'ตรวจสอบแล้ว - ไม่พบอาการเสีย')) v(id, name)
WHERE NOT EXISTS (SELECT 1 FROM job_status s WHERE s.job_status_id = v.id);
