import { Dropdown, message, Table } from "antd";
import { useEffect, useState } from "react";
import api from "../../api";
import { toast } from "react-toastify";
import { Edit2, More, Refresh } from "iconsax-reactjs";
import CoverDrawer from "../drawers/CoverDrawer";

export default function CoverTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [covers, setCovers] = useState([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [openUpdate, setOpenUpdate] = useState({
    view: false,
    data: {},
  });

  useEffect(() => {
    fetchCovers();
  }, []);

  const fetchCovers = async () => {
    try {
      const response = await api.get("/covers");
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to fetch covers`,
        );
      setCovers(response?.data?.data);
    } catch (error) {
      console.error(error?.response?.data?.error);
      return toast.error(
        error?.response?.data?.error ||
          `Error fetching covers, check connection or contact admin`,
      );
    } finally {
      setTableLoading(false);
    }
  };

  // open update view
  const openUpdateView = (record) => {
    setOpenUpdate((prev) => ({ ...prev, view: true, data: record }));
  };

  const tableColumns = [
    { title: "Cover Name", dataIndex: "cover_name" },
    { title: "Cover Code", dataIndex: "cover_code" },
    { title: "Product", dataIndex: "product" },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_, record) => {
        const isOpen = openDropdownId === record.cover_id;
        return (
          <Dropdown
            open={isOpen}
            rootClassName="my-dropdown"
            placement="bottomLeft"
            trigger={["click"]}
            onOpenChange={(open) => {
              setOpenDropdownId(open ? record.cover_id : null);
            }}
            menu={{
              items: [
                {
                  key: "cover-updte",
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
    Array.isArray(covers) && covers.length > 0 ? covers : []
  ).map((cover) => ({
    key: cover.cover_id,
    cover_id: cover.cover_id,
    cover_code: cover.cover_code,
    cover_name: cover.cover_name,
    product_id: cover.product_id,
    product: cover.product_name,
  }));

  const successUpdate = () => {
    toast.success(`Cover updated successfully`);
    fetchCovers();
    setOpenUpdate((prev) => ({ view: false, data: {} }));
  };

  const closeUpdate = () => {
    setOpenUpdate({ view: false, data: {} });
  };

  return (
    <div className="table-div">
      {content}
      {openUpdateView && (
        <CoverDrawer
          open={openUpdate.view}
          onClose={closeUpdate}
          isEdit={true}
          info={openUpdate.data}
          onSuccess={successUpdate}
        />
      )}
      <div className="comp-head-div">
        <div className="tab-m">Cover</div>
        <div className="table-actions">
          <div className="search-input-div">
            <input type="text" />
          </div>
          <button
            className="act-btn all-border btn-p-s"
            onClick={() => fetchCovers()}
          >
            <Refresh size={20} className="icnax" variant="Broken" />
          </button>
        </div>
      </div>
      <Table
        columns={tableColumns}
        className="custom-table"
        rowSelection={Object.assign({ type: "checkbox" }, rowSelection)}
        dataSource={dataSource}
        loading={tableLoading}
      />
    </div>
  );
}
