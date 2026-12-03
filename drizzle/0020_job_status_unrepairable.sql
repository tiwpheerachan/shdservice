-- 0020_job_status_unrepairable — job_status 28 "ไม่สามารถซ่อมได้ (แก้ไขไม่ได้ส่งกลับ)": Repaired group, so ปิดงาน takes it
-- and the dashboard counts it as done; listed right after 6 ยกเลิกซ่อม (display_order 41, id breaks the tie). The legacy
-- dump has no such row, so a reload gets it back here. Idempotent: added only while no row has id 28.
INSERT INTO job_status (job_status_id, job_status_name, display_order, job_status_group, is_active)
SELECT 28, 'ไม่สามารถซ่อมได้ (แก้ไขไม่ได้ส่งกลับ)', 41, 'Repaired', true
WHERE NOT EXISTS (SELECT 1 FROM job_status WHERE job_status_id = 28);
