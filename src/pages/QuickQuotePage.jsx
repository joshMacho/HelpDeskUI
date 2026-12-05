import { Additem } from "iconsax-reactjs";
import QuoteTable from "../components/tables/QuoteTable";
import { message } from "antd";
import QuoteModal from "../components/modal/QuoteModal";
import { useState } from "react";

export default function QuickQuotePage() {
  const [openQuote, setOpenQuote] = useState(false);
  const [messageApi, content] = message.useMessage();

  // success Quote
  const onSuccessQuote = () => {
    messageApi.success(`Quote saved successfully`);
  };

  return (
    <div className="main-page">
      {content}
      {openQuote && (
        <QuoteModal
          open={openQuote}
          onClose={() => setOpenQuote(false)}
          onSuccess={onSuccessQuote}
          isEdit={false}
          info={{}}
        />
      )}
      <div className="top-action-div xmargin">
        <div className="actions-div">
          <button
            className="act-btn all-border btn-p-lg"
            onClick={() => setOpenQuote(true)}
          >
            <Additem variant="Outline" className="icnax" size={20} />
          </button>
        </div>
      </div>
      <div className="in-content xmargin">
        <div className="prop-div col-span-3">
          <QuoteTable />
        </div>
      </div>
    </div>
  );
}
