import { ConfirmButton } from "@/components/ConfirmButton";
import { Flash } from "@/components/Flash";
import { getAllStats } from "@/lib/data";
import { km } from "@/lib/format";
import { addDepartment, deleteDepartment, updateDepartment } from "../actions";

export const metadata = { title: "Phòng ban" };

export default async function DepartmentsPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const s = await getAllStats();
  const statsById = new Map(s.departmentStats.map((d) => [d.id, d]));

  return (
    <div className="space-y-4">
      <Flash msg={msg} />
      <section className="card">
        <h2 className="mb-3 font-bold">Phòng ban ({s.departments.length})</h2>
        <div className="space-y-2">
          {s.departments.map((d) => {
            const st = statsById.get(d.id);
            return (
              <div key={d.id} className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2">
                <form action={updateDepartment} className="flex flex-1 items-center gap-2">
                  <input type="hidden" name="id" value={d.id} />
                  <input name="sort_order" type="number" defaultValue={d.sort_order} className="input w-16" title="Thứ tự" />
                  <input name="name" defaultValue={d.name} className="input flex-1" required />
                  <button className="btn-outline btn-sm">Lưu</button>
                </form>
                <span className="w-36 text-xs text-slate-500">{st?.members ?? 0} người · {km(st?.totalKm ?? 0)} km</span>
                <form action={deleteDepartment}>
                  <input type="hidden" name="id" value={d.id} />
                  <ConfirmButton message={`Xoá phòng ${d.name}?`} className="btn-outline btn-sm text-red-600">Xoá</ConfirmButton>
                </form>
              </div>
            );
          })}
        </div>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">Thêm phòng ban</h2>
        <form action={addDepartment} className="space-y-2">
          <textarea name="names" rows={4} className="input" placeholder={"Mỗi dòng một phòng ban, ví dụ:\nPhòng Tổ chức\nPhòng Kế toán"} />
          <button className="btn">Thêm</button>
        </form>
      </section>
    </div>
  );
}
