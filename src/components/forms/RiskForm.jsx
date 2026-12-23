import { useFormik } from "formik";
import { riskValidation } from "../../configurations/formValidation";
import { useEffect, useState } from "react";
import {
  getCovers,
  getProducts,
  getTouchedAndChanged,
  getUsage,
} from "../../data";
import api from "../../api";
import { toast } from "react-toastify";
import { message, Select, Switch } from "antd";
import { CheckCircleOutlined, CloseOutlined } from "@ant-design/icons";
import Loading from "../ui/Loading";

export default function RiskForm({ isEdit, info, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [messageApi, content] = message.useMessage();
  const [covers, setCovers] = useState({
    data: [],
    loading: false,
  });
  const [usage, setUsage] = useState({
    data: [],
    loading: false,
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      risk_name: info?.risk_name ?? "",
      product_id: 100,
      cover_id: info?.cover_id ?? "",
      has_rate: info?.has_rate ?? true,
      rate: info?.rate ?? "",
      rate_ev: info?.rate_ev ?? "",
      thirdPartyAnnual: info?.thirdParty ?? "",
      minSeat: info?.minSeat ?? 5,
      usage_id: info?.usage_id ?? null,
      extra_seat: info?.extra_seat ?? 25,
    },
    validationSchema: riskValidation,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      if (isEdit) {
        const payload = getTouchedAndChanged(
          values,
          formik.touched,
          formik.initialValues,
        );

        submitUpdate(payload, resetForm);
      } else {
        submitForm(values, resetForm);
      }
    },
  });

  useEffect(() => {
    fetchProducts();
    fetchCovers();
  }, []);

  // get products
  const fetchProducts = async () => {
    try {
      const info = await getProducts();
      setProducts(info);
    } catch (error) {
      toast.error(error);
    }
  };

  // get covers
  const fetchCovers = async () => {
    setCovers((prev) => ({ ...prev, loading: true }));
    try {
      const info = await getCovers();
      setCovers({ data: info, loading: false });
    } catch (error) {
      console.log(error);
      messageApi.error(error);
    } finally {
      setCovers((prev) => ({ ...prev, loading: false }));
    }
  };

  // fetch usage
  const fetchUsage = async () => {
    setUsage((prev) => ({ ...prev, loading: true }));
    try {
      const info = await getUsage();
      setUsage({ data: info, loading: false });
    } catch (error) {
      console.log(error);
      messageApi.error(error);
    } finally {
      setUsage((prev) => ({ ...prev, loading: false }));
    }
  };

  // map the product result
  const productDataSource = (
    Array.isArray(products) && products.length > 0 ? products : []
  ).map((product) => ({
    value: product.product_id,
    label: product.product_name,
  }));

  // submit risk form
  const submitForm = async (values, resetForm) => {
    try {
      const response = await api.post("/risk", values);
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to ad risk type`,
        );
      onSuccess();
      resetForm();
    } catch (error) {
      console.error(`Error adding risk type: `, error);
      toast.error(
        error?.response?.data?.error ||
          `Error adding risk type. check connection or contact admin`,
      );
    } finally {
      formik.setSubmitting(false);
    }
  };

  // submit update
  const submitUpdate = async (values, resetForm) => {
    if (Object.keys(values).length === 0) {
      messageApi.info(`No changes made to update`);
      return formik.setSubmitting(false);
    }
    try {
      const response = await api.patch(`/risk/${info?.key}`, values);
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to update cover`,
        );
      onSuccess();
      resetForm();
    } catch (error) {
      return toast.error(
        error?.response?.data?.error ||
          `Error updating cover, check connection or contact admin`,
      );
    } finally {
      formik.setSubmitting(false);
    }
  };

  return (
    <form className="form" method="POST" onSubmit={formik.handleSubmit}>
      {content}
      <fieldset className="user-form" disabled={formik.isSubmitting}>
        <div className="form-input col-span-2">
          <label htmlFor="product">Product</label>
          <div className="select-div">
            <Select
              id="product"
              name="product_id"
              className="custom-select"
              variant="borderless"
              placeholder="Product"
              onChange={(value) => {
                formik.setFieldValue("product_id", value);
                formik.setFieldTouched("product_id", true);
              }}
              onBlur={() => formik.setFieldTouched("product_id", true)}
              value={formik.values.product_id || null}
              disabled={true}
              onOpenChange={(visible) => {
                if (visible) fetchProducts();
              }}
              options={products.map((product) => ({
                value: product.product_id,
                label: product.product_name,
              }))}
            />
            {formik.touched.product_id && formik.errors.product_id && (
              <span className="danger">{formik.errors.product_id}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="product">Cover</label>
          <div className="select-div">
            <Select
              id="cover"
              name="cover_id"
              className="custom-select"
              variant="borderless"
              placeholder="Cover"
              onChange={(value) => {
                formik.setFieldValue("cover_id", value);
                formik.setFieldTouched("cover_id", true);
              }}
              onBlur={() => formik.setFieldTouched("cover_id", true)}
              value={formik.values.cover_id || null}
              onOpenChange={(visible) => {
                if (visible) fetchCovers();
              }}
              options={covers.data.map((cover) => ({
                value: cover.cover_id,
                label: cover.cover_name,
              }))}
              loading={covers.loading}
            />
            {formik.touched.cover_id && formik.errors.cover_id && (
              <span className="danger">{formik.errors.cover_id}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="usage_id">Use</label>
          <div className="select-div">
            <Select
              id="usage_id"
              name="usage_id"
              className="custom-select"
              variant="borderless"
              placeholder="Use"
              onChange={(value) => {
                formik.setFieldValue("usage_id", value);
                formik.setFieldTouched("usage_id", true);
              }}
              onBlur={() => formik.setFieldTouched("usage_id", true)}
              value={formik.values.usage_id || null}
              onOpenChange={(visible) => {
                if (visible) fetchUsage();
              }}
              options={usage.data.map((use) => ({
                value: use.usage_id,
                label: use.usage_name,
              }))}
              loading={usage.loading}
            />
            {formik.touched.usage_id && formik.errors.usage_id && (
              <span className="danger">{formik.errors.usage_id}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="risk_name">Risk Name</label>
          <div className="input-div">
            <input
              type="text"
              name="risk_name"
              id="risk_name"
              placeholder="Risk Name"
              value={formik.values.risk_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.risk_name && formik.errors.risk_name && (
              <small className="danger">{formik.errors.risk_name}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="has_rate">Rate % Applied</label>
          <Switch
            checked={Boolean(formik.values.has_rate)}
            checkedChildren={<CheckCircleOutlined />}
            unCheckedChildren={<CloseOutlined />}
            onChange={(checked) => {
              formik.setFieldValue("has_rate", checked);
              formik.setFieldTouched("has_rate", true);
              if (!checked) {
                formik.setFieldValue("rate", "");
              }
            }}
          />
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="rate">Rate</label>
          <div className="input-div">
            <input
              type="text"
              name="rate"
              id="rate"
              placeholder="Rate"
              value={formik.values.rate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={!formik.values.has_rate}
            />
            {formik.touched.rate && formik.errors.rate && (
              <small className="danger">{formik.errors.rate}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="ev_rate">EV Rate</label>
          <div className="input-div">
            <input
              type="text"
              name="rate_ev"
              id="ev_rate"
              placeholder="EV Rate"
              value={formik.values.rate_ev}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={!formik.values.has_rate}
            />
            {formik.touched.rate_ev && formik.errors.rate_ev && (
              <small className="danger">{formik.errors.rate_ev}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="thirdPartyAnnual">Third Party Annual</label>
          <div className="input-div">
            <input
              type="text"
              name="thirdPartyAnnual"
              id="thirdPartyAnnual"
              placeholder="Third Party Annual"
              value={formik.values.thirdPartyAnnual}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.thirdPartyAnnual &&
              formik.errors.thirdPartyAnnual && (
                <small className="danger">
                  {formik.errors.thirdPartyAnnual}
                </small>
              )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="extra_seat">Extra Seat Amount</label>
          <div className="input-div">
            <input
              type="text"
              name="extra_seat"
              id="extra_seat"
              placeholder="GHC ..."
              value={formik.values.extra_seat}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.extra_seat && formik.errors.extra_seat && (
              <small className="danger">{formik.errors.extra_seat}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="minSeat">Minimum Seat</label>
          <div className="input-div">
            <input
              type="text"
              name="minSeat"
              id="minSeat"
              placeholder="Third Party Annual"
              value={formik.values.minSeat}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.minSeat && formik.errors.minSeat && (
              <small className="danger">{formik.errors.minSeat}</small>
            )}
          </div>
        </div>
      </fieldset>
      <div className="form-button-div">
        <button type="submit" disabled={formik.isSubmitting}>
          {isEdit ? "Update" : "Save"}
          {formik.isSubmitting ? <Loading /> : ""}
        </button>
      </div>
    </form>
  );
}
