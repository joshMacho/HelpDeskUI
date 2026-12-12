import { Dropdown, message, Table } from "antd";
import { useEffect, useState } from "react";
import { formatMoney, getCovers, getProducts } from "../../data";
import { Edit2, Eye, More, Refresh } from "iconsax-reactjs";
import api from "../../api";
import QuoteViewModal from "../modal/QuoteViewModal";
import QuoteViewOnly from "../modal/QuoteViewOnly";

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
  const [quoteView, setQuoteView] = useState({
    open: false,
    loading: true,
    data: {},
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
    { title: "Product", dataIndex: "product_name" },
    { title: "Cover", dataIndex: "cover_name" },
    { title: "Premium Appl.", dataIndex: "premium" },
    { title: "Premium Bought", dataIndex: "bought" },
    {
      title: "Actions",
      dataIndex: "action",
      onCell: () => ({
        onDoubleClick: (e) => {
          e.stopPropagation();
        },
      }),
      render: (_, record) => {
        const isOpen = openDropdownId === record.quote_id;
        return (
          <div className="flex justify-center items-center gap-2">
            <button
              type="button"
              className="act-btn all-border btn-p-s"
              onClick={() => handleRowClick(record)}
            >
              <Eye className="icnax" size={20} variant="Broken" />
            </button>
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
          </div>
        );
      },
    },
  ];

  const dataSource = (
    Array.isArray(quotes.data) && quotes.data.length > 0 ? quotes.data : []
  ).map((quote) => ({
    key: quote.quote_id,
    quote_id: quote.quote_id,
    customer_name: quote.customer,
    product_name: quote.product_name,
    cover_name: quote.cover_name,
    premium: formatMoney(quote.premium_applicable),
    bought: formatMoney(quote.premium_bought),
  }));

  const handleRowClick = async (record) => {
    try {
      const response = await api.get(`/quote/${record.key}`);
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to preview details`,
        );
      setQuoteView((preview) => ({
        ...preview,
        open: true,
        data: response?.data?.data,
      }));
    } catch (error) {
      return messageApi.error(error?.response?.data?.error);
    } finally {
      setQuoteView((preview) => ({ ...preview, loading: false }));
    }
  };

  return (
    <div className="table-div">
      {content}
      {quoteView.open && !quoteView.loading && (
        <QuoteViewOnly
          open={quoteView.open}
          onClose={() =>
            setQuoteView((prev) => ({ ...prev, open: false, data: {} }))
          }
          info={quoteView?.data}
        />
      )}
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
        onRow={(record) => ({
          onDoubleClick: () => handleRowClick(record),
        })}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
