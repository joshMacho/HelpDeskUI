import { Dropdown, message, Table } from "antd";
import { useEffect, useState } from "react";
import { getUsage } from "../../data";
import { toast } from "react-toastify";
import { Add, Edit2, More, Refresh } from "iconsax-reactjs";
import UsageDrawer from "../drawers/UsageDrawer";

export default function UsageTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [usageDrawer, setUsageDrawer] = useState({
    view: false,
    data: {},
    edit: false,
  });
  const [usage, setUsage] = useState({
    data: [],
    loading: true,
  });

  useEffect(() => {
    fetchUsage();
  }, []);

  const fetchUsage = async () => {
    try {
      const info = await getUsage();
      setUsage({ loading: false, data: info });
    } catch (error) {
      console.error("Error fetching usage:", error);
      toast.error(error);
    }
  };

  // add usage
  const addNew = () => {
    setUsageDrawer({ view: true, data: {}, edit: false });
  };

  // update usage
  const openUpdateView = (record) => {
    setUsageDrawer({
      view: true,
      data: record,
      edit: true,
    });
  };

  // table columns
  const tableColumns = [
    { title: "Use Type", dataIndex: "usage_name" },
    { title: "Use Code", dataIndex: "usage_code" },
    { title: "Excess (%)", dataIndex: "excess_bought" },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_, record) => {
        const isOpen = openDropdownId === record.usage_id;
        return (
          <Dropdown
            open={isOpen}
            rootClassName="my-dropdown"
            placement="bottomLeft"
            trigger={["click"]}
            onOpenChange={(open) => {
              setOpenDropdownId(open ? record.usage_id : null);
            }}
            menu={{
              items: [
                {
                  key: "usage_update",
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

  const dataSource = (
    Array.isArray(usage.data) && usage.data.length > 0 ? usage.data : []
  ).map((use) => ({
    key: use.usage_id,
    usage_id: use.usage_id,
    usage_code: use.usage_code,
    usage_name: use.usage_name,
    excess_bought: use.excess_bought,
  }));

  const successUpdate = () => {
    messageApi.success(`Use type successfully updated`);
    fetchUsage();
    setUsageDrawer({ view: false, data: {}, edit: false });
  };

  const closeDrawer = () => {
    setUsageDrawer({ view: false, data: {}, edit: false });
  };

  const successAdd = () => {
    messageApi.success(`Usa Type added successfully`);
    fetchUsage();
    setUsageDrawer({ view: false, data: {}, edit: false });
  };

  return (
    <div className="table-div">
      {content}
      {usageDrawer.view && (
        <UsageDrawer
          open={usageDrawer.view}
          onClose={() => closeDrawer()}
          isEdit={usageDrawer.edit}
          info={usageDrawer.data}
          onSuccess={
            usageDrawer.edit ? () => successUpdate() : () => successAdd()
          }
        />
      )}
      <div className="comp-head-div">
        <div className="tab-m">Risk Types</div>
        <div className="table-actions">
          <div className="search-input-div">
            <input type="text" />
          </div>
          <button
            className="act-btn all-border btn-p-s"
            onClick={() => fetchUsage()}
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
        dataSource={dataSource}
        loading={usage.loading}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
