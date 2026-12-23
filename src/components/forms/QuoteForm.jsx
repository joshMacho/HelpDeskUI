import { DatePicker, message, Select, Switch } from "antd";
import { useEffect, useState } from "react";
import { getCovers, getProducts, getUsage } from "../../data";
import { useFormik } from "formik";
import { quoteValidation } from "../../configurations/formValidation";
import api from "../../api";
import { toast } from "react-toastify";
import Loading from "../ui/Loading";
import { CheckCircleOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import QuoteViewModal from "../modal/QuoteViewModal";

export default function QuoteForm({ isEdit, info, onSuccess }) {
  const [messageApi, content] = message.useMessage();
  const [products, setProducts] = useState({
    data: [],
    loading: true,
  });
  const [covers, setCovers] = useState({
    data: [],
    loading: false,
  });
  const [riskData, setRiskData] = useState({
    data: [],
    loading: false,
  });
  const [useType, setUseType] = useState({
    data: [],
    loading: false,
  });
  const [quoteRisk, setQuoteRisk] = useState({
    data: [],
    loading: false,
  });
  const [quoteView, setQuoteView] = useState({
    view: false,
    data: {},
  });
  const [currency, setCurrencies] = useState({
    data: [],
    loading: false,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const info = await getProducts();
      setProducts({ loading: false, data: info });
    } catch (error) {
      console.error("Error fetching products:", error);
      messageApi.error(
        error || `Error fetching products. Check connection / contact admin`,
      );
    } finally {
      setProducts((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchCovers = async () => {
    try {
      const info = await getCovers();
      setCovers({ loading: false, data: info });
    } catch (error) {
      console.error("Error fetching covers:", error);
      messageApi.error(
        error || `Error fetching covers. Check connection / contact admin`,
      );
    } finally {
      setCovers((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchUsage = async () => {
    try {
      const info = await getUsage();
      setUseType({ loading: false, data: info });
    } catch (error) {
      console.error("Error fetching covers:", error);
      messageApi.error(
        error || `Error fetching covers. Check connection / contact admin`,
      );
    } finally {
      setUseType((prev) => ({ ...prev, loading: false }));
    }
  };

  // get currencies
  const fetchCurrencies = async () => {
    setCurrencies((prev) => ({ ...prev, loading: true }));
    try {
      const response = await api.get(`/currencies`);
      if (!response?.data?.success)
        return messageApi.error(`Unable to fetch currencies`);
      setCurrencies((prev) => ({
        ...prev,
        loading: false,
        data: response?.data?.data,
      }));
    } catch (error) {
      return messageApi.error(error?.response?.data?.error || error.message);
    } finally {
      setCurrencies((prev) => ({ ...prev, loading: false }));
    }
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      // quote_name: info?.quote_name ?? "",
      product_id: info?.product_id ?? 100,
      cover_id: info?.cover_id ?? "",
      sum_Insured: info?.sum_Insured ?? 0,
      usage_id: info?.usage_id ?? "",
      risk_id: info?.risk_id ?? "",
      start_date: info?.start_date,
      end_date: info?.end_date,
      period: info?.period ?? "",
      thirdPartyAnnual: info?.thirdPartyAnnual ?? "",
      min_seat: info?.min_seat ?? 5,
      has_rate: info?.has_rate ?? "",
      rate: info?.rate ?? "",
      currency: info?.currency ?? "GHC",
      curr_rate: info?.curr_rate ?? 1,
      details: {
        seat_no: info?.details?.seat_no ?? 5,
        excess: info?.details?.excess ?? 0,
        make: info?.details?.make ?? "",
        veh_reg: info?.details?.veh_reg ?? "",
        ttpd: info?.details?.ttpd ?? 8000,
        is_ev: info?.details?.is_ev ?? 0,
      },
      usage: {
        usage_type: info?.usage?.usage_type ?? "",
        extra_seat: info?.usage?.extra_seat ?? 0,
        excess_bought: info?.usage?.excess_bought ?? 0,
      },
      discounts: {
        ncd: info?.discounts?.ncd ?? "",
        fleet_discount: info?.discounts?.fleet_discount ?? "",
        staff_discount: info?.discounts?.staff_discount ?? "",
      },
    },
    validationSchema: quoteValidation,
    onSubmit: (values, { resetForm, setSubmitting }) => {
      if (isEdit) {
        submitUpdate(values, resetForm);
      } else {
        submitForm(values, resetForm);
      }
    },
  });

  const fetchQuoteRisk = async () => {
    try {
      setQuoteRisk((prev) => ({ ...prev, loading: true }));
      const response = await api.get(`/quoterisk`, {
        params: {
          cover_id: formik.values.cover_id,
          usage_id: formik.values.usage_id,
        },
      });
      if (!response?.data?.success)
        return messageApi.error(`Unable to load risk`);
      setQuoteRisk({ loading: false, data: response?.data?.data });
    } catch (error) {
      return toast.error(
        error?.response?.data?.error ||
          `Error fetching risk. Check connection / contact admin`,
      );
    } finally {
      setQuoteRisk((prev) => ({ ...prev, loading: false }));
    }
  };

  // submit form
  const submitForm = async (values, resetForm) => {
    try {
      const response = await api.post("/generatequote", values);
      if (!response.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to generate quote`,
        );

      setQuoteView({ view: true, data: response?.data });
    } catch (error) {
      return messageApi.error(error.response?.data?.error);
    } finally {
      formik.setSubmitting(false);
    }
  };

  // submit update
  const submitUpdate = async (values, resetForm) => {};

  // calculate days
  const calculateDays = (fromDate, toDate) => {
    if (!fromDate || !toDate) return "";

    const start = dayjs(fromDate).startOf("day");
    const end = dayjs(toDate).startOf("day");

    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      return "";
    }

    // Include both start and end dates
    return end.diff(start, "day") + 1;
  };

  // a handler for dates
  const handleDateChange = (field, date) => {
    const formattedDate = date ? date.format("YYYY-MM-DD") : "";

    const fromDate =
      field === "start_date" ? formattedDate : formik.values.start_date;

    const toDate =
      field === "end_date" ? formattedDate : formik.values.end_date;

    // Update the selected date
    formik.setFieldValue(`${field}`, formattedDate);

    // Update touched state
    formik.setFieldTouched(`${field}`, true);

    // Automatically calculate and save the number of days
    formik.setFieldValue("period", calculateDays(fromDate, toDate));
  };

  // handle manual days entering
  const handleDaysChange = (e) => {
    const days = e.target.value;

    // Allow the user to clear the input
    formik.setFieldValue("period", days);

    if (days === "") {
      return;
    }

    const numberOfDays = Number(days);

    // Only accept positive whole numbers
    if (!Number.isInteger(numberOfDays) || numberOfDays < 1) {
      return;
    }

    // Use today as the start date
    const startDate = dayjs().startOf("day");

    // Subtract 1 because we count both the start and end dates
    const endDate = startDate.add(numberOfDays - 1, "day");

    formik.setFieldValue("start_date", startDate.format("YYYY-MM-DD"));

    formik.setFieldValue("end_date", endDate.format("YYYY-MM-DD"));
  };

  // save the quote
  const saveQuote = async (det) => {
    console.log(quoteView.data);
    try {
      const response = await api.post("/quote", {
        quoteDetails: formik.values,
        customerDetails: det,
        quoteSummary: quoteView.data,
      });

      if (!response?.data?.success)
        return messageApi.error(
          response?.data?.error || `Unable to save quote`,
        );
      setQuoteView({ view: false, data: {} });
      return messageApi.success(
        response?.data?.message || `Quote generated successfully`,
      );
    } catch (error) {
      console.log(error);
      return toast.error(
        error?.response?.data?.error ||
          `Error saving quote, check connection / contact admin`,
      );
    }
  };

  return (
    <form className="form" method="POST" onSubmit={formik.handleSubmit}>
      {content}
      {quoteView && (
        <QuoteViewModal
          open={quoteView.view}
          onClose={() => setQuoteView({ view: false, data: {} })}
          info={quoteView.data}
          onSave={saveQuote}
        />
      )}
      <fieldset className="user-form" disabled={formik.isSubmitting}>
        <div className="form-input col-span-1">
          <label htmlFor="make">Make and Model</label>
          <div className="input-div">
            <input
              type="text"
              name="details.make"
              id="make"
              placeholder="Make"
              value={formik.values.details.make}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.details?.make && formik.errors.details?.make && (
              <small className="danger">{formik.errors.details?.make}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="veh_reg">Reg. No</label>
          <div className="input-div">
            <input
              type="text"
              name="details.veh_reg"
              id="veh_reg"
              placeholder="AS 1111-11"
              value={formik.values.details?.veh_reg}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.details?.veh_reg &&
              formik.errors?.details?.veh_reg && (
                <small className="danger">
                  {formik.errors?.details?.veh_reg}
                </small>
              )}
          </div>
        </div>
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
              options={products.data.map((product) => ({
                value: product.product_id,
                label: product.product_name,
              }))}
              loading={products.loading}
            />
            {formik.touched.product_id && formik.errors.product_id && (
              <span className="danger">{formik.errors.product_id}</span>
            )}
          </div>
        </div>
        <div className="form-input">
          <label htmlFor="currency">Currency</label>
          <div className="input-div">
            <Select
              id="currency"
              name="currency"
              className="custom-select"
              variant="borderless"
              placeholder="GHC"
              onChange={(value) => {
                formik.setFieldValue("currency", value);
                formik.setFieldTouched("currency", true);
              }}
              onBlur={() => formik.setFieldTouched("currency", true)}
              value={formik.values.currency || null}
              onOpenChange={(visible) => {
                if (visible) fetchCurrencies();
              }}
              options={currency.data.map((curr) => ({
                value: curr.id,
                label: curr.name,
              }))}
              loading={currency.loading}
            />
            {formik.touched.currency && formik.errors.currency && (
              <small className="danger">{formik.errors.currency}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="curr_rate">Rate</label>
          <div className="input-div">
            <input
              type="text"
              id="curr_rate"
              name="curr_rate"
              value={formik.values.curr_rate}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.curr_rate && formik.errors.curr_rate && (
              <span className="danger">{formik.errors.curr_rate}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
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
        <div className="form-input col-span-1">
          <label htmlFor="usage_id">Use Type</label>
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
                const selectedUsage = useType.data.find(
                  (use) => String(use.usage_id) === String(value),
                );
                formik.setFieldValue(
                  "usage.usage_type",
                  selectedUsage?.usage_name ?? "",
                );

                formik.setFieldValue(
                  "usage.excess_bought",
                  selectedUsage?.excess_bought ?? 0,
                );
              }}
              onBlur={() => formik.setFieldTouched("usage_id", true)}
              value={formik.values.usage_id || null}
              onOpenChange={(visible) => {
                if (visible) fetchUsage();
              }}
              options={useType.data.map((use) => ({
                value: use.usage_id,
                label: use.usage_name,
              }))}
              loading={useType.loading}
            />
            {formik.touched.usage_id && formik.errors.usage_id && (
              <span className="danger">{formik.errors.usage_id}</span>
            )}
          </div>
        </div>
        <div className="form-row col-span-1">
          <div className="f2-input">
            <label htmlFor="is_ev">EV</label>
            <Switch
              checked={Boolean(formik.values.details.is_ev)}
              checkedChildren={<CheckCircleOutlined />}
              unCheckedChildren={<CloseOutlined />}
              onChange={(checked) => {
                formik.setFieldValue("details.is_ev", checked);
                formik.setFieldTouched("is_ev", true);
                formik.setFieldValue("risk_id", null);
              }}
            />
          </div>
          <div className="f-input">
            <label htmlFor="risk_id">Risk</label>
            <div className="select-div">
              <Select
                id="risk_id"
                name="risk_id"
                className="custom-select"
                variant="borderless"
                placeholder="Select Risk"
                showSearch={{
                  optionFilterProp: "label",
                  filterOption: (input, option) =>
                    (option?.label ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase()),
                }}
                onChange={(value) => {
                  formik.setFieldValue("risk_id", value);
                  formik.setFieldTouched("risk_id", true);
                  const selectedRisk = quoteRisk.data.find(
                    (risk) => String(risk.risk_id) === String(value),
                  );
                  formik.setFieldValue("min_seat", selectedRisk?.minSeat ?? "");
                  formik.setFieldValue(
                    "rate",
                    formik.values.details.is_ev
                      ? (selectedRisk?.rate_ev ?? "")
                      : (selectedRisk?.rate ?? ""),
                  );
                  formik.setFieldValue(
                    "thirdPartyAnnual",
                    selectedRisk?.thirdPartyAnnual ?? "",
                  );
                  formik.setFieldValue(
                    "has_rate",
                    selectedRisk?.has_rate ?? "",
                  );
                  formik.setFieldValue(
                    "usage.extra_seat",
                    selectedRisk?.extra_seat ?? "",
                  );
                }}
                onBlur={() => formik.setFieldTouched("risk_id", true)}
                value={formik.values.risk_id || null}
                onOpenChange={(visible) => {
                  if (visible) fetchQuoteRisk();
                }}
                options={quoteRisk.data.map((risk) => ({
                  value: risk.risk_id,
                  label: `${risk.risk_name} - [${risk.usage_name}]`,
                }))}
                loading={quoteRisk.loading}
              />
              {formik.touched?.risk_id && formik.errors.risk_id && (
                <span className="danger">{formik.errors?.risk_id}</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-input col-span-1">
          <label htmlFor="sum_insured">Sum Insured</label>
          <div className="input-div">
            <input
              type="text"
              name="sum_Insured"
              id="sum_insured"
              placeholder="GHC 0.00"
              value={formik.values.sum_Insured}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.sum_Insured && formik.errors.sum_Insured && (
              <small className="danger">{formik.errors.sum_Insured}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="seat_no">No of Seat</label>
          <div className="input-div">
            <input
              type="text"
              name="details.seat_no"
              id="seat_no"
              placeholder="Seat Number"
              value={formik.values.details.seat_no}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.details?.seat_no &&
              formik.errors.details?.seat_no && (
                <small className="danger">
                  {formik.errors.details?.seat_no}
                </small>
              )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="ncd">NCD %</label>
          <div className="input-div">
            <input
              type="text"
              name="discounts.ncd"
              id="ncd"
              placeholder="No Claim Discount"
              value={formik.values.discounts.ncd}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.discounts?.ncd && formik.errors.discounts?.ncd && (
              <small className="danger">{formik.errors.discounts?.ncd}</small>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="fleet_discount">Fleet Discount %</label>
          <div className="input-div">
            <input
              type="text"
              name="discounts.fleet_discount"
              id="fleet_discount"
              placeholder="fleet discount %"
              value={formik.values.discounts.fleet_discount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={true}
            />
            {formik.touched.discounts?.fleet_discount &&
              formik.errors.discounts?.fleet_discount && (
                <small className="danger">
                  {formik.errors.discounts?.fleet_discount}
                </small>
              )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="staff_discount">Staff Discount %</label>
          <div className="input-div">
            <input
              type="text"
              name="discounts.staff_discount"
              id="staff_discount"
              placeholder="Staff discount %"
              value={formik.values.discounts.staff_discount}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.discounts?.staff_discount &&
              formik.errors.discounts?.staff_discount && (
                <small className="danger">
                  {formik.errors.discounts?.staff_discount}
                </small>
              )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="ttpd">Third Party Property Damage</label>
          <div className="input-div">
            <input
              type="text"
              name="details.ttpd"
              id="ttpd"
              placeholder="Third Party Property damage"
              value={formik.values.details.ttpd}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.details?.ttpd && formik.errors.details?.ttpd && (
              <small className="danger">{formik.errors.details?.ttpd}</small>
            )}
          </div>
        </div>
        {/* <div className="form-input col-span-1">
          <label>10% Excess</label>
          <Switch
            checked={Boolean(formik.values.details.excess)}
            checkedChildren={
              <div>
                Bought <CheckCircleOutlined />{" "}
              </div>
            }
            unCheckedChildren={
              <div>
                Applicable <CloseOutlined />
              </div>
            }
            onChange={(checked) => {
              formik.setFieldValue("details.excess", checked);
              formik.setFieldTouched("details.excess", true);
            }}
          />
        </div> */}
        <div className="form-input col-span-1">
          <label htmlFor="start_date">Start Date</label>
          <div className="select-div">
            <DatePicker
              picker="date"
              name="start_date"
              id="start_date"
              value={
                formik.values.start_date
                  ? dayjs(formik.values?.start_date)
                  : null
              }
              onChange={(date) => handleDateChange("start_date", date)}
              onBlur={() => formik.setFieldTouched("start_date")}
              className="custom-datepicker"
            />
            {formik.touched?.start_date && formik?.start_date && (
              <span className="danger">{formik.errors?.start_date}</span>
            )}
          </div>
        </div>
        <div className="form-input col-span-1">
          <label htmlFor="end_date">End Date</label>
          <div className="select-div">
            <DatePicker
              picker="date"
              name="end_date"
              id="end_date"
              value={
                formik.values?.end_date ? dayjs(formik.values?.end_date) : null
              }
              onChange={(date) => handleDateChange("end_date", date)}
              onBlur={() => formik.setFieldTouched("details.end_date")}
              className="custom-datepicker"
            />
            {formik.touched?.end_date && formik?.end_date && (
              <span className="danger">{formik.errors?.end_date}</span>
            )}
          </div>
        </div>
        <div className="form-input">
          <label>Number of Days</label>
          <div className="input-div">
            <input
              type="Number"
              step={1}
              name="period"
              placeholder="Days"
              value={formik.values?.period}
              onChange={handleDaysChange}
              onBlur={formik.handleBlur}
            />
          </div>
        </div>
      </fieldset>
      <div className="form-button-div">
        <button type="submit" disabled={formik.isSubmitting}>
          {isEdit ? "Calculate" : "Calculate"}
          {formik.isSubmitting && <Loading />}
        </button>
      </div>
    </form>
  );
}
