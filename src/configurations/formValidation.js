import * as Yup from "yup";

export const deviceTypeValidation = Yup.object({
  type: Yup.string().required("Device type is required"),
  description: Yup.string(),
});

export const deviceMakeValidation = Yup.object({
  name: Yup.string().required("Make is required"),
});

export const deviceValidation = Yup.object({
  type: Yup.string().required("Type is required"),
  make: Yup.string().required("Make is required"),
  sn: Yup.string().required("Serial number is required"),
  os: Yup.string(),
  cpu: Yup.string(),
  ramSize: Yup.number(),
  storageSize: Yup.string().matches(
    /^\d{1,3}(GB|TB|MB)$/,
    "Entry should be 3 digits followed by GB or TB",
  ),
  ipAddress: Yup.string(),
  price: Yup.string()
    .matches(
      /^\d+(\.\d{1,2})?$/,
      "Price must be a number up to 2 decimal places",
    )
    .test("is-greater-than-zero", (value) => {
      const numericValue = parseFloat(value);
      return numericValue > 0;
    }),
  location: Yup.string().required("Location is required"),
  lifeCycleState: Yup.string().required("State of device is required"),
});

export const userValidation = Yup.object({
  fullName: Yup.string().required("Name is required"),
  email: Yup.string().email().required("Email is required"),
  department: Yup.string().required("Department is required"),
  location: Yup.string().required("Location is required"),
});

export const permissionValidation = Yup.object({
  password: Yup.string(),
  confirmPassword: Yup.string().oneOf(
    [Yup.ref("password")],
    "Passwords must match",
  ),
  role: Yup.string().required("role is required"),
  add_right: Yup.boolean(),
  update_right: Yup.boolean(),
  delete_right: Yup.boolean(),
  retrieve: Yup.boolean(),
  assign: Yup.boolean(),
});

export const assignDeviceValidation = Yup.object({
  assignee: Yup.string().required("User to be assigned is requeired"),
  assignedDevice: Yup.string().required("Device assigned is required"),
  date_assigned: Yup.mixed().required("select date assigned").nullable(false),
  comments: Yup.string(),
});

export const searchValidation = Yup.object({
  search: Yup.string()
    .trim()
    .min(2, "Search must be atleast 2 characters long")
    .required("Search is required"),
});

