import { ENGINEER_EMAIL } from './support/env';
import { jobUuid, newJob, one } from './support/db';
import { dismissToasts, expect, signIn, test } from './support/fixtures';

const statusOf = (no: string) => one<{ id: number }>('SELECT job_status_id AS id FROM job WHERE job_no = $1', [no]);

test('บันทึกงานซ่อม offers ตรวจสอบแล้ว - พบ / ไม่พบอาการเสีย right after อยู่ระหว่างดำเนินการ, and both save', async ({
  page,
}) => {
  const no = await newJob({ status: 2 });
  const id = await jobUuid(no);
  await signIn(page, ENGINEER_EMAIL);

  for (const [name, statusId] of [
    ['ตรวจสอบแล้ว - พบอาการเสีย', 26],
    ['ตรวจสอบแล้ว - ไม่พบอาการเสีย', 27],
  ] as const) {
    await page.goto(`/jobs/repair?id=${id}`);
    await page.getByRole('combobox', { name: /^สถานะงานซ่อม/ }).click();
    const names = await page.getByRole('option').allInnerTexts();
    const at = names.findIndex((n) => n.trim() === 'อยู่ระหว่างดำเนินการ');
    expect(names.slice(at + 1, at + 3).map((n) => n.trim())).toEqual([
      'ตรวจสอบแล้ว - พบอาการเสีย',
      'ตรวจสอบแล้ว - ไม่พบอาการเสีย',
    ]);
    await page.getByRole('option', { name, exact: true }).click();
    await dismissToasts(page);
    await page.getByRole('button', { name: 'บันทึกงานซ่อม' }).click();
    await expect(page.getByText('บันทึกงานซ่อมเรียบร้อย').first()).toBeVisible();
    expect(await statusOf(no)).toEqual({ id: statusId });
  }
});

test('บันทึกงานซ่อม offers ไม่สามารถซ่อมได้ right after ยกเลิกซ่อม; it saves into the Repaired group', async ({
  page,
}) => {
  const no = await newJob({ status: 2 });
  await signIn(page, ENGINEER_EMAIL);
  await page.goto(`/jobs/repair?id=${await jobUuid(no)}`);
  await page.getByRole('combobox', { name: /^สถานะงานซ่อม/ }).click();
  const names = (await page.getByRole('option').allInnerTexts()).map((n) => n.trim());
  expect(names[names.indexOf('ยกเลิกซ่อม (ลูกค้าไม่ตกลงซ่อม)') + 1]).toBe('ไม่สามารถซ่อมได้ (แก้ไขไม่ได้ส่งกลับ)');
  await page.getByRole('option', { name: 'ไม่สามารถซ่อมได้ (แก้ไขไม่ได้ส่งกลับ)', exact: true }).click();
  await dismissToasts(page);
  await page.getByRole('button', { name: 'บันทึกงานซ่อม' }).click();
  await expect(page.getByText('บันทึกงานซ่อมเรียบร้อย').first()).toBeVisible();
  expect(await statusOf(no)).toEqual({ id: 28 });
});
