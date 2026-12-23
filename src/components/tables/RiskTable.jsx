import { Dropdown, message, Table } from "antd";
import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import { toast } from "react-toastify";
import { Add, Edit2, More, Refresh } from "iconsax-reactjs";
import RiskDrawer from "../drawers/RiskDrawer";

export default function RiskTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [risk, setRisk] = useState({
    data: [],
    loading: true,
  });
  const [riskDrawer, setRiskDrawer] = useState({
    view: false,
    data: {},
    edit: false,
  });
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = async () => {
    try {
      const response = await api.get("/risk");
      if (!response.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to fetch risk`,
        );
      setRisk((prev) => ({ ...prev, data: response.data.data }));
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.error ||
          `Error fetching Risk, check connection or contact Admin`,
      );
    } finally {
      setRisk((prev) => ({ ...prev, loading: false }));
    }
  };
  // add risk
  const addNew = () => {
    setRiskDrawer((prev) => ({ ...prev, view: true, data: {} }));
  };

  // update a risk
  const openUpdateView = (record) => {
    setRiskDrawer((prev) => ({
      view: true,
      data: record,
      edit: true,
    }));
  };

  // table columns
  const tableColumns = [
    { title: "Risk Name", dataIndex: "risk_name" },
    { title: "Product", dataIndex: "product_name" },
    { title: "Cover", dataIndex: "cover_name" },
    { title: "Rate %", dataIndex: "rate" },
    { title: "TP", dataIndex: "thirdParty" },
    { title: "Min. Seat", dataIndex: "minSeat" },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_, record) => {
        const isOpen = openDropdownId === record.risk_id;
        return (
          <Dropdown
            open={isOpen}
            rootClassName="my-dropdown"
            placement="bottomLeft"
            trigger={["click"]}
            onOpenChange={(open) => {
              setOpenDropdownId(open ? record.key : null);
            }}
            menu={{
              items: [
                {
                  key: "risk_update",
                  label: (
                    <div
                      className="flex items-center gap-2 drop-in-div"
                      onClick={() => openUpdateView(record)}
                    >
                      <Edit2 size={20} className="icnax" variant="Broken" />
                      Update Cover
                    </div>
                  ),
                },
              ],
            }}
          >
            <button type="button" className="act-btn all-border btn-p-s">
              <More size={20} className="icnax" variant="Broken" />
            </button>
          </Dropdown>
        );
      },
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys, selected) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  const dataSource = useMemo(
    () =>
      (Array.isArray(risk.data) ? risk.data : []).map((ri) => ({
        key: ri.risk_id,
        risk_id: ri.risk_id,
        product_id: ri.product_id,
        product_name: ri.product_name,
        cover_id: ri.cover_id,
        cover_name: ri.cover_name,
        risk_name: ri.risk_name,
        rate: ri.rate,
        thirdParty: ri.thirdPartyAnnual,
        minSeat: ri.minSeat,
        usage_id: ri.usage_id,
        rate_ev: ri.rate_ev,
        extra_seat: ri.extra_seat,
      })),
    [risk.data],
  );

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return dataSource;

    return dataSource.filter((record) =>
      [record.risk_name, record.product_name, record.cover_name].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      ),
    );
  }, [dataSource, search]);

  const successUpdate = () => {
    messageApi.success(`Risk updated successfully`);
    fetchRisks();
    setRiskDrawer((prev) => ({ view: false, data: {}, edit: false }));
  };

  const closeUpdate = () => {
    setRiskDrawer({ view: false, data: {}, edit: false });
  };

  const successAdd = () => {
    messageApi.success(`Risk added successfully`);
    fetchRisks();
    setRiskDrawer({ view: false, data: {} });
  };

  return (
    <div className="table-div">
      {content}
      {riskDrawer && (
        <RiskDrawer
          open={riskDrawer.view}
          onClose={() => setRiskDrawer({ view: false, data: {} })}
          isEdit={riskDrawer.edit}
          info={riskDrawer.data}
          onSuccess={
            riskDrawer.edit ? () => successUpdate() : () => successAdd()
          }
        />
      )}
      <div className="comp-head-div">
        <div className="tab-m">Risk Types</div>
        <div className="table-actions">
          <div className="search-input-div">
            <input
              type="search"
              aria-label="Search risks"
              placeholder="Search risks..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <button
            className="act-btn all-border btn-p-s"
            onClick={() => fetchRisks()}
          >
            <Refresh size={20} className="icnax" variant="Broken" />
          </button>
          <button
            className="act-btn all-border btn-p-s"
            onClick={() => addNew()}
          >
            <Add size={20} className="icnax" variant="Broken" />
          </button>
        </div>
      </div>
      <Table
        columns={tableColumns}
        className="custom-table"
        // rowSelection={Object.assign({ type: "checkbox" }, rowSelection)}
        dataSource={filteredData}
        loading={risk.loading}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
