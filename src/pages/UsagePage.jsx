import UsageTable from "../components/tables/UsageTable";

export default function UsagePage() {
  return (
    <div className="main-page">
      <div className="in-content xmargin">
        <div className="assign-table-div col-span-3">
          <UsageTable />
        </div>
      </div>
    </div>
  );
}
