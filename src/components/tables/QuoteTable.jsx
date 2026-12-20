import { Dropdown, message, Table } from "antd";
import { useEffect, useState } from "react";
import { formatMoney, getCovers, getProducts } from "../../data";
import {
  CloseSquare,
  Document,
  Edit2,
  Eye,
  More,
  Refresh,
} from "iconsax-reactjs";
import api from "../../api";
import QuoteViewOnly from "../modal/QuoteViewOnly";
import LoadingModal from "../LoadingModal";
import { toast } from "react-toastify";

export default function QuoteTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [del, setDelete] = useState({
    loading: false,
  });
  const [quotes, setQuotes] = useState({
    data: [],
    loading: true,
  });
  const [openDropdownId, setOpenDropdownId] = useState(null);

  const [quoteView, setQuoteView] = useState({
    open: false,
    loading: true,
    data: {},
  });
  const [pagi, setPagi] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async (page, pageSize) => {
    try {
      const response = await api.get("/quotes", { params: { page, pageSize } });
      if (!response.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to fetch quotes`,
        );
      setQuotes((prev) => ({ ...prev, data: response.data.data }));
      setPagi((prev) => ({
        ...prev,
        pageSize: response.data?.pagination?.pageSize,
        current: response?.data?.pagination?.currentPage,
        total: response?.data?.pagination?.totalRecords,
      }));
    } catch (error) {
      messageApi.error(`Error fetching quotes: ${error.message}`);
    } finally {
      setQuotes((prev) => ({ ...prev, loading: false }));
    }
  };

  const deleteQuote = async (record) => {
    setDelete({ loading: true });
    try {
      const response = await api.delete(`/quotes`, {
        data: { ids: [record.key] },
      });
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to delete quote`,
        );

      messageApi.success(response?.data?.message);
      fetchQuotes(pagi.current, pagi.pageSize);
    } catch (error) {
      console.log(error);
      return messageApi.error(
        error?.response?.data?.error ||
          `Error deleting quote, check connection / contact admin`,
      );
    } finally {
      setDelete({ loading: false });
    }
  };

  // open quote
  const viewQuote = async (quote_id) => {
    // open tab immediately to avoid popup blockers, then navigate to the form URL after fetching it
    const newTab = window.open("", "_blank");

    try {
      const response = await api.post(
        `/viewquote/${quote_id}`,
        {},
        {
          responseType: "blob",
        },
      );
      // if (!response.data.success)
      //   return messageApi.error(
      //     response?.data?.error || `Unable to fetch proposal form.`,
      //   );
      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const pdfUrl = URL.createObjectURL(pdfBlob);

      // safari safe
      if (newTab) {
        newTab.location.href = pdfUrl;
      } else {
        // fallback if tab couldn't be opened (e.g. popup blocker)
        window.location.href = pdfUrl;
      }
    } catch (error) {
      console.log(`error from Quote view: `, error);

      // close blank tab if request failed
      if (newTab) newTab.close();

      if (error?.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        try {
          const json = JSON.parse(text);
          return toast.error(json?.error);
        } catch {
          return toast.error("Failed to preview document");
        }
      }
      return toast.error(
        error?.response?.data?.error ||
          `Error fetching quote. Contact admin / check connection`,
      );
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
              <Eye className="icnax" size={15} variant="Broken" />
            </button>
            <button
              type="button"
              className="act-btn all-border btn-p-s"
              onClick={() => viewQuote(record.key)}
            >
              <Document className="icnax" size={15} variant="Broken" />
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
                        <Edit2 size={15} className="incax" variant="Broken" />
                        Edit Quote
                      </div>
                    ),
                  },
                  {
                    key: "regen",
                    label: (
                      <div
                        className="flex items-center gap-2 drop-in-div"
                        onclick={() => openUpdateView(record)}
                      >
                        <Refresh size={15} className="incax" variant="Broken" />
                        Re-generate Quote
                      </div>
                    ),
                  },
                  {
                    key: "delete",
                    label: (
                      <div
                        className="flex items-center gap-2 drop-in-div"
                        onClick={() => deleteQuote(record)}
                      >
                        <CloseSquare
                          size={15}
                          className="incax red"
                          variant="Broken"
                        />
                        Delete
                      </div>
                    ),
                  },
                ],
              }}
            >
              <button type="button" className="act-btn all-border btn-p-s">
                <More size={15} className="icnax" variant="Broken" />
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

  if (del.loading) {
    return <LoadingModal message={`Deleting...`} open={del.loading} />;
  }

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
        pagination={pagi}
        onChange={(pagination) => {
          fetchQuotes(pagination.current, pagination.pageSize);
        }}
        onRow={(record) => ({
          onDoubleClick: () => handleRowClick(record),
        })}
        scroll={{ x: "max-content" }}
      />
    </div>
  );
}
