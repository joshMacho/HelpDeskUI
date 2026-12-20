import { Button, Descriptions, message, Modal, Select } from "antd";
import DescriptionsItem from "antd/es/descriptions/Item";
import { useFormik } from "formik";
import { quoteCusValidation } from "../../configurations/formValidation";
import Loading from "../ui/Loading";
import { formatMoney } from "../../data/index";
import api from "../../api";
import { useState } from "react";

export default function QuoteViewModal({ open, onClose, info, onSave }) {
  const formik = useFormik({
    initialValues: {
      customer: "",
      phone: "",
    },
    validationSchema: quoteCusValidation,
    onSubmit: async (values) => {
      await onSave(values);
    },
  });

  // check if currency is not GHC
  const isForeign = info?.currency !== "GHC";
  const currency = info?.currency;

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
        {isForeign && (
          <DescriptionsItem label={`Sum Insured (${currency})`}>
            {formatMoney(info?.sumInsuredF)}
          </DescriptionsItem>
        )}
        <DescriptionsItem label={`Sum Insured (GHC)`}>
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
        <DescriptionsItem label="Premium GHC (Applicable)">
          {formatMoney(info?.premium)}
        </DescriptionsItem>
        <DescriptionsItem label="Premium GHC (Bought)">
          {formatMoney(info?.premiumBought)}
        </DescriptionsItem>
        <DescriptionsItem label={`TTPDL (${info?.ttpd})`}>
          {formatMoney(info?.ttpdAmount)}
        </DescriptionsItem>
      </Descriptions>

      {isForeign && (
        <Descriptions title={null} bordered className="custom-desc gap">
          <DescriptionsItem label={`Premium ${currency} (Applicable)`}>
            {formatMoney(info?.premiumF)}
          </DescriptionsItem>
          <DescriptionsItem label={`Premium ${currency} (Bought)`}>
            {formatMoney(info?.premiumBoughtF)}
          </DescriptionsItem>
        </Descriptions>
      )}

      <form className="form" method="POST" onSubmit={formik.handleSubmit}>
        <fieldset className="user-form" disabled={formik.isSubmitting}>
          <div className="form-input col-span-2">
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
          <div className="form-input">
            <label htmlFor="phone">Mobile</label>
            <div className="input-div">
              <input
                type="text"
                id="phone"
                name="phone"
                placeholder="Phone"
                value={formik.values?.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.phone && formik.errors.phone && (
                <small className="danger">{formik.errors.phone}</small>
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
