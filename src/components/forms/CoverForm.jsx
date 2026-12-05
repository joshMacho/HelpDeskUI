import { useFormik } from "formik";
import { coverTypeValidation } from "../../configurations/formValidation";
import api from "../../api";
import { toast } from "react-toastify";
import { message, Select } from "antd";
import { getProducts } from "../../data";
import { useEffect, useState } from "react";
import Loading from "../ui/Loading";

export default function CoverForm({ isEdit, info, onSuccess }) {
  const [coverData, setCoverData] = useState({});
  const [messageApi, content] = message.useMessage();
  const [products, setProducts] = useState([]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      cover_name: info?.cover_name ?? "",
      cover_code: info?.cover_code ?? "",
      product_id: info?.product_id ?? null,
    },
    validationSchema: coverTypeValidation,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      if (isEdit) {
        submitUpdate(values, resetForm);
      } else {
        submitForm(values, resetForm);
      }
    },
  });

  useEffect(() => {
    fetchProducts();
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

  // map the result
  const productDataSource = (
    Array.isArray(products) && products.length > 0 ? products : []
  ).map((product) => ({
    value: product.product_id,
    label: product.product_name,
  }));

  const submitForm = async (values, resetForm) => {
    try {
      const response = await api.post("/cover", values);
      if (!response?.data?.success)
        return messageApi.error(response?.data?.error || `Unable to add cover`);

      onSuccess();
      resetForm();
    } catch (error) {
      console.log(`Error adding cover `, error);
      return toast.error(
        error?.response?.data?.error ||
          `Error adding cover, check connection or contact admin`,
      );
    }
  };

  const submitUpdate = async (values, resetForm) => {
    try {
      const response = await api.patch(`/cover/${info?.cover_id}`, values);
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
              options={productDataSource}
              onChange={(value) => {
                formik.setFieldValue("product_id", value);
                formik.setFieldTouched("product_id", true);
              }}
              onBlur={() => formik.setFieldTouched("product_id", true)}
              value={formik.values.product_id || null}
              disabled={true}
            />
            {formik.touched.product_id && formik.errors.product_id && (
              <span className="danger">{formik.errors.product_id}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="cover_code">Cover Code</label>
          <div className="input-div">
            <input
              type="text"
              name="cover_code"
              id="cover_code"
              placeholder="Cover code"
              value={formik.values.cover_code}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.cover_code && formik.errors.cover_code && (
              <small className="danger">{formik.errors.cover_code}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="cover_name">Cover Name</label>
          <div className="input-div">
            <input
              type="text"
              name="cover_name"
              id="cover_name"
              placeholder="Cover Name"
              value={formik.values.cover_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.cover_name && formik.errors.cover_name && (
              <small className="danger">{formik.errors.cover_name}</small>
            )}
          </div>
        </div>
      </fieldset>
      <div className="form-button-div">
        <button type="submit" disabled={formik.isSubmitting}>
          {isEdit ? "Update" : "Save"}
          {formik.isSubmitting && <Loading />}
        </button>
      </div>
    </form>
  );
}
