import api from "./api";

export const getSalesOrders = async (filters={}) => {
  const {startDate = "",endDate="",division="ALL",
    customer = "ALL",
    soNo = "ALL",
    route = "ALL",
    page = 1,
    limit = 50,
    status ="ALL"
  } = filters;
  const { data } = await api.get("/sales-orders/get",{
    params:{
      startDate:startDate || undefined,
      endDate:endDate || undefined,
      division,
      customer,
      soNo,
      route,
      page,
      limit,
      status
    }
  });
  return data;
};

export const createSalesOrder = async (payload) => {
  const { data } = await api.post("/sales-orders/create", {
    ...payload,
  });

  return data;
};

export const updateSalesOrder = async ({payload,soNO}) => {
  const { data } = await api.patch(`/sales-orders/update/${soNO}`, {
    action: "updateSalesOrder",
    ...payload,
  });

  return data;
};

export const cancelSalesOrderApi = async (payload) => {
  const { data } = await api.patch(
    `/sales-orders/cancel-order`,
    {
      action: "cancelSalesOrder",
      ...payload,
    }
  );

  return data;
};
