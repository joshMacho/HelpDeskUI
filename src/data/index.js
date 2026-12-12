import api from "../api";

export async function getLocations() {
  try {
    const response = await api.get("/getbranches");
    if (!response.data.success)
      throw new Error(response.data?.error || `Error getiing branches`);
    return response.data;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error:
        error.response.data?.error ||
        `Unable to fetch branches. Check connection / contact admin`,
    };
  }
}

export async function getDepartments() {
  try {
    const response = await api.get("/getdepartments");
    if (!response.data.success)
      throw new Error(response.data?.error || `Error getiing departments`);
    return response.data;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error:
        error.response.data?.error ||
        `Unable to fetch departments. Check connection / contact admin`,
    };
  }
}

export async function getRoles() {
  try {
    const response = await api.get("/getroles");
    if (!response.data.success)
      throw new Error(response.data?.error || `Error getiing departments`);
    return response.data.data;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error:
        error.response.data?.error ||
        `Unable to fetch departments. Check connection / contact admin`,
    };
  }
}

export async function getUsers() {
  try {
    const response = await api.get("/getusers");
    if (!response.data.success)
      throw new Error(response.data?.error || `unable to fetch users`);
    return response.data.data;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error:
        error.response.data?.error ||
        `error fetching users. Check connection / contact admin`,
    };
  }
}

export async function getDevices() {
  try {
    const response = await api.get("/getdevicetable");
    if (!response.data.success)
      throw new Error(response.data?.error || `unable to fetch devices`);
    return response.data.data;
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error:
        error.response.data?.error ||
        `Error fetching devices. Check connection / contact admin`,
    };
  }
}

export async function getProducts() {
  try {
    const response = await api.get("/products");
    if (!response.data.success)
      throw new Error(response.data?.error || `unable to fetch products`);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw new Error(
      error.response?.data?.error ||
        "Error fetching products. Check connection / contact admin",
    );
  }
}

export async function getCovers() {
  try {
    const response = await api.get("/covers");
    if (!response.data.success)
      throw new Error(response.data?.error || `unable to fetch products`);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw new Error(
      error.response?.data?.error ||
        "Error fetching covers. Check connection / contact admin",
    );
  }
}

export async function getUsage() {
  try {
    const response = await api.get("/usage");
    if (!response.data.success)
      throw new Error(response.data?.error || `unable to fetch usage data`);
    return response.data.data;
  } catch (error) {
    console.error("Error fetching usage data:", error);
    throw new Error(
      error.response?.data?.error ||
        "Error fetching usage data. Check connection / contact admin",
    );
  }
}

// get only touched and changed fields
export const getTouchedAndChanged = (values, touched, initialValues) => {
  return Object.keys(touched).reduce((acc, key) => {
    if (values[key] !== initialValues[key]) {
      acc[key] = values[key];
    }
    return acc;
  }, {});
};

// get types
const fetchTypes = async () => {
  try {
    const response = await api.get("/getdevicetypes");
    if (!response.data?.success)
      throw new Error(response?.data?.error || `Error getting types`);
    return response.data.data;
  } catch (error) {
    console.log(`Device type error: `, error);
    throw new Error(
      error.response?.data?.error ||
        "Error fetching device types. Check connection / contact admin",
    );
  }
};

// format money
export function formatMoney(amount) {
  return parseFloat(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
