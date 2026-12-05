import { Dropdown, message, Table } from "antd";
import { useEffect, useState } from "react";
import { getCovers, getProducts } from "../../data";
import { Edit2, More, Refresh } from "iconsax-reactjs";
import api from "../../api";

export default function QuoteTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [quotes, setQuotes] = useState({
    data: [],
    loading: true,
  });
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [products, setProducts] = useState({
    data: [],
    loading: true,
  });
  const [covers, setCovers] = useState({
    data: [],
    loading: true,
  });

  useEffect(() => {
    fetchQuotes();
    fetchProducts();
    fetchCovers();
  }, []);

  const fetchQuotes = async () => {
    try {
      const response = await api.get("/quotes");
      if (!response.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to fetch quotes`,
        );
      setQuotes((prev) => ({ ...prev, data: response.data.data }));
    } catch (error) {
      messageApi.error(`Error fetching quotes: ${error.message}`);
    } finally {
      setQuotes((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchProducts = async () => {
    try {
      setProducts((prev) => ({ ...prev, loading: true }));
      const info = await getProducts();
      setProducts((prev) => ({ ...prev, data: info }));
    } catch (error) {
      messageApi.error(`Error fetching products: ${error.message}`);
    } finally {
      setProducts((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchCovers = async () => {
    try {
      setCovers((prev) => ({ ...prev, loading: true }));
      const info = await getCovers();
      setCovers((prev) => ({ ...prev, data: info }));
    } catch (error) {
      messageApi.error(`Error fetching covers: ${error.message}`);
    } finally {
      setCovers((prev) => ({ ...prev, loading: false }));
    }
  };

  const openUpdateView = (record) => {};

  const tableColumns = [
    { title: "Quote ID", dataIndex: "quote_id" },
    { title: "Customer", dataIndex: "customer_name" },
    { title: "Product", dataIndex: "product_id" },
    { title: "Cover", dataIndex: "cover_id" },
    { title: "Premium", dataIndex: "premium" },
    {
      title: "Actions",
      dataIndex: "action",
      render: (_, record) => {
        const isOpen = openDropdownId === record.quote_id;
        return (
          <Dropdown
            open={isOpen}
            rootClassName="my-dropdown"
            placement="bottomLeft"
            trigger={["click"]}
            onOpenChange={(open) => {
              setOpenDropdownId(open ? record.quote_id : null);
            }}
            menu={{
              items: [
                {
                  key: "quote_update",
                  label: (
                    <div
                      className="flex items-center gap-2 drop-in-div"
                      onclick={() => openUpdateView(record)}
                    >
                      <Edit2 size={20} className="incax" variant="Broken" />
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

  const dataSource = (
    Array.isArray(quotes.data) && quotes.data.length > 0 ? quotes.data : []
  ).map((quote) => ({
    key: quote.quote_id,
    quote_id: quote.quote_id,
    customer_name: quote.customer_name,
    product_id: quote.product_id,
    cover_id: quote.cover_id,
    premium: quote.premium,
  }));

  return (
    <div className="table-div">
      {content}
      <div className="comp-head-div">
        <div className="tab-m">All Quotes</div>
        <div className="table-actions">
          <div className="search-input-div">
            <input type="text" />
          </div>
          <button
            className="act-btn all-border btn-p-s"
            onClick={() => fetchQuotes()}
          >
            <Refresh size={20} className="icnax" variant="Broken" />
          </button>
        </div>
      </div>
      <Table
        columns={tableColumns}
        className="custom-table"
        // rowSelection={Object.assign({ type: "checkbox" }, rowSelection)}
        dataSource={dataSource}
        loading={quotes.loading}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
