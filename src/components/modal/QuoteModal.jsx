import { Modal } from "antd";
import QuoteForm from "../forms/QuoteForm";

export default function QuoteModal({ open, onClose, onSuccess, isEdit, info }) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      className="custom-modal"
      mask={{
        closable: false,
      }}
      footer={null}
      width={"auto"}
    >
      <QuoteForm onSuccess={onSuccess} isEdit={isEdit} info={info} />
    </Modal>
  );
}
