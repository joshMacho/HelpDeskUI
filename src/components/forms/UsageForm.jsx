import { useFormik } from "formik";
import { usageValidation } from "../../configurations/formValidation";
import api from "../../api";
import { toast } from "react-toastify";
import { message } from "antd";
import Loading from "../ui/Loading";

export default function UsageForm({ isEdit, info, onSuccess }) {
  const [messageApi, content] = message.useMessage();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      usage_code: info?.usage_code ?? "",
      usage_name: info?.usage_name ?? "",
      extra_seat: info?.extra_seat ?? "",
      excess_bought: info?.excess_bought ?? "",
    },
    validationSchema: usageValidation,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      if (isEdit) {
        submitUpdate(values, resetForm);
      } else {
        submitForm(values, resetForm);
      }
    },
  });

  const submitForm = async (values, resetForm) => {
    try {
      const response = await api.post("/usage", values);
      if (!response?.data?.success)
        messageApi.error(response?.data?.error || `Unable to add use type`);
      onSuccess();
      resetForm();
    } catch (error) {
      console.log(error);
      return toast.error(
        error?.response?.data?.error ||
          `Error adding use type, check connection or contact admin`,
      );
    } finally {
      formik.setSubmitting(false);
    }
  };

  const submitUpdate = async (values, resetForm) => {
    try {
      const response = await api.patch(`/usage/${info.key}`, values);
      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to update use type`,
        );
      onSuccess();
      resetForm();
    } catch (error) {
      return toast.error(
        error?.response?.data?.error ||
          `Error updating use type, check connection or contact admin`,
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
          <label htmlFor="usage_name">Use Name</label>
          <div className="input-div">
            <input
              type="text"
              name="usage_name"
              id="usage_name"
              placeholder="Name"
              value={formik.values.usage_name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.usage_name && formik.errors.usage_name && (
              <small className="danger">{formik.errors.usage_name}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="usage_code"> Code</label>
          <div className="input-div">
            <input
              type="text"
              name="usage_code"
              id="usage_code"
              placeholder="Code"
              value={formik.values.usage_code}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.usage_code && formik.errors.usage_code && (
              <small className="danger">{formik.errors.usage_code}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-2">
          <label htmlFor="extra_seat">Extra Seat</label>
          <div className="input-div">
            <input
              type="text"
              name="extra_seat"
              id="extra_seat"
              placeholder="Extra Seat 0.00"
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
          <label htmlFor="excess_bought">Buy Excess %</label>
          <div className="input-div">
            <input
              type="text"
              name="excess_bought"
              id="excess_bought"
              placeholder="Buy"
              value={formik.values.excess_bought}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.excess_bought && formik.errors.excess_bought && (
              <small className="danger">{formik.errors.excess_bought}</small>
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
