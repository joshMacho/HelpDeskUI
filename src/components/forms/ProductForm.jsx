import { message } from "antd";
import { useFormik } from "formik";
import { productValidaiton } from "../../configurations/formValidation";
import api from "../../api";
import Loading from "../ui/Loading";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";

export default function ProductForm({ isEdit, info, onSuccess }) {
  const [messageApi, content] = message.useMessage();
  const [data, setData] = useState({
    loading: false,
    data: {},
  });

  useEffect(() => {
    if (isEdit && info?.product_id) {
      fetchProduct();
    }
  }, []);

  const fetchProduct = async () => {
    try {
      setData((prev) => ({ ...prev, loading: true }));
      const response = await api.get(`/products/${info.product_id}`);
      if (!response.data.success) {
        return messageApi.error(
          response.data?.error || `Unable to fetch product`,
        );
      }
      setData((prev) => ({
        ...prev,
        data: response.data.data,
        loading: false,
      }));
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error(
        error?.response?.data?.error ||
          `Error fetching product. Check connection / contact admin`,
      );
    } finally {
      setData((prev) => ({ ...prev, loading: false }));
    }
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      product_name: isEdit ? data?.data?.product_name : "",
    },
    validationSchema: productValidaiton,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      if (isEdit) {
        submitUpdate(values, resetForm);
      } else {
        submitForm(values, resetForm);
      }
    },
  });

  // submit form
  const submitForm = async (values, resetForm) => {
    try {
      const response = await api.post("/products", values);
      if (!response.data?.success)
        return messageApi.error(
          response.data?.error || `Unable to add product`,
        );
      toast.success(response.data?.message || `Product added successfully`);
      resetForm();
      onSuccess();
    } catch (error) {
      return toast.error(
        error.response?.data?.error ||
          `Error adding product. Check connection / contact admin`,
      );
    } finally {
      formik.setSubmitting(false);
    }
  };

  // submit update
  const submitUpdate = async (values, resetForm) => {
    try {
      const response = await api.post(`/products/${info.product_id}`, values);
      if (!response.data?.success)
        return messageApi.error(
          response.data?.error || `Unable to update product`,
        );
      toast.success(response.data?.message || `Product updated successfully`);
      resetForm();
      onSuccess();
    } catch (error) {
      return toast.error(
        error.response?.data?.error ||
          `Error updating product. Check connection / contact admin`,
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
          <label htmlFor="product_name">Product Name</label>
          <div className="input-div">
            <input
              type="text"
              name="product_name"
              id="product_name"
              value={formik.values.product_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.product_name && formik.errors.product_name && (
              <small className="danger">{formik.errors.product_name}</small>
            )}
          </div>
        </div>
      </fieldset>
      <div className="form-button-div">
        <button type="submit" disabled={formik.isSubmitting || data.loading}>
          {isEdit ? "Update" : "Save"}
          {formik.isSubmitting && <Loading />}
        </button>
      </div>
    </form>
  );
}
