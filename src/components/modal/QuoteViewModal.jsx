import { Button, Descriptions, Modal } from "antd";
import DescriptionsItem from "antd/es/descriptions/Item";
import { useFormik } from "formik";
import { quoteCusValidation } from "../../configurations/formValidation";
import Loading from "../ui/Loading";
import { formatMoney } from "../../data/index";

export default function QuoteViewModal({ open, onClose, info, onSave }) {
  const formik = useFormik({
    initialValues: {
      customer: "",
    },
    validationSchema: quoteCusValidation,
    onSubmit: async (values) => {
      await onSave(values);
    },
  });

  return (
    <Modal
      header={null}
      closable={true}
      open={open}
      onCancel={onClose}
      className="custom-modal"
      width={"auto"}
      footer={null}
    >
      <Descriptions title={`Quote`} bordered className="custom-desc">
        <DescriptionsItem label={`Sum Insured`}>
          {formatMoney(info?.sumInsured)}
        </DescriptionsItem>
        <DescriptionsItem label={`Basic Prem. (${info?.rate}%)`}>
          {formatMoney(info?.basicPremium)}
        </DescriptionsItem>
        <DescriptionsItem label={`NCD (${info?.ncd}%)`}>
          {formatMoney(info?.ncdAmount)}
        </DescriptionsItem>
        <DescriptionsItem label={`Staff Disc. (${info?.staffDiscount}%)`}>
          {formatMoney(info?.staffAmount)}
        </DescriptionsItem>
        <DescriptionsItem label={`Fleet Disc. (${info?.fleet}%)`}>
          {formatMoney(info?.fleetAmount)}
        </DescriptionsItem>
        <DescriptionsItem label="No Of Days">{info?.period}</DescriptionsItem>
        <DescriptionsItem label="Premium (Applicable)">
          {formatMoney(info?.premium)}
        </DescriptionsItem>
        <DescriptionsItem label="Premium (Bought)">
          {formatMoney(info?.premiumBought)}
        </DescriptionsItem>
        <DescriptionsItem label={`TTPDL (${info?.ttpd})`}>
          {formatMoney(info?.ttpdAmount)}
        </DescriptionsItem>
      </Descriptions>
      <form className="form" method="POST" onSubmit={formik.handleSubmit}>
        <fieldset className="user-form" disabled={formik.isSubmitting}>
          <div className="form-input">
            <label htmlFor="customer">Customer Name</label>
            <div className="input-div">
              <input
                type="text"
                name="customer"
                placeholder="Customer"
                value={formik.values?.customer}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.customer && formik.errors.customer && (
                <small className="danger">{formik.errors.customer}</small>
              )}
            </div>
          </div>
        </fieldset>
        <div className="form-button-div">
          <button type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "Saving" : "Save"}
            {formik.isSubmitting && <Loading />}
          </button>
        </div>
      </form>
    </Modal>
  );
}