export const resetPasswordValidation = Yup.object({
  current: Yup.string()
    .required("Current password required")
    .min(8, "Old password cannot be less than 8"),
  password: Yup.string()
    .required("Enter a password")
    .min(8, "Password must atleast be 8 characters")
    .matches(/[a-z]/, "Password must contatin at least one lowercase letter")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(
      /[@$!%*?&#]/,
      "Password must contain at least one special letter (@$!%*?&#)",
    ),
  confirm: Yup.string().oneOf([Yup.ref("password")], "Password must match"),
});

export const resetEmailValidation = Yup.object({
  email: Yup.string()
    .email("Enter a valid email")
    .required(`Email is required`),
});

export const licenseValidation = Yup.object({
  license_key: Yup.string().required("License key required"),
  name: Yup.string().required("License Name required"),
  license_number: Yup.number()
    .typeError("License number must be a number")
    .required("License number is required"),
  description: Yup.string(),
  type: Yup.string().required("License type is required"),
});

export const locationValidation = Yup.object({
  name: Yup.string().required("Location name is required"),
});

export const proposalLinkValidation = Yup.object({
  proposal: Yup.string().required(),
  fullName: Yup.string().required("Full name is required"),
  email: Yup.string().email("Enter a valid email"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(
      /^0[2-5]\d{8}/,
      "Number should start with 0,\nBe 10 digits eg. 054xxxxxxx",
    ),
});

export const proposalUpdateValidation = Yup.object({
  email: Yup.string().email("Enter a valid email"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(
      /^0[2-5]\d{8}/,
      "Number should start with 0,\nBe 10 digits eg. 054xxxxxxx",
    ),
});

export const incidentReportValidation = Yup.object({
  title: Yup.string().required("Title is required"),
  issue_type: Yup.string().required("Issue type is required"),
  description: Yup.string().required("Description is required"),
  request_for: Yup.string().required("Request For is required"),
});

export const incidentStatusValidation = Yup.object({
  state: Yup.number().required("State is required"),
});

export const productValidaiton = Yup.object({
  product_name: Yup.string()
    .required("Product name is required")
    .min(3, "Product name must be at least 3 characters long"),
});

export const coverTypeValidation = Yup.object({
  cover_name: Yup.string().required("Cover name is required"),
  cover_code: Yup.string().required("Cover code is required"),
  product_id: Yup.string().required("Type is required"),
});

export const riskValidation = Yup.object({
  risk_name: Yup.string().required("Risk name is required"),
  product_id: Yup.string().required("Required"),
  cover_id: Yup.string().required("Cover is required"),
  has_rate: Yup.boolean().required("Required"),
  rate: Yup.number().when("has_rate", {
    is: true,
    then: (schema) => schema.required("Rate is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  rate_ev: Yup.number().when("has_rate", {
    is: true,
    then: (schema) => schema.required("EV Rate is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  thirdPartyAnnual: Yup.string()
    .matches(
      /^\d+(\.\d{1,2})?$/,
      "Premium must be a number up to 2 decimal places",
    )
    .test("is-greater-than-zero", "Premium must be greater than 0", (value) => {
      // if (!value) return true;
      return parseFloat(value) > 0;
    }),
  minSeat: Yup.number()
    .typeError("Minimum seat must be a number")
    .required("Minimum seat is required")
    .min(1, "Minimum seat must be at least 1")
    .integer("Minimum seat must be a whole number"),
  usage_id: Yup.string().required("Use type is required"),
  extra_seat: Yup.number()
    .typeError("Should be a number")
    .min(15, "Cannot be less than GHC 15.OO")
    .required("Extra seat ammount is required"),
});

export const quoteValidation = Yup.object({
  // quote_name: Yup.string().required("Quote name is required"),
  product_id: Yup.string().required("Product is required"),
  cover_id: Yup.string().required("cover is required"),
  usage_id: Yup.string().required("Use type is required"),
  sum_Insured: Yup.number()
    .required("Required. Can be 0 if not comprehensive")
    .min(0, "Cannot be less than 0"),
  risk_id: Yup.string().required("Risk is required"),
  period: Yup.number().required("Period is required"),
  start_date: Yup.date(),
  end_date: Yup.date().min(
    Yup.ref("start_date"),
    "End date cannot be before start date",
  ),
  currency: Yup.string().required("Currency is required"),
  curr_rate: Yup.number("Must be a digit")
    .required("Rate cannot be empty")
    .min(1, "Cannot be less than 1"),
  details: Yup.object({
    seat_no: Yup.number()
      .typeError("Seat number should be a number")
      .min(1, "Seat cannot be less than 1"),
    excess: Yup.boolean().required("Required"),

    make: Yup.string().max(30, "Cannot exceed 30 characters"),
    veh_reg: Yup.string().max(15, "Registration cannot exceed 15 characters"),
    ttpd: Yup.number()
      .min(8000, "Cannot be less than 8,000")
      .max(100000, "TTPD cannot exceed 100,000"),
  }),
  discounts: Yup.object({
    ncd: Yup.number()
      .typeError("NCD must be a number")
      .max(50, "NCD cannot exceed 50%"),
    fleet_discount: Yup.number()
      .typeError("Fleet discount must be a number")
      .min(5, "Fleet discount cannot be less than 5")
      .max(15, "fleet discount cannot exceed 15%"),
    staff_discount: Yup.number()
      .typeError("Staff discount must be a number")
      .min(50, "Staff discount cannot be less than 0")
      .max(50, "Staff discount cannot exceed 50%"),
  }),
});

// quote customer validation
export const quoteCusValidation = Yup.object({
  customer: Yup.string().required(`Customer name is required to save`),
  phone: Yup.string().required("Phone Number is required"),
});

export const usageValidation = Yup.object({
  usage_code: Yup.string()
    .required("Code is required")
    .min(3, "Should be more than 3 characters"),
  usage_name: Yup.string()
    .required("Name is required")
    .min(3, "Should be more than 3 characters"),
  excess_bought: Yup.number()
    .required("Indicate excess bought percentage")
    .min(10, "Excess cannot be less than 10%")
    .max(15, "Excess cannot exceed 15% for commercial"),
});
